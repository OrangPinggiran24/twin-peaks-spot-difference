# Twin Peaks — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Two near-identical pictures, a handful of sneaky differences. Click each
difference in either panel before the clock runs out. Wrong clicks cost
5 seconds; three hints per level pulse around a hiding difference.

Five procedurally painted scenes (Sunny Garden, Harbour Morning, Winter
Village, Star Voyage, Rainy Lane), seeded so every level is reproducible,
with more — and subtler — differences as levels rise: recolours, removals,
resizes, flips and moves across 20 hand-drawn canvas object painters.

## Play

Serve the folder and open the game:

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static server. No build step, no
network, no assets — everything is drawn in code. Keys: `H` hint,
`R` restart, `Space` continue.

## Layout

- `game/index.html` — shell
- `game/src/main.js` — game state, HUD, input, sound
- `game/src/scenes.js` — themes, seeded scene generation, differences
- `game/src/painters.js` — the 20 object painters
- `game/src/random.js` — deterministic RNG
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes the dossier)
