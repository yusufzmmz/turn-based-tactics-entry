// Wrenwood Banner v2 campaign: 36 missions in 3 acts across 6 biomes,
// 12 terrain kinds, 4 weathers, 6 modes, 24 camp upgrades, 24 trials,
// 24 feats. Act II/III maps are mirrored, re-terrained variants of the
// Act I battlefields with new names, objectives and warbands.
// Legend: . meadow F forest H hill ~ river # wall M marsh S shrine
//         B bridge R road X bramble E ember vent I ice
export const TERRAIN = {
  '.': { name: 'Meadow', cost: 1, cover: 0, color: '#3e6b3a', dark: '#355c32' },
  F: { name: 'Forest', cost: 2, cover: 25, color: '#24512e', dark: '#1d4226', label: 'cover -25% hit' },
  H: { name: 'Hill', cost: 2, cover: 0, color: '#8a7a4a', dark: '#77663e', label: 'high ground +range' },
  '~': { name: 'River', cost: 3, cover: 0, color: '#2e6f8e', dark: '#28617c', label: 'slow, 3 damage' },
  '#': { name: 'Stone wall', cost: 99, cover: 0, color: '#6b6f78', dark: '#585c64', label: 'blocks movement' },
  M: { name: 'Marsh', cost: 2, cover: 10, color: '#4f6b4a', dark: '#435c3f', label: 'poison 2/turn' },
  S: { name: 'Shrine', cost: 1, cover: 10, color: '#c9b458', dark: '#b09e4a', label: 'heal 4/turn, seize it' },
  B: { name: 'Bridge', cost: 1, cover: 0, color: '#9a6b42', dark: '#855c38', label: 'cross the river dry' },
  R: { name: 'Road', cost: 1, cover: 0, color: '#7d7460', dark: '#6d6553', label: 'fast going' },
  X: { name: 'Bramble', cost: 2, cover: 15, color: '#3a5a2e', dark: '#2f4a26', label: 'cover, thorns 2/turn' },
  E: { name: 'Ember vent', cost: 2, cover: 0, color: '#7a3a26', dark: '#662f1e', label: 'burns 4/turn' },
  I: { name: 'Ice', cost: 1, cover: 0, color: '#9fd0e0', dark: '#8abfd2', label: 'slick: -10% hit' },
};

export const BIOMES = {
  meadow: { name: 'Meadow', tint: 'rgba(255,240,180,0)', sky: '#2c4a33' },
  marsh:  { name: 'Marsh', tint: 'rgba(80,160,120,.14)', sky: '#24382e' },
  ember:  { name: 'Ember Wastes', tint: 'rgba(255,110,50,.16)', sky: '#4a2c22' },
  frost:  { name: 'Frostfall', tint: 'rgba(170,220,255,.20)', sky: '#2c3e4a' },
  thorn:  { name: 'Thornwood', tint: 'rgba(150,60,160,.15)', sky: '#33243e' },
  night:  { name: 'Nightwood', tint: 'rgba(30,40,120,.22)', sky: '#1c2438' },
};

export const WEATHERS = {
  clear: { name: 'Clear', icon: '☀', desc: 'No weather effect.' },
  rain:  { name: 'Rain', icon: '🌧', desc: 'Ranged shots -10% hit; ember vents cool.' },
  fog:   { name: 'Fog', icon: '🌫', desc: 'Max range -1 (owl ignores fog).' },
  wind:  { name: 'Gale wind', icon: '💨', desc: 'Shots from hills +10% hit; burn spreads.' },
};

const M = (id, name, objective, goal, map, foes, reward, intro, extra = {}) =>
  ({ id, name, objective, goal, map, foes, reward, intro,
     act: extra.act || 1, biome: extra.biome || 'meadow',
     weather: extra.weather || 'clear', surviveRounds: extra.surviveRounds || 5 });

const ACT1 = [
  M(1, 'First Banner', 'rout', 'Defeat every foe',
    ['............','..F....F....','..F..HH.....','....R.......','..F.R...F...','....R..##...','..F....F....','............'],
    ['spear','spear','hound','crow'], 60, 'Thistle raiders test the meadow road. Raise the banner.'),
  M(2, 'Bridge of Reeds', 'rout', 'Defeat every foe',
    ['.....~~.....','..F..~~..F..','.....BB.....','..H..~~..H..','.....~~.....','..F..~~..F..','.....BB.....','.....~~.....'],
    ['spear','pike','pike','crow','hound'], 70, 'Two bridges, one river, no dry way back.', { biome: 'marsh', weather: 'rain' }),
  M(3, 'Shrine of First Light', 'seize', 'Hold the shrine 2 turns',
    ['..F......F..','....##......','..F....F....','.....SS.....','..H..SS..H..','....F.......','..F....##...','............'],
    ['spear','spear','witch','hound','crow'], 80, 'Take the shrine and keep it lit.'),
  M(4, 'Marsh Ambush', 'rout', 'Defeat every foe',
    ['..M....M....','....MM......','.F..MM..F...','..M....M....','....F.......','..M..MM..M..','......F.....','..M....M....'],
    ['hound','hound','witch','pike','spear'], 90, 'The marsh bites. So do the hounds.', { biome: 'marsh', weather: 'fog' }),
  M(5, 'Hill of Banners', 'rout', 'Defeat every foe',
    ['....HHHH....','..F.HHHH.F..','...HHHHHH...','..F......F..','....##......','..F....F....','.....RR.....','..F..RR..F..'],
    ['crow','crow','spear','brute','witch','wasp'], 100, 'Archers own the hill until you take it from them.', { weather: 'wind' }),
  M(6, 'The Long Wall', 'seize', 'Hold the shrine 2 turns',
    ['....#.......','..F.#..F....','....#.S.....','....#.......','..H.BB..H...','....#.......','..F.#..F....','....#.......'],
    ['beetle','spear','crow','witch','hound','spear'], 110, 'One gate in the old wall. The shrine waits beyond.'),
  M(7, 'Ember Ford', 'survive', 'Survive 5 rounds',
    ['.....~~.....','..F..~~..F..','.....BB.....','..M..~~..M..','.....~~.....','..H..BB..H..','.....~~.....','..F..~~..F..'],
    ['hound','pike','crow','spear','witch','hound'], 120, 'Hold the ford until the convoy crosses.', { biome: 'ember' }),
  M(8, 'Beetle Hollow', 'rout', 'Defeat every foe',
    ['..##....##..','..F......F..','....HHHH....','..F.H..H.F..','....HHHH....','..F......F..','..##....##..','............'],
    ['beetle','beetle','witch','crow','brute','spider'], 130, 'Stone shells, soft hearts. Flank them.'),
  M(9, 'Crow Parliament', 'rout', 'Defeat every foe',
    ['..F..F..F...','....HH......','..F....F....','.....##.....','..H......H..','....F..F....','..F......F..','....HH......'],
    ['crow','crow','crow','witch','hound','spear','moth'], 140, 'Every branch has a bow on it. Use the trees.', { biome: 'thorn', weather: 'fog' }),
  M(10, 'Thorn Garden', 'seize', 'Hold the shrine 2 turns',
    ['.F..M....F..','...F..##....','..M...S.....','....F.......','.##....M....','....F...F...','..M....##...','....F.......'],
    ['witch','witch','brute','hound','crow','spear','spider'], 150, 'The garden hexes first and asks later.', { biome: 'thorn' }),
  M(11, 'Night of Hounds', 'survive', 'Survive 6 rounds',
    ['..F......F..','....MM......','..H......H..','.....SS.....','..F......F..','....MM......','..H......H..','..F......F..'],
    ['hound','hound','hound','witch','crow','brute','spider'], 170, 'Keep the shrine fire alive until dawn.',
    { biome: 'night', surviveRounds: 6 }),
  M(12, 'The Hollow Stag', 'boss', 'Defeat the Hollow Stag',
    ['..F..HH..F..','....HHHH....','..F......F..','.....SS.....','..M......M..','..F..##..F..','....F.......','..F......F..'],
    ['stag','witch','crow','hound','brute','spear'], 250, 'Antlers of thorn, eyes of ember. End it.', { biome: 'night' }),
];

// Act II / III: mirrored battlefields, new terrain scattered in the
// midfield, harder warbands, new objectives. Deterministic transforms.
function variantMap(base, act) {
  let rows = base.map((r) => (act === 2 ? [...r].reverse().join('') : r));
  if (act === 3) rows = [...rows].reverse();
  return rows.map((row, y) => [...row].map((ch, x) => {
    if (x < 3 || x > 8) return ch === '#' ? '.' : ch;
    if (act === 2 && ch === 'M') return 'X';
    if (act === 3 && ch === 'M') return 'I';
    if (ch === '.' && (x * 7 + y * 13 + act * 5) % 17 === 0) return act === 2 ? 'E' : 'I';
    if (ch === '.' && (x * 11 + y * 3 + act) % 23 === 0) return 'X';
    return ch;
  }).join(''));
}
const ACT2_NAMES = ['Ashes on the Road','Floodgate','Shrine of Embers','Bramble Ambush',
  'Hill of Ashes','The Broken Wall','Cinder Ford','Golem Hollow','Wasp Parliament',
  'Garden of Roots','Night of Spiders','The Thornmother'];
const ACT3_NAMES = ['First Frost','Ice Bridge','Shrine of Pale Light','Frozen Ambush',
  'Hill of Glass','The White Wall','Frozen Ford','Beetle Tomb','Moth Parliament',
  'Garden of Ice','Longest Night','The Ember Boar King'];
const ACT2_FOES = [
  ['spear','boar','hound','crow','spider','wasp'],
  ['pike','pike','boar','crow','hound','moth'],
  ['witch','spear','moth','hound','crow','spider'],
  ['spider','spider','witch','boar','hound','spear'],
  ['crow','wasp','wasp','ram','witch','spear','moth'],
  ['golem','spear','crow','witch','spider','ram'],
  ['hound','boar','crow','spear','witch','wasp','hound'],
  ['golem','beetle','witch','moth','ram','spider'],
  ['wasp','wasp','crow','moth','hound','witch','spider'],
  ['witch','moth','golem','spider','crow','boar','spear'],
  ['spider','hound','spider','witch','moth','brute','wasp'],
  ['thornmother','witch','moth','spider','golem','crow'],
];
const ACT3_FOES = [
  ['ram','spear','hound','wasp','spider','boar','crow'],
  ['pike','ram','crow','moth','hound','spider','boar'],
  ['witch','moth','spear','spider','crow','golem','hound'],
  ['spider','boar','witch','hound','wasp','ram','spear'],
  ['wasp','crow','ram','golem','witch','moth','spear','hound'],
  ['golem','ram','witch','crow','spider','beetle','moth'],
  ['boar','hound','wasp','spear','witch','spider','ram','crow'],
  ['beetle','golem','moth','witch','ram','spider','boar'],
  ['moth','moth','crow','wasp','witch','hound','spider','spear'],
  ['witch','golem','moth','boar','crow','spider','ram'],
  ['hound','spider','hound','moth','witch','golem','wasp','boar'],
  ['boarking','boar','wasp','witch','ram','moth','hound'],
];
function buildAct(act, names, foeLists, biomeCycle, weatherCycle) {
  return ACT1.map((base, i) => {
    const isBoss = i === 11;
    const objective = isBoss ? 'boss' : base.objective;
    const goal = isBoss
      ? (act === 2 ? 'Defeat the Thornmother' : 'Defeat the Ember Boar King')
      : base.goal;
    return M(act === 2 ? 13 + i : 25 + i, names[i], objective, goal,
      variantMap(base.map, act), foeLists[i],
      Math.round(base.reward * (act === 2 ? 1.6 : 2.4)),
      act === 2
        ? 'The thorn spreads. The banner answers, deeper in.'
        : 'Frost and ember at once. Hold the line, whatever the sky does.',
      { act, biome: biomeCycle[i % biomeCycle.length],
        weather: weatherCycle[i % weatherCycle.length],
        surviveRounds: base.surviveRounds + (act - 1) });
  });
}
export const MISSIONS = [
  ...ACT1,
  ...buildAct(2, ACT2_NAMES, ACT2_FOES,
    ['ember','thorn','ember','thorn','ember','thorn'], ['clear','rain','wind','fog']),
  ...buildAct(3, ACT3_NAMES, ACT3_FOES,
    ['frost','night','frost','night','ember','frost'], ['fog','clear','rain','wind']),
];

export const MODES = [
  { id: 'campaign', name: 'Campaign', desc: '36 missions, 3 acts, 3 bosses, gold and upgrades.' },
  { id: 'skirmish', name: 'Skirmish', desc: 'A fresh seeded map and warband. Pick your seed.' },
  { id: 'daily', name: 'Daily Seed', desc: 'One shared battlefield per day. Same for everyone.' },
  { id: 'endless', name: 'Endless Waves', desc: 'Wave after wave. How many banners fall?' },
  { id: 'bossrush', name: 'Boss Rush', desc: 'Stag, Thornmother, Boar King — back to back.' },
  { id: 'trials', name: 'Puzzle Trials', desc: '24 named trials: rout the foe inside the round limit.' },
];

// 24 puzzle trials: rout every foe before the round limit runs out.
const TRIAL_NAMES = ['First Blood','Two Bridges','Shrine Rush','Marsh Tax','High Ground',
  'Gate Crasher','Ford Keeper','Shell Breaker','Parliament Falls','Root and Thorn',
  'Dawn Patrol','Stag Hunt','Ash Walker','Flood Runner','Ember Keeper','Bramble Dancer',
  'Ashes High','Wall Breaker','Cinder Keeper','Golem Fall','Wasp Keeper','Root Garden',
  'Spider Night','Thornmother Trial'];
export const TRIALS = TRIAL_NAMES.map((name, i) => ({
  id: i + 1, name, mission: i % 24, roundLimit: 4 + (i % 4),
  goal: `Rout every foe in ${4 + (i % 4)} rounds`,
}));

// 24 feats: named goals tracked across the whole campaign.
export const FEATS = [
  'First Banner Raised','Bridge Keeper','Shrine Tender','Marsh Walker','Hill Taker',
  'Wall Breaker','Ford Survivor','Shell Cracker','Crow Silencer','Thorn Gardener',
  'Night Watch','Stag Slayer','Act II Veteran','Thornmother Felled','Act III Veteran',
  'Boar King Felled','Full Roster','Combo Artist','Weather Reader','Boss Rusher',
  'Trial Solver','Endless Banner','Rich Camp','Legend of Wrenwood',
].map((name, i) => ({ id: i + 1, name }));

export const UPGRADES = [
  { id:'boots', name:'Trail Boots', cost:40, desc:'Whole party +1 move.' },
  { id:'plate', name:'Bark Plate', cost:50, desc:'Whole party +1 defence.' },
  { id:'whet', name:'Whetstones', cost:50, desc:'Whole party +2 attack.' },
  { id:'banner', name:'Silk Banner', cost:60, desc:'Captain rally also heals 6.' },
  { id:'quiver', name:'Long Quivers', cost:60, desc:'Ranged units +1 max range.' },
  { id:'tonic', name:'Field Tonics', cost:40, desc:'Party starts each battle +8 HP.' },
  { id:'scope', name:'Heron Scope', cost:70, desc:'+10% hit for the whole party.' },
  { id:'boots2', name:'River Sandals', cost:45, desc:'Rivers and marsh cost 1 to cross.' },
  { id:'shield', name:'Oaken Shields', cost:65, desc:'Party starts with 6 shield.' },
  { id:'crit', name:'Lucky Feathers', cost:65, desc:'+10% crit chance.' },
  { id:'medic', name:'Medic Satchel', cost:55, desc:'Mend Song heals +8.' },
  { id:'warhorn', name:'War Horn', cost:80, desc:'Party +2 speed: act earlier.' },
  { id:'heart', name:'Heartwood Charms', cost:70, desc:'Party starts each battle +12 HP.' },
  { id:'edge', name:'Flint Edges', cost:60, desc:'Whole party +1 attack.' },
  { id:'aegis', name:'Aegis Bark', cost:60, desc:'Whole party +1 defence.' },
  { id:'swift', name:'Swift Bells', cost:55, desc:'Party +1 speed: act earlier.' },
  { id:'stride', name:'Long Stride', cost:65, desc:'Whole party +1 move.' },
  { id:'bulwark', name:'Bulwark Oath', cost:75, desc:'Party starts with +6 more shield.' },
  { id:'venom', name:'Venom Vials', cost:60, desc:'Burn and poison tick +1 damage.' },
  { id:'regen', name:'Regrowth Moss', cost:80, desc:'Heroes heal 2 at each round start.' },
  { id:'thorns', name:'Thorn Mail', cost:65, desc:'Counterattacks deal +3 damage.' },
  { id:'eagle', name:'Eagle Eye', cost:70, desc:'Ranged heroes +10% crit chance.' },
  { id:'pack', name:'Pack Tactics', cost:75, desc:'Named combos deal +2 more damage.' },
  { id:'shrine2', name:'Shrine Candles', cost:50, desc:'Shrines heal heroes +4 more.' },
];
