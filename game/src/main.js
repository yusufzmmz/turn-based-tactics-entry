// Wrenwood Banner v2 — application shell: screens, battle flow, rewards.
// 16 classes · 38 abilities · 36 missions · 6 modes · 16 foe kinds ·
// 3 bosses · 12 combos · 6 biomes · 4 weathers · terrain tactics.
import { createBattle, alive, PARTY } from './state.js';
import { reachableTiles, attackTiles, threatTiles, pathTo, canHit, unitAt } from './board.js';
import { beginActivation, doMove, doAttack, doOrder, doAbility, endActivation, runUntilPlayer } from './actions.js';
import { previewAttack } from './combat.js';
import { drawBoard } from './render-board.js';
import { topbarHtml, turnbarHtml, battlePanelHtml, menuPanelHtml } from './render-panels.js';
import { UPGRADES } from './data-missions.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { beep } from './audio.js';

const $ = (id) => document.getElementById(id);
const app = {
  screen: 'menu', menuTab: 'missions', state: null, gold: 120,
  cleared: new Set(), upgrades: {}, party: [...PARTY], featsDone: new Set(),
  selectedId: null, arming: null, preview: null, hover: null, cursor: null,
  callouts: [], fx: [], rewarded: false, showThreat: false,
  battleOpts: { mode: 'campaign', mission: 0 },
};
try {
  const save = JSON.parse(localStorage.getItem('wrenwood2') || 'null');
  if (save) {
    app.gold = save.gold ?? 120;
    app.cleared = new Set(save.cleared || []);
    app.upgrades = save.upgrades || {};
    if (Array.isArray(save.party) && save.party.length === 6) app.party = save.party;
    app.featsDone = new Set(save.feats || []);
  }
} catch { /* fresh banner */ }
function persist() {
  try { localStorage.setItem('wrenwood2', JSON.stringify(
    { gold: app.gold, cleared: [...app.cleared], upgrades: app.upgrades,
      party: app.party, feats: [...app.featsDone] })); } catch {}
}
function refreshFeats() {
  const f = app.featsDone;
  const clear = (id) => { if (app.cleared.has(id)) f.add(id); };
  for (let i = 1; i <= 12; i++) clear(i);
  if (app.cleared.has(24)) { f.add(13); f.add(14); }
  if (app.cleared.has(36)) { f.add(15); f.add(16); }
  if (app.party.length === 6) f.add(17);
  if (Object.keys(app.upgrades).length >= 12) f.add(23);
  if (app.cleared.size >= 36) f.add(24);
}
app.addCallout = (x, y, text, color, big) =>
  app.callouts.push({ x, y, text, color, big, born: performance.now() });
app.addFx = (fx) => app.fx.push({ ...fx, born: performance.now() });
function drainEvents(events) {
  for (const e of events) {
    if (e.type === 'callout') app.addCallout(e.x, e.y, e.text, e.color, e.big);
    if (e.type === 'fx') app.addFx(e);
  }
  if (events.some((e) => e.text === 'CRIT!')) beep('crit');
  else if (events.some((e) => e.text === 'MISS')) beep('miss');
  else if (events.some((e) => e.type === 'callout')) beep('hit');
}
app.startBattle = (opts) => {
  app.battleOpts = opts;
  app.state = createBattle({ ...opts, upgrades: app.upgrades, gold: app.gold, party: app.party });
  app.screen = 'battle'; app.arming = null; app.preview = null; app.rewarded = false;
  const events = [];
  beginActivation(app.state, events);
  runUntilPlayer(app.state, events);
  drainEvents(events);
  const active = app.state.units.find((u) => u.id === app.state.activeId);
  app.selectedId = active?.id ?? null;
  render();
};
app.forceActive = (classId) => {
  const s = app.state, unit = s.units.find((u) => u.classId === classId);
  s.queue = s.units.filter((u) => u.hp > 0 && u.id !== unit.id)
    .sort((a, b) => b.speed - a.speed).map((u) => u.id);
  s.activeId = unit.id; unit.ap = 2; app.selectedId = unit.id;
};
app.hoverTarget = (target) => {
  const active = app.state.units.find((u) => u.id === app.state.activeId);
  if (active && target) app.preview = { ...previewAttack(app.state, active, target), targetName: target.name, targetId: target.id };
};
function finishIfDone() {
  const s = app.state;
  if (!s?.result || app.rewarded) return;
  app.rewarded = true;
  if (s.result === 'victory') {
    beep('win');
    app.gold += s.mode === 'campaign' ? s.mission.reward : 80;
    if (s.mode === 'campaign') app.cleared.add(s.mission.id);
    if (s.mode === 'bossrush' && s.wave >= 3) app.featsDone.add(20);
    if (s.mode === 'trials') app.featsDone.add(21);
    if (s.mode === 'endless' && s.wave >= 5) app.featsDone.add(22);
    refreshFeats(); persist();
  } else beep('down');
}
function afterAction(events) {
  drainEvents(events);
  const s = app.state;
  const active = s.units.find((u) => u.id === s.activeId);
  if (!s.result && active && (active.ap <= 0 || active.hp <= 0)) {
    const ev2 = [];
    endActivation(s, ev2);
    runUntilPlayer(s, ev2);
    drainEvents(ev2);
  }
  const now = s.units.find((u) => u.id === s.activeId);
  if (now) app.selectedId = now.id;
  app.preview = null; app.arming = null;
  finishIfDone();
  render();
}
app.onHover = (tile) => {
  app.hover = tile; app.cursor = tile;
  const s = app.state;
  if (app.screen !== 'battle' || !s || s.result) return;
  const active = s.units.find((u) => u.id === s.activeId);
  const target = unitAt(s, tile.x, tile.y);
  if (active?.side === 'player' && target?.side === 'enemy' && canHit(s, active, target)) {
    app.hoverTarget(target);
  } else if (app.preview && target?.id !== app.preview.targetId) app.preview = null;
  renderPanel();
};
app.moveCursor = (dx, dy) => {
  const c = app.cursor || { x: 5, y: 3 };
  app.onHover({ x: Math.max(0, Math.min(11, c.x + dx)), y: Math.max(0, Math.min(7, c.y + dy)) });
};
app.onTile = (tile) => {
  const s = app.state;
  if (app.screen !== 'battle' || !s || s.result) return;
  const active = s.units.find((u) => u.id === s.activeId);
  if (!active || active.side !== 'player') return;
  const target = unitAt(s, tile.x, tile.y);
  const events = [];
  if (app.arming === 'ability') {
    if (doAbility(s, active, target || { x: tile.x, y: tile.y, hp: 1 }, events)) return afterAction(events);
    app.arming = null; render(); return;
  }
  if (app.arming === 'shove') {
    if (target && doOrder(s, active, 'shove', target, events)) return afterAction(events);
    app.arming = null; render(); return;
  }
  if (target?.side === 'enemy' && canHit(s, active, target)) {
    if (app.preview?.targetId !== target.id) { app.hoverTarget(target); render(); return; }
    if (doAttack(s, active, target, events)) return afterAction(events);
  }
  if (target?.side === 'player') { app.selectedId = target.id; beep('select'); render(); return; }
  if (doMove(s, active, tile.x, tile.y, events)) { beep('move'); return afterAction(events); }
  render();
};
app.onAction = (act) => {
  const s = app.state;
  if (act === 'cancel') { app.arming = null; app.preview = null; render(); return; }
  if (act === 'danger') { app.showThreat = !app.showThreat; render(); return; }
  if (act.startsWith('tab:')) { app.menuTab = act.slice(4); app.screen = 'menu'; render(); return; }
  if (act.startsWith('mission:')) return app.startBattle({ mode: 'campaign', mission: Number(act.slice(8)) });
  if (act.startsWith('trial:')) return app.startBattle({ mode: 'trials', trial: Number(act.slice(6)) });
  if (act.startsWith('squad:')) {
    const id = act.slice(6);
    if (app.party.includes(id)) {
      if (app.party.length > 1) app.party = app.party.filter((p) => p !== id);
    } else if (app.party.length < 6) app.party = [...app.party, id];
    else app.party = [...app.party.slice(1), id];
    refreshFeats(); persist(); render(); return;
  }
  if (act.startsWith('mode:')) {
    const mode = act.slice(5);
    if (mode === 'trials') { app.menuTab = 'trials'; app.screen = 'menu'; render(); return; }
    return app.startBattle({ mode, seed: mode === 'skirmish' ? (Date.now() % 900000) + 1000 : undefined });
  }
  if (act.startsWith('buy:')) {
    const up = UPGRADES.find((u) => u.id === act.slice(4));
    if (up && !app.upgrades[up.id] && app.gold >= up.cost) {
      app.gold -= up.cost; app.upgrades[up.id] = true; refreshFeats(); persist(); beep('heal');
    }
    render(); return;
  }
  if (act === 'menu') { app.screen = 'menu'; app.menuTab = 'missions'; render(); return; }
  if (act === 'retry') return app.startBattle({ ...app.battleOpts });
  if (act === 'next') return app.startBattle({ mode: 'campaign', mission: s.mission.id });
  if (act === 'wave' || act === 'bosswave') {
    const hp = {};
    for (const u of alive(s, 'player')) hp[u.classId] = u.hp;
    return app.startBattle({ mode: act === 'wave' ? 'endless' : 'bossrush',
      wave: s.wave + 1, partyHp: hp, seed: 777 + s.wave * 131,
      mission: s.mission.id - 1 });
  }
  if (app.screen !== 'battle' || !s || s.result) return;
  const active = s.units.find((u) => u.id === s.activeId);
  if (!active || active.side !== 'player') return;
  const events = [];
  if (act === 'end') { endActivation(s, events); runUntilPlayer(s, events); return afterAction(events); }
  if (act === 'inspect') {
    const party = alive(s, 'player');
    const i = party.findIndex((u) => u.id === app.selectedId);
    app.selectedId = party[(i + 1) % party.length]?.id; render(); return;
  }
  if (act === 'ability') {
    const cls = active.classId;
    if (['captain', 'warden', 'hare', 'bear'].includes(cls)) {
      if (doAbility(s, active, null, events)) return afterAction(events);
    } else { app.arming = app.arming === 'ability' ? null : 'ability'; render(); }
    return;
  }
  if (act.startsWith('order:')) {
    const order = act.slice(6);
    if (order === 'shove') { app.arming = app.arming === 'shove' ? null : 'shove'; render(); return; }
    if (doOrder(s, active, order, null, events)) return afterAction(events);
  }
};
function renderPanel() {
  $('topbar').innerHTML = topbarHtml(app);
  $('panel').innerHTML = app.screen === 'battle' && app.state ? battlePanelHtml(app) : menuPanelHtml(app);
  $('turnbar').innerHTML = turnbarHtml(app.screen === 'battle' ? app.state : null);
  for (const btn of document.querySelectorAll('[data-act]')) {
    btn.onclick = () => app.onAction(btn.dataset.act);
  }
}
function render() { renderPanel(); }
// Menu backdrop: a staged battle board behind the campaign panel.
refreshFeats();
app.startBattle({ mode: 'campaign', mission: 4, seed: 20261213 });
app.screen = 'menu';
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(app, shot);
attachInput($('board'), app);
render();
const ctx = $('board').getContext('2d');
function frame(t) {
  const s = app.state;
  const active = s?.units.find((u) => u.id === s.activeId);
  const show = app.screen === 'battle' && active?.side === 'player' && !s.result;
  const moveTiles = show && active.ap > 0 && !active.rooted ? reachableTiles(s, active) : [];
  const target = app.preview
    ? s.units.find((u) => u.id === app.preview.targetId) : null;
  drawBoard(ctx, s, {
    selectedId: app.selectedId, hover: app.cursor, callouts: app.callouts, fx: app.fx,
    moveTiles,
    attackTiles: show ? attackTiles(s, active) : [],
    threatTiles: show && app.showThreat ? threatTiles(s) : [],
    path: show && app.cursor ? pathTo(moveTiles, app.cursor.x, app.cursor.y) : [],
    activePos: active ? { x: active.x, y: active.y } : null,
    targetPos: target ? { x: target.x, y: target.y } : null,
  }, t);
  app.callouts = app.callouts.filter((c) => t - c.born < 1750);
  app.fx = app.fx.filter((f) => t - f.born < 700);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__wrenwood = app; // playtest/QA handle
