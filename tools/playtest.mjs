// Headless playtest: a greedy hero bot vs the real enemy AI, all 12
// missions x several seeds. Proves battles can be won AND lost, and that
// every mission terminates. Run: node tools/playtest.mjs
import { createBattle, alive } from '../game/src/state.js';
import { beginActivation, doMove, doAttack, doAbility, endActivation, runUntilPlayer } from '../game/src/actions.js';
import { reachableTiles, canHit, dist } from '../game/src/board.js';
import { previewAttack } from '../game/src/combat.js';
import { classById } from '../game/src/data-units.js';

function heroTurn(state, unit, events) {
  let guard = 0;
  while (unit.ap > 0 && unit.hp > 0 && !state.result && guard++ < 6) {
    const foes = alive(state, 'enemy');
    if (!foes.length) break;
    // Medic heals the most hurt ally in range.
    if (unit.classId === 'medic' && unit.cd === 0) {
      const hurt = alive(state, 'player').filter((a) => a.hp < a.maxHp - 8 && dist(unit, a) <= 3)
        .sort((a, b) => a.hp - b.hp)[0];
      if (hurt && doAbility(state, unit, hurt, events)) continue;
    }
    // Best shot from here?
    const shots = foes.filter((f) => canHit(state, unit, f))
      .map((f) => ({ f, p: previewAttack(state, unit, f) }))
      .sort((a, b) => (b.p.kill - a.p.kill) || (b.p.hit * b.p.dmg - a.p.hit * a.p.dmg));
    const ability = classById(unit.classId).ability;
    if (shots.length && unit.cd === 0 && ['pin','burn','hex','twin','slip'].includes(ability.kind)
        && dist(unit, shots[0].f) <= ability.range && doAbility(state, unit, shots[0].f, events)) continue;
    if (shots.length && doAttack(state, unit, shots[0].f, events)) continue;
    if (['captain','warden'].includes(unit.classId) && unit.cd === 0 && doAbility(state, unit, null, events)) continue;
    // Move toward nearest foe (or the shrine on seize missions).
    const shrine = state.objective === 'seize'
      ? { x: 5, y: 3 } : null;
    const goal = shrine && state.holdTurns === 0 && unit.classId === 'warden' ? shrine
      : foes.sort((a, b) => dist(unit, a) - dist(unit, b))[0];
    const spots = reachableTiles(state, unit)
      .sort((a, b) => dist(a, goal) - dist(b, goal));
    const spot = spots.find((sp) => dist(sp, goal) < dist(unit, goal)) || spots[0];
    if (!spot || !doMove(state, unit, spot.x, spot.y, events)) break;
  }
}
export function playBattle(opts) {
  const state = createBattle(opts);
  const events = [];
  beginActivation(state, events);
  let steps = 0;
  while (!state.result && steps++ < 600) {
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
for (let mission = 0; mission < 12; mission++) {
  const line = [];
  for (const seed of [11, 222, 3333, 44444]) {
    const r = playBattle({ mode: 'campaign', mission, seed: seed + mission * 17 });
    line.push(`${r.result[0].toUpperCase()}${r.rounds}r`);
    if (r.result === 'victory') wins++; else if (r.result === 'defeat') losses++; else unfinished++;
  }
  console.log(`mission ${mission + 1}: ${line.join(' ')}`);
}
for (const mode of ['skirmish', 'daily', 'endless']) {
  const r = playBattle({ mode, seed: 98765 });
  console.log(`${mode}: ${r.result} in ${r.rounds} rounds, heroes ${r.heroes}, foes ${r.foes}`);
  if (r.result === 'victory') wins++; else if (r.result === 'defeat') losses++; else unfinished++;
}
const geared = { boots:1, plate:1, whet:1, tonic:1, scope:1, shield:1, crit:1, warhorn:1, quiver:1, medic:1, banner:1, boots2:1 };
for (const seed of [11, 222, 3333]) {
  const r = playBattle({ mode: 'campaign', mission: 11, seed, upgrades: geared });
  console.log(`boss with camp upgrades seed ${seed}: ${r.result} in ${r.rounds} rounds, heroes ${r.heroes}`);
}
console.log(`TOTAL wins=${wins} losses=${losses} unfinished=${unfinished}`);
if (unfinished || !wins || !losses) process.exitCode = 1;
