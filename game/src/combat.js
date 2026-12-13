// Damage preview, attack resolution, status effects and callouts.
// The preview is the promise: hit %, damage, crit and WHY it might miss —
// cover, high ground, flank, mark, named combo, weather, ice, passives.
import { tileAt, coverOf, isFlanked, dist } from './board.js';
import { comboFor } from './data-units.js';

export function previewAttack(state, attacker, target, bonus = 0) {
  const notes = [];
  let hit = 85;
  const cover = coverOf(state, target);
  if (cover) { hit -= cover; notes.push(`cover -${cover}%`); }
  const onHill = tileAt(state, attacker.x, attacker.y) === 'H';
  if (onHill) { hit += 10; notes.push('high ground +10%'); }
  if (onHill && state.weather === 'wind') { hit += 10; notes.push('gale wind +10%'); }
  const flank = isFlanked(state, attacker, target);
  if (flank) { hit += 10; notes.push('flank +10%'); }
  if (attacker.focused) { hit += 20; notes.push('focused +20%'); }
  if (attacker.side === 'player' && state.upgrades?.scope) hit += 10;
  const ranged = dist(attacker, target) > 1;
  if (ranged && state.weather === 'rain') { hit -= 10; notes.push('rain -10%'); }
  if (tileAt(state, attacker.x, attacker.y) === 'I') { hit -= 10; notes.push('ice footing -10%'); }
  if (target.marked && attacker.classId === 'owl') { hit += 10; notes.push('marked prey +10%'); }
  hit = Math.max(35, Math.min(98, hit));

  let dmg = attacker.atk + bonus - target.def;
  if (cover >= 25) { dmg -= 2; notes.push('forest soaks 2'); }
  if (onHill) dmg += attacker.classId === 'goat' ? 3 : 1;
  if (flank) dmg += attacker.classId === 'skirmisher' ? 8 : 3;
  if (attacker.focused) dmg += 4;
  if (attacker.rally) dmg += attacker.rally;
  if (attacker.hexed) dmg -= 4;
  if (target.braced) dmg -= 4;
  if (target.marked) { dmg += 4; notes.push('marked +4'); }
  if (target.classId === 'bear' && ranged) { dmg -= 2; notes.push('thick hide -2'); }
  // Named pair combo / pack tactics: an ally beside the attacker helps.
  let combo = null;
  if (attacker.side === 'player') {
    const beside = state.units.filter((u) => u.side === 'player' && u.hp > 0
      && u.id !== attacker.id && dist(u, attacker) === 1);
    for (const ally of beside) {
      combo = comboFor(attacker.classId, ally.classId);
      if (combo) break;
    }
    if (combo) {
      const extra = 4 + (state.upgrades?.pack ? 2 : 0);
      dmg += extra; notes.push(`combo ${combo.name} +${extra}`);
    } else if (beside.length) { dmg += 1; notes.push('pack tactics +1'); }
  }
  // Captain passive: adjacent allies take 2 less damage.
  if (target.side === 'player' && state.units.some((u) => u.classId === 'captain'
      && u.hp > 0 && u.id !== target.id && dist(u, target) === 1)) {
    dmg -= 2; notes.push('banner guard -2');
  }
  dmg = Math.max(1, dmg);
  let crit = 15 + (attacker.side === 'player' && state.upgrades?.crit ? 10 : 0)
    + (ranged && attacker.side === 'player' && state.upgrades?.eagle ? 10 : 0);
  if (flank && attacker.classId === 'skirmisher') crit = 100;
  if (attacker.classId === 'hexer' && !attacker.omenUsed) crit = 100;
  return { hit, dmg, crit, flank, combo: combo?.name || null, notes,
    kill: dmg >= target.hp + (target.shield || 0) };
}

export function dealDamage(state, target, amount, source, events) {
  let left = amount;
  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, left);
    target.shield -= absorbed; left -= absorbed;
    if (absorbed) events.push({ type: 'callout', x: target.x, y: target.y, text: `shield -${absorbed}`, color: '#9fd8ff' });
  }
  target.hp -= left;
  events.push({ type: 'callout', x: target.x, y: target.y, text: `-${amount}`, color: '#ffd34d', big: amount >= 14 });
  events.push({ type: 'fx', kind: 'burst', x: target.x, y: target.y,
    color: target.side === 'enemy' ? '#ffb37a' : '#ff8a7a' });
  if (target.hp <= 0) {
    target.hp = 0;
    events.push({ type: 'callout', x: target.x, y: target.y, text: 'DOWN!', color: '#ff6b5e', big: true });
    state.log.unshift(`${target.name} is down.`);
    if (target.side === 'enemy') { state.gold += 8; state.stats.downs++; }
  }
  return left;
}

export function resolveAttack(state, attacker, target, events, bonus = 0) {
  const p = previewAttack(state, attacker, target, bonus);
  attacker.focused = false;
  if (attacker.classId === 'hexer') attacker.omenUsed = true;
  events.push({ type: 'fx', kind: dist(attacker, target) > 1 ? 'shot' : 'slash',
    x: attacker.x, y: attacker.y, x2: target.x, y2: target.y, color: '#ffe9b0' });
  if (!state.rng.chance(p.hit)) {
    const why = p.notes.length ? p.notes.join(', ') : 'a clean dodge';
    events.push({ type: 'callout', x: target.x, y: target.y, text: 'MISS', color: '#cfd6dd' });
    state.log.unshift(`${attacker.name} missed ${target.name} (${p.hit}%: ${why}).`);
    return { hit: false, preview: p };
  }
  const crit = state.rng.chance(p.crit);
  const dmg = crit ? Math.round(p.dmg * 1.5) : p.dmg;
  if (crit) events.push({ type: 'callout', x: attacker.x, y: attacker.y, text: 'CRIT!', color: '#ff9d3c', big: true });
  if (p.combo) events.push({ type: 'callout', x: attacker.x, y: attacker.y,
    text: p.combo.toUpperCase() + '!', color: '#a8e063' });
  state.log.unshift(`${attacker.name} hits ${target.name} for ${dmg}${crit ? ' (crit)' : ''}${p.flank ? ' from the flank' : ''}${p.combo ? ` (${p.combo})` : ''}.`);
  if (attacker.side === 'player') state.stats.dealt += dmg;
  dealDamage(state, target, dmg, attacker, events);
  // Counterattack: a surviving adjacent defender strikes back.
  if (target.hp > 0 && dist(target, attacker) === 1
      && target.range[0] === 1 && !target.stunned) {
    const back = Math.max(1, Math.round((target.atk - attacker.def) * (target.classId === 'warden' ? 1 : 0.6))
      + (target.classId === 'duelist' ? 4 : 0)
      + (target.side === 'player' && state.upgrades?.thorns ? 3 : 0));
    if (state.rng.chance(75)) {
      state.log.unshift(`${target.name} counters for ${back}.`);
      dealDamage(state, attacker, back, target, events);
    }
  }
  return { hit: true, crit, dmg, preview: p };
}

// Start-of-activation terrain and status ticks; returns false if stunned.
export function tickUnit(state, unit, events) {
  const t = tileAt(state, unit.x, unit.y);
  const venomBonus = unit.side === 'enemy' && state.upgrades?.venom ? 1 : 0;
  if (unit.burn > 0 && unit.classId !== 'snake') {
    unit.burn--; const d = 3 + venomBonus;
    state.log.unshift(`${unit.name} burns for ${d}.`); dealDamage(state, unit, d, null, events);
  }
  if (unit.poison > 0 && unit.classId !== 'alchemist' && unit.classId !== 'snake') {
    unit.poison--; dealDamage(state, unit, 2 + venomBonus, null, events);
  }
  if (t === 'M' && (unit.classId === 'alchemist' || unit.classId === 'frog')) healUnit(unit, 3, events);
  else if (t === 'M') unit.poison = Math.max(unit.poison, 1);
  if (t === '~' && (unit.classId === 'lancer' || unit.classId === 'frog')) healUnit(unit, 3, events);
  else if (t === '~') dealDamage(state, unit, 3, null, events);
  if (t === 'X') { state.log.unshift(`${unit.name} is torn by bramble.`); dealDamage(state, unit, 2, null, events); }
  if (t === 'E' && state.weather !== 'rain') {
    state.log.unshift(`${unit.name} stands on an ember vent!`); dealDamage(state, unit, 4, null, events);
  }
  if (t === 'S') healUnit(unit, 4 + (unit.side === 'player' && state.upgrades?.shrine2 ? 4 : 0), events);
  // Medic passive: allies starting beside Lio heal 3.
  if (unit.side === 'player' && unit.classId !== 'medic' && state.units.some(
      (u) => u.classId === 'medic' && u.hp > 0 && dist(u, unit) === 1)) {
    healUnit(unit, 3, events);
  }
  if (unit.hp <= 0) return false;
  if (unit.stunned) {
    unit.stunned = false;
    events.push({ type: 'callout', x: unit.x, y: unit.y, text: 'STUNNED', color: '#e6d36b', big: true });
    state.log.unshift(`${unit.name} is stunned and loses the turn.`);
    return false;
  }
  return true;
}
export function healUnit(unit, amount, events) {
  const healed = Math.min(amount, unit.maxHp - unit.hp);
  if (healed > 0) {
    unit.hp += healed;
    events.push({ type: 'callout', x: unit.x, y: unit.y, text: `+${healed}`, color: '#7fe08a' });
    events.push({ type: 'fx', kind: 'sparkle', x: unit.x, y: unit.y, color: '#7fe08a' });
  }
  return healed;
}
