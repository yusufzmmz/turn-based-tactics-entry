// Canvas board: terrain, move/attack overlays that never hide the grid,
// distinct unit silhouettes, HP bars, status pips and damage callouts.
import { COLS, ROWS, tileAt, terrainAt } from './board.js';
import { bossTelegraph } from './ai.js';

export const TILE = 68;
const TREES = [[14,16],[34,10],[24,34],[46,28],[12,44],[52,48]];
function drawTerrain(ctx, state, t) {
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const kind = tileAt(state, x, y), ter = terrainAt(state, x, y);
    const px = x * TILE, py = y * TILE;
    ctx.fillStyle = (x + y) % 2 ? ter.color : ter.dark;
    ctx.fillRect(px, py, TILE, TILE);
    if (kind === 'F') {
      ctx.fillStyle = '#173d20';
      for (const [ox, oy] of TREES) {
        ctx.beginPath(); ctx.moveTo(px + ox, py + oy - 12);
        ctx.lineTo(px + ox - 9, py + oy + 8); ctx.lineTo(px + ox + 9, py + oy + 8); ctx.fill();
      }
    } else if (kind === 'H') {
      ctx.strokeStyle = 'rgba(255,240,200,.75)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px + 10, py + 50); ctx.lineTo(px + 34, py + 18); ctx.lineTo(px + 58, py + 50); ctx.stroke();
      ctx.fillStyle = '#fff3c4'; ctx.font = 'bold 15px Georgia'; ctx.fillText('▲', px + 27, py + 20);
    } else if (kind === '~') {
      ctx.strokeStyle = 'rgba(190,235,255,.8)'; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const wy = py + 16 + i * 18 + Math.sin(t / 500 + x + i) * 2;
        ctx.beginPath(); ctx.moveTo(px + 6, wy); ctx.quadraticCurveTo(px + 34, wy - 7, px + 62, wy); ctx.stroke();
      }
    } else if (kind === '#') {
      ctx.fillStyle = '#7d828c'; ctx.fillRect(px + 4, py + 8, TILE - 8, TILE - 16);
      ctx.strokeStyle = '#4c5058'; ctx.lineWidth = 2;
      ctx.strokeRect(px + 4, py + 8, TILE - 8, TILE - 16);
      ctx.beginPath(); ctx.moveTo(px + 4, py + 34); ctx.lineTo(px + TILE - 4, py + 34); ctx.stroke();
    } else if (kind === 'M') {
      ctx.fillStyle = 'rgba(150,200,110,.5)';
      for (const [ox, oy] of [[16,20],[44,36],[26,52]]) { ctx.beginPath(); ctx.ellipse(px+ox, py+oy, 11, 5, 0, 0, 7); ctx.fill(); }
    } else if (kind === 'S') {
      ctx.fillStyle = '#fff3c4'; ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('✦', px + TILE / 2, py + 46); ctx.textAlign = 'left';
    } else if (kind === 'B') {
      ctx.fillStyle = '#2e6f8e'; ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = '#a9743f'; ctx.fillRect(px, py + 10, TILE, TILE - 20);
      ctx.strokeStyle = '#6d4a26'; for (let i = 1; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(px + i * 17, py + 10); ctx.lineTo(px + i * 17, py + TILE - 10); ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 1;
    ctx.strokeRect(px + .5, py + .5, TILE - 1, TILE - 1);
  }
}
function drawOverlays(ctx, view) {
  const paint = (tiles, fill, stroke) => {
    for (const t of tiles) {
      ctx.fillStyle = fill; ctx.fillRect(t.x * TILE + 3, t.y * TILE + 3, TILE - 6, TILE - 6);
      ctx.strokeStyle = stroke; ctx.lineWidth = 2.5;
      ctx.strokeRect(t.x * TILE + 3, t.y * TILE + 3, TILE - 6, TILE - 6);
    }
  };
  paint(view.moveTiles || [], 'rgba(90,176,201,.42)', '#bfe9ff');
  paint(view.attackTiles || [], 'rgba(224,90,63,.30)', 'rgba(255,150,110,.95)');
  paint(view.telegraph || [], 'rgba(214,69,69,.45)', '#ff5040');
  if (view.hover) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.strokeRect(view.hover.x * TILE + 2, view.hover.y * TILE + 2, TILE - 4, TILE - 4);
  }
}
// Silhouettes: ears, horns, bow, shield, antlers — class readable at a glance.
function drawUnit(ctx, u, active, selected, t) {
  const cx = u.x * TILE + TILE / 2, cy = u.y * TILE + TILE / 2 + Math.sin(t / 420 + u.id) * 1.6;
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 24, 21, 7, 0, 0, 7); ctx.fill();
  if (active) {
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 29 + Math.sin(t / 180) * 2, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('▼', cx, cy - 36); ctx.textAlign = 'left';
  } else if (selected) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 28, 0, 7); ctx.stroke();
  }
  const r = u.boss ? 27 : 21;
  ctx.fillStyle = u.color; ctx.strokeStyle = u.side === 'player' ? '#ffe9b0' : '#2b1116'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.stroke();
  // ears / horns / antlers
  ctx.fillStyle = u.color; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2;
  const ear = (dx, h) => { ctx.beginPath(); ctx.moveTo(cx + dx - 6, cy - r + 6);
    ctx.lineTo(cx + dx, cy - r - h); ctx.lineTo(cx + dx + 6, cy - r + 6); ctx.fill(); ctx.stroke(); };
  if (['skirmisher','duelist','hound'].includes(u.classId)) { ear(-12, 13); ear(12, 13); }
  if (u.boss) { ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 4;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 12, cy - 20);
      ctx.lineTo(cx + s * 30, cy - 44); ctx.moveTo(cx + s * 22, cy - 34); ctx.lineTo(cx + s * 34, cy - 34); ctx.stroke(); } }
  if (u.classId === 'archer' || u.classId === 'crow') {
    ctx.strokeStyle = '#5d4423'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx + 18, cy, 17, -1.2, 1.2); ctx.stroke();
  }
  if (u.classId === 'warden' || u.classId === 'beetle') {
    ctx.fillStyle = '#c9cfd8'; ctx.strokeStyle = '#5a6068';
    ctx.beginPath(); ctx.moveTo(cx - 24, cy - 14); ctx.lineTo(cx - 8, cy - 14);
    ctx.lineTo(cx - 8, cy + 14); ctx.lineTo(cx - 16, cy + 22); ctx.lineTo(cx - 24, cy + 14); ctx.fill(); ctx.stroke();
  }
  if (u.classId === 'captain') {
    ctx.fillStyle = '#b33a2b'; ctx.fillRect(cx + 14, cy - 34, 20, 13);
    ctx.strokeStyle = '#3d2c1c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 14, cy - 36); ctx.lineTo(cx + 14, cy + 18); ctx.stroke();
  }
  ctx.fillStyle = u.side === 'player' ? '#241a08' : '#fff';
  ctx.font = `bold ${u.boss ? 26 : 21}px Georgia`; ctx.textAlign = 'center';
  ctx.fillText(u.glyph, cx, cy + 7); ctx.textAlign = 'left';
  // HP bar + numbers
  const w = 52, frac = Math.max(0, u.hp / u.maxHp);
  ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(cx - w / 2, cy + 25, w, 9);
  ctx.fillStyle = frac > .5 ? '#7fe08a' : frac > .25 ? '#ffd34d' : '#ff6b5e';
  ctx.fillRect(cx - w / 2 + 1, cy + 26, (w - 2) * frac, 7);
  if (u.shield > 0) { ctx.fillStyle = '#9fd8ff'; ctx.fillRect(cx - w / 2 + 1, cy + 23, Math.min(w - 2, u.shield * 3), 3); }
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(`${u.hp}`, cx, cy + 42); ctx.textAlign = 'left';
  const pips = [u.burn && '🔥', u.poison && '☠', u.rooted && '🌿', u.overwatch && '◎', u.braced && '⛨', u.hexed && '✦'].filter(Boolean);
  if (pips.length) { ctx.font = '15px Georgia'; ctx.fillText(pips.join(''), cx - 24, cy - 20); }
}
export function drawBoard(ctx, state, view, t) {
  ctx.clearRect(0, 0, COLS * TILE, ROWS * TILE);
  drawTerrain(ctx, state, t);
  drawOverlays(ctx, { ...view, telegraph: view.telegraph ?? bossTelegraph(state) });
  const sorted = [...state.units].filter((u) => u.hp > 0).sort((a, b) => a.y - b.y);
  for (const u of sorted) drawUnit(ctx, u, u.id === state.activeId, u.id === view.selectedId, t);
  for (const c of view.callouts || []) {
    const age = (t - c.born) / 1600;
    if (age > 1) continue;
    ctx.globalAlpha = 1 - age * age;
    ctx.font = `bold ${c.big ? 30 : 22}px Georgia`; ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.75)';
    const x = c.x * TILE + TILE / 2, y = c.y * TILE + 18 - age * 30;
    ctx.strokeText(c.text, x, y); ctx.fillStyle = c.color; ctx.fillText(c.text, x, y);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
}
