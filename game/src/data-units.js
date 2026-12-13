// Wrenwood Banner v2 roster: 16 hero classes, 16 enemy kinds (3 bosses),
// 38 hero abilities (16 signatures + 16 passives + 6 orders), 12 named
// pair combos. Every class has a distinct silhouette shape and weapon.
export const ORDERS = [
  { id: 'overwatch', name: 'Overwatch', desc: 'Shoot the first enemy that moves in range.' },
  { id: 'brace', name: 'Brace', desc: '+4 defence and immune to shove until next turn.' },
  { id: 'shove', name: 'Shove', desc: 'Push an adjacent foe 1 tile; rivers and marsh hurt.' },
  { id: 'focus', name: 'Focus', desc: 'Next attack +20% hit and +4 damage.' },
  { id: 'guard', name: 'Guard', desc: 'Adjacent allies gain 6 shield.' },
  { id: 'sprint', name: 'Sprint', desc: '+3 movement this activation.' },
];

const C = (id, name, hero, glyph, color, shape, weapon, hp, atk, def, move, range, speed, ability, passive) =>
  ({ id, name, hero, glyph, color, shape, weapon, hp, atk, def, move, range, speed, ability, passive });

export const CLASSES = [
  C('captain','Wren Captain','Pip','W','#f2c14e','bird','banner',34,11,4,4,[1,1],9,
    {name:'Banner Rally',kind:'rally',power:4,range:2,cd:3,desc:'Allies within 2 gain +4 attack this round.'},
    {name:'Hold the Line',desc:'Adjacent allies take 2 less damage.'}),
  C('sapper','Mole Sapper','Bramble','M','#c98a5a','mole','bomb',30,10,3,4,[1,2],7,
    {name:'Burrow Blast',kind:'blast',power:9,range:3,cd:3,desc:'Blast a tile: 9 damage to foes around it, clears forest.'},
    {name:'Tunnel Sense',desc:'Ignores marsh and river movement cost.'}),
  C('lancer','Otter Lancer','Slate','O','#5ab0c9','otter','lance',32,12,3,5,[1,1],10,
    {name:'River Charge',kind:'charge',power:6,range:1,cd:2,desc:'+6 damage if you moved 3+ tiles this turn.'},
    {name:'Slick Coat',desc:'River tiles heal 3 instead of hurting.'}),
  C('archer','Heron Archer','Tallin','H','#e8e3d5','heron','bow',24,12,2,4,[2,4],8,
    {name:'Pinning Shot',kind:'pin',power:8,range:4,cd:2,desc:'8 damage and root the target for a turn.'},
    {name:'High Perch',desc:'On a hill: +1 range and +10% hit.'}),
  C('skirmisher','Fox Skirmisher','Vesper','F','#e07a3f','fox','dagger',26,11,2,6,[1,1],12,
    {name:'Slip Behind',kind:'slip',power:5,range:3,cd:2,desc:'Teleport behind a foe and strike for +5.'},
    {name:'Flank Hunter',desc:'Flanking hits deal +5 and always crit.'}),
  C('warden','Badger Warden','Hollis','B','#9aa3ad','badger','shield',44,10,6,3,[1,1],5,
    {name:'Shield Wall',kind:'shieldwall',power:10,range:0,cd:3,desc:'Gain 10 shield; adjacent allies gain 6.'},
    {name:'Immovable',desc:'Cannot be shoved; counterattacks at full power.'}),
  C('medic','Finch Medic','Lio','+','#7fd08a','finch','staff',24,7,2,5,[1,2],11,
    {name:'Mend Song',kind:'heal',power:14,range:3,cd:1,desc:'Heal an ally for 14 and cleanse status.'},
    {name:'Field Dressing',desc:'Allies starting beside Lio heal 3.'}),
  C('duelist','Lynx Duelist','Sable','L','#b48ce0','lynx','claw',28,13,3,5,[1,1],13,
    {name:'Twin Fang',kind:'twin',power:7,range:1,cd:2,desc:'Strike twice for 7 each; second cannot miss.'},
    {name:'Riposte',desc:'Counterattacks deal +4 damage.'}),
  C('alchemist','Toad Alchemist','Moss','T','#8fbf4d','toad','flask',26,10,2,4,[2,3],6,
    {name:'Ember Flask',kind:'burn',power:8,range:3,cd:2,desc:'8 damage and burn 3/turn for 2 turns.'},
    {name:'Marshborn',desc:'Marsh heals Moss; poison never sticks.'}),
  C('hexer','Raven Hexer','Noct','R','#5a6fd6','raven','orb',24,11,2,4,[2,3],9,
    {name:'Thorn Hex',kind:'hex',power:6,range:3,cd:2,desc:'6 damage, -4 attack and slow for 2 turns.'},
    {name:'Omen',desc:'First attack each battle always crits.'}),
  C('hare','Hare Runner','Juniper','J','#e8b4d8','hare','boots',24,10,2,7,[1,1],14,
    {name:'Second Wind',kind:'dash',power:4,range:0,cd:2,desc:'+4 movement now and shake off root and slow.'},
    {name:'Trailblazer',desc:'Forest and hills cost 1 to cross.'}),
  C('owl','Owl Spotter','Willa','◎','#d8c9a3','owl','eye',23,9,2,4,[2,4],10,
    {name:'Mark Prey',kind:'mark',power:4,range:5,cd:2,desc:'Mark a foe: it takes +4 damage for 2 turns.'},
    {name:'Night Eyes',desc:'Ignores fog; +10% hit against marked foes.'}),
  C('bear','Bear Mauler','Rowan','U','#a9743f','bear','maul',48,13,4,3,[1,1],4,
    {name:'Cleave',kind:'cleave',power:8,range:0,cd:3,desc:'8 damage to every adjacent foe.'},
    {name:'Thick Hide',desc:'Ranged hits deal 2 less damage.'}),
  C('frog','Frog Leaper','Pond','P','#4fd08a','frog','tongue',26,10,2,5,[1,2],11,
    {name:'Sky Leap',kind:'leap',power:4,range:4,cd:2,desc:'Leap beside a foe within 4 and strike for +4.'},
    {name:'Wet Skin',desc:'Rivers and marsh heal Pond instead of hurting.'}),
  C('snake','Snake Venomancer','Sibil','S','#6fd67a','snake','fang',24,9,2,5,[1,2],9,
    {name:'Venom Bite',kind:'venom',power:5,range:2,cd:2,desc:'5 damage and poison 2/turn for 3 turns.'},
    {name:'Shed Skin',desc:'Poison and burn never stick to Sibil.'}),
  C('goat','Goat Rammer','Bram','G','#cfd6dd','goat','horn',36,12,4,5,[1,1],8,
    {name:'Mountain Ram',kind:'ram',power:6,range:3,cd:2,desc:'Charge a foe within 3: +6 damage and shove it.'},
    {name:'Sure Foot',desc:'Hills cost 1; +2 damage from high ground.'}),
];

const E = (id, name, glyph, color, shape, weapon, hp, atk, def, move, range, speed, ai, bossAbility) =>
  ({ id, name, glyph, color, shape, weapon, hp, atk, def, move, range, speed, ai,
     boss: !!bossAbility, bossAbility: bossAbility || null });

export const ENEMIES = [
  E('spear','Thistle Spear','s','#a84f6d','spearman','spear',26,10,3,4,[1,1],7,'hunter'),
  E('brute','Bramble Brute','B','#7a4a2d','brute','club',46,13,5,3,[1,1],4,'brute'),
  E('hound','Mire Hound','h','#6d7a4f','hound','fang',22,11,2,6,[1,1],12,'flanker'),
  E('crow','Ash Crow','c','#444b57','crow','bow',20,10,1,5,[2,3],11,'sniper'),
  E('beetle','Stone Beetle','k','#8a8f98','beetle','shell',52,9,8,3,[1,1],3,'brute'),
  E('witch','Thorn Witch','w','#9350a8','witch','orb',24,12,2,4,[2,3],8,'hexer'),
  E('pike','River Pike','p','#3f7f8c','pike','spear',24,12,2,5,[1,2],10,'flanker'),
  E('spider','Gloom Spider','x','#5a4a7a','spider','fang',24,11,2,6,[1,1],13,'flanker'),
  E('ram','Crag Ram','r','#8a7a68','ram','horn',38,12,4,5,[1,1],8,'brute'),
  E('wasp','Ember Wasp','y','#d68a2e','wasp','sting',20,11,1,6,[2,3],14,'sniper'),
  E('golem','Thorn Golem','g','#4a6b3a','golem','club',58,11,7,3,[1,1],3,'brute'),
  E('moth','Hex Moth','m','#b48ce0','moth','orb',22,11,1,5,[2,3],10,'hexer'),
  E('boar','Ash Boar','b','#6b4a3a','boar','tusk',40,13,3,5,[1,1],9,'hunter'),
  E('stag','Hollow Stag','★','#d64545','stag','antler',78,13,5,4,[1,2],8,'boss','Thorn Nova'),
  E('thornmother','Thornmother','♛','#7a2e5a','thornmother','orb',84,12,5,3,[2,3],7,'boss','Root Cage'),
  E('boarking','Ember Boar King','♜','#c94f2e','boarking','tusk',92,14,5,4,[1,1],7,'boss','Ember Charge'),
];

// Named pair combos: when the partner class stands beside the attacker,
// the hit gains +4 damage and the preview names the combo.
export const COMBOS = [
  { pair: ['captain','warden'], name: 'Banner Wall' },
  { pair: ['archer','owl'], name: 'Two Eyes High' },
  { pair: ['skirmisher','duelist'], name: 'Twin Shadows' },
  { pair: ['medic','bear'], name: 'Gentle Giant' },
  { pair: ['alchemist','snake'], name: 'Double Poison' },
  { pair: ['sapper','goat'], name: 'Crack the Mountain' },
  { pair: ['lancer','frog'], name: 'River Ambush' },
  { pair: ['hexer','owl'], name: 'Omen and Mark' },
  { pair: ['hare','skirmisher'], name: 'Too Fast to See' },
  { pair: ['warden','bear'], name: 'Two Walls' },
  { pair: ['captain','archer'], name: 'Banner Volley' },
  { pair: ['medic','alchemist'], name: 'Field Pharmacy' },
];
export function comboFor(attackerId, allyId) {
  return COMBOS.find((c) => c.pair.includes(attackerId) && c.pair.includes(allyId)) || null;
}

export const classById = (id) => CLASSES.find((c) => c.id === id);
export const enemyById = (id) => ENEMIES.find((c) => c.id === id);
export const ABILITY_COUNT = CLASSES.length * 2 + ORDERS.length; // 38
