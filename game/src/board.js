// Grid, 12 terrain kinds, movement ranges (Dijkstra with path parents),
// attack rings with weather, enemy threat zone and flank checks.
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
  if ((t === 'F' || t === 'H') && unit.classId === 'hare') return 1;
  if (t === 'H' && unit.classId === 'goat') return 1;
  if (t === 'X' && unit.classId === 'snake') return 1;
  return terrainAt(state, x, y).cost;
}
// All tiles a unit can reach this activation, with path cost, steps and
// parent pointers so the UI can draw the exact route to the cursor.
export function reachableTiles(state, unit) {
  const budget = unit.move + (unit.tempMove || 0) - (unit.slow ? 1 : 0);
  const best = new Map([[key(unit.x, unit.y),
    { x: unit.x, y: unit.y, cost: 0, steps: 0, parent: null }]]);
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
      if (cost > budget) continue;
      const k = key(x, y);
      if (!best.has(k) || cost < best.get(k).cost) {
        const node = { x, y, cost, steps: cur.steps + 1, parent: cur };
        best.set(k, node); queue.push(node);
      }
    }
  }
  best.delete(key(unit.x, unit.y));
  return [...best.values()];
}
export function pathTo(tiles, x, y) {
  let node = tiles.find((t) => t.x === x && t.y === y);
  const path = [];
  while (node && node.parent) { path.unshift({ x: node.x, y: node.y }); node = node.parent; }
  return path;
}
// Max attack range: hills extend, quivers extend, fog shortens (owl exempt).
export function maxRange(state, unit, from = unit) {
  let max = unit.range[1]
    + (tileAt(state, from.x, from.y) === 'H' ? 1 : 0)
    + (unit.side === 'player' && unit.range[1] > 1 && state.upgrades?.quiver ? 1 : 0);
  if (state.weather === 'fog' && unit.classId !== 'owl') max = Math.max(unit.range[0], max - 1);
  return max;
}
export function attackTiles(state, unit, from = unit) {
  const max = maxRange(state, unit, from);
  const tiles = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const d = Math.abs(x - from.x) + Math.abs(y - from.y);
    if (d >= unit.range[0] && d <= max) tiles.push({ x, y });
  }
  return tiles;
}
export function canHit(state, attacker, target, from = attacker) {
  const d = dist(from, target);
  return d >= attacker.range[0] && d <= maxRange(state, attacker, from);
}
// Every tile any living enemy could strike next activation: move + range.
export function threatTiles(state) {
  const seen = new Set(), tiles = [];
  for (const foe of state.units.filter((u) => u.side === 'enemy' && u.hp > 0)) {
    const spots = [{ x: foe.x, y: foe.y }, ...reachableTiles(state, foe)];
    for (const spot of spots) {
      for (const t of attackTiles(state, foe, spot)) {
        const k = key(t.x, t.y);
        if (!seen.has(k)) { seen.add(k); tiles.push(t); }
      }
    }
  }
  return tiles;
}
// A friendly unit on the opposite side of the target means a flank.
export function isFlanked(state, attacker, target) {
  const dx = Math.sign(target.x - attacker.x), dy = Math.sign(target.y - attacker.y);
  const ally = unitAt(state, target.x + dx, target.y + dy);
  return !!(ally && ally.side === attacker.side && ally.id !== attacker.id);
}
export function coverOf(state, unit) { return terrainAt(state, unit.x, unit.y).cover; }
// Seeded skirmish battlefield: forest, hills, marsh, bramble, ember, ice,
// walls and a shrine at the centre — a new map every seed.
export function generateMap(rng) {
  const rows = [];
  for (let y = 0; y < ROWS; y++) {
    let row = '';
    for (let x = 0; x < COLS; x++) {
      if (x < 2 || x > 9) { row += rng.chance(12) ? 'F' : '.'; continue; }
      const r = rng.next();
      row += r < 0.13 ? 'F' : r < 0.19 ? 'H' : r < 0.24 ? 'M'
        : r < 0.27 ? '#' : r < 0.30 ? 'X' : r < 0.32 ? 'E' : r < 0.34 ? 'I' : '.';
    }
    rows.push(row);
  }
  rows[3] = rows[3].substring(0, 5) + 'SS' + rows[3].substring(7);
  return rows;
}
