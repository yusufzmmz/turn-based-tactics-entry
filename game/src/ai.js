// Enemy AI: scores every reachable tile + target by expected damage,
// kill value, cover, high ground and danger, then takes the best plan.
// Archetypes bend the score: snipers keep range, flankers hunt the back
// line, brutes walk at the nearest hero, hexers curse, and the 3 bosses
// telegraph Thorn Nova / Root Cage / Ember Charge on even rounds.
import { reachableTiles, canHit, coverOf, tileAt, dist } from './board.js';
import { previewAttack, resolveAttack, dealDamage } from './combat.js';
import { alive } from './state.js';

export function planEnemyTurn(state, unit) {
  const heroes = alive(state, 'player');
  if (!heroes.length) return { type: 'wait' };
  const spots = [{ x: unit.x, y: unit.y, cost: 0, steps: 0 }, ...reachableTiles(state, unit)];
  let best = null;
  for (const spot of spots) {
    for (const target of heroes) {
      if (!canHit(state, unit, target, spot)) continue;
      const ghost = { ...unit, x: spot.x, y: spot.y };
      const p = previewAttack(state, ghost, target);
      let score = (p.hit / 100) * p.dmg * 2;
      if (p.kill) score += 40;
      if (target.hp <= 12) score += 12;
      if (target.classId === 'medic') score += 8;
      if (target.marked) score -= 4;
      score += coverOf(state, ghost) / 5;
      if (tileAt(state, spot.x, spot.y) === 'H') score += 5;
      if (tileAt(state, spot.x, spot.y) === 'E') score -= 14;
      if (tileAt(state, spot.x, spot.y) === 'X') score -= 5;
      if (unit.ai === 'sniper' && dist(spot, target) < 3) score -= 15;
      if (unit.ai === 'flanker' && target.x <= 2) score += 8;
      if (unit.ai === 'brute') score -= dist(spot, target);
      score -= spot.cost * 0.4;
      if (!best || score > best.score) best = { score, spot, targetId: target.id };
    }
  }
  if (best) return { type: 'attack', ...best };
  // No shot: advance toward the best target, preferring cover on the way.
  const target = [...heroes].sort((a, b) =>
    (unit.ai === 'flanker' ? a.hp - b.hp : dist(unit, a) - dist(unit, b)))[0];
  let bestSpot = null;
  for (const spot of spots) {
    let score = -dist(spot, target) * 3 + coverOf(state, { ...unit, ...spot }) / 4;
    if (tileAt(state, spot.x, spot.y) === 'H') score += 4;
    if (tileAt(state, spot.x, spot.y) === '~') score -= 12;
    if (tileAt(state, spot.x, spot.y) === 'E') score -= 14;
    if (!bestSpot || score > bestSpot.score) bestSpot = { score, spot };
  }
  return { type: 'advance', spot: bestSpot.spot, targetId: target.id };
}

// Telegraph: tiles the boss will strike next turn, shown in red.
export function bossTelegraph(state) {
  const boss = alive(state, 'enemy').find((u) => u.boss);
  if (!boss) return [];
  const tiles = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) {
    if (Math.abs(x - boss.x) + Math.abs(y - boss.y) <= 2) tiles.push({ x, y });
  }
  return tiles;
}

function bossStrike(state, unit, events) {
  const name = unit.bossAbility || 'Thorn Nova';
  state.log.unshift(`The ${unit.name} unleashes ${name}!`);
  events.push({ type: 'callout', x: unit.x, y: unit.y, text: name.toUpperCase() + '!', color: '#ff6b5e', big: true });
  events.push({ type: 'fx', kind: 'burst', x: unit.x, y: unit.y, color: '#ff6b5e' });
  for (const hero of alive(state, 'player')) {
    if (dist(unit, hero) > 2) continue;
    if (name === 'Root Cage') {
      hero.rooted = true;
      events.push({ type: 'callout', x: hero.x, y: hero.y, text: 'ROOTED', color: '#a8e063' });
      dealDamage(state, hero, 4, unit, events);
    } else if (name === 'Ember Charge') {
      hero.burn = Math.max(hero.burn, 2);
      dealDamage(state, hero, 8, unit, events);
    } else {
      dealDamage(state, hero, 7, unit, events);
    }
  }
}

export function runEnemyTurn(state, unit, events) {
  if (unit.boss && state.round % 2 === 0) bossStrike(state, unit, events);
  const plan = planEnemyTurn(state, unit);
  if (plan.spot && (plan.spot.x !== unit.x || plan.spot.y !== unit.y)) {
    unit.x = plan.spot.x; unit.y = plan.spot.y; unit.moved = plan.spot.steps || 1;
    events.push({ type: 'move', unitId: unit.id });
    // Overwatch: a watching hero fires as the enemy moves.
    for (const hero of alive(state, 'player')) {
      if (hero.overwatch && canHit(state, hero, unit)) {
        hero.overwatch = false;
        state.log.unshift(`${hero.name} fires on overwatch!`);
        resolveAttack(state, hero, unit, events);
        if (unit.hp <= 0) return plan;
      }
    }
  }
  if (plan.type === 'attack') {
    const target = state.units.find((u) => u.id === plan.targetId);
    if (target && target.hp > 0) {
      if (unit.ai === 'hexer' && state.rng.chance(50)) {
        target.hexed = 2; target.slow = 2;
        events.push({ type: 'callout', x: target.x, y: target.y, text: 'HEXED -4 ATK', color: '#c99aff' });
        state.log.unshift(`${unit.name} hexes ${target.name}: -4 attack, slowed.`);
      }
      if (unit.classId === 'spider' && state.rng.chance(40)) {
        target.poison = Math.max(target.poison, 2);
        events.push({ type: 'callout', x: target.x, y: target.y, text: 'POISONED', color: '#6fd67a' });
      }
      resolveAttack(state, unit, target, events);
    }
  } else if (unit.ai === 'sniper' || unit.ai === 'hexer') {
    unit.overwatch = true;
    state.log.unshift(`${unit.name} watches the field (overwatch).`);
  }
  return plan;
}
