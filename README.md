# turn-based-tactics-entry

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/yusufzmmz/turn-based-tactics-entry/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/yusufzmmz/turn-based-tactics-entry/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Wrenwood Banner** — a turn-based tactics game of animal heroes holding a
woodland banner: **10 unit classes, 24 abilities, 8 enemy kinds, 12 campaign
missions, 4 modes** (Campaign, Skirmish, Daily Seed, Endless Waves), 12 camp
upgrades and a boss finale against the Hollow Stag.

Positioning is the game: forest cover cuts hit chance by 25%, hills extend
range and accuracy, rivers and marsh hurt, shrines heal and must be seized,
flanking adds damage, and every shot previews its hit %, damage, crit chance
and *why* it might miss before you commit. Initiative turn order interleaves
both sides, enemies plan by expected damage and cover (snipers keep range,
hounds hunt the back line, the boss telegraphs its Thorn Nova), and orders —
Overwatch, Brace, Shove, Focus — combine with each hero's signature ability.

Played with mouse and keyboard (click tiles and foes; `1`–`5` orders,
`Space` end turn, `Tab` inspect, arrows + `Enter` cursor). Static files, no
network, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Headless playtest (greedy hero bot vs the real enemy AI, all 12 missions):
`node tools/playtest.mjs`. Hand-in bundle: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=bnx8bqjv&utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
