// render.js — everything painted around the two panels: header with the
// big remaining counter, timer bar, found rings, hint pulse, footer
// buttons and the title / clear / game-over cards.

import { SCENES } from './differences.js';
import { paintScene } from './scenes.js';
import { HINT_COOLDOWN } from './state.js';

export const VIEW = { w: 1280, h: 800 };
export const PANEL_RECTS = [
  { x: 24, y: 124, size: 592 },
  { x: 664, y: 124, size: 592 },
];
const SCALE = PANEL_RECTS[0].size / 600;

const INK = '#f7ead0';
const GOLD = '#ffd166';
const GREEN = '#5fd68b';
const RED = '#ff6b6b';

function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function fill(g, color, x, y, w, h, r = 0) {
  g.fillStyle = color;
  if (r > 0) { rr(g, x, y, w, h, r); g.fill(); } else g.fillRect(x, y, w, h);
}
function text(g, str, x, y, size, color, align = 'center', weight = 'bold') {
  g.fillStyle = color;
  g.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

// Clickable rectangles for the current screen; input.js hit-tests these.
export function getButtons(game) {
  const buttons = [];
  if (game.screen === 'play') {
    buttons.push({ id: 'hint', x: 24, y: 730, w: 196, h: 52, label: 'HINT  (H)' });
    buttons.push({ id: 'pause', x: 236, y: 730, w: 170, h: 52, label: game.paused ? 'RESUME (P)' : 'PAUSE  (P)' });
    buttons.push({ id: 'restart', x: 422, y: 730, w: 190, h: 52, label: 'RESTART (R)' });
    buttons.push({ id: 'menu', x: 628, y: 730, w: 150, h: 52, label: 'MENU' });
  } else if (game.screen === 'title') {
    buttons.push({ id: 'start', x: 490, y: 492, w: 300, h: 64, label: 'START THE HUNT' });
    SCENES.forEach((scene, i) => {
      buttons.push({
        id: `scene-${i}`, x: 250 + i * 132, y: 596, w: 120, h: 58,
        label: `${i + 1}`, sub: ['Bakery', 'Lantern', 'Harbor', 'Greenhouse', 'Market', 'Observatory'][i],
        locked: i > game.unlocked,
      });
    });
  } else if (game.screen === 'clear') {
    buttons.push({ id: 'next', x: 490, y: 520, w: 300, h: 60, label: 'NEXT SCENE →' });
    buttons.push({ id: 'replay', x: 490, y: 596, w: 144, h: 48, label: 'REPLAY' });
    buttons.push({ id: 'menu', x: 646, y: 596, w: 144, h: 48, label: 'MENU' });
  } else if (game.screen === 'over') {
    buttons.push({ id: 'retry', x: 490, y: 520, w: 300, h: 60, label: 'TRY AGAIN' });
    buttons.push({ id: 'menu', x: 565, y: 596, w: 150, h: 48, label: 'MENU' });
  } else if (game.screen === 'win') {
    buttons.push({ id: 'again', x: 490, y: 520, w: 300, h: 60, label: 'PLAY AGAIN' });
    buttons.push({ id: 'menu', x: 565, y: 596, w: 150, h: 48, label: 'MENU' });
  }
  return buttons;
}

function drawButton(g, btn, game, now) {
  let bg = '#3a2d52', edge = '#6e5a94', fg = INK;
  if (btn.id === 'start' || btn.id === 'next' || btn.id === 'retry' || btn.id === 'again') {
    bg = '#c94f43'; edge = '#ffd166';
  }
  if (btn.id === 'hint') {
    const wait = game.hintReadyAt - game.elapsed;
    if (wait > 0 && game.screen === 'play') { bg = '#2c2138'; fg = '#9a8ab0'; }
    else { bg = '#7a5228'; edge = GOLD; }
  }
  if (btn.locked) { bg = '#241a30'; fg = '#6e5a80'; edge = '#3a2d52'; }
  fill(g, bg, btn.x, btn.y, btn.w, btn.h, 14);
  g.strokeStyle = edge; g.lineWidth = 3; rr(g, btn.x, btn.y, btn.w, btn.h, 14); g.stroke();
  if (btn.sub) {
    text(g, btn.locked ? '🔒' : btn.label, btn.x + btn.w / 2, btn.y + 20, 24, fg);
    text(g, btn.sub, btn.x + btn.w / 2, btn.y + 44, 15, fg);
  } else if (btn.id === 'hint' && game.screen === 'play' && game.hintReadyAt > game.elapsed) {
    const wait = Math.ceil(game.hintReadyAt - game.elapsed);
    text(g, `HINT IN ${wait}s`, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 23, fg);
  } else {
    text(g, btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, btn.h > 56 ? 27 : 22, fg);
  }
  if (btn.id === 'hint' && game.screen === 'play') {
    const frac = Math.max(0, Math.min(1, 1 - (game.hintReadyAt - game.elapsed) / HINT_COOLDOWN));
    fill(g, GOLD, btn.x + 10, btn.y + btn.h - 9, (btn.w - 20) * frac, 4, 2);
  }
}

function drawHeader(g, game, now) {
  text(g, '🏮 Twin Lantern Lane', 28, 34, 30, INK, 'left');
  text(g, `${game.scene.place} — ${game.scene.name}`, 28, 66, 21, '#c9b8e0', 'left', 'normal');
  // Difficulty ladder + campaign progress, visible at a glance.
  const diffColor = ['#5fd68b', '#a8d65f', '#ffd166', '#f49c4a', '#ff8a5c', '#ff6b6b'][game.scene.level - 1];
  text(g, game.scene.difficulty, 28, 87, 15, diffColor, 'left');
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i < game.scene.level ? diffColor : '#3a2d52';
    g.beginPath(); g.arc(118 + i * 18, 87, 5, 0, Math.PI * 2); g.fill();
  }
  text(g, `scene ${game.scene.level} of 6`, 232, 87, 14, '#9a8ab0', 'left', 'normal');
  // The counter the whole game is about: how many differences remain.
  const pulse = game.remaining <= 2 && game.screen === 'play' ? 1 + Math.sin(now * 6) * 0.04 : 1;
  g.save();
  g.translate(640, 48); g.scale(pulse, pulse);
  fill(g, '#c94f43', -128, -38, 256, 76, 20);
  g.strokeStyle = GOLD; g.lineWidth = 4; rr(g, -128, -38, 256, 76, 20); g.stroke();
  text(g, `${game.remaining} LEFT`, 0, -12, 44, '#fff6e3');
  text(g, `of ${game.total} differences`, 0, 22, 17, '#ffd9c9', 'center', 'normal');
  g.restore();
  text(g, `SCORE ${game.score}`, 1252, 32, 30, GOLD, 'right');
  const streakText = game.streak >= 2 ? `🔥 streak ×${game.streak}` : `best ${game.best}`;
  text(g, streakText, 1252, 64, 21, game.streak >= 2 ? '#ffb347' : '#c9b8e0', 'right', 'normal');
  // Combo meter: fills with the streak, next find pays more.
  fill(g, '#2c2138', 1052, 82, 200, 10, 5);
  if (game.streak > 0) fill(g, '#ffb347', 1052, 82, 200 * Math.min(game.streak, 6) / 6, 10, 5);
  text(g, 'COMBO', 1044, 88, 13, '#9a8ab0', 'right');
  // Timer bar: full width, drains and reddens as time runs out.
  const frac = Math.max(0, game.timeLeft / game.scene.time);
  fill(g, '#2c2138', 24, 98, 1232, 16, 8);
  const urgent = game.timeLeft <= 20 && game.screen === 'play';
  const barColor = urgent ? (Math.sin(now * 8) > 0 ? RED : '#c9184a') : frac < 0.4 ? '#f49c4a' : GREEN;
  if (frac > 0) fill(g, barColor, 24, 98, 1232 * frac, 16, 8);
  const secs = Math.ceil(game.timeLeft);
  text(g, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 640, 107, 16, '#fff6e3');
}

function drawPanels(g, game, now) {
  const allIds = new Set(game.scene.differences.map((d) => d.id));
  const shake = game.flash && game.flash.kind === 'miss' && game.elapsed - game.flash.at < 0.35
    ? Math.sin((game.elapsed - game.flash.at) * 60) * 5 : 0;
  PANEL_RECTS.forEach((rect, panel) => {
    const x = rect.x + (panel === (game.flash?.panel ?? -1) ? shake : 0);
    g.save();
    rr(g, x, rect.y, rect.size, rect.size, 16); g.clip();
    g.translate(x, rect.y); g.scale(SCALE, SCALE);
    paintScene(g, game.scene.id, panel === 0 ? new Set() : allIds);
    g.restore();
    g.strokeStyle = panel === 0 ? '#6e5a94' : GOLD;
    g.lineWidth = 4; rr(g, x, rect.y, rect.size, rect.size, 16); g.stroke();
    // panel caption chips
    fill(g, 'rgba(25,20,35,0.82)', x + 14, rect.y + 14, panel === 0 ? 118 : 150, 36, 10);
    text(g, panel === 0 ? 'ORIGINAL' : 'SPOT IT HERE', x + (panel === 0 ? 73 : 89), rect.y + 33, 18, INK);
    drawMarkers(g, game, rect, x, now);
  });
}

function drawMarkers(g, game, rect, ox, now) {
  const toPx = (v) => v * SCALE;
  // Found rings on BOTH panels, with a satisfying pop when fresh.
  for (const diff of game.scene.differences) {
    if (!game.found.has(diff.id)) continue;
    const cx = ox + toPx(diff.x), cy = rect.y + toPx(diff.y);
    const fresh = game.flash && game.flash.kind === 'find' &&
      Math.hypot(game.flash.x - diff.x, game.flash.y - diff.y) < 1;
    const age = fresh ? game.elapsed - game.flash.at : 9;
    const pop = age < 0.35 ? 1 + Math.sin(age / 0.35 * Math.PI) * 0.45 : 1;
    g.strokeStyle = GREEN; g.lineWidth = 5;
    g.beginPath(); g.arc(cx, cy, 23 * pop, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(255,246,227,0.9)'; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy, 28 * pop, 0, Math.PI * 2); g.stroke();
    text(g, '✓', cx + 19, cy - 20, 22, GREEN);
  }
  // Particle burst where the latest find landed.
  for (const burst of game.bursts) {
    const age = game.elapsed - burst.at;
    const cx = ox + toPx(burst.x), cy = rect.y + toPx(burst.y);
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2 + age * 2;
      const dist = 14 + age * 90;
      g.fillStyle = i % 2 ? GOLD : GREEN;
      g.globalAlpha = Math.max(0, 1 - age / 0.9);
      g.beginPath();
      g.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 4.5 - age * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  // Hint pulse: a breathing ring around the neighbourhood, both panels.
  if (game.hintTarget && game.screen === 'play') {
    const cx = ox + toPx(game.hintTarget.x), cy = rect.y + toPx(game.hintTarget.y);
    const breathe = 78 + Math.sin(now * 7) * 14;
    g.strokeStyle = GOLD; g.lineWidth = 5;
    g.setLineDash([14, 10]); g.lineDashOffset = -now * 40;
    g.beginPath(); g.arc(cx, cy, breathe, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    text(g, '?', cx, cy - breathe - 16, 34, GOLD);
  }
  // Misclick X and floating points.
  if (game.flash && game.elapsed - game.flash.at < 0.8) {
    const age = game.elapsed - game.flash.at;
    const panelIndex = PANEL_RECTS.indexOf(rect);
    if (game.flash.kind === 'miss' && game.flash.panel === panelIndex) {
      const cx = ox + toPx(game.flash.x), cy = rect.y + toPx(game.flash.y);
      g.strokeStyle = RED; g.lineWidth = 8; g.lineCap = 'round';
      g.globalAlpha = 1 - age / 0.8;
      g.beginPath();
      g.moveTo(cx - 18, cy - 18); g.lineTo(cx + 18, cy + 18);
      g.moveTo(cx + 18, cy - 18); g.lineTo(cx - 18, cy + 18);
      g.stroke();
      text(g, '−5s', cx, cy - 40 - age * 30, 26, RED);
      g.globalAlpha = 1;
    }
    if (game.flash.kind === 'find' && game.flash.panel === panelIndex) {
      const cx = ox + toPx(game.flash.x), cy = rect.y + toPx(game.flash.y);
      g.globalAlpha = 1 - age / 0.8;
      g.font = "bold 32px Georgia, 'Times New Roman', serif";
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.strokeStyle = 'rgba(25,20,35,0.9)'; g.lineWidth = 6; g.lineJoin = 'round';
      g.strokeText(`+${game.flash.points}`, cx + 34, cy - 34 - age * 40);
      g.fillStyle = GOLD;
      g.fillText(`+${game.flash.points}`, cx + 34, cy - 34 - age * 40);
      g.globalAlpha = 1;
    }
  }
}

function drawFooter(g, game) {
  // found pips
  const total = game.total;
  for (let i = 0; i < total; i++) {
    const x = 806 + i * (total > 9 ? 30 : 36), y = 756;
    g.fillStyle = i < game.foundCount ? GREEN : '#3a2d52';
    g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill();
    if (i < game.foundCount) text(g, '✓', x, y + 1, 16, '#191423');
  }
}

function card(g, title, lines, titleColor = GOLD) {
  fill(g, 'rgba(20,14,30,0.72)', 0, 0, VIEW.w, VIEW.h);
  fill(g, '#2c2138', 390, 196, 500, 478, 24);
  g.strokeStyle = GOLD; g.lineWidth = 4; rr(g, 390, 196, 500, 478, 24); g.stroke();
  text(g, title, 640, 258, 46, titleColor);
  lines.forEach((line, i) => {
    text(g, line.text, 640, 322 + i * 40, line.size || 24, line.color || INK, 'center', line.weight || 'normal');
  });
}

function drawTitle(g, game, now) {
  fill(g, 'rgba(20,14,30,0.62)', 0, 0, VIEW.w, VIEW.h);
  text(g, '🏮 TWIN LANTERN LANE 🏮', 640, 128, 62, GOLD);
  text(g, 'Spot the Difference', 640, 186, 40, INK);
  text(g, 'Two near-identical pictures. Click every change you can find —', 640, 248, 25, '#e8dcf5', 'center', 'normal');
  text(g, 'missing things, swapped colours, moved objects, sneaky signs.', 640, 284, 25, '#e8dcf5', 'center', 'normal');
  text(g, '✓ find = points + streak    ✗ miss = −5 seconds    ? hint = −8 seconds', 640, 340, 24, '#ffd9c9');
  text(g, 'Six scenes, EASY to EXPERT, 7 to 12 differences each, clock ticking.', 640, 386, 24, '#c9b8e0', 'center', 'normal');
  text(g, `Best score ${game.best}   ·   keys: H hint · P pause · R restart`, 640, 432, 22, '#9a8ab0', 'center', 'normal');
  text(g, 'or jump into a scene you have unlocked:', 640, 578, 20, '#9a8ab0', 'center', 'normal');
}

export function draw(g, game, now) {
  const grad = g.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#241a3d'); grad.addColorStop(1, '#191423');
  g.fillStyle = grad; g.fillRect(0, 0, VIEW.w, VIEW.h);

  drawPanels(g, game, now);
  if (game.screen !== 'title') drawHeader(g, game, now);

  if (game.screen === 'play') {
    drawFooter(g, game);
    if (game.paused) {
      card(g, '⏸ PAUSED', [
        { text: `${game.remaining} differences still hiding`, size: 27 },
        { text: 'Press P or RESUME to keep hunting.', color: '#c9b8e0' },
      ]);
    }
  } else if (game.screen === 'title') {
    drawTitle(g, game, now);
  } else if (game.screen === 'clear') {
    const info = game.clearInfo || { timeBonus: 0, cleanBonus: 0, hints: 0, misses: 0 };
    card(g, '🎉 SCENE CLEAR!', [
      { text: `${game.scene.name} — every difference found`, size: 26 },
      { text: `time bonus  +${info.timeBonus}`, color: GREEN },
      ...(info.cleanBonus ? [{ text: `flawless hunt  +${info.cleanBonus}`, color: GOLD }] : []),
      { text: `misses ${info.misses} · hints ${info.hints} · best streak ×${game.bestStreak}`, color: '#c9b8e0' },
      { text: `SCORE ${game.score}`, size: 34, color: GOLD, weight: 'bold' },
    ]);
  } else if (game.screen === 'over') {
    card(g, '⏰ TIME UP!', [
      { text: `${game.remaining} difference${game.remaining === 1 ? '' : 's'} stayed hidden in`, size: 26 },
      { text: game.scene.name, size: 26 },
      { text: `You found ${game.foundCount} of ${game.total}.`, color: '#c9b8e0' },
      { text: `SCORE ${game.score}`, size: 34, color: GOLD, weight: 'bold' },
    ], RED);
  } else if (game.screen === 'win') {
    card(g, '🏆 LANE MASTER!', [
      { text: 'All six scenes cleared — eagle eyes!', size: 27 },
      { text: `final scene time bonus +${game.clearInfo?.timeBonus ?? 0}`, color: GREEN },
      { text: `SCORE ${game.score}`, size: 38, color: GOLD, weight: 'bold' },
      { text: `best ${game.best}`, color: '#c9b8e0' },
    ]);
  }

  for (const btn of getButtons(game)) drawButton(g, btn, game, now);
}
