// DOM panels v2: scale strip, objective + biome/weather chips, active
// unit, damage preview with combo, 6 orders + danger toggle, battle log,
// campaign map (36 missions, 3 acts), squad picker (16 classes),
// 24 upgrades, 24 trials, 24 feats.
import { CLASSES, ORDERS, ENEMIES, COMBOS, classById } from './data-units.js';
import { MISSIONS, MODES, UPGRADES, TERRAIN, BIOMES, WEATHERS, TRIALS, FEATS } from './data-missions.js';
import { alive, modeName } from './state.js';
import { tileAt } from './board.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const SCALE_LINE = '16 classes · 38 abilities · 36 missions · 6 modes · 16 foe kinds · 3 bosses';

export function topbarHtml(app) {
  const s = app.state;
  const where = app.screen === 'battle' && s
    ? `${modeName(s.mode)} · ${s.mode === 'campaign' ? `Act ${s.mission.act} — ${s.mission.name}` : s.mode === 'trials' ? s.trial.name : 'Seed ' + s.seed} · Round ${s.round}`
    : SCALE_LINE;
  return `<h1>🏳 Wrenwood Banner <span class="ver">v2</span></h1><div class="sub">${esc(where)}</div><div class="spacer"></div>
    <div class="badge gold">🪙 ${app.gold} gold</div>
    <div class="badge">★ ${app.cleared.size}/36 missions</div>`;
}
export function turnbarHtml(state) {
  if (!state) return '<div class="label">Turn order</div><div>Pick a mission to begin.</div>';
  const order = [state.activeId, ...state.queue].filter(Boolean)
    .map((id) => state.units.find((u) => u.id === id)).filter((u) => u && u.hp > 0);
  const chips = order.slice(0, 15).map((u) =>
    `<div class="turnchip ${u.side} ${u.id === state.activeId ? 'active' : ''}">
       <span class="g" style="color:${u.color}">${u.glyph}</span><span>${esc(u.short)}</span>
       <span>${u.hp} HP</span></div>`).join('');
  return `<div class="label">Turn<br>order →</div>${chips}`;
}
function unitCard(u) {
  const cls = classById(u.classId);
  const status = [u.burn && 'burning', u.poison && 'poisoned', u.rooted && 'rooted',
    u.overwatch && 'overwatch', u.braced && 'braced', u.hexed && 'hexed',
    u.marked && 'MARKED', u.shield && `shield ${u.shield}`]
    .filter(Boolean).join(' · ');
  return `<h2>${u.glyph} ${esc(u.name)}${u.boss ? ' 👑' : ''}</h2>
    <p><b>${u.hp}/${u.maxHp} HP</b> · ATK ${u.atk} · DEF ${u.def} · Move ${u.move + (u.tempMove || 0)} · Range ${u.range[0]}–${u.range[1]} · AP ${u.ap}</p>
    ${cls ? `<p class="ab">✦ <b>${cls.ability.name}</b>${u.cd ? ` (ready in ${u.cd})` : ''} — ${cls.ability.desc}</p>
    <p>Passive <b>${cls.passive.name}</b> — ${cls.passive.desc}</p>` : ''}
    ${u.bossAbility ? `<p class="ab">👑 <b>${u.bossAbility}</b> — telegraphed in red, strikes on even rounds.</p>` : ''}
    ${status ? `<p>Status: ${status}</p>` : ''}`;
}
export function battlePanelHtml(app) {
  const s = app.state, active = s.units.find((u) => u.id === s.activeId);
  const sel = s.units.find((u) => u.id === app.selectedId) || active;
  const foes = alive(s, 'enemy').length, party = alive(s, 'player').length;
  const biome = BIOMES[s.biome], weather = WEATHERS[s.weather];
  let html = `<div class="card objective"><h2>🎯 ${esc(s.goalText)}</h2>
    <p>${party} heroes standing · ${foes} foes left${s.objective === 'seize' ? ` · shrine held ${s.holdTurns}/2` : ''}
    ${s.mode === 'endless' || s.mode === 'bossrush' ? ` · wave ${s.wave}` : ''}
    ${s.mode === 'trials' ? ` · round ${s.round}/${s.trial.roundLimit}` : ''}</p>
    <p class="chips"><span class="chip">🗺 ${biome.name}</span>
    <span class="chip" title="${weather.desc}">${weather.icon} ${weather.name}</span>
    <span class="chip">${weather.desc}</span></p>
    <p class="scaleline">16 classes · 38 abilities · 36 missions · 6 modes · 3 bosses</p></div>`;
  if (s.result) {
    const win = s.result === 'victory';
    html += `<div class="card result"><h2>${win ? '🏆 VICTORY!' : '💀 The banner falls'}</h2>
      <div class="stars">${win ? '★★★' : '☆☆☆'}</div>
      <p>${win ? `+${s.mode === 'campaign' ? s.mission.reward : 80} gold · ${party} heroes standing · round ${s.round} · ${s.stats.downs} foes down`
               : 'Reposition, use forest cover and high ground, mark the big foe, and try again.'}</p>
      <div class="btnrow" style="justify-content:center;margin-top:8px">
      ${win && s.mode === 'campaign' && s.mission.id < 36 ? '<button class="primary" data-act="next">Next mission →</button>' : ''}
      ${win && s.mode === 'endless' ? '<button class="primary" data-act="wave">Next wave →</button>' : ''}
      ${win && s.mode === 'bossrush' && s.wave < 3 ? '<button class="primary" data-act="bosswave">Next boss →</button>' : ''}
      <button data-act="retry">↻ Replay</button><button data-act="menu">Campaign map</button></div></div>`;
  } else if (sel) {
    const ter = TERRAIN[tileAt(s, sel.x, sel.y)];
    html += `<div class="card">${unitCard(sel)}
      <p style="color:#cfe3c0">On ${ter.name}${ter.label ? ' — ' + ter.label : ''} · cyan = move · red = attack${active && active.side !== 'player' ? ' · enemy moving…' : ''}</p></div>`;
  }
  if (app.preview && !s.result) {
    const p = app.preview;
    html += `<div class="card preview"><h3>⚔ Damage preview — ${esc(p.targetName)}</h3>
      <div class="big">${p.hit}% to hit · ${p.dmg} damage${p.kill ? ' · LETHAL ☠' : ''}</div>
      <p class="why">Crit ${p.crit}%${p.flank ? ' · flanking!' : ''}${p.combo ? ` · combo ${esc(p.combo)}!` : ''}${p.notes.length ? ' · ' + esc(p.notes.join(' · ')) : ' · clean shot'}</p>
      <p class="why">Click the foe again to strike, or pick another tile.</p></div>`;
  }
  if (active && active.side === 'player' && !s.result) {
    const cls = classById(active.classId);
    html += `<div class="card"><h3>Orders — ${esc(active.short)} (${active.ap} AP)</h3><div class="btnrow">
      <button data-act="ability" ${active.cd || !active.ap ? 'disabled' : ''} class="${app.arming === 'ability' ? 'sel' : ''}">✦ ${cls.ability.name} <span class="kbd">1</span></button>
      ${ORDERS.map((o, i) => `<button data-act="order:${o.id}" title="${o.desc}" ${!active.ap ? 'disabled' : ''}
        class="${app.arming === o.id ? 'sel' : ''}">${o.name} <span class="kbd">${i + 2}</span></button>`).join('')}
      <button data-act="danger" class="${app.showThreat ? 'sel' : ''}">⚠ Danger</button>
      <button class="primary" data-act="end">End turn <span class="kbd">Space</span></button>
      <button data-act="menu">Map</button></div>
      ${app.arming ? '<p style="margin-top:4px">Now click a target tile or unit. <span class="kbd">Esc</span> cancels.</p>' : ''}</div>`;
  }
  html += `<div class="card" id="log"><h3>📜 Battle log</h3><ul>${s.log.slice(0, 3).map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>`;
  return html;
}
function tabRow(app) {
  const tab = (id, label) =>
    `<button data-act="tab:${id}" class="${app.menuTab === id ? 'sel' : ''}">${label}</button>`;
  return `<div class="btnrow">${tab('missions', '36 Missions')}${tab('roster', '16 Classes')}
    ${tab('upgrades', '24 Upgrades')}${tab('trials', '24 Trials')}${tab('feats', '24 Feats')}</div>`;
}
export function menuPanelHtml(app) {
  if (app.menuTab === 'roster') {
    return `<div class="card"><h2>🪶 Squad — pick 6 of 16 classes</h2>
      <p>38 abilities · 12 combos (${COMBOS[0].name}, ${COMBOS[1].name}…). Tap to swap.</p>
      ${tabRow(app)}</div>
      <div class="card"><div class="grid2 tight">${CLASSES.map((c) => {
        const inSquad = app.party.includes(c.id);
        return `<button class="unitcard ${inSquad ? 'insquad' : ''}" data-act="squad:${c.id}">
         <b style="color:${c.color}">${c.glyph} ${c.hero} · ${c.name}</b>${inSquad ? ' ✓' : ''}<br>
         ${c.hp}HP ATK${c.atk} DEF${c.def} Mv${c.move} · <span class="ab">✦${c.ability.name}</span></button>`;
      }).join('')}</div></div>`;
  }
  if (app.menuTab === 'upgrades') {
    return `<div class="card"><h2>⛺ Camp upgrades — ${app.gold} gold</h2>
      <p>24 permanent upgrades. Win missions, earn gold, come back stronger.</p>
      ${tabRow(app)}</div>
      <div class="card"><div class="grid3 tight">${UPGRADES.map((u) =>
        `<button class="upgrade" data-act="buy:${u.id}" ${app.upgrades[u.id] || app.gold < u.cost ? 'disabled' : ''}>
         <b>${app.upgrades[u.id] ? '✓ ' : ''}${u.name}</b> · ${u.cost}g<br>${u.desc}</button>`).join('')}
      </div></div>`;
  }
  if (app.menuTab === 'trials') {
    return `<div class="card"><h2>🧩 Puzzle Trials — 24 named trials</h2>
      <p>Rout every foe inside the round limit. Same squad, same orders, tighter clock.</p>
      ${tabRow(app)}</div>
      <div class="card"><div class="grid3 tight">${TRIALS.map((tr) =>
        `<button class="mission" data-act="trial:${tr.id - 1}">
         <b>${tr.id}. ${tr.name}</b><br><span class="goal">🎯 ${tr.goal}</span></button>`).join('')}
      </div></div>`;
  }
  if (app.menuTab === 'feats') {
    const done = app.featsDone || new Set();
    return `<div class="card"><h2>🏅 Feats — ${done.size}/24 earned</h2>
      <p>Named goals across the campaign, modes and camp.</p>
      ${tabRow(app)}</div>
      <div class="card"><div class="grid3 tight">${FEATS.map((f) =>
        `<div class="unitcard ${done.has(f.id) ? 'insquad' : ''}">
         <b>${done.has(f.id) ? '🏅' : '☆'} ${f.name}</b></div>`).join('')}
      </div>
      <p style="margin-top:6px">Foe kinds: ${ENEMIES.map((e) => e.name).join(' · ')}</p></div>`;
  }
  const actCol = (act) => `<div class="actcol"><h3>Act ${act}${act === 1 ? ' · Meadow' : act === 2 ? ' · Thorn & Ember' : ' · Frost & Night'}</h3>
    ${MISSIONS.filter((m) => m.act === act).map((m) =>
      `<button class="mission" data-act="mission:${m.id - 1}">
       <b>${app.cleared.has(m.id) ? '★' : '☆'}${m.id}. ${m.name}</b><br>
       <span class="goal">${m.objective === 'seize' ? 'Hold shrine' : m.objective === 'survive' ? `Survive ${m.surviveRounds}` : m.objective === 'boss' ? '👑 Boss' : 'Rout'}</span> · ${m.foes.length} foes · ${m.reward}g ${WEATHERS[m.weather].icon}</button>`).join('')}
    </div>`;
  return `<div class="card"><h2>🗺 Campaign — 36 missions, 3 acts, 6 modes</h2>
    <div class="btnrow">${MODES.slice(1).map((m) =>
      `<button data-act="mode:${m.id}" title="${m.desc}">${m.name}</button>`).join('')}
    <button data-act="tab:roster">🪶 16 Classes</button>
    <button data-act="tab:upgrades">⛺ 24 Upgrades</button>
    <button data-act="tab:trials">🧩 24 Trials</button>
    <button data-act="tab:feats">🏅 24 Feats</button></div></div>
    <div class="card"><div class="acts">${actCol(1)}${actCol(2)}${actCol(3)}</div></div>`;
}
