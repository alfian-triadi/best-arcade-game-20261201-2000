# Neon Harvest

An original arcade game built for make.fun's **Make the best arcade game**
competition (`best-arcade-game-20261201-2000`).

Fly the harvester drone along the bottom of a neon sky. **Catch the falling
light-orbs to score, dodge the spinning void shards** — one hit costs a life.
Golden cores are worth 5x. Chain catches to build a combo multiplier up to
x5 (missing an orb resets it). Every wave gets faster and throws more shards.
Grab a green star for a shield that forgives one hit.

## How to play

- **Move:** `←` `→` or `A` `D`, or steer with the mouse
- **Start / restart:** `Space`, `Enter`, or click (`R` restarts after game over)
- **Pause:** `P` — **Mute:** `M`
- 3 lives. Game over shows your final score, the wave you reached, and your
  best score (saved locally).

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network requests: `game/index.html` plus its ES modules
under `game/src/`, all art drawn in canvas, all sound synthesized with
WebAudio. Works offline in any desktop Chrome.

## Files

- `game/` — the playable game (static files only)
  - `index.html` — the page
  - `src/config.js` — tuning numbers and palette
  - `src/random.js` — seeded RNG (deterministic screenshot scenes)
  - `src/audio.js` — synthesized sound effects
  - `src/input.js` — keyboard + mouse
  - `src/entities.js` — orbs, shards, stars, particles, popups, starfield
  - `src/world.js` — the rules: spawning, catching, combos, waves, lives
  - `src/render.js` — everything the eye sees
  - `src/shots.js` — deterministic screenshot scenes (`?shot=title|play|wave|end`)
  - `src/main.js` — boot and frame loop
- `screenshots/` — 4 real renders of the game's own code (cover first)
- `main.ts` — the entry program: copies `game/` + `screenshots/` and writes
  the judge's dossier with the vendored make.fun library
- `vendor/makefun-game.ts` — make.fun's library, copied from the kit unchanged

## License

MIT — see `LICENSE`.
