// Screenshot staging v2 (?shot=cover|campaign|boss|roster): real game
// states, arranged mid-action so a still frame shows the whole tactics
// loop — grid, silhouettes, move/attack/threat overlays, path, preview,
// turn order, objective, weather and the scale strip.
export function stageShot(app, shot) {
  if (shot === 'campaign') {
    app.screen = 'menu'; app.menuTab = 'missions'; app.gold = 640;
    app.cleared = new Set([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]);
    return;
  }
  if (shot === 'roster') {
    app.screen = 'menu'; app.menuTab = 'roster'; app.gold = 640;
    app.party = ['captain','archer','owl','warden','medic','bear'];
    app.cleared = new Set([1,2,3,4,5,6,7,8,9,10,11,12]);
    return;
  }
  if (shot === 'boss') {
    // Mission 36: the Ember Boar King, telegraph live, squad closing in.
    app.party = ['captain','archer','warden','medic','bear','goat'];
    app.startBattle({ mode: 'campaign', mission: 35, seed: 424242 });
    const s = app.state;
    const boss = s.units.find((u) => u.boss);
    boss.x = 8; boss.y = 3; boss.hp = 64; boss.marked = 2;
    const place = (cls, x, y, hp) => { const u = s.units.find((v) => v.classId === cls); u.x = x; u.y = y; if (hp) u.hp = hp; return u; };
    place('warden', 6, 3, 31); place('bear', 6, 4, 39); place('captain', 5, 4);
    place('archer', 4, 2); place('medic', 5, 6); place('goat', 7, 5, 27);
    const foes = s.units.filter((u) => u.side === 'enemy' && !u.boss);
    const spots = [[9,1],[10,4],[9,6],[11,2],[10,7],[11,5]];
    foes.forEach((f, i) => { if (spots[i]) { f.x = spots[i][0]; f.y = spots[i][1]; } });
    s.round = 4;
    s.log = ['The Ember Boar King telegraphs Ember Charge — red tiles burn next turn!',
      'Willa marked the King: every hit lands +4 harder.',
      'Rowan cleaves the boar and wasp for 8 each.'];
    app.forceActive('bear');
    app.hoverTarget(boss);
    app.cursor = { x: 7, y: 4 };
    app.addCallout(boss.x, boss.y, 'BOSS 64 HP · MARKED', '#ff6b5e', true);
    app.addCallout(6, 4, 'CLEAVE -8 -8', '#ffd34d');
    app.addFx({ kind: 'burst', x: 7, y: 5, color: '#ff9d3c' });
    return;
  }
  // Cover: Act II Hill of Ashes in a gale — archer + owl combo on high
  // ground, marked foe, move/attack/threat overlays and a live preview.
  app.party = ['captain','archer','owl','warden','medic','skirmisher'];
  app.startBattle({ mode: 'campaign', mission: 16, seed: 20261214 });
  const s = app.state;
  const place = (cls, x, y, hp) => { const u = s.units.find((v) => v.classId === cls); u.x = x; u.y = y; if (hp) u.hp = hp; return u; };
  place('archer', 5, 2); place('owl', 5, 3); place('captain', 4, 4);
  place('warden', 6, 4, 38); place('medic', 3, 5); place('skirmisher', 7, 5, 19);
  const foes = s.units.filter((u) => u.side === 'enemy');
  const spots = [[8,2,13],[9,1],[8,4,24],[10,5],[9,6],[10,2],[11,4]];
  foes.forEach((f, i) => { if (spots[i]) { f.x = spots[i][0]; f.y = spots[i][1]; if (spots[i][2]) f.hp = spots[i][2]; } });
  if (foes[0]) foes[0].marked = 2;
  s.round = 3; s.weather = 'wind';
  s.log = ['Tallin crits the marked crow for -16 — combo Two Eyes High!',
    'Thistle Spear missed Hollis (60%: forest cover -25%).',
    'Gale wind: shots from hills gain +10% hit.'];
  app.forceActive('archer');
  app.hoverTarget(foes[0]);
  app.cursor = { x: 6, y: 2 };
  app.addCallout(foes[0].x, foes[0].y, '-16 CRIT!', '#ffd34d', true);
  app.addCallout(5, 2, 'TWO EYES HIGH!', '#a8e063');
  app.addCallout(6, 4, 'MISS · cover', '#cfd6dd');
  app.addFx({ kind: 'shot', x: 5, y: 2, x2: 8, y2: 2, color: '#ffe9b0' });
  app.addFx({ kind: 'burst', x: 8, y: 2, color: '#ffb37a' });
  app.addFx({ kind: 'sparkle', x: 3, y: 5, color: '#7fe08a' });
}
