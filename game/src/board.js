// Grid, terrain, movement ranges (Dijkstra) and line-of-sight.
import { TERRAIN } from './data-missions.js';

export const COLS = 12, ROWS = 8;
export const key = (x, y) => `${x},${y}`;
export const inside = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function tileAt(state, x, y) {
  if (!inside(x, y)) return '#';
  return state.map[y][x];
}
export function terrainAt(state, x, y) { return TERRAIN[tileAt(state, x, y)] || TERRAIN['.']; }
export function unitAt(state, x, y) {
  return state.units.find((u) => u.hp > 0 && u.x === x && u.y === y) || null;
}
export function moveCost(state, unit, x, y) {
  const t = tileAt(state, x, y);
  if (t === '#') return 99;
  if ((t === 'M' || t === '~') && (unit.classId === 'sapper' || state.upgrades?.boots2)) return 1;
  return terrainAt(state, x, y).cost;
}
// All tiles a unit can reach this activation, with path cost and steps.
export function reachableTiles(state, unit) {
  const best = new Map([[key(unit.x, unit.y), { x: unit.x, y: unit.y, cost: 0, steps: 0 }]]);
  const queue = [best.get(key(unit.x, unit.y))];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (!inside(x, y)) continue;
      const occ = unitAt(state, x, y);
      if (occ && occ.id !== unit.id) continue;
      const cost = cur.cost + moveCost(state, unit, x, y);
      if (cost > unit.move) continue;
      const k = key(x, y);
      if (!best.has(k) || cost < best.get(k).cost) {
        const node = { x, y, cost, steps: cur.steps + 1 };
        best.set(k, node); queue.push(node);
      }
    }
  }
  best.delete(key(unit.x, unit.y));
  return [...best.values()];
}
// Tiles a unit could attack from where it stands (range ring, hill extends).
export function attackTiles(state, unit, from = unit) {
  const max = unit.range[1] + (tileAt(state, from.x, from.y) === 'H' ? 1 : 0)
    + (unit.side === 'player' && unit.range[1] > 1 && state.upgrades?.quiver ? 1 : 0);
  const tiles = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const d = Math.abs(x - from.x) + Math.abs(y - from.y);
    if (d >= unit.range[0] && d <= max) tiles.push({ x, y });
  }
  return tiles;
}
export function canHit(state, attacker, target, from = attacker) {
  const d = dist(from, target);
  const max = attacker.range[1] + (tileAt(state, from.x, from.y) === 'H' ? 1 : 0)
    + (attacker.side === 'player' && attacker.range[1] > 1 && state.upgrades?.quiver ? 1 : 0);
  return d >= attacker.range[0] && d <= max;
}
// A friendly unit on the opposite side of the target means a flank.
export function isFlanked(state, attacker, target) {
  const dx = Math.sign(target.x - attacker.x), dy = Math.sign(target.y - attacker.y);
  const ally = unitAt(state, target.x + dx, target.y + dy);
  return !!(ally && ally.side === attacker.side && ally.id !== attacker.id);
}
export function coverOf(state, unit) { return terrainAt(state, unit.x, unit.y).cover; }
export function generateMap(rng) {
  const rows = [];
  for (let y = 0; y < ROWS; y++) {
    let row = '';
    for (let x = 0; x < COLS; x++) {
      if (x < 2 || x > 9) { row += rng.chance(12) ? 'F' : '.'; continue; }
      const r = rng.next();
      row += r < 0.14 ? 'F' : r < 0.20 ? 'H' : r < 0.25 ? 'M' : r < 0.28 ? '#' : '.';
    }
    rows.push(row);
  }
  rows[3] = rows[3].substring(0, 5) + 'SS' + rows[3].substring(7);
  return rows;
}
