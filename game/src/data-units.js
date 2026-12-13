// Wrenwood Banner roster: 10 hero classes, 8 enemy kinds, 24 abilities.
// Every class has one signature ability and one passive; four universal
// orders (Overwatch, Brace, Shove, Focus) complete the 24.
export const ORDERS = [
  { id: 'overwatch', name: 'Overwatch', desc: 'Shoot the first enemy that moves in range.' },
  { id: 'brace', name: 'Brace', desc: '+4 defence and immune to shove until next turn.' },
  { id: 'shove', name: 'Shove', desc: 'Push an adjacent foe 1 tile; rivers and marsh hurt.' },
  { id: 'focus', name: 'Focus', desc: 'Next attack +20% hit and +4 damage.' },
];

export const CLASSES = [
  { id:'captain', name:'Wren Captain', hero:'Pip', glyph:'W', color:'#f2c14e', hp:34, atk:11, def:4, move:4, range:[1,1], speed:9,
    ability:{name:'Banner Rally', kind:'rally', power:4, range:2, cd:3, desc:'Allies within 2 gain +4 attack this round.'},
    passive:{name:'Hold the Line', desc:'Adjacent allies take 2 less damage.'} },
  { id:'sapper', name:'Mole Sapper', hero:'Bramble', glyph:'M', color:'#c98a5a', hp:30, atk:10, def:3, move:4, range:[1,2], speed:7,
    ability:{name:'Burrow Blast', kind:'blast', power:9, range:3, cd:3, desc:'Blast a tile: 9 damage to foes around it, clears forest.'},
    passive:{name:'Tunnel Sense', desc:'Ignores marsh and river movement cost.'} },
  { id:'lancer', name:'Otter Lancer', hero:'Slate', glyph:'O', color:'#5ab0c9', hp:32, atk:12, def:3, move:5, range:[1,1], speed:10,
    ability:{name:'River Charge', kind:'charge', power:6, range:1, cd:2, desc:'+6 damage if you moved 3+ tiles this turn.'},
    passive:{name:'Slick Coat', desc:'River tiles heal 3 instead of hurting.'} },
  { id:'archer', name:'Heron Archer', hero:'Tallin', glyph:'H', color:'#e8e3d5', hp:24, atk:12, def:2, move:4, range:[2,4], speed:8,
    ability:{name:'Pinning Shot', kind:'pin', power:8, range:4, cd:2, desc:'8 damage and root the target for a turn.'},
    passive:{name:'High Perch', desc:'On a hill: +1 range and +10% hit.'} },
  { id:'skirmisher', name:'Fox Skirmisher', hero:'Vesper', glyph:'F', color:'#e07a3f', hp:26, atk:11, def:2, move:6, range:[1,1], speed:12,
    ability:{name:'Slip Behind', kind:'slip', power:5, range:3, cd:2, desc:'Teleport behind a foe and strike for +5.'},
    passive:{name:'Flank Hunter', desc:'Flanking hits deal +5 and always crit.'} },
  { id:'warden', name:'Badger Warden', hero:'Hollis', glyph:'B', color:'#9aa3ad', hp:44, atk:10, def:6, move:3, range:[1,1], speed:5,
    ability:{name:'Shield Wall', kind:'shieldwall', power:10, range:0, cd:3, desc:'Gain 10 shield; adjacent allies gain 6.'},
    passive:{name:'Immovable', desc:'Cannot be shoved; counterattacks at full power.'} },
  { id:'medic', name:'Finch Medic', hero:'Lio', glyph:'+', color:'#7fd08a', hp:24, atk:7, def:2, move:5, range:[1,2], speed:11,
    ability:{name:'Mend Song', kind:'heal', power:14, range:3, cd:1, desc:'Heal an ally for 14 and cleanse status.'},
    passive:{name:'Field Dressing', desc:'Allies starting beside Lio heal 3.'} },
  { id:'duelist', name:'Lynx Duelist', hero:'Sable', glyph:'L', color:'#b48ce0', hp:28, atk:13, def:3, move:5, range:[1,1], speed:13,
    ability:{name:'Twin Fang', kind:'twin', power:7, range:1, cd:2, desc:'Strike twice for 7 each; second cannot miss.'},
    passive:{name:'Riposte', desc:'Counterattacks deal +4 damage.'} },
  { id:'alchemist', name:'Toad Alchemist', hero:'Moss', glyph:'T', color:'#8fbf4d', hp:26, atk:10, def:2, move:4, range:[2,3], speed:6,
    ability:{name:'Ember Flask', kind:'burn', power:8, range:3, cd:2, desc:'8 damage and burn 3/turn for 2 turns.'},
    passive:{name:'Marshborn', desc:'Marsh heals Moss; poison never sticks.'} },
  { id:'hexer', name:'Raven Hexer', hero:'Noct', glyph:'R', color:'#5a6fd6', hp:24, atk:11, def:2, move:4, range:[2,3], speed:9,
    ability:{name:'Thorn Hex', kind:'hex', power:6, range:3, cd:2, desc:'6 damage, -4 attack and slow for 2 turns.'},
    passive:{name:'Omen', desc:'First attack each battle always crits.'} },
];

export const ENEMIES = [
  { id:'spear', name:'Thistle Spear', glyph:'s', color:'#a84f6d', hp:26, atk:10, def:3, move:4, range:[1,1], speed:7, ai:'hunter' },
  { id:'brute', name:'Bramble Brute', glyph:'B', color:'#7a4a2d', hp:46, atk:13, def:5, move:3, range:[1,1], speed:4, ai:'brute' },
  { id:'hound', name:'Mire Hound', glyph:'h', color:'#6d7a4f', hp:22, atk:11, def:2, move:6, range:[1,1], speed:12, ai:'flanker' },
  { id:'crow', name:'Ash Crow', glyph:'c', color:'#444b57', hp:20, atk:10, def:1, move:5, range:[2,3], speed:11, ai:'sniper' },
  { id:'beetle', name:'Stone Beetle', glyph:'k', color:'#8a8f98', hp:52, atk:9, def:8, move:3, range:[1,1], speed:3, ai:'brute' },
  { id:'witch', name:'Thorn Witch', glyph:'w', color:'#9350a8', hp:24, atk:12, def:2, move:4, range:[2,3], speed:8, ai:'hexer' },
  { id:'pike', name:'River Pike', glyph:'p', color:'#3f7f8c', hp:24, atk:12, def:2, move:5, range:[1,2], speed:10, ai:'flanker' },
  { id:'stag', name:'Hollow Stag', glyph:'★', color:'#d64545', hp:78, atk:13, def:5, move:4, range:[1,2], speed:8, ai:'boss', boss:true },
];
export const classById = (id) => CLASSES.find((c) => c.id === id);
export const enemyById = (id) => ENEMIES.find((c) => c.id === id);
export const ABILITY_COUNT = CLASSES.length * 2 + ORDERS.length; // 24
