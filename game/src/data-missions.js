// 12 named campaign missions on 12x8 maps, 4 modes, 12 camp upgrades.
// Map legend: . plain  F forest cover  H hill  ~ river  # wall
//             M marsh  S shrine  B bridge  R road (fast)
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
};

const M = (id, name, objective, goal, map, foes, reward, intro) =>
  ({ id, name, objective, goal, map, foes, reward, intro });

export const MISSIONS = [
  M(1, 'First Banner', 'rout', 'Defeat every foe',
    ['............','..F....F....','..F..HH.....','....R.......','..F.R...F...','....R..##...','..F....F....','............'],
    ['spear','spear','hound','crow'], 60, 'Thistle raiders test the meadow road. Raise the banner.'),
  M(2, 'Bridge of Reeds', 'rout', 'Defeat every foe',
    ['.....~~.....','..F..~~..F..','.....BB.....','..H..~~..H..','.....~~.....','..F..~~..F..','.....BB.....','.....~~.....'],
    ['spear','pike','pike','crow','hound'], 70, 'Two bridges, one river, no dry way back.'),
  M(3, 'Shrine of First Light', 'seize', 'Hold the shrine 2 turns',
    ['..F......F..','....##......','..F....F....','.....SS.....','..H..SS..H..','....F.......','..F....##...','............'],
    ['spear','spear','witch','hound','crow'], 80, 'Take the shrine and keep it lit.'),
  M(4, 'Marsh Ambush', 'rout', 'Defeat every foe',
    ['..M....M....','....MM......','.F..MM..F...','..M....M....','....F.......','..M..MM..M..','......F.....','..M....M....'],
    ['hound','hound','witch','pike','spear'], 90, 'The marsh bites. So do the hounds.'),
  M(5, 'Hill of Banners', 'rout', 'Defeat every foe',
    ['....HHHH....','..F.HHHH.F..','...HHHHHH...','..F......F..','....##......','..F....F....','.....RR.....','..F..RR..F..'],
    ['crow','crow','spear','brute','witch'], 100, 'Archers own the hill until you take it from them.'),
  M(6, 'The Long Wall', 'seize', 'Hold the shrine 2 turns',
    ['....#.......','..F.#..F....','....#.S.....','....#.......','..H.BB..H...','....#.......','..F.#..F....','....#.......'],
    ['beetle','spear','crow','witch','hound','spear'], 110, 'One gate in the old wall. The shrine waits beyond.'),
  M(7, 'Ember Ford', 'survive', 'Survive 5 rounds',
    ['.....~~.....','..F..~~..F..','.....BB.....','..M..~~..M..','.....~~.....','..H..BB..H..','.....~~.....','..F..~~..F..'],
    ['hound','pike','crow','spear','witch','hound'], 120, 'Hold the ford until the convoy crosses.'),
  M(8, 'Beetle Hollow', 'rout', 'Defeat every foe',
    ['..##....##..','..F......F..','....HHHH....','..F.H..H.F..','....HHHH....','..F......F..','..##....##..','............'],
    ['beetle','beetle','witch','crow','brute'], 130, 'Stone shells, soft hearts. Flank them.'),
  M(9, 'Crow Parliament', 'rout', 'Defeat every foe',
    ['..F..F..F...','....HH......','..F....F....','.....##.....','..H......H..','....F..F....','..F......F..','....HH......'],
    ['crow','crow','crow','witch','hound','spear'], 140, 'Every branch has a bow on it. Use the trees.'),
  M(10, 'Thorn Garden', 'seize', 'Hold the shrine 2 turns',
    ['.F..M....F..','...F..##....','..M...S.....','....F.......','.##....M....','....F...F...','..M....##...','....F.......'],
    ['witch','witch','brute','hound','crow','spear'], 150, 'The garden hexes first and asks later.'),
  M(11, 'Night of Hounds', 'survive', 'Survive 6 rounds',
    ['..F......F..','....MM......','..H......H..','.....SS.....','..F......F..','....MM......','..H......H..','..F......F..'],
    ['hound','hound','hound','witch','crow','brute'], 170, 'Keep the shrine fire alive until dawn.'),
  M(12, 'The Hollow Stag', 'boss', 'Defeat the Hollow Stag',
    ['..F..HH..F..','....HHHH....','..F......F..','.....SS.....','..M......M..','..F..##..F..','....F.......','..F......F..'],
    ['stag','witch','crow','hound','brute','spear'], 250, 'Antlers of thorn, eyes of ember. End it.'),
];

export const MODES = [
  { id: 'campaign', name: 'Campaign', desc: '12 missions, gold, upgrades, a boss finale.' },
  { id: 'skirmish', name: 'Skirmish', desc: 'A fresh seeded map and warband. Pick your seed.' },
  { id: 'daily', name: 'Daily Seed', desc: 'One shared battlefield per day. Same for everyone.' },
  { id: 'endless', name: 'Endless Waves', desc: 'Wave after wave. How many banners fall?' },
];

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
];
