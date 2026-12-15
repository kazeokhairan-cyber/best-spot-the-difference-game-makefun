# Twin Lantern Lane — best spot the difference game

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kazeokhairan-cyber/best-spot-the-difference-game-makefun/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kazeokhairan-cyber/best-spot-the-difference-game-makefun/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game built for the [make.fun](https://make.fun/?ref=zp9afeqs&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) best-spot-the-difference-game bounty ($100 in USDC).

**Twin Lantern Lane:** two near-identical illustrated pictures side by side — click every change hiding between them. Six original scenes painted entirely in code (a bakery, a lantern-lit lane at dusk, a harbor at dawn, a greenhouse, a night market and an observatory hill), rising from 7 to 12 differences each with the clock shrinking as you go. Differences mix missing objects, colour swaps, moved items, extra items, pattern changes and altered signs. Hovering either picture raises the **twin magnifier**: a 2x lens zooming the same spot on both panels at once, so tiny changes compare up close (toggle with **L**). Finds pop with a thick numbered ring, particle burst and a rising pluck that climbs with your streak; misclicks cost 5 seconds and shake the panel; the hint pulses a neighbourhood at the cost of 8 seconds and a 12-second cooldown. A giant counter always shows how many differences remain, the timer bar reddens under pressure, and clearing a scene banks a time bonus (plus a flawless-hunt bonus). Each scene awards up to three stars for a clean hunt, a **daily challenge** picks today's scene against a shorter clock, and progress, stars, unlocks and best score persist between visits.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/` is plain static files. Click either picture to mark a difference. Keys: **H** hint, **L** lens, **P**/Space pause, **R** restart scene, **M** mute, **Enter** start/next, **Esc** menu. All art is drawn in code on canvas and all sounds are synthesized with the Web Audio API.

## Layout

- `game/index.html` — the page, one canvas
- `game/src/differences.js` — the campaign: six scenes, every difference placed and labelled
- `game/src/scenes.js` — the six procedural paintings, each drawn plain and with its changes
- `game/src/state.js` — hunt rules: timer, streaks, hints, penalties, scoring, stars, daily challenge, unlocks
- `game/src/render.js` — slim header counter, timer bar, twin magnifier lens, numbered found rings, hint pulse, cards and buttons
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized sounds, no audio files
- `game/src/main.js` — bootstrap, frame loop, screenshot staging (`?shot=cover|harbor|market|observatory|clear|title`)
- `main.ts` — the make.fun hand-in program (copies `game/` + `screenshots/` to `/output`, writes `dossier.json`)
