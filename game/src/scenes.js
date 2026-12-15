// scenes.js — six original illustrated scenes, painted procedurally on
// canvas. Every scene is drawn twice: once plain (left panel) and once
// with its differences applied (right panel). `has(id)` asks whether a
// named difference is active in this panel, so each change is one small,
// readable branch inside the painting it belongs to.

// ---- tiny painting helpers -------------------------------------------------

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
function fill(g, color, x, y, w, h, r = 0) {
  g.fillStyle = color;
  if (r > 0) { rr(g, x, y, w, h, r); g.fill(); } else g.fillRect(x, y, w, h);
}
function disc(g, color, x, y, r) {
  g.fillStyle = color;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}
function ring(g, color, x, y, r, w = 4) {
  g.strokeStyle = color; g.lineWidth = w;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
}
function line(g, color, x1, y1, x2, y2, w = 4) {
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
function tri(g, color, x1, y1, x2, y2, x3, y3) {
  g.fillStyle = color;
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); g.fill();
}
function text(g, str, x, y, size, color, align = 'center', weight = 'bold') {
  g.fillStyle = color;
  g.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(str, x, y);
}
function sky(g, top, bottom) {
  const grad = g.createLinearGradient(0, 0, 0, 600);
  grad.addColorStop(0, top); grad.addColorStop(1, bottom);
  g.fillStyle = grad; g.fillRect(0, 0, 600, 600);
}
function stars(g, seed, count, color = 'rgba(255,244,214,0.85)') {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < count; i++) disc(g, color, rnd() * 600, rnd() * 300, 1.4 + rnd() * 1.8);
}
function cat(g, x, y, fur, bow) {
  disc(g, fur, x, y, 26);                       // body
  disc(g, fur, x, y - 30, 19);                  // head
  tri(g, fur, x - 17, y - 42, x - 6, y - 58, x - 2, y - 40);
  tri(g, fur, x + 17, y - 42, x + 6, y - 58, x + 2, y - 40);
  g.strokeStyle = fur; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x + 22, y + 14); g.quadraticCurveTo(x + 52, y + 6, x + 46, y - 26); g.stroke();
  disc(g, '#2b2135', x - 7, y - 32, 2.6); disc(g, '#2b2135', x + 7, y - 32, 2.6);
  tri(g, '#e88ca0', x - 3, y - 25, x + 3, y - 25, x, y - 21);
  if (bow) {
    tri(g, bow, x + 12, y - 52, x + 30, y - 60, x + 28, y - 42);
    tri(g, bow, x + 12, y - 52, x + 2, y - 64, x - 2, y - 46);
    disc(g, bow, x + 13, y - 52, 5);
  }
}
function lantern(g, x, y, color, pattern) {
  line(g, 'rgba(40,30,50,0.8)', x, y - 52, x, y - 26, 3);
  g.fillStyle = color;
  g.beginPath(); g.ellipse(x, y, 30, 27, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(90,40,20,0.35)'; g.lineWidth = 2;
  for (const dx of [-18, -9, 0, 9, 18]) {
    g.beginPath(); g.ellipse(x, y, Math.max(4, 30 - Math.abs(dx)), 27, 0, 0, Math.PI * 2); g.stroke();
  }
  if (pattern === 'dots') {
    for (const [dx, dy] of [[-13, -8], [0, 2], [13, -8], [-7, 12], [8, 12]]) disc(g, '#fff3d6', x + dx, y + dy, 4);
  } else if (pattern === 'stripes') {
    g.strokeStyle = '#fff3d6'; g.lineWidth = 5;
    for (const dy of [-12, 0, 12]) { g.beginPath(); g.moveTo(x - 27, y + dy); g.lineTo(x + 27, y + dy); g.stroke(); }
  }
  fill(g, '#7a4a21', x - 10, y - 31, 20, 7, 2);
  fill(g, '#7a4a21', x - 10, y + 24, 20, 7, 2);
  line(g, '#e8b34b', x, y + 31, x, y + 48, 3);
  disc(g, '#e8b34b', x, y + 51, 4);
}
function plantPot(g, x, y, pot, leaf, flowers) {
  tri(g, pot, x - 24, y, x + 24, y, x + 16, y + 42);
  tri(g, pot, x - 24, y, x + 24, y, x - 16, y + 42);
  fill(g, pot, x - 27, y - 8, 54, 12, 4);
  for (const [dx, dy, r] of [[-20, -26, 15], [0, -38, 18], [20, -26, 15], [-9, -16, 13], [11, -15, 13]]) {
    disc(g, leaf, x + dx, y + dy, r);
  }
  for (const [dx, dy, c] of flowers) { disc(g, c, x + dx, y + dy, 6); disc(g, '#ffe9a8', x + dx, y + dy, 2.4); }
}

// ---- scene 1: Mill & Crumb Bakery -------------------------------------------

function drawBakery(g, has) {
  sky(g, '#f7d9a8', '#f3b98a');
  disc(g, '#fff0c4', 528, 66, 34); disc(g, '#ffe49a', 528, 66, 44);
  fill(g, '#c96f4a', 0, 520, 600, 80);                       // street
  for (let i = 0; i < 8; i++) fill(g, 'rgba(255,255,255,0.14)', i * 78 + 12, 556, 44, 7, 3);
  fill(g, '#fdf3e0', 46, 120, 508, 404);                     // shop front
  fill(g, '#a8542f', 46, 120, 508, 18);
  // sign board with emblem
  fill(g, '#5b3a29', 66, 52, 330, 72, 12);
  fill(g, '#6e4630', 74, 60, 314, 56, 9);
  if (has('sign-moon')) {                                    // star instead of moon
    g.fillStyle = '#ffd166'; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 24;
      const px = 112 + Math.cos(a) * r, py = 88 + Math.sin(a) * r;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath(); g.fill();
  } else {
    disc(g, '#ffd166', 112, 88, 22); disc(g, '#6e4630', 122, 80, 19);
  }
  text(g, 'MILL & CRUMB', 268, 80, 34, '#ffe9bd');
  text(g, '· BAKERY ·', 268, 108, 17, '#f2c894');
  // awning stripes
  for (let i = 0; i < 9; i++) {
    g.fillStyle = i % 2 ? '#fdf3e0' : '#c94f43';
    g.beginPath();
    g.moveTo(60 + i * 54, 150); g.lineTo(114 + i * 54, 150);
    g.lineTo(104 + i * 54, 196); g.lineTo(70 + i * 54, 196); g.closePath(); g.fill();
    disc(g, i % 2 ? '#fdf3e0' : '#c94f43', 87 + i * 54, 196, 17);
  }
  // big window with shelves
  fill(g, '#7a4a21', 76, 216, 330, 262, 8);
  fill(g, '#ffe8c2', 88, 228, 306, 238);
  fill(g, '#b07a45', 88, 322, 306, 10); fill(g, '#b07a45', 88, 424, 306, 10);
  // clock on the window wall
  disc(g, '#fffaf0', 318, 208, 27); ring(g, '#7a4a21', 318, 208, 27, 5);
  const hourA = has('clock') ? 2.4 : -0.9, minA = has('clock') ? 0.4 : 1.9;
  line(g, '#5b3a29', 318, 208, 318 + Math.cos(hourA) * 14, 208 + Math.sin(hourA) * 14, 5);
  line(g, '#5b3a29', 318, 208, 318 + Math.cos(minA) * 20, 208 + Math.sin(minA) * 20, 3.5);
  disc(g, '#c94f43', 318, 208, 4);
  // jam jars on top shelf (extra jar is a difference)
  const jars = [[118, '#c94f43'], [158, '#e8a13a'], [198, '#8a5fb0']];
  if (has('extra-jar')) jars.push([252, '#4f9d69']);
  jars.push([300, '#d96c85'], [344, '#4f7fb0']);
  for (const [x, c] of jars) {
    fill(g, c, x - 15, 282, 30, 40, 6);
    fill(g, '#7a4a21', x - 16, 272, 32, 11, 4);
    fill(g, 'rgba(255,255,255,0.5)', x - 9, 290, 6, 22, 3);
  }
  // bread loaves middle shelf
  for (const x of [128, 196, 330]) {
    g.fillStyle = '#e0a458'; g.beginPath(); g.ellipse(x, 404, 34, 20, 0, 0, Math.PI * 2); g.fill();
    for (const dx of [-16, 0, 16]) line(g, '#b97c36', x + dx - 6, 392, x + dx + 6, 402, 4);
  }
  // cupcake (frosting colour is a difference)
  tri(g, '#7a4a21', 142, 400, 194, 400, 182, 424); tri(g, '#7a4a21', 142, 400, 168, 424, 182, 424);
  disc(g, has('cupcake') ? '#2fa8a0' : '#ef7fa5', 168, 392, 24);
  disc(g, has('cupcake') ? '#2fa8a0' : '#ef7fa5', 168, 374, 15);
  disc(g, '#c9184a', 168, 360, 7);
  // croissants bottom shelf
  for (const x of [130, 210, 300]) {
    g.strokeStyle = '#d98e3f'; g.lineWidth = 15; g.lineCap = 'round';
    g.beginPath(); g.arc(x, 462, 24, Math.PI * 0.15, Math.PI * 0.85, true); g.stroke();
    g.strokeStyle = '#b97c36'; g.lineWidth = 4;
    g.beginPath(); g.arc(x, 462, 24, Math.PI * 0.4, Math.PI * 0.6, true); g.stroke();
  }
  // hanging pretzels by the door (one vanishes)
  line(g, '#7a4a21', 430, 210, 552, 210, 5);
  const pretzel = (x, y) => {
    ring(g, '#c07a2e', x, y, 21, 10);
    line(g, '#c07a2e', x - 14, y + 14, x + 14, y - 8, 8);
    line(g, '#c07a2e', x + 14, y + 14, x - 14, y - 8, 8);
    for (const [dx, dy] of [[-10, -12], [8, -16], [0, 4]]) disc(g, '#fff3d6', x + dx, y + dy, 2.6);
  };
  pretzel(452, 248);
  if (!has('pretzel')) pretzel(492, 152 + 96);
  pretzel(532, 248);
  // door with wreath (berry colour is a difference)
  fill(g, '#4f7d5a', 448, 300, 92, 224, 8);
  fill(g, '#40684b', 460, 316, 68, 84, 6);
  disc(g, '#ffd166', 526, 424, 6);
  ring(g, '#2f6b3c', 514, 386, 0.1, 0); // anchor point kept honest
  g.strokeStyle = '#2f6b3c'; g.lineWidth = 13;
  g.beginPath(); g.arc(494, 356, 26, 0, Math.PI * 2); g.stroke();
  const berry = has('wreath') ? '#ffd166' : '#d64550';
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    disc(g, berry, 494 + Math.cos(a) * 26, 356 + Math.sin(a) * 26, 5);
  }
  text(g, 'OPEN', 494, 462, 20, '#ffe9bd');
  // cat on the step (bow colour is a difference)
  fill(g, '#b07a45', 388, 506, 150, 16, 4);
  cat(g, 438, 478, '#e8975a', has('cat-bow') ? '#4f7fb0' : '#d64550');
  plantPot(g, 96, 478, '#c96f4a', '#4f9d69', [[-14, -30, '#ef7fa5'], [12, -38, '#ffd166'], [2, -18, '#ef7fa5']]);
  plantPot(g, 560, 486, '#8a5fb0', '#3f8a58', [[-10, -34, '#fff3d6'], [14, -24, '#ef7fa5']]);
}

// ---- scene 2: Lantern Lane at Dusk ------------------------------------------

function drawLane(g, has) {
  sky(g, '#3b2d5c', '#8a5570');
  stars(g, 12345, 46);
  if (has('moon')) { disc(g, '#f7ead0', 522, 78, 27); disc(g, '#3b2d5c', 508, 70, 24); }
  else { disc(g, '#f7ead0', 522, 78, 27); disc(g, '#3b2d5c', 536, 70, 24); }
  fill(g, '#4a3a5e', 0, 500, 600, 100);
  for (let i = 0; i < 7; i++) fill(g, 'rgba(255,233,189,0.13)', i * 90 + 18, 540, 52, 8, 4);
  // left house with chimney smoke (one puff is a difference)
  fill(g, '#6e4a63', 24, 190, 196, 320);
  tri(g, '#3e2c4a', 8, 196, 120, 104, 232, 196);
  fill(g, '#54405e', 66, 116, 34, 62);
  disc(g, 'rgba(240,230,240,0.75)', 83, 96, 15);
  if (!has('smoke')) disc(g, 'rgba(240,230,240,0.55)', 92, 70, 19);
  disc(g, 'rgba(240,230,240,0.4)', 108, 44, 23);
  for (const [x, y] of [[58, 246], [140, 246], [58, 356], [140, 356]]) {
    fill(g, '#ffd98a', x, y, 52, 66, 5);
    line(g, '#6e4a63', x + 26, y, x + 26, y + 66, 5);
    line(g, '#6e4a63', x, y + 33, x + 52, y + 33, 5);
  }
  // middle house, window cat silhouette (missing is a difference)
  fill(g, '#7d5a4a', 236, 150, 180, 360);
  tri(g, '#46304e', 222, 156, 326, 72, 430, 156);
  fill(g, '#ffe3a3', 262, 168, 80, 92, 6);
  line(g, '#7d5a4a', 302, 168, 302, 260, 6);
  if (!has('window-cat')) {
    disc(g, '#33243f', 302, 238, 20); disc(g, '#33243f', 302, 212, 14);
    tri(g, '#33243f', 290, 202, 294, 188, 300, 200);
    tri(g, '#33243f', 314, 202, 310, 188, 304, 200);
    g.strokeStyle = '#33243f'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(320, 250); g.quadraticCurveTo(338, 238, 332, 216); g.stroke();
  }
  fill(g, '#ffe3a3', 360, 300, 44, 58, 5);
  // door with number (digit is a difference)
  fill(g, '#33566b', 292, 340, 80, 170, 8);
  disc(g, '#ffd166', 356, 432, 6);
  disc(g, '#f7ead0', 332, 392, 21);
  text(g, has('door-number') ? '9' : '7', 332, 394, 30, '#33566b');
  // right tea house + sign (arrow direction is a difference)
  fill(g, '#5c4a72', 432, 220, 152, 290);
  tri(g, '#372a4c', 420, 226, 508, 148, 596, 226);
  fill(g, '#ffd98a', 462, 330, 64, 76, 6);
  line(g, '#5c4a72', 494, 330, 494, 406, 5);
  fill(g, '#2e2138', 442, 228, 84, 48, 8);
  text(g, 'TEA', 474, 244, 24, '#ffe9bd');
  if (has('tea-sign')) { line(g, '#ffd166', 496, 264, 462, 264, 5); tri(g, '#ffd166', 462, 264, 476, 256, 476, 272); }
  else { line(g, '#ffd166', 452, 264, 492, 264, 5); tri(g, '#ffd166', 492, 264, 478, 256, 478, 272); }
  // string of lanterns across the lane (one colour is a difference)
  g.strokeStyle = 'rgba(30,20,40,0.9)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, 96); g.quadraticCurveTo(300, 168, 600, 84); g.stroke();
  lantern(g, 60, 140, '#ef7fa5');
  lantern(g, 148, 164, has('lantern') ? '#2fa8a0' : '#f49c4a');
  lantern(g, 240, 178, '#ffd166');
  lantern(g, 332, 180, '#c98ad9');
  lantern(g, 424, 166, '#ef7fa5');
  lantern(g, 512, 140, '#f49c4a');
  // bicycle with flower basket (flower colour is a difference)
  ring(g, '#241a30', 128, 492, 34, 6); ring(g, '#241a30', 236, 492, 34, 6);
  line(g, '#d64550', 128, 492, 178, 438, 7); line(g, '#d64550', 178, 438, 236, 492, 7);
  line(g, '#d64550', 178, 438, 168, 492, 7); line(g, '#d64550', 128, 492, 168, 492, 7);
  line(g, '#241a30', 164, 430, 196, 430, 8);
  line(g, '#241a30', 232, 492, 224, 428, 6); line(g, '#241a30', 208, 424, 242, 424, 7);
  fill(g, '#b07a45', 156, 448, 54, 36, 6);
  const bloom = has('basket') ? '#8a5fb0' : '#ef7fa5';
  for (const [dx, dy] of [[-16, -6], [0, -12], [16, -6], [-8, 2], [9, 2]]) {
    disc(g, bloom, 182 + dx, 452 + dy, 8); disc(g, '#ffe9a8', 182 + dx, 452 + dy, 3);
  }
  disc(g, '#4f9d69', 166, 446, 7); disc(g, '#4f9d69', 200, 446, 7);
  // plant pots along the lane (extra flower is a difference)
  const flowers = [[-14, -30, '#ef7fa5'], [12, -36, '#ffd166']];
  if (has('extra-flower')) flowers.push([2, -48, '#c98ad9']);
  plantPot(g, 394, 492, '#c96f4a', '#3f8a58', flowers);
  plantPot(g, 492, 500, '#33566b', '#4f9d69', [[-10, -32, '#ffd166'], [14, -26, '#ef7fa5']]);
  plantPot(g, 60, 500, '#7d5a4a', '#3f8a58', [[0, -36, '#c98ad9'], [-16, -24, '#ffd166']]);
}

// ---- scene 3: Harbor at First Light ------------------------------------------

function drawHarbor(g, has) {
  sky(g, '#f9c784', '#f7e3b8');
  disc(g, '#fff3cf', 300, 330, 52); disc(g, '#ffe9a8', 300, 330, 66);
  // clouds (one reshapes)
  const cloud = (x, y, s, color) => {
    disc(g, color, x, y, 26 * s); disc(g, color, x + 30 * s, y + 4 * s, 20 * s);
    disc(g, color, x - 30 * s, y + 6 * s, 18 * s); fill(g, color, x - 44 * s, y, 92 * s, 18 * s, 9 * s);
  };
  if (has('cloud')) { cloud(92, 76, 0.8, '#fff6e3'); disc(g, '#fff6e3', 132, 60, 16); }
  else cloud(92, 88, 1, '#fff6e3');
  cloud(430, 64, 0.85, '#ffedd0');
  cloud(210, 130, 0.7, '#fff6e3');
  // gulls (one flies off)
  const gull = (x, y, s) => {
    g.strokeStyle = '#5b4a5e'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.arc(x - 13 * s, y, 13 * s, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    g.beginPath(); g.arc(x + 13 * s, y, 13 * s, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  };
  gull(150, 180, 1); gull(330, 96, 0.8);
  if (!has('gull')) gull(424, 108, 1.1);
  gull(520, 210, 0.75);
  // sea
  fill(g, '#3f8a9d', 0, 352, 600, 248);
  fill(g, '#35798c', 0, 352, 600, 14);
  for (let i = 0; i < 26; i++) {
    const x = (i * 83) % 580 + 8, y = 386 + ((i * 47) % 150);
    line(g, 'rgba(255,255,255,0.35)', x, y, x + 30, y, 4);
  }
  for (let i = 0; i < 7; i++) fill(g, 'rgba(255,214,130,0.55)', 282 + (i % 3) * 14, 372 + i * 26, 34, 6, 3);
  // lighthouse on rocks (beam is a difference)
  tri(g, '#6e5a6e', 452, 360, 600, 360, 600, 300); tri(g, '#5c4a5e', 470, 360, 560, 292, 600, 360);
  if (!has('beam')) {
    g.fillStyle = 'rgba(255,233,168,0.4)';
    g.beginPath(); g.moveTo(516, 158); g.lineTo(330, 108); g.lineTo(344, 196); g.closePath(); g.fill();
  }
  for (let i = 0; i < 4; i++) fill(g, i % 2 ? '#fdf3e0' : '#d64550', 492 - i * 3, 176 + i * 34, 48 + i * 6, 34);
  fill(g, '#33566b', 486, 140, 60, 16, 4);
  fill(g, '#ffe9a8', 500, 116, 32, 26, 4);
  tri(g, '#33566b', 492, 118, 516, 92, 540, 118);
  disc(g, '#fff3cf', 516, 129, 8);
  fill(g, '#33566b', 506, 262, 20, 34, 8);
  // sailboat (stripe, pennant and name are differences)
  line(g, '#7a4a21', 198, 150, 198, 410, 7);
  tri(g, '#fdf3e0', 206, 170, 206, 392, 300, 392);
  tri(g, has('sail') ? '#2fa8a0' : '#d64550', 206, 252, 206, 318, 262, 318);
  tri(g, '#f2c894', 190, 186, 190, 392, 116, 392);
  if (has('flag')) fill(g, '#ffd166', 198, 104, 40, 26, 3);
  else tri(g, '#ffd166', 198, 104, 244, 118, 198, 132);
  g.fillStyle = '#8a4a2f';
  g.beginPath(); g.moveTo(96, 404); g.lineTo(316, 404); g.lineTo(282, 452); g.lineTo(132, 452); g.closePath(); g.fill();
  fill(g, '#6e3a24', 96, 404, 220, 12);
  text(g, has('boat-name') ? 'SS LUMEN' : 'SS LUNA', 206, 430, 24, '#ffe9bd');
  // small rowboat
  g.fillStyle = '#33566b';
  g.beginPath(); g.moveTo(356, 448); g.lineTo(466, 448); g.lineTo(442, 478); g.lineTo(378, 478); g.closePath(); g.fill();
  line(g, '#b07a45', 396, 440, 356, 486, 6);
  disc(g, '#ef7fa5', 424, 436, 12); disc(g, '#f2c29b', 424, 420, 9);
  // buoy (colour is a difference)
  disc(g, has('buoy') ? '#8a5fb0' : '#e86a3a', 118, 472, 24);
  fill(g, '#fdf3e0', 94, 464, 48, 13);
  disc(g, '#ffd166', 118, 442, 7);
  // dock, crates of fish (extra fish + moved anchor are differences)
  fill(g, '#8a5f3a', 0, 512, 600, 88);
  for (let i = 0; i < 8; i++) line(g, '#6e4a2a', i * 78, 512, i * 78, 600, 4);
  fill(g, '#a8743f', 402, 470, 104, 52, 4);
  line(g, '#7a5228', 402, 496, 506, 496, 5); line(g, '#7a5228', 454, 470, 454, 522, 5);
  const fish = (x, y, c) => {
    g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 20, 9, -0.3, 0, Math.PI * 2); g.fill();
    tri(g, c, x + 16, y - 4, x + 30, y - 14, x + 28, y + 4);
    disc(g, '#2b2135', x - 12, y - 3, 2.4);
  };
  fish(430, 466, '#9fc6d8'); fish(472, 460, '#7fb0c9');
  if (has('fish')) fish(452, 488, '#c9a86a');
  fill(g, '#a8743f', 66, 486, 76, 42, 4);
  line(g, '#7a5228', 66, 507, 142, 507, 5);
  disc(g, '#e86a3a', 88, 480, 13); disc(g, '#f49c4a', 116, 478, 13);
  const ax = has('anchor') ? 398 : 362;
  ring(g, '#4a4a5e', ax, 500, 11, 6);
  line(g, '#4a4a5e', ax, 511, ax, 556, 8);
  line(g, '#4a4a5e', ax - 20, 528, ax + 20, 528, 7);
  g.strokeStyle = '#4a4a5e'; g.lineWidth = 8; g.lineCap = 'round';
  g.beginPath(); g.arc(ax, 540, 26, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  tri(g, '#4a4a5e', ax - 34, 548, ax - 18, 536, ax - 16, 556);
  tri(g, '#4a4a5e', ax + 34, 548, ax + 18, 536, ax + 16, 556);
  // barrels and rope
  fill(g, '#7a5228', 540, 500, 44, 56, 8);
  line(g, '#5c3d1e', 540, 518, 584, 518, 5); line(g, '#5c3d1e', 540, 540, 584, 540, 5);
  ring(g, '#c9a86a', 246, 552, 24, 7); ring(g, '#b8934f', 246, 552, 14, 6);
}

// ---- scene 4: The Greenhouse Nook ---------------------------------------------

function drawGreenhouse(g, has) {
  sky(g, '#cfe8c9', '#eef6da');
  // glass panes
  g.strokeStyle = 'rgba(90,140,110,0.45)'; g.lineWidth = 5;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 150, 0); g.lineTo(i * 150, 600); g.stroke(); }
  for (let i = 0; i <= 3; i++) { g.beginPath(); g.moveTo(0, i * 170); g.lineTo(600, i * 170); g.stroke(); }
  disc(g, '#fff3cf', 76, 70, 30);
  fill(g, '#8a6a45', 0, 528, 600, 72);
  for (let i = 0; i < 8; i++) line(g, '#6e522f', i * 78, 528, i * 78, 600, 4);
  // roof vent (open is a difference)
  if (has('vent')) {
    g.save(); g.translate(522, 226); g.rotate(-0.5);
    fill(g, 'rgba(190,230,220,0.85)', -46, -8, 92, 64, 4);
    g.strokeStyle = '#5a8c6e'; g.lineWidth = 5; rr(g, -46, -8, 92, 64, 4); g.stroke();
    g.restore();
  } else {
    fill(g, 'rgba(190,230,220,0.55)', 476, 226, 92, 64, 4);
    g.strokeStyle = '#5a8c6e'; g.lineWidth = 5; rr(g, 476, 226, 92, 64, 4); g.stroke();
  }
  // hanging ferns (pot colour is a difference)
  const hanging = (x, y, pot) => {
    line(g, '#5a8c6e', x, 0, x, y - 30, 3);
    for (const [dx, dy] of [[-26, 6], [-12, 20], [0, 26], [12, 20], [26, 6]]) {
      g.strokeStyle = '#3f8a58'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + dx, y + dy, x + dx * 1.3, y + dy + 26); g.stroke();
    }
    tri(g, pot, x - 26, y - 22, x + 26, y - 22, x + 17, y + 14);
    tri(g, pot, x - 26, y - 22, x + 26, y - 22, x - 17, y + 14);
    fill(g, pot, x - 29, y - 30, 58, 12, 4);
  };
  hanging(120, 128, '#c96f4a');
  hanging(482, 132, has('fern-pot') ? '#8a5fb0' : '#c96f4a');
  hanging(316, 96, '#33566b');
  // bees (extra bee is a difference)
  const bee = (x, y) => {
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.beginPath(); g.ellipse(x - 4, y - 13, 12, 6, -0.6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x + 8, y - 13, 12, 6, 0.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2c14e'; g.beginPath(); g.ellipse(x, y, 17, 12, 0, 0, Math.PI * 2); g.fill();
    fill(g, '#3a2c1c', x - 8, y - 11, 6, 22); fill(g, '#3a2c1c', x + 3, y - 12, 6, 24);
    disc(g, '#3a2c1c', x + 15, y - 3, 2.4);
  };
  bee(196, 150);
  if (has('bee')) bee(252, 118);
  bee(420, 196);
  // butterfly (wing colour is a difference)
  const wing = has('butterfly') ? '#ef7fa5' : '#7a6fd0';
  g.fillStyle = wing;
  g.beginPath(); g.ellipse(316, 134, 20, 13, -0.7, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(348, 134, 20, 13, 0.7, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(318, 158, 15, 10, 0.6, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(346, 158, 15, 10, -0.6, 0, Math.PI * 2); g.fill();
  line(g, '#33243f', 332, 128, 332, 166, 6);
  disc(g, '#fff3d6', 312, 130, 4); disc(g, '#fff3d6', 352, 130, 4);
  // sunflowers (heart colour is a difference)
  const sunflower = (x, y, heart) => {
    line(g, '#3f8a58', x, y + 30, x, 520, 8);
    g.fillStyle = '#4f9d69';
    g.beginPath(); g.ellipse(x - 24, y + 90, 26, 12, -0.6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x + 24, y + 130, 26, 12, 0.6, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      g.fillStyle = '#f6b73c';
      g.beginPath();
      g.ellipse(x + Math.cos(a) * 34, y + Math.sin(a) * 34, 17, 9, a, 0, Math.PI * 2);
      g.fill();
    }
    disc(g, heart, x, y, 27);
    for (const [dx, dy] of [[-12, -8], [0, -14], [12, -8], [-8, 6], [8, 6], [0, 14]]) disc(g, 'rgba(0,0,0,0.25)', x + dx, y + dy, 3.4);
  };
  sunflower(138, 198, has('sunflower') ? '#c94f43' : '#6e4520');
  sunflower(238, 262, '#6e4520');
  // tomato vine on a trellis (extra tomato is a difference)
  for (const x of [196, 248]) line(g, '#8a6a45', x, 320, x, 520, 6);
  line(g, '#8a6a45', 184, 360, 262, 360, 5); line(g, '#8a6a45', 184, 440, 262, 440, 5);
  g.strokeStyle = '#3f8a58'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(222, 520); g.quadraticCurveTo(196, 430, 222, 340); g.stroke();
  for (const [x, y] of [[200, 400], [244, 420], [206, 472], [240, 340]]) disc(g, '#4f9d69', x, y, 17);
  const tomato = (x, y) => { disc(g, '#d64550', x, y, 15); disc(g, 'rgba(255,255,255,0.55)', x - 5, y - 6, 4.5); tri(g, '#3f8a58', x - 8, y - 14, x + 8, y - 14, x, y - 6); };
  tomato(222, 382); tomato(198, 448); tomato(248, 478);
  if (has('tomato')) tomato(246, 382);
  // fern sign (leaf emblem is a difference)
  fill(g, '#7a5228', 296, 330, 10, 90);
  fill(g, '#fdf3e0', 238, 268, 128, 68, 10);
  g.strokeStyle = '#7a5228'; g.lineWidth = 4; rr(g, 238, 268, 128, 68, 10); g.stroke();
  text(g, 'FERNS', 318, 302, 30, '#3f6b45');
  if (!has('fern-sign')) {
    g.fillStyle = '#4f9d69';
    g.beginPath(); g.ellipse(262, 302, 10, 17, 0.5, 0, Math.PI * 2); g.fill();
    line(g, '#2f6b3c', 256, 316, 268, 288, 3);
  }
  // mushrooms (spot pattern is a difference)
  const mushroom = (x, y, spots) => {
    fill(g, '#fdf3e0', x - 11, y, 22, 34, 6);
    g.fillStyle = '#c94f43';
    g.beginPath(); g.arc(x, y + 4, 32, Math.PI, 0); g.closePath(); g.fill();
    for (const [dx, dy] of spots) disc(g, '#fff3d6', x + dx, y + dy, 5);
  };
  mushroom(424, 402, has('mushroom') ? [[-18, -6], [16, -16], [2, -2]] : [[-14, -16], [12, -8], [0, -24]]);
  mushroom(478, 440, [[-10, -14], [12, -18]]);
  mushroom(382, 452, [[0, -18], [-14, -6]]);
  // potted herbs row
  plantPot(g, 330, 478, '#c96f4a', '#4f9d69', [[-12, -30, '#ef7fa5'], [12, -26, '#ffd166']]);
  plantPot(g, 84, 430, '#33566b', '#3f8a58', [[0, -34, '#c98ad9']]);
  plantPot(g, 548, 420, '#8a5fb0', '#4f9d69', [[-10, -28, '#fff3d6'], [12, -34, '#ef7fa5']]);
  // watering can (position is a difference)
  const cx = has('can') ? 512 : 474;
  fill(g, '#2fa8a0', cx - 30, 472, 60, 44, 10);
  line(g, '#23837c', cx - 28, 486, cx - 62, 462, 11);
  disc(g, '#23837c', cx - 66, 460, 11);
  g.strokeStyle = '#23837c'; g.lineWidth = 7;
  g.beginPath(); g.arc(cx + 34, 494, 20, -Math.PI / 2, Math.PI / 2); g.stroke();
  line(g, '#23837c', cx - 16, 472, cx - 16, 452, 7); line(g, '#23837c', cx + 16, 472, cx + 16, 452, 7);
  line(g, '#23837c', cx - 16, 452, cx + 16, 452, 7);
  // snail (missing is a difference)
  if (!has('snail')) {
    g.fillStyle = '#a8c686';
    g.beginPath(); g.ellipse(112, 530, 34, 13, 0, 0, Math.PI * 2); g.fill();
    disc(g, '#e8a13a', 100, 512, 24);
    g.strokeStyle = '#b97c36'; g.lineWidth = 4;
    g.beginPath(); g.arc(100, 512, 15, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(100, 512, 7, 0, Math.PI * 2); g.stroke();
    line(g, '#a8c686', 140, 522, 150, 500, 5); line(g, '#a8c686', 132, 522, 136, 498, 5);
    disc(g, '#33243f', 151, 498, 4); disc(g, '#33243f', 137, 496, 4);
  }
}

// ---- scene 5: Night Market Row ------------------------------------------------

function drawMarket(g, has) {
  sky(g, '#241a3d', '#4a2d52');
  stars(g, 777, 60);
  disc(g, '#f7ead0', 556, 52, 20); disc(g, '#241a3d', 568, 46, 17);
  fill(g, '#3a2a44', 0, 512, 600, 88);
  for (let i = 0; i < 7; i++) fill(g, 'rgba(255,214,130,0.12)', i * 90 + 14, 548, 54, 8, 4);
  // rooftops; a cat sits on the left one (missing is a difference)
  tri(g, '#2e2138', -10, 230, 110, 140, 230, 230);
  fill(g, '#46304e', 14, 230, 192, 282);
  tri(g, '#2e2138', 380, 240, 500, 156, 620, 240);
  fill(g, '#54405e', 404, 240, 182, 272);
  if (!has('roof-cat')) cat(g, 112, 196, '#e8975a', null);
  for (const [x, y] of [[44, 280], [128, 280], [44, 384], [436, 300], [516, 300]]) {
    fill(g, '#ffd98a', x, y, 46, 58, 5);
    line(g, '#46304e', x + 23, y, x + 23, y + 58, 4);
  }
  // banner with stars (one star is a difference)
  g.strokeStyle = 'rgba(20,14,30,0.9)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(120, 60); g.quadraticCurveTo(300, 104, 480, 56); g.stroke();
  fill(g, '#c94f43', 222, 66, 160, 46, 8);
  text(g, 'NOODLES', 302, 90, 27, '#ffe9bd');
  const star = (x, y, r, c) => {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath(); g.fill();
  };
  star(238, 78, 9, '#ffd166');
  if (!has('banner')) star(366, 78, 9, '#ffd166');
  // string lights (one bulb colour is a difference)
  g.strokeStyle = 'rgba(20,14,30,0.9)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, 120); g.quadraticCurveTo(300, 196, 600, 112); g.stroke();
  const bulbColors = ['#ffd166', '#ef7fa5', '#7fd0c9', '#ffd166', '#c98ad9', '#ef7fa5', '#ffd166', '#7fd0c9', '#ffd166'];
  bulbColors.forEach((c, i) => {
    const t = i / (bulbColors.length - 1);
    const x = 36 + t * 528;
    const y = 124 + Math.sin(t * Math.PI) * 44;
    const color = i === 2 && has('bulb') ? '#d64550' : c;
    line(g, '#241a30', x, y - 14, x, y - 4, 3);
    disc(g, color, x, y + 6, 11);
    disc(g, 'rgba(255,255,255,0.65)', x - 4, y + 2, 3.4);
  });
  // kite top-right (extra tail bow is a difference)
  tri(g, '#ef7fa5', 522, 58, 556, 92, 522, 126); tri(g, '#ffd166', 522, 58, 488, 92, 522, 126);
  line(g, '#f7ead0', 522, 126, 506, 196, 2.5);
  const bow = (x, y, c) => { tri(g, c, x, y, x - 12, y - 7, x - 12, y + 7); tri(g, c, x, y, x + 12, y - 7, x + 12, y + 7); };
  bow(518, 146, '#7fd0c9'); bow(512, 172, '#ef7fa5');
  if (has('kite')) bow(506, 198, '#ffd166');
  // left stall: jars (one lid is a difference) and fruit (kind is a difference)
  fill(g, '#7a4a21', 36, 420, 220, 14);
  fill(g, '#5c3a29', 48, 434, 14, 80); fill(g, '#5c3a29', 230, 434, 14, 80);
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i % 2 ? '#fdf3e0' : '#2fa8a0';
    g.beginPath();
    g.moveTo(28 + i * 40, 300); g.lineTo(68 + i * 40, 300);
    g.lineTo(62 + i * 40, 332); g.lineTo(34 + i * 40, 332); g.closePath(); g.fill();
    disc(g, i % 2 ? '#fdf3e0' : '#2fa8a0', 48 + i * 40, 332, 13);
  }
  const jar = (x, c, lid) => {
    fill(g, c, x - 17, 352, 34, 52, 8);
    if (lid) fill(g, '#7a4a21', x - 18, 340, 36, 13, 4);
    fill(g, 'rgba(255,255,255,0.45)', x - 10, 362, 7, 30, 3);
  };
  jar(92, '#d96c85', !has('jar-lid'));
  jar(146, '#e8a13a', true);
  jar(200, '#8a5fb0', true);
  // fruit pyramid
  const fruitColor = has('fruit') ? '#d64550' : '#f49c4a';
  for (const [x, y] of [[118, 404], [158, 404], [198, 404], [138, 378], [178, 378], [158, 352]]) {
    disc(g, fruitColor, x, y, 19);
    disc(g, 'rgba(255,255,255,0.5)', x - 6, y - 7, 5);
    g.fillStyle = '#3f8a58';
    g.beginPath(); g.ellipse(x + 8, y - 19, 9, 4.5, 0.6, 0, Math.PI * 2); g.fill();
  }
  fill(g, '#a8743f', 92, 416, 132, 12, 4);
  // middle: mask stand (eye colour is a difference), lantern (pattern too)
  lantern(g, 432, 196, '#f49c4a', has('lantern-pattern') ? 'stripes' : 'dots');
  lantern(g, 300, 238, '#ef7fa5', 'dots');
  line(g, '#7a4a21', 352, 380, 352, 512, 7);
  g.fillStyle = '#f2e3c9';
  g.beginPath(); g.ellipse(352, 332, 34, 44, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#c94f43'; g.lineWidth = 5;
  g.beginPath(); g.ellipse(352, 332, 34, 44, 0, 0, Math.PI * 2); g.stroke();
  disc(g, has('mask') ? '#2fa8a0' : '#33243f', 338, 324, 7);
  disc(g, has('mask') ? '#2fa8a0' : '#33243f', 366, 324, 7);
  g.strokeStyle = '#c94f43'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.arc(352, 344, 15, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  disc(g, '#ef7fa5', 326, 344, 7); disc(g, '#ef7fa5', 378, 344, 7);
  tri(g, '#ffd166', 352, 282, 340, 300, 364, 300);
  // price tag (digit is a difference)
  fill(g, '#fdf3e0', 404, 408, 56, 44, 6);
  disc(g, '#c94f43', 416, 420, 4);
  text(g, has('price') ? '8' : '5', 434, 434, 30, '#c94f43');
  // drum (height is a difference)
  const drumTop = has('drum') ? 424 : 448;
  fill(g, '#c94f43', 468, drumTop, 68, 512 - drumTop, 8);
  g.fillStyle = '#f2e3c9';
  g.beginPath(); g.ellipse(502, drumTop, 34, 11, 0, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 4; i++) {
    line(g, '#f2e3c9', 474 + i * 18, drumTop + 8, 483 + i * 18, 504, 3.5);
    line(g, '#f2e3c9', 483 + i * 18, drumTop + 8, 474 + i * 18, 504, 3.5);
  }
  line(g, '#b07a45', 462, 404, 492, 440, 6); disc(g, '#b07a45', 460, 402, 7);
  line(g, '#b07a45', 548, 398, 520, 438, 6); disc(g, '#b07a45', 550, 396, 7);
  // stools (one slides) and noodle bowls with steam
  const stool = (x) => {
    fill(g, '#2fa8a0', x - 26, 500, 52, 13, 5);
    line(g, '#23837c', x - 18, 513, x - 22, 548, 7);
    line(g, '#23837c', x + 18, 513, x + 22, 548, 7);
  };
  stool(has('stool') ? 282 : 242);
  stool(352);
  const bowl = (x, y) => {
    g.fillStyle = '#33566b';
    g.beginPath(); g.arc(x, y, 26, 0, Math.PI); g.closePath(); g.fill();
    g.fillStyle = '#f2c14e';
    g.beginPath(); g.ellipse(x, y, 26, 8, 0, 0, Math.PI * 2); g.fill();
    disc(g, '#d64550', x - 8, y - 2, 5); disc(g, '#4f9d69', x + 9, y - 2, 5);
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 3.5; g.lineCap = 'round';
    for (const dx of [-10, 6]) {
      g.beginPath(); g.moveTo(x + dx, y - 14);
      g.quadraticCurveTo(x + dx - 6, y - 28, x + dx + 2, y - 40); g.stroke();
    }
  };
  bowl(300, 478); bowl(420, 492);
  fill(g, '#7a4a21', 262, 500, 196, 12);
}

// ---- scene 6: Observatory Hill --------------------------------------------------

function drawObservatory(g, has) {
  sky(g, '#141b38', '#2c3a63');
  stars(g, 4242, 90);
  // constellation (one star fades)
  const con = [[96, 84], [152, 118], [196, 78], [238, 128], [286, 96]];
  g.strokeStyle = 'rgba(190,210,255,0.55)'; g.lineWidth = 2.5;
  g.beginPath();
  con.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.stroke();
  con.forEach(([x, y], i) => {
    if (i === 1 && has('star')) return;
    disc(g, '#fff3cf', x, y, 6);
    line(g, '#fff3cf', x - 11, y, x + 11, y, 2.5);
    line(g, '#fff3cf', x, y - 11, x, y + 11, 2.5);
  });
  // ringed planet (ring colour) and a small moon (extra is a difference)
  disc(g, '#e8a1b8', 482, 138, 34);
  disc(g, 'rgba(255,255,255,0.35)', 468, 124, 11);
  g.strokeStyle = has('planet-ring') ? '#7fd0c9' : '#ffd166'; g.lineWidth = 8;
  g.beginPath(); g.ellipse(482, 146, 58, 16, -0.28, 0, Math.PI * 2); g.stroke();
  disc(g, '#f7ead0', 330, 70, 17); disc(g, '#141b38', 340, 64, 14);
  if (has('extra-moon')) { disc(g, '#d9e4f5', 382, 92, 12); disc(g, '#b9c8e0', 378, 88, 3); disc(g, '#b9c8e0', 387, 97, 2.4); }
  // hill and dome building
  g.fillStyle = '#22304f';
  g.beginPath(); g.ellipse(300, 640, 420, 150, 0, Math.PI, 0); g.fill();
  fill(g, '#3d4a6e', 176, 360, 248, 170);
  g.fillStyle = '#5a6a94';
  g.beginPath(); g.arc(300, 362, 128, Math.PI, 0); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(20,27,56,0.5)'; g.lineWidth = 4;
  for (const dx of [-80, -40, 0, 40, 80]) {
    g.beginPath(); g.moveTo(300 + dx, 362);
    g.quadraticCurveTo(300 + dx * 0.7, 280, 300, 236); g.stroke();
  }
  // telescope through the dome slit (tilt is a difference)
  const tilt = has('telescope') ? -0.95 : -0.62;
  g.save(); g.translate(302, 332); g.rotate(tilt);
  fill(g, '#c9a86a', -16, -150, 32, 150, 8);
  fill(g, '#8a6a35', -20, -158, 40, 22, 6);
  fill(g, '#33566b', -12, -60, 24, 18);
  disc(g, '#bfe3f0', 0, -150, 11);
  g.restore();
  line(g, '#8a6a35', 302, 340, 262, 430, 9);
  line(g, '#8a6a35', 302, 340, 342, 430, 9);
  line(g, '#8a6a35', 302, 340, 302, 436, 9);
  disc(g, '#c9a86a', 302, 338, 13);
  // window with curtain (length is a difference)
  fill(g, '#ffe3a3', 36, 120, 72, 150, 8);
  line(g, '#3d4a6e', 72, 120, 72, 270, 6);
  const curtainH = has('curtain') ? 150 : 104;
  fill(g, '#c94f43', 36, 120, 26, curtainH, 6);
  fill(g, '#c94f43', 82, 120, 26, curtainH, 6);
  for (let i = 0; i < 4; i++) line(g, 'rgba(0,0,0,0.18)', 43 + i * 6, 126, 43 + i * 6, 114 + curtainH, 3);
  // owl on a branch (eyes are a difference)
  g.strokeStyle = '#4a3826'; g.lineWidth = 12; g.lineCap = 'round';
  g.beginPath(); g.moveTo(30, 356); g.quadraticCurveTo(112, 338, 196, 352); g.stroke();
  g.fillStyle = '#8a6a4a';
  g.beginPath(); g.ellipse(112, 302, 34, 42, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8d9bd';
  g.beginPath(); g.ellipse(112, 316, 22, 28, 0, 0, Math.PI * 2); g.fill();
  tri(g, '#8a6a4a', 84, 272, 92, 248, 104, 268);
  tri(g, '#8a6a4a', 140, 272, 132, 248, 120, 268);
  if (has('owl')) {
    g.strokeStyle = '#33243f'; g.lineWidth = 4;
    g.beginPath(); g.arc(98, 292, 9, Math.PI * 0.1, Math.PI * 0.9); g.stroke();
    g.beginPath(); g.arc(126, 292, 9, Math.PI * 0.1, Math.PI * 0.9); g.stroke();
  } else {
    disc(g, '#fffaf0', 98, 292, 11); disc(g, '#fffaf0', 126, 292, 11);
    disc(g, '#33243f', 98, 292, 5.5); disc(g, '#33243f', 126, 292, 5.5);
  }
  tri(g, '#e8a13a', 106, 304, 118, 304, 112, 314);
  for (const dx of [-14, 0, 14]) line(g, '#c9a86a', 112 + dx, 348, 112 + dx, 360, 5);
  // star chart board (line shape is a difference)
  fill(g, '#22304f', 466, 262, 112, 140, 8);
  g.strokeStyle = '#8a9ac0'; g.lineWidth = 4; rr(g, 466, 262, 112, 140, 8); g.stroke();
  for (const [x, y] of [[492, 292], [522, 282], [552, 306], [500, 344], [546, 366]]) disc(g, '#fff3cf', x, y, 4);
  g.strokeStyle = '#7fd0c9'; g.lineWidth = 4; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(484, 372);
  if (has('chart')) { g.lineTo(512, 316); g.lineTo(530, 352); g.lineTo(560, 300); }
  else { g.lineTo(508, 330); g.lineTo(534, 338); g.lineTo(560, 300); }
  g.stroke();
  text(g, 'CHART', 522, 386, 16, '#b9c8e0');
  // armchair with cushion (stripe pattern is a difference)
  fill(g, '#5c4a72', 196, 392, 112, 96, 18);
  fill(g, '#4a3a5e', 182, 430, 34, 74, 14);
  fill(g, '#4a3a5e', 288, 430, 34, 74, 14);
  fill(g, '#c94f43', 222, 406, 60, 52, 10);
  if (has('cushion')) {
    for (const dx of [-18, 0, 18]) line(g, '#ffd166', 252 + dx, 410, 252 + dx, 454, 6);
  } else {
    for (const dy of [-14, 0, 14]) line(g, '#ffd166', 226, 432 + dy, 278, 432 + dy, 6);
  }
  line(g, '#33243f', 210, 504, 204, 532, 8); line(g, '#33243f', 294, 504, 300, 532, 8);
  // bookshelf (one spine colour is a difference)
  fill(g, '#4a3826', 380, 430, 150, 14);
  const spines = ['#c94f43', '#2fa8a0', '#e8a13a', '#8a5fb0', '#4f7fb0', '#d96c85'];
  spines.forEach((c, i) => {
    const color = i === 2 && has('book') ? '#4f9d69' : c;
    fill(g, color, 388 + i * 24, 374 + (i % 3) * 6, 20, 56 - (i % 3) * 6, 3);
    fill(g, 'rgba(255,255,255,0.6)', 392 + i * 24, 386 + (i % 3) * 6, 12, 4);
  });
  // candles (extra flame) and mug (steam is a difference)
  const candle = (x, h, lit) => {
    fill(g, '#f2e3c9', x - 10, 536 - h, 20, h, 4);
    if (lit) {
      g.fillStyle = '#ffb347';
      g.beginPath(); g.ellipse(x, 528 - h, 7, 13, 0, 0, Math.PI * 2); g.fill();
      disc(g, '#fff3cf', x, 532 - h, 4);
    }
  };
  candle(178, 44, true);
  candle(202, 62, true);
  candle(226, 36, has('candles'));
  fill(g, '#7a5228', 156, 536, 96, 10, 4);
  fill(g, '#2fa8a0', 322, 506, 40, 36, 7);
  g.strokeStyle = '#23837c'; g.lineWidth = 6;
  g.beginPath(); g.arc(366, 524, 13, -Math.PI / 2, Math.PI / 2); g.stroke();
  if (!has('steam')) {
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 4; g.lineCap = 'round';
    for (const dx of [-8, 8]) {
      g.beginPath(); g.moveTo(342 + dx, 496);
      g.quadraticCurveTo(336 + dx, 480, 344 + dx, 466); g.stroke();
    }
  }
  // globe (continent shape is a difference)
  disc(g, '#4f7fb0', 502, 522, 40);
  g.fillStyle = '#4f9d69';
  g.beginPath(); g.ellipse(484, 504, 17, 12, 0.5, 0, Math.PI * 2); g.fill();
  if (has('globe')) {
    g.beginPath(); g.ellipse(524, 540, 20, 13, -0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(500, 522, 10, 16, 0.2, 0, Math.PI * 2); g.fill();
  } else {
    g.beginPath(); g.ellipse(518, 528, 13, 18, 0.3, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = '#c9a86a'; g.lineWidth = 5;
  g.beginPath(); g.arc(502, 522, 47, Math.PI * 0.6, Math.PI * 1.75); g.stroke();
  line(g, '#8a6a35', 502, 566, 502, 584, 8);
  fill(g, '#8a6a35', 472, 582, 60, 9, 4);
  // pine silhouettes
  for (const [x, s] of [[52, 1], [560, 0.8], [428, 0.65]]) {
    tri(g, '#1a2440', x - 26 * s, 560, x, 470 * s + 60, x + 26 * s, 560);
    tri(g, '#1a2440', x - 20 * s, 520, x, 448 * s + 60, x + 20 * s, 520);
  }
}

const PAINTERS = {
  bakery: drawBakery,
  lane: drawLane,
  harbor: drawHarbor,
  greenhouse: drawGreenhouse,
  market: drawMarket,
  observatory: drawObservatory,
};

// Paint one 600x600 panel of a scene. `active` is the set of difference
// ids applied in this panel (empty for the left, all for the right).
export function paintScene(g, sceneId, active) {
  const painter = PAINTERS[sceneId];
  if (!painter) return;
  g.save();
  g.beginPath(); g.rect(0, 0, 600, 600); g.clip();
  painter(g, (id) => active.has(id));
  g.restore();
}
