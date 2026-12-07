[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/competitions/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Hendr1010/sawah-cup-entry/rank.svg)](https://make.fun/competitions/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Hendr1010/sawah-cup-entry/reward.svg)](https://make.fun/competitions/best-soccer-game-20261207-1600)

# Sawah Cup — Paddy Field Derby

A complete 5v5 soccer game on a bright paddy-field pitch, built for the
[make.fun best soccer game bounty](https://make.fun/competitions/best-soccer-game-20261207-1600).

PADI FC (red) take on LAUT FC (blue) in a 3:00 derby under the village sun.
Pass, sprint, shoot — and hear the crowd roar when the ball crosses the line.

## How to play

Open `game/index.html` in desktop Chrome (any static server works, no network needed)
and press **Enter** to kick off.

- **WASD / Arrows** — move the ringed player
- **X** — pass to the best-placed teammate (leads their run)
- **Space** — shoot at goal (the ball rises, with a shadow)
- **Click** — shoot toward the clicked spot
- **Shift** — sprint (drains the stamina bar, it refills when you ease off)
- **Q** — switch to the teammate nearest the ball
- **P** — pause, **R** — play again after full time

The match ends at 00:00 with a full-time whistle and the result on screen.

## What's inside

- `game/index.html` — page shell: canvas plus the control list.
- `game/src/config.js` — pitch size, the two squads, match rules.
- `game/src/pitch.js` — mowed stripes, markings, goals with nets, ad boards, crowd stands.
- `game/src/ball.js` — ball physics, lifted shots, goals, goal kicks, kickoff resets.
- `game/src/players.js` — 5v5 squads, formation spots, the controlled player, AI brains.
- `game/src/match.js` — title / play / goal / full-time state machine, the 3:00 clock.
- `game/src/input.js` — keyboard and mouse.
- `game/src/audio.js` — whistle, kick thump and crowd, all synthesized with WebAudio.
- `game/src/render.js` — players with readable kits and numbers, ball, scoreboard, banners.
- `game/src/main.js` — the game loop; `?scene=play|goal|fulltime` jumps to a real game state.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` and writes `dossier.json`.

## Screenshots

- `1-play.jpg` — mid-match: PADI FC 1–0 LAUT FC, 02:14, Rian #10 on the ball.
- `2-start.jpg` — title screen with the teams and controls.
- `3-goal.jpg` — GOAL! PADI FC 2–0, confetti and the crowd on its feet.
- `4-fulltime.jpg` — FULL TIME: PADI FC win the Sawah Cup 2–1.

All four are real renders of this game's own code, taken in a desktop browser.
