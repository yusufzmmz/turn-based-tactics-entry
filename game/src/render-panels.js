// DOM panels: objective, active unit, damage preview, orders, battle log,
// campaign map with 12 missions, roster of 10 classes, upgrade shop.
import { CLASSES, ORDERS, classById } from './data-units.js';
import { MISSIONS, MODES, UPGRADES, TERRAIN } from './data-missions.js';
import { alive, modeName } from './state.js';
import { tileAt } from './board.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

export function topbarHtml(app) {
  const s = app.state;
  const where = app.screen === 'battle' && s
    ? `${modeName(s.mode)} · ${s.mode === 'campaign' ? s.mission.name : 'Seed ' + s.seed} · Round ${s.round}`
    : '10 classes · 24 abilities · 12 missions · 4 modes';
  return `<h1>🏳 Wrenwood Banner</h1><div class="sub">${esc(where)}</div><div class="spacer"></div>
    <div class="badge gold">🪙 ${app.gold} gold</div>
    <div class="badge">★ ${app.cleared.size}/12 missions</div>`;
}
export function turnbarHtml(state) {
  if (!state) return '<div class="label">Turn order</div><div>Pick a mission to begin.</div>';
  const order = [state.activeId, ...state.queue].filter(Boolean)
    .map((id) => state.units.find((u) => u.id === id)).filter((u) => u && u.hp > 0);
  const chips = order.slice(0, 13).map((u) =>
    `<div class="turnchip ${u.side} ${u.id === state.activeId ? 'active' : ''}">
       <span class="g" style="color:${u.color}">${u.glyph}</span><span>${esc(u.short)}</span>
       <span>${u.hp} HP</span></div>`).join('');
  return `<div class="label">Turn<br>order →</div>${chips}`;
}
function unitCard(u) {
  const cls = classById(u.classId);
  const status = [u.burn && 'burning', u.poison && 'poisoned', u.rooted && 'rooted',
    u.overwatch && 'overwatch', u.braced && 'braced', u.hexed && 'hexed', u.shield && `shield ${u.shield}`]
    .filter(Boolean).join(' · ');
  return `<h2>${u.glyph} ${esc(u.name)}</h2>
    <p><b>${u.hp}/${u.maxHp} HP</b> · ATK ${u.atk} · DEF ${u.def} · Move ${u.move} · Range ${u.range[0]}–${u.range[1]} · AP ${u.ap}</p>
    ${cls ? `<p class="ab">✦ <b>${cls.ability.name}</b>${u.cd ? ` (ready in ${u.cd})` : ''} — ${cls.ability.desc}</p>
    <p>Passive <b>${cls.passive.name}</b> — ${cls.passive.desc}</p>` : ''}
    ${status ? `<p>Status: ${status}</p>` : ''}`;
}
export function battlePanelHtml(app) {
  const s = app.state, active = s.units.find((u) => u.id === s.activeId);
  const sel = s.units.find((u) => u.id === app.selectedId) || active;
  const foes = alive(s, 'enemy').length, party = alive(s, 'player').length;
  let html = `<div class="card objective"><h2>🎯 ${esc(s.goalText)}</h2>
    <p>${party} heroes standing · ${foes} foes left${s.objective === 'seize' ? ` · shrine held ${s.holdTurns}/2` : ''}
    ${s.mode === 'endless' ? ` · wave ${s.wave}` : ''}</p></div>`;
  if (s.result) {
    const win = s.result === 'victory';
    html += `<div class="card result"><h2>${win ? '🏆 VICTORY!' : '💀 The banner falls'}</h2>
      <div class="stars">${win ? '★★★' : '☆☆☆'}</div>
      <p>${win ? `+${s.mode === 'campaign' ? s.mission.reward : 60} gold · ${party} heroes standing · round ${s.round}`
               : 'Reposition, use forest cover and high ground, and try again.'}</p>
      <div class="btnrow" style="justify-content:center;margin-top:8px">
      ${win && s.mode === 'campaign' && s.mission.id < 12 ? '<button class="primary" data-act="next">Next mission →</button>' : ''}
      ${win && s.mode === 'endless' ? '<button class="primary" data-act="wave">Next wave →</button>' : ''}
      <button data-act="retry">↻ Replay</button><button data-act="menu">Campaign map</button></div></div>`;
  } else if (sel) {
    html += `<div class="card">${unitCard(sel)}
      <p style="color:#cfe3c0">On ${TERRAIN[tileAt(s, sel.x, sel.y)].name}${TERRAIN[tileAt(s, sel.x, sel.y)].label ? ' — ' + TERRAIN[tileAt(s, sel.x, sel.y)].label : ''}.
      ${active && active.side === 'player' ? `Blue = move · red = attack range. Click a tile, then a foe.` : 'Enemy is moving…'}</p></div>`;
  }
  if (app.preview && !s.result) {
    const p = app.preview;
    html += `<div class="card preview"><h3>⚔ Damage preview — ${esc(p.targetName)}</h3>
      <div class="big">${p.hit}% to hit · ${p.dmg} damage${p.kill ? ' · LETHAL ☠' : ''}</div>
      <p class="why">Crit ${p.crit}%${p.flank ? ' · flanking!' : ''}${p.notes.length ? ' · ' + esc(p.notes.join(' · ')) : ' · clean shot'}</p>
      <p class="why">Click the foe again to strike, or pick another tile.</p></div>`;
  }
  if (active && active.side === 'player' && !s.result) {
    const cls = classById(active.classId);
    html += `<div class="card"><h3>Orders — ${esc(active.short)} (${active.ap} AP)</h3><div class="btnrow">
      <button data-act="ability" ${active.cd || !active.ap ? 'disabled' : ''} class="${app.arming === 'ability' ? 'sel' : ''}">✦ ${cls.ability.name} <span class="kbd">1</span></button>
      ${ORDERS.map((o, i) => `<button data-act="order:${o.id}" title="${o.desc}" ${!active.ap ? 'disabled' : ''}
        class="${app.arming === o.id ? 'sel' : ''}">${o.name} <span class="kbd">${i + 2}</span></button>`).join('')}
      <button class="primary" data-act="end">End turn <span class="kbd">Space</span></button>
      <button data-act="menu">Map</button></div>
      <p style="margin-top:5px">${app.arming ? 'Now click a target tile or unit. <span class="kbd">Esc</span> cancels.'
        : 'Keys: <span class="kbd">Tab</span> inspect · arrows move cursor · <span class="kbd">Enter</span> confirm.'}</p></div>`;
  }
  html += `<div class="card" id="log"><h3>📜 Battle log</h3><ul>${s.log.slice(0, 3).map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>`;
  return html;
}
export function menuPanelHtml(app) {
  if (app.menuTab === 'roster') {
    return `<div class="card"><h2>🪶 Roster — 10 classes, 24 abilities</h2>
      <p>Every hero: 1 signature ability + 1 passive. Plus 4 orders: ${ORDERS.map((o) => o.name).join(', ')}.</p>
      <div class="btnrow" style="margin-top:6px"><button data-act="tab:missions">Missions</button>
      <button data-act="tab:upgrades">Camp upgrades</button></div></div>
      <div class="card scroll"><div class="grid2">${CLASSES.map((c) =>
        `<div class="unitcard"><b style="color:${c.color}">${c.glyph} ${c.hero} · ${c.name}</b><br>
         ${c.hp} HP · ATK ${c.atk} · DEF ${c.def} · Move ${c.move} · Range ${c.range[0]}–${c.range[1]}<br>
         <span class="ab">✦ ${c.ability.name}</span> · Passive: ${c.passive.name}</div>`).join('')}
      </div></div>`;
  }
  if (app.menuTab === 'upgrades') {
    return `<div class="card"><h2>⛺ Camp upgrades — ${app.gold} gold</h2>
      <p>Win missions, earn gold, come back stronger. Upgrades are permanent.</p>
      <div class="btnrow" style="margin-top:6px"><button data-act="tab:missions">Missions</button>
      <button data-act="tab:roster">Roster</button></div></div>
      <div class="card scroll"><div class="grid2">${UPGRADES.map((u) =>
        `<button class="upgrade" data-act="buy:${u.id}" ${app.upgrades[u.id] || app.gold < u.cost ? 'disabled' : ''}>
         <b>${app.upgrades[u.id] ? '✓ ' : ''}${u.name}</b> · ${u.cost}g<br>${u.desc}</button>`).join('')}
      </div></div>`;
  }
  return `<div class="card"><h2>🗺 Campaign — 12 missions, 4 modes</h2>
    <div class="btnrow">${MODES.slice(1).map((m) =>
      `<button data-act="mode:${m.id}" title="${m.desc}">${m.name}</button>`).join('')}
      <button data-act="tab:roster">Roster · 10 classes</button>
      <button data-act="tab:upgrades">Upgrades · ${app.gold}g</button></div>
    <p style="margin-top:5px">Forest = cover -25% hit · Hill = +range · River hurts · Shrine heals. Flank for +damage.</p></div>
    <div class="card scroll"><div class="grid2">${MISSIONS.map((m) =>
      `<button class="mission" data-act="mission:${m.id - 1}">
       <b>${app.cleared.has(m.id) ? '★' : '☆'} ${m.id}. ${m.name}</b> · ${m.reward}g<br>
       <span class="goal">🎯 ${m.objective === 'seize' ? 'Hold shrine' : m.objective === 'survive' ? 'Survive' : m.objective === 'boss' ? 'Boss fight' : 'Rout foes'}</span> · ${m.foes.length} foes</button>`).join('')}
    </div></div>`;
}
