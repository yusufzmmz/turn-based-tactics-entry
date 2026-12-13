// Damage preview, attack resolution, status effects and callouts.
// The preview is the promise: hit %, damage, crit and WHY it might miss.
import { tileAt, coverOf, isFlanked } from './board.js';

export function previewAttack(state, attacker, target, bonus = 0) {
  const notes = [];
  let hit = 85;
  const cover = coverOf(state, target);
  if (cover) { hit -= cover; notes.push(`cover -${cover}%`); }
  if (tileAt(state, attacker.x, attacker.y) === 'H') { hit += 10; notes.push('high ground +10%'); }
  const flank = isFlanked(state, attacker, target);
  if (flank) { hit += 10; notes.push('flank +10%'); }
  if (attacker.focused) { hit += 20; notes.push('focused +20%'); }
  if (attacker.side === 'player' && state.upgrades?.scope) hit += 10;
  hit = Math.max(35, Math.min(98, hit));
  let dmg = attacker.atk + bonus - target.def;
  if (cover >= 25) { dmg -= 2; notes.push('forest soaks 2'); }
  if (tileAt(state, attacker.x, attacker.y) === 'H') dmg += 1;
  if (flank) dmg += 3;
  if (attacker.focused) dmg += 4;
  if (attacker.rally) dmg += attacker.rally;
  if (attacker.hexed) dmg -= 4;
  if (target.braced) dmg -= 4;
  dmg = Math.max(1, dmg);
  let crit = 15 + (attacker.side === 'player' && state.upgrades?.crit ? 10 : 0);
  if (flank && attacker.classId === 'skirmisher') crit = 100;
  if (attacker.classId === 'hexer' && !attacker.omenUsed) crit = 100;
  return { hit, dmg, crit, flank, notes, kill: dmg >= target.hp + (target.shield || 0) };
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
  if (target.hp <= 0) {
    target.hp = 0;
    events.push({ type: 'callout', x: target.x, y: target.y, text: 'DOWN!', color: '#ff6b5e', big: true });
    state.log.unshift(`${target.name} is down.`);
    if (target.side === 'enemy') state.gold += 8;
  }
  return left;
}

export function resolveAttack(state, attacker, target, events, bonus = 0) {
  const p = previewAttack(state, attacker, target, bonus);
  attacker.focused = false;
  if (attacker.classId === 'hexer') attacker.omenUsed = true;
  if (!state.rng.chance(p.hit)) {
    const why = p.notes.length ? p.notes.join(', ') : 'a clean dodge';
    events.push({ type: 'callout', x: target.x, y: target.y, text: 'MISS', color: '#cfd6dd' });
    state.log.unshift(`${attacker.name} missed ${target.name} (${p.hit}%: ${why}).`);
    return { hit: false, preview: p };
  }
  const crit = state.rng.chance(p.crit);
  const dmg = crit ? Math.round(p.dmg * 1.5) : p.dmg;
  if (crit) events.push({ type: 'callout', x: attacker.x, y: attacker.y, text: 'CRIT!', color: '#ff9d3c', big: true });
  state.log.unshift(`${attacker.name} hits ${target.name} for ${dmg}${crit ? ' (crit)' : ''}${p.flank ? ' from the flank' : ''}.`);
  dealDamage(state, target, dmg, attacker, events);
  // Counterattack: a surviving adjacent defender strikes back.
  if (target.hp > 0 && Math.abs(target.x - attacker.x) + Math.abs(target.y - attacker.y) === 1
      && target.range[0] === 1 && !target.stunned) {
    const back = Math.max(1, Math.round((target.atk - attacker.def) * (target.classId === 'warden' ? 1 : 0.6))
      + (target.classId === 'duelist' ? 4 : 0));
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
  if (unit.burn > 0) { unit.burn--; state.log.unshift(`${unit.name} burns for 3.`); dealDamage(state, unit, 3, null, events); }
  if (unit.poison > 0 && unit.classId !== 'alchemist') { unit.poison--; dealDamage(state, unit, 2, null, events); }
  if (t === 'M' && unit.classId === 'alchemist') healUnit(unit, 3, events);
  else if (t === 'M') unit.poison = Math.max(unit.poison, 1);
  if (t === '~' && unit.classId === 'lancer') healUnit(unit, 3, events);
  else if (t === '~') dealDamage(state, unit, 3, null, events);
  if (t === 'S') healUnit(unit, 4, events);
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
  }
  return healed;
}
