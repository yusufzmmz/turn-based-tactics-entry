// Headless playtest v2: a greedy hero bot vs the real enemy AI, all 36
// missions, all 6 modes, an alternate squad and a fully-upgraded camp.
// Proves battles can be won AND lost, and every battle terminates.
// Run: node tools/playtest.mjs
import { createBattle, alive } from '../game/src/state.js';
import { beginActivation, doMove, doAttack, doAbility, endActivation, runUntilPlayer } from '../game/src/actions.js';
import { reachableTiles, canHit, dist } from '../game/src/board.js';
import { previewAttack } from '../game/src/combat.js';
import { classById } from '../game/src/data-units.js';
import { UPGRADES } from '../game/src/data-missions.js';

function heroTurn(state, unit, events) {
  let guard = 0;
  while (unit.ap > 0 && unit.hp > 0 && !state.result && guard++ < 6) {
    const foes = alive(state, 'enemy');
    if (!foes.length) break;
    if (unit.classId === 'medic' && unit.cd === 0) {
      const hurt = alive(state, 'player').filter((a) => a.hp < a.maxHp - 8 && dist(unit, a) <= 3)
        .sort((a, b) => a.hp - b.hp)[0];
      if (hurt && doAbility(state, unit, hurt, events)) continue;
    }
    if (unit.classId === 'owl' && unit.cd === 0) {
      const big = [...foes].sort((a, b) => b.hp - a.hp)[0];
      if (big && !big.marked && dist(unit, big) <= 5 && doAbility(state, unit, big, events)) continue;
    }
    const shots = foes.filter((f) => canHit(state, unit, f))
      .map((f) => ({ f, p: previewAttack(state, unit, f) }))
      .sort((a, b) => (b.p.kill - a.p.kill) || (b.p.hit * b.p.dmg - a.p.hit * a.p.dmg));
    const ability = classById(unit.classId).ability;
    if (shots.length && unit.cd === 0
        && ['pin','burn','hex','twin','slip','venom','ram','leap','charge'].includes(ability.kind)
        && dist(unit, shots[0].f) <= ability.range && doAbility(state, unit, shots[0].f, events)) continue;
    if (unit.classId === 'bear' && unit.cd === 0
        && foes.some((f) => dist(unit, f) === 1) && doAbility(state, unit, null, events)) continue;
    if (shots.length && doAttack(state, unit, shots[0].f, events)) continue;
    if (['captain','warden','hare'].includes(unit.classId) && unit.cd === 0
        && doAbility(state, unit, null, events)) continue;
    const shrine = state.objective === 'seize' ? { x: 5, y: 3 } : null;
    const goal = shrine && state.holdTurns === 0 && ['warden','bear'].includes(unit.classId) ? shrine
      : [...foes].sort((a, b) => dist(unit, a) - dist(unit, b))[0];
    const spots = reachableTiles(state, unit).sort((a, b) => dist(a, goal) - dist(b, goal));
    const spot = spots.find((sp) => dist(sp, goal) < dist(unit, goal)) || spots[0];
    if (!spot || !doMove(state, unit, spot.x, spot.y, events)) break;
  }
}
export function playBattle(opts) {
  const state = createBattle(opts);
  const events = [];
  beginActivation(state, events);
  let steps = 0;
  while (!state.result && steps++ < 900) {
    runUntilPlayer(state, events);
    if (state.result) break;
    const unit = state.units.find((u) => u.id === state.activeId);
    if (!unit) { beginActivation(state, events); continue; }
    heroTurn(state, unit, events);
    if (!state.result) endActivation(state, events);
  }
  return { result: state.result || 'unfinished', rounds: state.round,
    heroes: alive(state, 'player').length, foes: alive(state, 'enemy').length, steps };
}
let wins = 0, losses = 0, unfinished = 0;
const tally = (r) => {
  if (r.result === 'victory') wins++;
  else if (r.result === 'defeat') losses++;
  else unfinished++;
};
for (let mission = 0; mission < 36; mission++) {
  const line = [];
  for (const seed of [11, 3333]) {
    const r = playBattle({ mode: 'campaign', mission, seed: seed + mission * 17 });
    line.push(`${r.result[0].toUpperCase()}${r.rounds}r`);
    tally(r);
  }
  console.log(`mission ${mission + 1}: ${line.join(' ')}`);
}
for (const mode of ['skirmish', 'daily', 'endless', 'bossrush']) {
  const r = playBattle({ mode, seed: 98765, mission: 11 });
  console.log(`${mode}: ${r.result} in ${r.rounds} rounds, heroes ${r.heroes}, foes ${r.foes}`);
  tally(r);
}
for (const trial of [0, 7, 15, 23]) {
  const r = playBattle({ mode: 'trials', trial, seed: 555 + trial });
  console.log(`trial ${trial + 1}: ${r.result} in ${r.rounds} rounds, heroes ${r.heroes}, foes ${r.foes}`);
  tally(r);
}
const altSquad = ['hare', 'owl', 'bear', 'frog', 'snake', 'goat'];
for (const mission of [4, 16, 28]) {
  const r = playBattle({ mode: 'campaign', mission, seed: 222, party: altSquad });
  console.log(`alt squad mission ${mission + 1}: ${r.result} in ${r.rounds} rounds, heroes ${r.heroes}`);
  tally(r);
}
const geared = Object.fromEntries(UPGRADES.map((u) => [u.id, 1]));
for (const mission of [11, 23, 35]) {
  const r = playBattle({ mode: 'campaign', mission, seed: 3333, upgrades: geared });
  console.log(`boss mission ${mission + 1} fully upgraded: ${r.result} in ${r.rounds} rounds, heroes ${r.heroes}`);
  tally(r);
}
console.log(`TOTAL wins=${wins} losses=${losses} unfinished=${unfinished}`);
if (unfinished || !wins || !losses) process.exitCode = 1;
