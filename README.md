# 🏮 Lantern Row — The Twin Night Markets

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Vallneedmoney/spot-difference-lantern-row-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Vallneedmoney/spot-difference-lantern-row-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

[![make.fun bounty](https://img.shields.io/badge/make.fun-spot%20the%20difference-e84855)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![License: MIT](https://img.shields.io/badge/license-MIT-2ec4b6.svg)](LICENSE)
[![Status: playable](https://img.shields.io/badge/status-playable%20offline-ffc94d.svg)](game/index.html)

Twin sisters Mei and Lin run identical night-market stalls on Lantern Row.
Every night, Lin sneaks over and moves a few things. Spot what she changed
before the market closes!

## The game

- **5 nights, 45 differences** — Lantern Row (5) → Spice & Silk (7) →
  Dumpling Alley (9) → Kite & Toy Corner (11) → Firework Finale (13).
- **100 drawn elements per panel** — lanterns, steamers, lucky cats, kites,
  masks, teapots, drums and more, all procedural canvas art, zero image files.
- **Semantic differences** hidden among lookalikes: things vanish, appear,
  change colour, turn around, grow/shrink, tilt, or swap with a cousin.
- **Big remaining counter**, found pips, streak scoring with bonus points,
  a timer bar with countdown, and wrong-click penalties (−5s, −60 pts).
- **Hints that behave**: 3 charges, 12s cooldown, −150 pts, and the hint
  glows a whole quarter of the stall — never the exact spot.
- Ring-burst find feedback with markers on **both** stalls, WebAudio chimes,
  star ratings, accuracy and time bonuses per night, scene-progress map.
- Mouse (click either stall) + keyboard: `H` hint, `P` pause, `R` restart,
  `1`–`5` jump between unlocked nights.

## Run it

Static and fully offline — no network, no libraries, no build step:

```sh
# any static server, or just open game/index.html
python3 -m http.server --directory game
```

`main.ts` (Node ≥ 22.18) copies `game/` + `screenshots/` to `/output` and
writes the make.fun `dossier.json` via the vendored `vendor/makefun-game.ts`.

## Source layout

| File | Job |
| --- | --- |
| `game/src/palette-night-market.js` | The five stalls, their colours and difficulty |
| `game/src/draw-elements.js` | Every market object, drawn procedurally |
| `game/src/scene-builder.js` | Seeded stall layout + the twin's sneaky changes |
| `game/src/hunt-state.js` | Score, streak, timer, hints, scene flow |
| `game/src/render-market-and-hud.js` | Twin stalls, HUD, counter, buttons, overlays |
| `game/src/feedback-and-audio.js` | Ring bursts, markers, hint glow, chimes |
| `game/src/input-and-keys.js` | Clicks on either stall + keyboard shortcuts |
| `game/src/main.js` | Boot, frame loop, screenshot staging, autopilot hook |

Entry for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
MIT licensed.
