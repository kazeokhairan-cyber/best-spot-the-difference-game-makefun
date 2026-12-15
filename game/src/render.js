// render.js — everything painted around the two panels: a slim header
// with the huge remaining counter, the twin magnifier lens that zooms
// the same spot on BOTH panels, numbered found rings, hint pulse,
// footer buttons and the title / clear / game-over cards. Panels are
// as large as the 1280x800 frame allows so the hunt reads at a glance.

import { SCENES } from './differences.js';
import { paintScene } from './scenes.js';
import { HINT_COOLDOWN } from './state.js';

export const VIEW = { w: 1280, h: 800 };
export const PANEL_RECTS = [
  { x: 10, y: 88, size: 624 },
  { x: 646, y: 88, size: 624 },
];
const SCALE = PANEL_RECTS[0].size / 600;

const INK = '#f7ead0';
const GOLD = '#ffd166';
const GREEN = '#2ee66b';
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
function circle(g, x, y, r, color, width) {
  g.strokeStyle = color; g.lineWidth = width;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
}

// Clickable rectangles for the current screen; input.js hit-tests these.
export function getButtons(game) {
  const buttons = [];
  if (game.screen === 'play') {
    buttons.push({ id: 'hint', x: 10, y: 724, w: 172, h: 62, label: 'HINT  (H)' });
    buttons.push({ id: 'pause', x: 194, y: 724, w: 158, h: 62, label: game.paused ? 'RESUME (P)' : 'PAUSE  (P)' });
    buttons.push({ id: 'restart', x: 364, y: 724, w: 186, h: 62, label: 'RESTART (R)' });
    buttons.push({ id: 'lens', x: 562, y: 724, w: 150, h: 62, label: game.lensOn ? 'LENS: ON' : 'LENS (L)' });
    buttons.push({ id: 'menu', x: 724, y: 724, w: 124, h: 62, label: 'MENU' });
  } else if (game.screen === 'title') {
    buttons.push({ id: 'start', x: 330, y: 492, w: 300, h: 64, label: 'START THE HUNT' });
    buttons.push({ id: 'daily', x: 650, y: 492, w: 300, h: 64, label: '📅 DAILY CHALLENGE' });
    SCENES.forEach((scene, i) => {
      buttons.push({
        id: `scene-${i}`, x: 250 + i * 132, y: 596, w: 120, h: 66,
        label: `${i + 1}`, sub: ['Bakery', 'Lantern', 'Harbor', 'Greenhouse', 'Market', 'Observatory'][i],
        locked: i > game.unlocked,
        stars: game.stars ? game.stars[i] || 0 : 0,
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
  if (['start', 'next', 'retry', 'again'].includes(btn.id)) { bg = '#c94f43'; edge = GOLD; }
  if (btn.id === 'daily') { bg = '#1f6f5b'; edge = '#5fd6a8'; }
  if (btn.id === 'lens' && game.lensOn) { bg = '#7a5228'; edge = GOLD; }
  if (btn.id === 'hint') {
    const wait = game.hintReadyAt - game.elapsed;
    if (wait > 0 && game.screen === 'play') { bg = '#2c2138'; fg = '#9a8ab0'; }
    else { bg = '#7a5228'; edge = GOLD; }
  }
  if (btn.locked) { bg = '#241a30'; fg = '#6e5a80'; edge = '#3a2d52'; }
  fill(g, bg, btn.x, btn.y, btn.w, btn.h, 14);
  g.strokeStyle = edge; g.lineWidth = 3; rr(g, btn.x, btn.y, btn.w, btn.h, 14); g.stroke();
  if (btn.sub) {
    text(g, btn.locked ? '🔒' : btn.label, btn.x + btn.w / 2, btn.y + 18, 24, fg);
    text(g, btn.sub, btn.x + btn.w / 2, btn.y + 40, 15, fg);
    if (!btn.locked) {
      const stars = '★'.repeat(btn.stars) + '☆'.repeat(3 - btn.stars);
      text(g, stars, btn.x + btn.w / 2, btn.y + 57, 14, btn.stars ? GOLD : '#6e5a80');
    }
  } else if (btn.id === 'hint' && game.screen === 'play' && game.hintReadyAt > game.elapsed) {
    const wait = Math.ceil(game.hintReadyAt - game.elapsed);
    text(g, `HINT IN ${wait}s`, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, 23, fg);
  } else {
    text(g, btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, btn.h > 56 ? 26 : 22, fg);
  }
  if (btn.id === 'hint' && game.screen === 'play') {
    const frac = Math.max(0, Math.min(1, 1 - (game.hintReadyAt - game.elapsed) / HINT_COOLDOWN));
    fill(g, GOLD, btn.x + 10, btn.y + btn.h - 9, (btn.w - 20) * frac, 4, 2);
  }
}

function drawHeader(g, game, now) {
  text(g, '🏮 Twin Lantern Lane', 14, 24, 27, INK, 'left');
  const dailyTag = game.daily ? '📅 DAILY · ' : '';
  text(g, `${dailyTag}${game.scene.place} — ${game.scene.name}`, 14, 54, 20, '#c9b8e0', 'left', 'normal');
  const diffColor = ['#5fd68b', '#a8d65f', '#ffd166', '#f49c4a', '#ff8a5c', '#ff6b6b'][game.scene.level - 1];
  text(g, game.scene.difficulty, 14, 70, 14, diffColor, 'left');
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i < game.scene.level ? diffColor : '#3a2d52';
    g.beginPath(); g.arc(104 + i * 17, 70, 5, 0, Math.PI * 2); g.fill();
  }
  // The counter the whole game is about: how many differences remain.
  const pulse = game.remaining <= 2 && game.screen === 'play' ? 1 + Math.sin(now * 6) * 0.04 : 1;
  g.save();
  g.translate(640, 40); g.scale(pulse, pulse);
  fill(g, '#c94f43', -170, -37, 340, 74, 20);
  g.strokeStyle = GOLD; g.lineWidth = 5; rr(g, -170, -37, 340, 74, 20); g.stroke();
  text(g, `${game.remaining} LEFT`, -38, 1, 54, '#fff6e3');
  text(g, `found ${game.foundCount}/${game.total}`, 108, -12, 20, '#ffd9c9');
  text(g, 'differences', 108, 14, 16, '#ffd9c9', 'center', 'normal');
  g.restore();
  text(g, `SCORE ${game.score}`, 1266, 22, 30, GOLD, 'right');
  const streakText = game.streak >= 2 ? `🔥 streak ×${game.streak}` : `best ${game.best}`;
  text(g, streakText, 1266, 50, 21, game.streak >= 2 ? '#ffb347' : '#c9b8e0', 'right', 'normal');
  fill(g, '#2c2138', 1066, 66, 200, 10, 5);
  if (game.streak > 0) fill(g, '#ffb347', 1066, 66, 200 * Math.min(game.streak, 6) / 6, 10, 5);
  text(g, 'COMBO', 1058, 72, 13, '#9a8ab0', 'right');
  // Timer bar: full width under the header, drains and reddens.
  const frac = Math.max(0, game.timeLeft / game.scene.time);
  fill(g, '#2c2138', 0, 79, VIEW.w, 9);
  const urgent = game.timeLeft <= 20 && game.screen === 'play';
  const barColor = urgent ? (Math.sin(now * 8) > 0 ? RED : '#c9184a') : frac < 0.4 ? '#f49c4a' : GREEN;
  if (frac > 0) fill(g, barColor, 0, 79, VIEW.w * frac, 9);
  const secs = Math.ceil(game.timeLeft);
  fill(g, 'rgba(25,20,35,0.85)', 596, 76, 88, 15, 7);
  text(g, `⏱ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 640, 84, 15, '#fff6e3');
}

// Warm grade + vignette so both panels feel rich and carry one style.
function gradePanel(g, x, y, size) {
  const warm = g.createLinearGradient(x, y, x, y + size);
  warm.addColorStop(0, 'rgba(255,190,100,0.10)');
  warm.addColorStop(0.55, 'rgba(255,190,100,0)');
  warm.addColorStop(1, 'rgba(30,16,70,0.16)');
  g.fillStyle = warm; g.fillRect(x, y, size, size);
  const vig = g.createRadialGradient(x + size / 2, y + size / 2, size * 0.42, x + size / 2, y + size / 2, size * 0.74);
  vig.addColorStop(0, 'rgba(10,6,20,0)');
  vig.addColorStop(1, 'rgba(10,6,20,0.30)');
  g.fillStyle = vig; g.fillRect(x, y, size, size);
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
    g.save();
    rr(g, x, rect.y, rect.size, rect.size, 16); g.clip();
    gradePanel(g, x, rect.y, rect.size);
    g.restore();
    g.strokeStyle = panel === 0 ? '#8a74b8' : GOLD;
    g.lineWidth = 5; rr(g, x, rect.y, rect.size, rect.size, 16); g.stroke();
    fill(g, 'rgba(25,20,35,0.85)', x + 12, rect.y + 12, panel === 0 ? 112 : 146, 34, 10);
    text(g, panel === 0 ? 'ORIGINAL' : 'SPOT IT HERE', x + (panel === 0 ? 68 : 85), rect.y + 30, 17, INK);
    drawMarkers(g, game, rect, x, now);
    drawTwinLens(g, game, rect, x, panel, allIds);
  });
}

// The twin magnifier: hovering either panel zooms the SAME spot on both
// panels at 2x, so tiny changes can be compared side by side up close.
function drawTwinLens(g, game, rect, ox, panel, allIds) {
  if (!game.lensOn || !game.lens || game.screen !== 'play' || game.paused) return;
  const R = 98, Z = 2;
  const cx = Math.max(ox + R - 14, Math.min(ox + rect.size - R + 14, ox + game.lens.x * SCALE));
  const cy = Math.max(rect.y + R - 14, Math.min(rect.y + rect.size - R + 14, rect.y + game.lens.y * SCALE));
  g.save();
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.clip();
  g.translate(cx, cy); g.scale(SCALE * Z, SCALE * Z); g.translate(-game.lens.x, -game.lens.y);
  paintScene(g, game.scene.id, panel === 0 ? new Set() : allIds);
  g.restore();
  // Found rings stay visible inside the zoom.
  for (const diff of game.scene.differences) {
    if (!game.found.has(diff.id)) continue;
    const px = cx + (diff.x - game.lens.x) * SCALE * Z;
    const py = cy + (diff.y - game.lens.y) * SCALE * Z;
    if (Math.hypot(px - cx, py - cy) < R - 8) {
      circle(g, px, py, 34, 'rgba(20,14,30,0.55)', 11);
      circle(g, px, py, 34, '#ffffff', 7);
      circle(g, px, py, 34, GREEN, 5);
    }
  }
  // Handle, rim and badge.
  g.strokeStyle = '#5a3d1e'; g.lineWidth = 17; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx + R * 0.72, cy + R * 0.72);
  g.lineTo(cx + R * 0.72 + 40, cy + R * 0.72 + 40);
  g.stroke();
  circle(g, cx, cy, R, 'rgba(20,14,30,0.6)', 13);
  circle(g, cx, cy, R, GOLD, 8);
  circle(g, cx, cy, R - 7, 'rgba(255,255,255,0.85)', 2);
  g.fillStyle = '#fff6e3';
  g.beginPath(); g.arc(cx, cy, 4, 0, Math.PI * 2); g.fill();
  fill(g, '#c94f43', cx - 30, cy - R - 16, 60, 30, 15);
  g.strokeStyle = GOLD; g.lineWidth = 3; rr(g, cx - 30, cy - R - 16, 60, 30, 15); g.stroke();
  text(g, '🔍 2×', cx, cy - R - 1, 18, '#fff6e3');
}

function drawMarkers(g, game, rect, ox, now) {
  const toPx = (v) => v * SCALE;
  const order = [...game.found];
  // Found rings on BOTH panels: dark halo, white, neon — plus a numbered
  // badge in find order, so progress reads even in a thumbnail.
  for (const diff of game.scene.differences) {
    if (!game.found.has(diff.id)) continue;
    const cx = ox + toPx(diff.x), cy = rect.y + toPx(diff.y);
    const fresh = game.flash && game.flash.kind === 'find' &&
      Math.hypot(game.flash.x - diff.x, game.flash.y - diff.y) < 1;
    const age = fresh ? game.elapsed - game.flash.at : 9;
    const pop = age < 0.35 ? 1 + Math.sin(age / 0.35 * Math.PI) * 0.4 : 1;
    const r = 37 * pop;
    circle(g, cx, cy, r, 'rgba(20,14,30,0.55)', 14);
    circle(g, cx, cy, r, '#ffffff', 10);
    circle(g, cx, cy, r, GREEN, 7);
    const bx = cx + r * 0.78, by = cy - r * 0.78;
    g.fillStyle = GOLD;
    g.beginPath(); g.arc(bx, by, 16, 0, Math.PI * 2); g.fill();
    circle(g, bx, by, 16, '#5a3d1e', 3);
    text(g, `${order.indexOf(diff.id) + 1}`, bx, by + 1, 20, '#3a2408');
  }
  // Particle burst where the latest find landed.
  for (const burst of game.bursts) {
    const age = game.elapsed - burst.at;
    const cx = ox + toPx(burst.x), cy = rect.y + toPx(burst.y);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + age * 2;
      const dist = 16 + age * 100;
      g.fillStyle = i % 2 ? GOLD : GREEN;
      g.globalAlpha = Math.max(0, 1 - age / 0.9);
      g.beginPath();
      g.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 5.5 - age * 3.5, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  // Hint pulse: a breathing ring around the neighbourhood, both panels.
  if (game.hintTarget && game.screen === 'play') {
    const cx = ox + toPx(game.hintTarget.x), cy = rect.y + toPx(game.hintTarget.y);
    const breathe = 84 + Math.sin(now * 7) * 14;
    g.strokeStyle = 'rgba(20,14,30,0.5)'; g.lineWidth = 10;
    g.setLineDash([16, 11]); g.lineDashOffset = -now * 40;
    g.beginPath(); g.arc(cx, cy, breathe, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = GOLD; g.lineWidth = 6;
    g.beginPath(); g.arc(cx, cy, breathe, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    fill(g, GOLD, cx - 17, cy - breathe - 34, 34, 34, 17);
    text(g, '?', cx, cy - breathe - 16, 26, '#3a2408');
  }
  // Misclick X and floating points.
  if (game.flash && game.elapsed - game.flash.at < 0.8) {
    const age = game.elapsed - game.flash.at;
    const panelIndex = PANEL_RECTS.indexOf(rect);
    if (game.flash.kind === 'miss' && game.flash.panel === panelIndex) {
      const cx = ox + toPx(game.flash.x), cy = rect.y + toPx(game.flash.y);
      g.strokeStyle = RED; g.lineWidth = 9; g.lineCap = 'round';
      g.globalAlpha = 1 - age / 0.8;
      g.beginPath();
      g.moveTo(cx - 20, cy - 20); g.lineTo(cx + 20, cy + 20);
      g.moveTo(cx + 20, cy - 20); g.lineTo(cx - 20, cy + 20);
      g.stroke();
      text(g, '−5s', cx, cy - 44 - age * 30, 28, RED);
      g.globalAlpha = 1;
    }
    if (game.flash.kind === 'find' && game.flash.panel === panelIndex) {
      const cx = ox + toPx(game.flash.x), cy = rect.y + toPx(game.flash.y);
      g.globalAlpha = 1 - age / 0.8;
      g.font = "bold 36px Georgia, 'Times New Roman', serif";
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.strokeStyle = 'rgba(25,20,35,0.9)'; g.lineWidth = 7; g.lineJoin = 'round';
      g.strokeText(`+${game.flash.points}`, cx + 40, cy - 40 - age * 40);
      g.fillStyle = GOLD;
      g.fillText(`+${game.flash.points}`, cx + 40, cy - 40 - age * 40);
      g.globalAlpha = 1;
    }
  }
}

function drawFooter(g, game) {
  // Found pips, big enough to count at a glance.
  const total = game.total;
  for (let i = 0; i < total; i++) {
    const x = 884 + i * (total > 9 ? 33 : 40), y = 755;
    g.fillStyle = i < game.foundCount ? GREEN : '#3a2d52';
    g.beginPath(); g.arc(x, y, 15, 0, Math.PI * 2); g.fill();
    if (i < game.foundCount) text(g, '✓', x, y + 1, 19, '#14240f');
    else { g.strokeStyle = '#6e5a94'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 15, 0, Math.PI * 2); g.stroke(); }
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
  text(g, '🏮 TWIN LANTERN LANE 🏮', 640, 118, 62, GOLD);
  text(g, 'Spot the Difference', 640, 176, 40, INK);
  text(g, 'Two near-identical pictures. Click every change you can find —', 640, 236, 25, '#e8dcf5', 'center', 'normal');
  text(g, 'missing things, swapped colours, moved objects, sneaky signs.', 640, 272, 25, '#e8dcf5', 'center', 'normal');
  text(g, '🔍 hover = twin magnifier zooms both panels at once', 640, 322, 25, GOLD);
  text(g, '✓ find = points + streak    ✗ miss = −5 seconds    ? hint = −8 seconds', 640, 364, 24, '#ffd9c9');
  text(g, 'Six scenes, EASY to EXPERT, 7 to 12 differences each, earn ★★★ per scene.', 640, 406, 24, '#c9b8e0', 'center', 'normal');
  text(g, `Best score ${game.best}   ·   keys: H hint · L lens · P pause · R restart`, 640, 446, 22, '#9a8ab0', 'center', 'normal');
  text(g, 'or jump into a scene you have unlocked:', 640, 580, 20, '#9a8ab0', 'center', 'normal');
}

export function draw(g, game, now) {
  const grad = g.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#2a1e47'); grad.addColorStop(1, '#191423');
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
    const info = game.clearInfo || { timeBonus: 0, cleanBonus: 0, hints: 0, misses: 0, stars: 1 };
    card(g, '🎉 SCENE CLEAR!', [
      { text: `${'★'.repeat(info.stars)}${'☆'.repeat(3 - info.stars)}`, size: 44, color: GOLD },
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
