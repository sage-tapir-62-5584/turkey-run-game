# Gobble Dash — A Turkey Escape

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?ref=75k23xv8)
[![make.fun rank](https://make.fun/badge/turkey-run-game-01/sage-tapir-62-5584/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard)
[![make.fun reward](https://make.fun/badge/turkey-run-game-01/sage-tapir-62-5584/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard)

A turkey escape game for the desktop browser, drawn entirely with Canvas 2D
shapes — a farm at dawn, a barn and a fence line ticking past, and one turkey
running for its life. No libraries, no network requests, no audio files: the
gobbles, chirps and fanfares are synthesised live with WebAudio.

## How to play

Thanksgiving is coming, and the farmer has plans for dinner. Run 1500 m down
the farm lane to the forest gate and escape — or get caught.

- **Jump:** **Space**, **↑**, **W**, or click/tap. Leap the fences, the glowing
  hot ovens and the hay bales.
- **Duck:** hold **↓** or **S**. The carving knife sweeps at neck height — duck
  under it.
- **Shuffle:** **←** / **→** (or **A** / **D**) to drift toward the corn.
- **Pickups:** corn is worth +10, pumpkins +25 — and every bite slows the
  farmer down a little.
- **The farmer:** he runs behind you the whole way. Every hit costs a heart
  *and* brings him closer; lose all three hearts, or let him catch up, and
  it's dinner time. Gaining distance pushes him back.
- **Levels:** every 18 seconds the farm gets faster and the obstacles come
  thicker.
- **Pause:** **P** or **Esc**. **M** mutes the sound.

Reach the forest gate at 1500 m and the turkey is free. The best score is kept
in the browser between visits.

## Play it

Serve `game/` locally (it is plain static files, nothing to build):

```
node serve.ts
```

then open <http://localhost:8080>. Or open `game/index.html` directly in
desktop Chrome.

## Screenshots

The four entry screenshots are real renders of the game's own code, staged
with `?shot=` and a fixed seed (`shots.json`):

| Shot | Scene |
| --- | --- |
| `1-title.jpg` | Title screen over the dawn farm |
| `2-play.jpg` | Mid-run: fences, oven, corn, HUD |
| `3-chase.jpg` | The farmer right behind the turkey |
| `4-caught.jpg` | Caught — the end screen |

`?seed=N` fixes the farm's pattern, so the same seed always stages the same
frame.

## Structure

- `game/` — the playable game: `index.html` plus ES modules under `game/src/`
  (`config.js`, `random.js`, `input.js`, `world.js`, `render.js`, `audio.js`,
  `shots.js`, `main.js`). No library, no network request.
- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `/output/dossier.json` with the
  vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
- `screenshots/` — the entry screenshots.
- `serve.ts` — a tiny static server for local play-testing.

## License

MIT — see `LICENSE`.
