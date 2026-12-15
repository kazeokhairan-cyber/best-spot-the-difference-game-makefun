// state.js — the rules of the hunt: campaign progress, timer, streaks,
// hints, misclick penalties and scoring. Pure logic, no painting, so the
// playtest can drive it headlessly through window.__twin.

import { SCENES } from './differences.js';

export const HINT_COOLDOWN = 12;   // seconds between hints
export const HINT_COST = 8;        // seconds shaved off the clock
export const MISS_COST = 5;        // seconds lost per misclick
export const MISS_POINTS = 50;

export class Game {
  constructor() {
    this.screen = 'title';         // title | play | clear | over | win
    this.sceneIndex = 0;
    this.score = 0;
    this.best = Number(localStorage.getItem('twin-lantern-best') || 0);
    this.unlocked = Number(localStorage.getItem('twin-lantern-unlocked') || 0);
    try { this.stars = JSON.parse(localStorage.getItem('twin-lantern-stars') || '[]'); }
    catch { this.stars = []; }
    this.lensOn = true;            // twin magnifier follows the mouse
    this.lens = null;              // {x, y} in panel coordinates
    this.daily = false;
    this.resetScene(0);
  }

  get scene() { return SCENES[this.sceneIndex]; }
  get total() { return this.scene.differences.length; }
  get foundCount() { return this.found.size; }
  get remaining() { return this.total - this.found.size; }

  resetScene(index) {
    this.sceneIndex = index;
    this.found = new Set();
    this.timeLeft = this.scene.time;
    this.streak = 0;
    this.bestStreak = 0;
    this.misses = 0;
    this.hintsUsed = 0;
    this.hintReadyAt = 0;
    this.hintTarget = null;        // {x, y, until} in panel coordinates
    this.elapsed = 0;
    this.paused = false;
    this.lastFindAt = -99;
    this.flash = null;             // {x, y, panel, kind, at} feedback marker
    this.bursts = [];              // particle bursts for finds
  }

  startCampaign() {
    this.daily = false;
    this.score = 0;
    this.resetScene(0);
    this.screen = 'play';
  }

  startScene(index) {
    this.daily = false;
    this.resetScene(index);
    this.screen = 'play';
  }

  // Daily challenge: the calendar picks today's scene, clock at 75%.
  startDaily(today = new Date()) {
    const start = new Date(today.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((today - start) / 86400000);
    this.score = 0;
    this.resetScene(dayOfYear % SCENES.length);
    this.daily = true;
    this.timeLeft = Math.round(this.scene.time * 0.75);
    this.screen = 'play';
    return this.sceneIndex;
  }

  // Stars reward a clean hunt: flawless = 3, a few slips = 2, else 1.
  earnStars() {
    const slips = this.misses + this.hintsUsed * 2;
    return slips === 0 ? 3 : slips <= 3 ? 2 : 1;
  }

  // Advance the clock; returns 'timeout' when the scene clock runs out.
  tick(dt) {
    if (this.screen !== 'play' || this.paused) return null;
    this.elapsed += dt;
    this.timeLeft -= dt;
    if (this.hintTarget && this.elapsed > this.hintTarget.until) this.hintTarget = null;
    this.bursts = this.bursts.filter((b) => this.elapsed - b.at < 0.9);
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.screen = 'over';
      this.saveBest();
      return 'timeout';
    }
    return null;
  }

  // A click at panel coordinates (either panel). Returns an event object
  // describing what happened so input/render/audio can react.
  clickPanel(x, y, panel) {
    if (this.screen !== 'play' || this.paused) return { kind: 'ignored' };
    let nearest = null, nearestDist = Infinity;
    for (const diff of this.scene.differences) {
      if (this.found.has(diff.id)) continue;
      const dist = Math.hypot(x - diff.x, y - diff.y);
      if (dist < nearestDist) { nearestDist = dist; nearest = diff; }
    }
    if (nearest && nearestDist <= nearest.r) {
      this.found.add(nearest.id);
      this.streak = this.elapsed - this.lastFindAt < 9 ? this.streak + 1 : 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.lastFindAt = this.elapsed;
      const points = 100 + (this.streak - 1) * 25;
      this.score += points;
      this.flash = { x: nearest.x, y: nearest.y, panel, kind: 'find', at: this.elapsed, points };
      this.bursts.push({ x: nearest.x, y: nearest.y, at: this.elapsed });
      if (this.hintTarget && this.hintTarget.id === nearest.id) this.hintTarget = null;
      if (this.remaining === 0) this.completeScene();
      return { kind: 'find', diff: nearest, points, streak: this.streak };
    }
    // Clicking an already-found difference is forgiven, not punished.
    for (const diff of this.scene.differences) {
      if (this.found.has(diff.id) && Math.hypot(x - diff.x, y - diff.y) <= diff.r) {
        return { kind: 'already', diff };
      }
    }
    this.misses += 1;
    this.streak = 0;
    this.timeLeft = Math.max(0, this.timeLeft - MISS_COST);
    this.score = Math.max(0, this.score - MISS_POINTS);
    this.flash = { x, y, panel, kind: 'miss', at: this.elapsed };
    return { kind: 'miss' };
  }

  completeScene() {
    const timeBonus = Math.round(this.timeLeft) * 5;
    const cleanBonus = this.misses === 0 ? 250 : 0;
    this.score += timeBonus + cleanBonus;
    const stars = this.earnStars();
    this.stars[this.sceneIndex] = Math.max(this.stars[this.sceneIndex] || 0, stars);
    localStorage.setItem('twin-lantern-stars', JSON.stringify(this.stars));
    this.clearInfo = { timeBonus, cleanBonus, hints: this.hintsUsed, misses: this.misses, stars };
    this.unlocked = Math.max(this.unlocked, Math.min(SCENES.length - 1, this.sceneIndex + 1));
    localStorage.setItem('twin-lantern-unlocked', String(this.unlocked));
    this.saveBest();
    this.screen = this.sceneIndex === SCENES.length - 1 ? 'win' : 'clear';
  }

  nextScene() {
    if (this.sceneIndex < SCENES.length - 1) this.startScene(this.sceneIndex + 1);
  }

  // Hint: pulse a generous region around one unfound difference.
  // Costs time and cools down, so it rescues without solving.
  useHint() {
    if (this.screen !== 'play' || this.paused) return { kind: 'ignored' };
    if (this.elapsed < this.hintReadyAt) return { kind: 'cooling', wait: this.hintReadyAt - this.elapsed };
    const left = this.scene.differences.filter((d) => !this.found.has(d.id));
    if (!left.length) return { kind: 'ignored' };
    const target = left[Math.floor(Math.random() * left.length)];
    // Offset the pulse centre so the ring hints at a neighbourhood.
    const angle = Math.random() * Math.PI * 2;
    const offset = 26 + Math.random() * 30;
    this.hintTarget = {
      id: target.id,
      x: Math.max(60, Math.min(540, target.x + Math.cos(angle) * offset)),
      y: Math.max(60, Math.min(540, target.y + Math.sin(angle) * offset)),
      until: this.elapsed + 2.6,
    };
    this.hintsUsed += 1;
    this.hintReadyAt = this.elapsed + HINT_COOLDOWN;
    this.timeLeft = Math.max(1, this.timeLeft - HINT_COST);
    this.score = Math.max(0, this.score - 30);
    return { kind: 'hint', target };
  }

  togglePause() {
    if (this.screen === 'play') this.paused = !this.paused;
    return this.paused;
  }

  saveBest() {
    if (this.score > this.best) {
      this.best = this.score;
      localStorage.setItem('twin-lantern-best', String(this.best));
    }
  }
}
