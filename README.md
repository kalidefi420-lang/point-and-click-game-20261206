# The Last Lamp of Kalapana

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kalidefi420-lang/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kalidefi420-lang/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure game. You are Nia, apprentice keeper of a cliff
lighthouse. A storm is coming at dusk and the great lamp is dark — relight it
before the storm hits. An entry for make.fun's "Make the best point and click
game" bounty ($100, 50 places; closes Dec 7 2026, 23:30 Tehran).

## The game

Three painted scenes (keeper's cottage, cliff path, lamp room), all art drawn
in code — no external assets, no network. Mouse + keyboard (Tab cycles
hotspots, Enter/Space uses, Esc opens the menu). WebAudio synth blips only.

The chain: get the brass key from old keeper Maro → open the cupboard for
lamp oil → reach the flint in the cliff-path crevice with the hooked pole →
gather pine resin and the soft cloth to mend the cracked lens → pour the oil
→ strike the flint and light the lamp. Maro remembers what you did (5
dialogue states), 3 hidden moon shells reward exploring, and there are two
honest lose paths (a ruined wick, the storm arriving). Wrong items are
refused with a reason — nothing is solved by combining everything with
everything. Score = 1000 − moves − time + 120 per moon shell.

## How to play

```text
node serve.ts            # serves game/ on http://localhost:8080
```

Open `game/index.html` in desktop Chrome. Click hotspots (gold diamonds),
click an inventory item to hold it, then click a hotspot to use it there.

## Files

- `main.ts` — hands the game in via the kit's `buildDossier`
- `game/` — the playable game (static files, ES modules, no network)
- `screenshots/` — 4 real renders of the game's own code
- `vendor/makefun-game.ts` — the kit's copy, unchanged
