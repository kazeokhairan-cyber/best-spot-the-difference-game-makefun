// input.js — mouse and keyboard: panel clicks become panel coordinates,
// buttons and shortcut keys become game actions, sounds follow events.

import { PANEL_RECTS, getButtons } from './render.js';
import * as sfx from './audio.js';

export function attachInput(canvas, game) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * canvas.width,
      y: (event.clientY - rect.top) / rect.height * canvas.height,
    };
  }

  function pressButton(id) {
    sfx.playClick();
    if (id === 'start' || id === 'again') game.startCampaign();
    else if (id === 'daily') game.startDaily();
    else if (id === 'lens') game.lensOn = !game.lensOn;
    else if (id.startsWith('scene-')) {
      const index = Number(id.slice(6));
      if (index <= game.unlocked) { game.score = 0; game.startScene(index); }
    } else if (id === 'next') game.nextScene();
    else if (id === 'replay' || id === 'retry') game.startScene(game.sceneIndex);
    else if (id === 'menu') { game.screen = 'title'; game.paused = false; }
    else if (id === 'pause') game.togglePause();
    else if (id === 'restart') game.startScene(game.sceneIndex);
    else if (id === 'hint') doHint();
  }

  function doHint() {
    const result = game.useHint();
    if (result.kind === 'hint') sfx.playHint();
    return result;
  }

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toCanvas(event);
    for (const btn of getButtons(game)) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        pressButton(btn.id);
        return;
      }
    }
    if (game.screen !== 'play' || game.paused) return;
    PANEL_RECTS.forEach((rect, panel) => {
      if (x >= rect.x && x <= rect.x + rect.size && y >= rect.y && y <= rect.y + rect.size) {
        const px = (x - rect.x) / rect.size * 600;
        const py = (y - rect.y) / rect.size * 600;
        const result = game.clickPanel(px, py, panel);
        if (result.kind === 'find') {
          sfx.playFind(result.streak);
          if (game.screen === 'clear' || game.screen === 'win') sfx.playClear();
        } else if (result.kind === 'miss') sfx.playMiss();
      }
    });
  });

  // Twin magnifier follows the mouse over either panel; both panels
  // zoom the same spot so the two pictures compare up close.
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toCanvas(event);
    game.lens = null;
    for (const rect of PANEL_RECTS) {
      if (x >= rect.x && x <= rect.x + rect.size && y >= rect.y && y <= rect.y + rect.size) {
        game.lens = {
          x: (x - rect.x) / rect.size * 600,
          y: (y - rect.y) / rect.size * 600,
        };
      }
    }
  });
  canvas.addEventListener('pointerleave', () => { game.lens = null; });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'h') doHint();
    else if (key === 'l') game.lensOn = !game.lensOn;
    else if (key === 'p' || key === ' ') { event.preventDefault(); game.togglePause(); }
    else if (key === 'r' && game.screen === 'play') game.startScene(game.sceneIndex);
    else if (key === 'm') sfx.setMuted(!sfx.isMuted());
    else if (key === 'enter') {
      if (game.screen === 'title') game.startCampaign();
      else if (game.screen === 'clear') game.nextScene();
      else if (game.screen === 'over') game.startScene(game.sceneIndex);
      else if (game.screen === 'win') game.startCampaign();
    } else if (key === 'escape') { game.screen = 'title'; game.paused = false; }
  });

  return { pressButton, doHint };
}
