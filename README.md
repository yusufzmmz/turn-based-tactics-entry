# turn-based-tactics-entry

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/yusufzmmz/turn-based-tactics-entry/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/yusufzmmz/turn-based-tactics-entry/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Wrenwood Banner v2** — a turn-based tactics game of animal heroes holding a
woodland banner: **16 unit classes, 38 abilities, 16 enemy kinds, 3 bosses,
36 campaign missions in 3 acts, 6 modes** (Campaign, Skirmish, Daily Seed,
Endless Waves, Boss Rush, Puzzle Trials), 12 named pair combos, 24 camp
upgrades, 24 puzzle trials and 24 feats across 6 biomes and 4 weathers.

Pick any 6 of the 16 classes for your squad. Positioning is the game: forest
cover cuts hit chance by 25%, hills extend range and accuracy, bramble thorns
and ember vents punish careless feet, ice ruins your footing, rivers and
marsh hurt, shrines heal and must be seized, flanking adds damage, marked
prey takes +4 from every hit, named combos fire when partners stand together,
and every shot previews its hit %, damage, crit chance and *why* it might
miss before you commit. Rain, fog and gale wind change the plan. Initiative
turn order interleaves both sides; enemies plan by expected damage and cover
(snipers keep range, hounds and spiders hunt the back line, hexers curse,
the 3 bosses telegraph Thorn Nova, Root Cage and Ember Charge in red), and
6 orders — Overwatch, Brace, Shove, Focus, Guard, Sprint — combine with each
hero's signature ability. A danger toggle paints the enemy threat zone.

Played with mouse and keyboard (click tiles and foes; `1`–`7` ability and
orders, `D` danger zone, `Space` end turn, `Tab` inspect, arrows + `Enter`
cursor). Static files, no network, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Headless playtest (greedy hero bot vs the real enemy AI, all 36 missions and
6 modes): `node tools/playtest.mjs`. Hand-in bundle:
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=bnx8bqjv&utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
