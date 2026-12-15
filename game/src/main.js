// main.js — bootstrap: build the game, wire input, run the frame loop.
// Also stages deterministic screenshots via ?shot=cover|harbor|market|observatory
// and exposes window.__twin so headless playtests can drive real clicks.

import { Game } from './state.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('stage');
const g = canvas.getContext('2d');
const game = new Game();
attachInput(canvas, game);

// Stage a mid-hunt moment for screenshots: some differences found and
// ringed, several still hiding, clock part-drained, streak alive.
function stage(sceneIndex, findIds, timeLeft, score, streak) {
  game.startScene(sceneIndex);
  for (const id of findIds) game.found.add(id);
  game.timeLeft = timeLeft;
  game.score = score;
  game.streak = streak;
  game.bestStreak = streak;
  game.elapsed = 40;
  game.lastFindAt = 39;
  const last = game.scene.differences.find((d) => d.id === findIds[findIds.length - 1]);
  if (last) {
    game.flash = { x: last.x, y: last.y, panel: 1, kind: 'find', at: 39.75, points: 175 };
    game.bursts = [{ x: last.x, y: last.y, at: 39.75 }];
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover') {
  // Lantern Lane mid-hunt: 4 numbered finds, 4 still hiding, and the
  // twin magnifier zooming the window where the cat used to sit.
  stage(1, ['lantern', 'moon', 'basket', 'tea-sign'], 96, 600, 4);
  game.lens = { x: 302, y: 222 };
} else if (shot === 'harbor') {
  stage(2, ['sail', 'buoy', 'flag', 'gull'], 71, 910, 2);
  game.lens = { x: 278, y: 408 };
} else if (shot === 'market') {
  stage(4, ['bulb', 'fruit', 'mask', 'roof-cat', 'price'], 58, 1640, 4);
  game.useHint();
  game.hintReadyAt = game.elapsed + 9;
} else if (shot === 'clear') {
  stage(0, game.scene.differences.map((d) => d.id), 64, 1180, 5);
  game.clearInfo = { timeBonus: 320, cleanBonus: 250, hints: 0, misses: 0, stars: 3 };
  game.screen = 'clear';
} else if (shot === 'observatory') {
  // Observatory Hill mid-hunt: 5 found, 7 still hiding, combo hot,
  // magnifier on the ringed planet.
  stage(5, ['telescope', 'chart', 'candles', 'book', 'owl'], 64, 2210, 5);
  game.lens = { x: 470, y: 150 };
} else if (shot === 'title') {
  game.screen = 'title';
  game.unlocked = 5;
  game.stars = [3, 3, 2, 2, 1, 0];
  game.best = Math.max(game.best, 2840);
}

let last = performance.now();
let lastWholeSecond = -1;
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  const event = shot ? null : game.tick(dt); // staged shots stay frozen
  if (event === 'timeout') sfx.playMiss();
  const whole = Math.ceil(game.timeLeft);
  if (game.screen === 'play' && !game.paused && whole <= 10 && whole !== lastWholeSecond) {
    lastWholeSecond = whole;
    sfx.playTick();
  }
  draw(g, game, nowMs / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Headless playtest / screenshot handle (harmless in normal play).
window.__twin = { game, canvas };
