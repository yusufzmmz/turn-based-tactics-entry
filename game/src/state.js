// Battle state v2: chosen squad of 6 from 16 classes, warbands from 16
// enemy kinds, initiative turn order, biome + weather, 6 modes,
// objectives (rout / seize / survive / boss / trial round limit).
import { CLASSES, ENEMIES, classById, enemyById } from './data-units.js';
import { MISSIONS, TRIALS } from './data-missions.js';
import { makeRng, dailySeed } from './rng.js';
import { generateMap } from './board.js';

let nextId = 1;
function makeUnit(base, side, x, y, opts = {}) {
  return {
    id: nextId++, side, x, y, classId: base.id, kind: base.id,
    name: side === 'player' ? `${base.hero} · ${base.name}` : base.name,
    short: side === 'player' ? base.hero : base.name.split(' ').pop(),
    glyph: base.glyph, color: base.color, shape: base.shape, weapon: base.weapon,
    boss: !!base.boss, bossAbility: base.bossAbility || null, ai: base.ai || 'hero',
    hp: base.hp + (opts.hpBonus || 0), maxHp: base.hp + (opts.hpBonus || 0),
    atk: base.atk + (opts.atkBonus || 0), def: base.def + (opts.defBonus || 0),
    move: base.move + (opts.moveBonus || 0), range: [...base.range],
    speed: base.speed + (opts.speedBonus || 0), shield: opts.shield || 0,
    ap: 0, moved: 0, cd: 0, burn: 0, poison: 0, stunned: false, rooted: false,
    braced: false, focused: false, overwatch: false, rally: 0, hexed: 0,
    slow: 0, marked: 0, tempMove: 0, omenUsed: false, acted: false,
    level: opts.level || 1,
  };
}
export const PARTY = ['captain', 'archer', 'warden', 'medic', 'skirmisher', 'alchemist'];
const SPAWNS = [[1,1],[0,3],[1,5],[0,6],[2,2],[1,7]];
const FOE_SPOTS = [[10,1],[11,3],[10,5],[11,6],[9,2],[10,7],[11,0],[9,6],[11,7],[9,0]];
const BOSS_ORDER = ['stag', 'thornmother', 'boarking'];
const WEATHER_CYCLE = ['clear', 'rain', 'fog', 'wind'];
const BIOME_CYCLE = ['meadow', 'marsh', 'ember', 'frost', 'thorn', 'night'];

export function createBattle(opts = {}) {
  nextId = 1;
  const mode = opts.mode || 'campaign';
  const trial = mode === 'trials' ? TRIALS[(opts.trial ?? 0) % TRIALS.length] : null;
  const mission = MISSIONS[(trial ? trial.mission : (opts.mission ?? 0)) % MISSIONS.length];
  const seed = opts.seed ?? (mode === 'daily' ? dailySeed() : 1234567 + mission.id * 977);
  const rng = makeRng(seed);
  const upgrades = opts.upgrades || {};
  const wave = opts.wave || 1;
  const onMissionMap = mode === 'campaign' || mode === 'trials' || mode === 'bossrush';
  const map = (onMissionMap ? mission.map : generateMap(rng)).map((r) => r);
  const state = {
    mode, mission, trial, seed, rng, map, upgrades, units: [], round: 1,
    queue: [], activeId: null, selectedId: null, phase: 'battle',
    biome: opts.biome || (onMissionMap ? mission.biome : BIOME_CYCLE[seed % 6]),
    weather: opts.weather || (onMissionMap ? mission.weather : WEATHER_CYCLE[seed % 4]),
    objective: mode === 'campaign' ? mission.objective
      : mode === 'bossrush' ? 'boss' : 'rout',
    goalText: mode === 'campaign' ? mission.goal
      : mode === 'trials' ? trial.goal
      : mode === 'bossrush' ? `Defeat the ${enemyById(BOSS_ORDER[(wave - 1) % 3]).name} (boss ${wave}/3)`
      : 'Defeat every foe',
    holdTurns: 0, wave, gold: opts.gold || 0,
    log: [], events: [], stats: { dealt: 0, taken: 0, downs: 0 },
    result: null, difficulty: opts.difficulty || 1,
  };
  const partyOpts = {
    hpBonus: (upgrades.tonic ? 8 : 0) + (upgrades.heart ? 12 : 0),
    atkBonus: (upgrades.whet ? 2 : 0) + (upgrades.edge ? 1 : 0),
    defBonus: (upgrades.plate ? 1 : 0) + (upgrades.aegis ? 1 : 0),
    moveBonus: (upgrades.boots ? 1 : 0) + (upgrades.stride ? 1 : 0),
    speedBonus: (upgrades.warhorn ? 2 : 0) + (upgrades.swift ? 1 : 0),
    shield: (upgrades.shield ? 6 : 0) + (upgrades.bulwark ? 6 : 0),
  };
  const squad = (opts.party && opts.party.length === 6 ? opts.party : PARTY)
    .filter((id) => classById(id));
  squad.forEach((id, i) => {
    const u = makeUnit(classById(id), 'player', SPAWNS[i][0], SPAWNS[i][1], partyOpts);
    if (opts.partyHp?.[id] != null) u.hp = Math.max(1, Math.min(u.maxHp, opts.partyHp[id]));
    state.units.push(u);
  });
  let foes;
  if (mode === 'campaign' || mode === 'trials') foes = mission.foes;
  else if (mode === 'bossrush') {
    const boss = BOSS_ORDER[(wave - 1) % 3];
    const pool = ENEMIES.filter((e) => !e.boss).map((e) => e.id);
    foes = [boss, ...Array.from({ length: 4 + wave }, () => rng.pick(pool))];
  } else foes = skirmishFoes(rng, state);
  foes.forEach((id, i) => {
    const spot = FOE_SPOTS[i % FOE_SPOTS.length];
    const scale = mode === 'endless' ? state.wave - 1 : 0;
    state.units.push(makeUnit(enemyById(id), 'enemy', spot[0], spot[1],
      { hpBonus: scale * 4, atkBonus: Math.floor(scale / 2) }));
  });
  // No unit ever spawns inside a wall.
  for (const u of state.units) {
    if (state.map[u.y][u.x] === '#') {
      state.map[u.y] = state.map[u.y].substring(0, u.x) + '.' + state.map[u.y].substring(u.x + 1);
    }
  }
  state.log.unshift(mode === 'campaign' ? mission.intro
    : mode === 'trials' ? `Trial ${trial.id}: ${trial.name} — ${trial.goal}.`
    : `${modeName(mode)} — seed ${seed}.`);
  startRound(state);
  return state;
}
function skirmishFoes(rng, state) {
  const pool = ENEMIES.filter((e) => !e.boss).map((e) => e.id);
  const count = state.mode === 'endless' ? Math.min(4 + state.wave, 9) : 7;
  return Array.from({ length: count }, () => rng.pick(pool));
}
export function modeName(mode) {
  return { campaign: 'Campaign', skirmish: 'Skirmish', daily: 'Daily Seed',
    endless: 'Endless Waves', bossrush: 'Boss Rush', trials: 'Puzzle Trials' }[mode] || mode;
}
// Initiative: fastest first, both sides interleaved — the visible turn order.
export function startRound(state) {
  state.queue = state.units.filter((u) => u.hp > 0)
    .sort((a, b) => b.speed - a.speed || a.id - b.id).map((u) => u.id);
  for (const u of state.units) { u.rally = 0; u.braced = false; }
  if (state.upgrades?.regen && state.round > 1) {
    for (const u of alive(state, 'player')) u.hp = Math.min(u.maxHp, u.hp + 2);
  }
}
export const alive = (state, side) => state.units.filter((u) => u.hp > 0 && u.side === side);
export const activeUnit = (state) => state.units.find((u) => u.id === state.activeId) || null;

export function checkObjective(state) {
  if (state.result) return state.result;
  const foes = alive(state, 'enemy'), party = alive(state, 'player');
  if (!party.length) return (state.result = 'defeat');
  if (state.objective === 'boss' && !foes.some((u) => u.boss)) return (state.result = 'victory');
  if (!foes.length) return (state.result = 'victory');
  if (state.objective === 'survive' && state.round > state.mission.surviveRounds) {
    return (state.result = 'victory');
  }
  if (state.mode === 'trials' && state.round > state.trial.roundLimit) {
    return (state.result = 'defeat');
  }
  if (state.objective === 'seize' && state.holdTurns >= 2) return (state.result = 'victory');
  return null;
}
export function shrineHeld(state) {
  return alive(state, 'player').some((u) => state.map[u.y][u.x] === 'S');
}
export { CLASSES, MISSIONS };
