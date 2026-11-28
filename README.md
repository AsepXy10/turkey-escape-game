[![competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/AsepXy10/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/AsepXy10/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — Thanksgiving Breakout

A complete, original turkey escape game for the
[make.fun](https://make.fun/bounty/turkey-run-game-01) bounty
"Make the best turkey escape game" ($250 USDC, 20 places paid).

Tom the turkey is on the run on Thanksgiving morning. The farmer is right
behind him, the brick oven is lit, and the carving knives are flying.
Jump the hay bales, slide under the drooping branches, time the oven's
flame jets, grab the corn — and reach the forest gate, 1000 m away, to
escape.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). No build step, no network, no dependencies.

- **Space / ↑ / W / click** — jump (press again mid-air for a double jump)
- **↓ / S** — slide under low branches
- **← / →** — ease off / push the pace
- **P** — pause, **R** — restart

Three feathers are three lives: every stumble lets the farmer close in.
Reach 1000 m and Tom is free.

## What's inside

- `game/` — the game as static files: canvas 2D, seeded world, synthesized
  WebAudio sounds (gobble, flap, chime, thud, fanfare)
- `game/src/` — `config.js` (tuning), `random.js` (seeded RNG),
  `world.js` (seeded course builder), `input.js`, `audio.js`,
  `render.js` (all art drawn in code), `shots.js` (screenshot poses),
  `main.js` (game loop)
- `screenshots/` — 4 screenshots, rendered from the game's own code:
  title, mid-run, the farmer closing in, and the escape
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` (run with
  `MAKEFUN_OUTPUT_DIR=out node main.ts`)
- `shots.json` — the four screenshot poses (`?shot=title|play|chase|escaped`)

The course is a pure function of seed `20261128`: the same farm, the same
oven, the same knives, every run — so the screenshots and the dossier are
reproducible.

## License

MIT — see [LICENSE](LICENSE).
