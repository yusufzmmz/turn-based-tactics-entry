// Turn flow and every player action: move, attack, signature abilities,
// universal orders, and advancing the initiative queue.
import { reachableTiles, canHit, unitAt, dist, tileAt } from './board.js';
import { resolveAttack, dealDamage, healUnit, tickUnit, previewAttack } from './combat.js';
import { classById } from './data-units.js';
import { alive, startRound, checkObjective, shrineHeld } from './state.js';
import { runEnemyTurn } from './ai.js';

export function beginActivation(state, events) {
  while (state.queue.length) {
    const id = state.queue.shift();
    const unit = state.units.find((u) => u.id === id);
    if (!unit || unit.hp <= 0) continue;
    state.activeId = unit.id;
    unit.ap = 2; unit.moved = 0;
    if (unit.cd > 0) unit.cd--;
    if (unit.hexed > 0) unit.hexed--;
    if (!tickUnit(state, unit, events)) { state.activeId = null; continue; }
    if (checkObjective(state)) return null;
    return unit;
  }
  // Round over: shrine holding, objective, fresh initiative.
  if (state.objective === 'seize') {
    state.holdTurns = shrineHeld(state) ? state.holdTurns + 1 : 0;
    if (state.holdTurns) state.log.unshift(`Shrine held ${state.holdTurns}/2 turns.`);
  }
  state.round++;
  if (checkObjective(state)) return null;
  startRound(state);
  return beginActivation(state, events);
}

export function doMove(state, unit, x, y, events) {
  if (unit.ap < 1 || unit.rooted) return false;
  const spot = reachableTiles(state, unit).find((t) => t.x === x && t.y === y);
  if (!spot) return false;
  unit.x = x; unit.y = y; unit.moved += spot.steps; unit.ap -= 1;
  events.push({ type: 'move', unitId: unit.id });
  for (const foe of alive(state, 'enemy')) {
    if (foe.overwatch && canHit(state, foe, unit)) {
      foe.overwatch = false;
      state.log.unshift(`${foe.name} fires on overwatch!`);
      resolveAttack(state, foe, unit, events);
      break;
    }
  }
  return true;
}
export function doAttack(state, unit, target, events) {
  if (unit.ap < 1 || !canHit(state, unit, target)) return false;
  unit.ap -= 1;
  const bonus = unit.classId === 'lancer' && unit.moved >= 3 ? 0 : 0;
  resolveAttack(state, unit, target, events, bonus);
  checkObjective(state);
  return true;
}
export function doOrder(state, unit, order, target, events) {
  if (unit.ap < 1) return false;
  if (order === 'overwatch') { unit.overwatch = true; unit.ap = 0; state.log.unshift(`${unit.name} sets overwatch.`); return true; }
  if (order === 'brace') { unit.braced = true; unit.ap -= 1; events.push({ type:'callout', x:unit.x, y:unit.y, text:'BRACED +4 DEF', color:'#9fd8ff' }); return true; }
  if (order === 'focus') { unit.focused = true; unit.ap -= 1; events.push({ type:'callout', x:unit.x, y:unit.y, text:'FOCUSED +20%', color:'#ffd34d' }); return true; }
  if (order === 'shove' && target && dist(unit, target) === 1 && target.classId !== 'warden') {
    const dx = Math.sign(target.x - unit.x), dy = Math.sign(target.y - unit.y);
    const nx = target.x + dx, ny = target.y + dy;
    unit.ap -= 1;
    if (nx >= 0 && ny >= 0 && nx < 12 && ny < 8 && !unitAt(state, nx, ny) && tileAt(state, nx, ny) !== '#') {
      target.x = nx; target.y = ny;
      const t = tileAt(state, nx, ny);
      state.log.unshift(`${unit.name} shoves ${target.name} into the ${t === '~' ? 'river' : t === 'M' ? 'marsh' : 'open'}!`);
      if (t === '~' || t === 'M') dealDamage(state, target, 4, unit, events);
    } else {
      state.log.unshift(`${unit.name} slams ${target.name} into stone for 5.`);
      dealDamage(state, target, 5, unit, events);
    }
    checkObjective(state);
    return true;
  }
  return false;
}
export function doAbility(state, unit, target, events) {
  const cls = classById(unit.classId);
  if (!cls || unit.ap < 1 || unit.cd > 0) return false;
  const ab = cls.ability;
  const needTarget = ['pin','heal','burn','hex','twin','blast','slip'].includes(ab.kind);
  if (needTarget && !target) return false;
  if (target && dist(unit, target) > ab.range && ab.kind !== 'slip') return false;
  unit.ap -= 1; unit.cd = ab.cd;
  state.log.unshift(`${unit.name} uses ${ab.name}!`);
  events.push({ type:'callout', x:unit.x, y:unit.y, text:ab.name.toUpperCase()+'!', color:'#ffd34d', big:true });
  if (ab.kind === 'rally') {
    for (const ally of alive(state, 'player')) {
      if (dist(unit, ally) <= 2) { ally.rally = ab.power; if (state.upgrades?.banner) healUnit(ally, 6, events); }
    }
  } else if (ab.kind === 'heal') {
    healUnit(target, ab.power + (state.upgrades?.medic ? 8 : 0), events);
    target.burn = 0; target.poison = 0; target.hexed = 0;
  } else if (ab.kind === 'shieldwall') {
    unit.shield += ab.power;
    for (const ally of alive(state, 'player')) if (dist(unit, ally) === 1) ally.shield += 6;
  } else if (ab.kind === 'charge') {
    if (target) resolveAttack(state, unit, target, events, unit.moved >= 3 ? ab.power : 0);
  } else if (ab.kind === 'blast') {
    for (const foe of alive(state, 'enemy')) if (dist(target, foe) <= 1) dealDamage(state, foe, ab.power, unit, events);
    if (tileAt(state, target.x, target.y) === 'F') state.map[target.y] = state.map[target.y].substring(0, target.x) + '.' + state.map[target.y].substring(target.x + 1);
  } else if (ab.kind === 'pin') {
    resolveAttack(state, unit, target, events, ab.power - unit.atk + 4);
    if (target.hp > 0) { target.rooted = true; events.push({type:'callout',x:target.x,y:target.y,text:'ROOTED',color:'#a8e063'}); }
  } else if (ab.kind === 'burn') {
    dealDamage(state, target, ab.power, unit, events); target.burn = 2;
  } else if (ab.kind === 'hex') {
    dealDamage(state, target, ab.power, unit, events); target.hexed = 2; target.slow = 2;
  } else if (ab.kind === 'twin') {
    resolveAttack(state, unit, target, events, ab.power - unit.atk + 4);
    if (target.hp > 0) dealDamage(state, target, ab.power, unit, events);
  } else if (ab.kind === 'slip') {
    const behind = [[target.x+1,target.y],[target.x-1,target.y],[target.x,target.y+1],[target.x,target.y-1]]
      .find(([x,y]) => x>=0 && y>=0 && x<12 && y<8 && !unitAt(state,x,y) && tileAt(state,x,y)!=='#');
    if (behind) { unit.x = behind[0]; unit.y = behind[1]; }
    resolveAttack(state, unit, target, events, ab.power);
  }
  checkObjective(state);
  return true;
}
export function endActivation(state, events) {
  const unit = state.units.find((u) => u.id === state.activeId);
  if (unit) unit.rooted = false;
  state.activeId = null;
  return beginActivation(state, events);
}
// Drive enemy activations until a hero is active or the battle ends.
export function runUntilPlayer(state, events, maxSteps = 40) {
  let unit = state.units.find((u) => u.id === state.activeId);
  let steps = 0;
  while (unit && unit.side === 'enemy' && !state.result && steps++ < maxSteps) {
    runEnemyTurn(state, unit, events);
    if (checkObjective(state)) break;
    unit = endActivation(state, events);
  }
  return unit;
}
export { previewAttack };
