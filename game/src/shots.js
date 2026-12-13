// Screenshot staging (?shot=cover|campaign|boss|roster): real game states,
// arranged mid-action so a still frame shows the whole tactics loop.
export function stageShot(app, shot) {
  if (shot === 'campaign') { app.screen = 'menu'; app.menuTab = 'missions'; app.gold = 340; app.cleared = new Set([1,2,3,4]); return; }
  if (shot === 'roster') { app.screen = 'menu'; app.menuTab = 'roster'; app.gold = 340; return; }
  if (shot === 'boss') {
    app.startBattle({ mode: 'campaign', mission: 11, seed: 424242 });
    const s = app.state;
    const boss = s.units.find((u) => u.boss);
    boss.x = 8; boss.y = 3; boss.hp = 61;
    const place = (cls, x, y, hp) => { const u = s.units.find((v) => v.classId === cls); u.x = x; u.y = y; if (hp) u.hp = hp; return u; };
    place('warden', 6, 3, 31); place('captain', 6, 4); place('archer', 4, 2);
    place('medic', 5, 5); place('skirmisher', 7, 5, 18); place('alchemist', 4, 6);
    s.round = 4; s.holdTurns = 0;
    s.log = ['The Hollow Stag telegraphs Thorn Nova — red tiles burn next turn!',
      'Hollis holds the shrine path. Lio readies Mend Song.',
      'Vesper slipped behind the brute: flank +10% hit.'];
    app.forceActive('warden');
    app.addCallout(boss.x, boss.y, 'BOSS 61 HP', '#ff6b5e', true);
    app.addCallout(6, 3, 'shield -6', '#9fd8ff');
    return;
  }
  // cover: Hill of Banners, archer active with range overlay + preview.
  app.startBattle({ mode: 'campaign', mission: 4, seed: 20261213 });
  const s = app.state;
  const place = (cls, x, y, hp) => { const u = s.units.find((v) => v.classId === cls); u.x = x; u.y = y; if (hp) u.hp = hp; return u; };
  place('archer', 5, 2); place('captain', 4, 4); place('warden', 6, 4, 38);
  place('medic', 3, 5); place('skirmisher', 7, 5); place('alchemist', 4, 6);
  const foes = s.units.filter((u) => u.side === 'enemy');
  const spots = [[8,2,17],[9,1],[8,4,29],[10,5],[9,6]];
  foes.forEach((f, i) => { if (spots[i]) { f.x = spots[i][0]; f.y = spots[i][1]; if (spots[i][2]) f.hp = spots[i][2]; } });
  s.round = 3;
  s.log = ['Tallin crits the Ash Crow for -14 from high ground!',
    'Thistle Spear missed Hollis (60%: forest cover -25%).',
    'Pip rallies: allies within 2 gain +4 attack.'];
  app.forceActive('archer');
  app.hoverTarget(foes[0]);
  app.addCallout(foes[0].x, foes[0].y, '-14 CRIT!', '#ffd34d', true);
  app.addCallout(6, 4, 'MISS · cover', '#cfd6dd');
}
