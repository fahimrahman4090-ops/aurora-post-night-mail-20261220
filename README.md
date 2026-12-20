# aurora-post-night-mail-20261220

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/fahimrahman4090-ops/aurora-post-night-mail-20261220/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/fahimrahman4090-ops/aurora-post-night-mail-20261220/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**Aurora Post — Night Mail Run.** A complete flight game in a little
red-and-cream seaplane, playable offline in a desktop browser with
keyboard, mouse or touch: deliver the night mail across **8 fjord
harbours** (Emberwick to Aurora Crown) under the aurora, along **24
charted mail routes** on a branching chart (calm / rich / perilous),
past **8 lighthouse-keeper wardens** — a storm-guardian boss at the end
of every leg, from Old Tam of the Lantern to THE AURORA POSTMASTER —
collecting **24 postmarks**, fitting **18 stacking upgrades** bought
with stamps at the dockside hangar, on 3 difficulties (Cadet / Captain /
Ace of the Aurora), then looping the endless **Polar Night**, harder and
richer each time. Thread glowing mail rings for combo, ride aurora
updrafts, dodge icebergs, sea stacks, storm cells and gulls, mind hull,
fuel and boost, barrel-roll through warden orbs, and flare the wardens'
lanterns dark.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand-in program (copies `game/` and `screenshots/` out and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Keys: **arrows / WASD** steer, **SHIFT** boost, **SPACE / J** fire
flares, **B / K** barrel roll, **CTRL / L** brake, **1–3** choose route
or hangar card, **P** pause, **M** mute. Holding the pointer steers
toward it. Best score is saved in `localStorage`. No build step, no
network requests, no external assets — every file the game loads lives
under `game/`, all art is drawn in code on canvas, and every sound is
generated with WebAudio.

## Layout

- `game/index.html` — the page; `game/src/data.js` — all 8 harbours,
  24 routes, 8 wardens, 24 postmarks, 18 upgrades, 3 difficulties
- `game/src/engine.js` — run state and the flight simulation (rings,
  hazards, aurora updrafts, combo, wardens, hangar offers, endless loop)
- `game/src/render.js` — every screen (title, mail chart, flight, boss,
  hangar, victory, defeat) drawn on one canvas
- `game/src/audio.js` — WebAudio engine hum, chimes, bells and drones
- `game/src/main.js` — flow, input, sound cues, deterministic `?shot=`
  scenes (`flight`, `boss`, `title`, `chart`) played forward by autopilot
- `game/src/style.css` — the page frame
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in and its library
- `screenshots/` — 4 real renders of the game (flight, boss, title, chart)

---

<sub>Entered on [make.fun](https://make.fun/?ref=578mvb1t&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
