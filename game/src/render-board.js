// Canvas board v2: rich terrain art per biome, bold move/attack/threat
// overlays that never hide the grid, path preview, weather particles,
// attack effects, unit silhouettes with HP plates and damage callouts.
import { COLS, ROWS, tileAt, terrainAt } from './board.js';
import { BIOMES } from './data-missions.js';
import { bossTelegraph } from './ai.js';
import { drawUnitFigure } from './render-units.js';

export const TILE = 68;
const hash = (x, y, k = 0) => {
  let h = (x * 374761393 + y * 668265263 + k * 2246822519) >>> 0;
  h = (h ^ (h >> 13)) >>> 0; h = Math.imul(h, 1274126177) >>> 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
};
function grassTufts(ctx, px, py, x, y, tint) {
  ctx.strokeStyle = tint; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const gx = px + 8 + hash(x, y, i) * 52, gy = py + 14 + hash(x, y, i + 9) * 44;
    ctx.beginPath();
    ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 8);
    ctx.moveTo(gx + 3, gy); ctx.lineTo(gx + 5, gy - 9);
    ctx.stroke();
  }
  if (hash(x, y, 21) > 0.72) {
    ctx.fillStyle = ['#ffd34d', '#e8b4d8', '#fff8e8'][Math.floor(hash(x, y, 22) * 3)];
    const fx = px + 12 + hash(x, y, 23) * 44, fy = py + 12 + hash(x, y, 24) * 44;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(fx + Math.cos(i * 1.257) * 4, fy + Math.sin(i * 1.257) * 4, 3, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, 7); ctx.fill();
  }
}
function pineTree(ctx, cx, cy, s, dark, light) {
  ctx.fillStyle = '#5d4423';
  ctx.fillRect(cx - 2.5 * s, cy + 6 * s, 5 * s, 9 * s);
  for (let i = 0; i < 3; i++) {
    const w = (15 - i * 3.5) * s, top = cy - (16 - i * 8) * s;
    ctx.fillStyle = i % 2 ? light : dark;
    ctx.beginPath();
    ctx.moveTo(cx, top); ctx.lineTo(cx - w, top + 15 * s); ctx.lineTo(cx + w, top + 15 * s);
    ctx.closePath(); ctx.fill();
  }
}
function drawTerrain(ctx, state, t) {
  const biome = BIOMES[state.biome] || BIOMES.meadow;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const kind = tileAt(state, x, y), ter = terrainAt(state, x, y);
    const px = x * TILE, py = y * TILE;
    ctx.fillStyle = (x + y) % 2 ? ter.color : ter.dark;
    ctx.fillRect(px, py, TILE, TILE);
    if (kind === '.' || kind === 'R') grassTufts(ctx, px, py, x, y, 'rgba(20,50,25,.55)');
    if (kind === 'F') {
      grassTufts(ctx, px, py, x, y, 'rgba(10,35,18,.6)');
      pineTree(ctx, px + 20, py + 30, 1.05, '#14351d', '#1e4d2a');
      pineTree(ctx, px + 47, py + 22, 0.85, '#173d20', '#24512e');
      pineTree(ctx, px + 36, py + 48, 0.95, '#12301a', '#1e4d2a');
      ctx.fillStyle = 'rgba(255,211,77,.9)';
      ctx.font = 'bold 11px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('COVER', px + TILE / 2, py + 13); ctx.textAlign = 'left';
    } else if (kind === 'H') {
      ctx.fillStyle = '#6d5c38';
      ctx.beginPath();
      ctx.moveTo(px + 4, py + 60); ctx.lineTo(px + 34, py + 12); ctx.lineTo(px + 64, py + 60);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#97824f';
      ctx.beginPath();
      ctx.moveTo(px + 34, py + 12); ctx.lineTo(px + 64, py + 60); ctx.lineTo(px + 34, py + 60);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff8e8';
      ctx.beginPath();
      ctx.moveTo(px + 34, py + 12); ctx.lineTo(px + 44, py + 27); ctx.lineTo(px + 38, py + 30);
      ctx.lineTo(px + 33, py + 25); ctx.lineTo(px + 28, py + 31); ctx.lineTo(px + 24, py + 27);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3c4'; ctx.font = 'bold 11px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('▲ HIGH', px + TILE / 2, py + 66); ctx.textAlign = 'left';
    } else if (kind === '~') {
      const grad = ctx.createLinearGradient(px, py, px, py + TILE);
      grad.addColorStop(0, '#35809f'); grad.addColorStop(1, '#245d78');
      ctx.fillStyle = grad; ctx.fillRect(px, py, TILE, TILE);
      ctx.strokeStyle = 'rgba(210,245,255,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const wy = py + 15 + i * 19 + Math.sin(t / 480 + x * 1.3 + i * 2) * 2.5;
        ctx.beginPath(); ctx.moveTo(px + 7, wy);
        ctx.quadraticCurveTo(px + 24, wy - 8, px + 40, wy);
        ctx.quadraticCurveTo(px + 52, wy + 6, px + 62, wy); ctx.stroke();
      }
      ctx.lineCap = 'butt';
    } else if (kind === '#') {
      ctx.fillStyle = '#7d828c'; ctx.fillRect(px + 3, py + 6, TILE - 6, TILE - 12);
      ctx.fillStyle = '#959ba6'; ctx.fillRect(px + 3, py + 6, TILE - 6, 10);
      ctx.strokeStyle = '#4c5058'; ctx.lineWidth = 2;
      ctx.strokeRect(px + 3, py + 6, TILE - 6, TILE - 12);
      for (let i = 1; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(px + 3, py + 6 + i * 14); ctx.lineTo(px + TILE - 3, py + 6 + i * 14); ctx.stroke();
      }
      for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 3; c2++) {
        const bx = px + 14 + c2 * 20 + (r2 % 2) * 10;
        ctx.beginPath(); ctx.moveTo(bx, py + 6 + r2 * 14); ctx.lineTo(bx, py + 20 + r2 * 14); ctx.stroke();
      }
      ctx.fillStyle = '#5d626c';
      for (let i = 0; i < 4; i++) ctx.fillRect(px + 5 + i * 16, py + 1, 11, 8);
    } else if (kind === 'M') {
      ctx.fillStyle = 'rgba(120,180,140,.5)';
      for (const [ox, oy] of [[17,22],[45,38],[27,53]]) {
        ctx.beginPath(); ctx.ellipse(px + ox, py + oy, 13, 6, 0, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = '#2e4d2a'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 5; i++) {
        const rx = px + 10 + hash(x, y, i + 31) * 48, ry = py + 52;
        ctx.beginPath(); ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(rx + 3, ry - 16, rx + 7, ry - 24); ctx.stroke();
        ctx.fillStyle = '#7a5a2e';
        ctx.beginPath(); ctx.ellipse(rx + 7, ry - 26, 3, 6, 0.4, 0, 7); ctx.fill();
      }
    } else if (kind === 'S') {
      const pulse = 0.65 + Math.sin(t / 420) * 0.2;
      ctx.fillStyle = `rgba(255,227,140,${pulse * 0.4})`;
      ctx.beginPath(); ctx.arc(px + 34, py + 34, 30, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8dcc0'; ctx.strokeStyle = '#8a6d2e'; ctx.lineWidth = 2;
      for (const ox of [12, 48]) {
        ctx.fillRect(px + ox, py + 14, 8, 42); ctx.strokeRect(px + ox, py + 14, 8, 42);
        ctx.fillRect(px + ox - 2, py + 9, 12, 7);
      }
      ctx.fillStyle = '#fff3c4'; ctx.font = 'bold 30px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('✦', px + TILE / 2, py + 45); ctx.textAlign = 'left';
    } else if (kind === 'B') {
      ctx.fillStyle = '#2e6f8e'; ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = '#a9743f'; ctx.fillRect(px, py + 9, TILE, TILE - 18);
      ctx.fillStyle = '#bd8a52'; ctx.fillRect(px, py + 9, TILE, 7);
      ctx.strokeStyle = '#6d4a26'; ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(px + i * 17, py + 9); ctx.lineTo(px + i * 17, py + TILE - 9); ctx.stroke();
      }
      ctx.strokeStyle = '#5d3d1e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(px, py + 11); ctx.lineTo(px + TILE, py + 11);
      ctx.moveTo(px, py + TILE - 11); ctx.lineTo(px + TILE, py + TILE - 11); ctx.stroke();
    } else if (kind === 'R') {
      ctx.fillStyle = 'rgba(160,145,115,.55)';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.ellipse(px + 9 + hash(x, y, i + 41) * 50, py + 9 + hash(x, y, i + 51) * 50,
          6, 4, hash(x, y, i) * 3, 0, 7);
        ctx.fill();
      }
    } else if (kind === 'X') {
      ctx.strokeStyle = '#243d1c'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const bx = px + 8 + hash(x, y, i + 61) * 52;
        ctx.beginPath(); ctx.moveTo(bx, py + 62);
        ctx.quadraticCurveTo(bx + 12, py + 34, bx + 4, py + 8); ctx.stroke();
        ctx.fillStyle = '#c94f6d';
        ctx.beginPath(); ctx.arc(bx + 5, py + 20 + hash(x, y, i + 71) * 26, 3.5, 0, 7); ctx.fill();
      }
      ctx.lineCap = 'butt';
      ctx.fillStyle = '#ffb3c2'; ctx.font = 'bold 10px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('THORNS', px + TILE / 2, py + 12); ctx.textAlign = 'left';
    } else if (kind === 'E') {
      ctx.strokeStyle = '#ff7a3c'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const ex = px + 10 + hash(x, y, i + 81) * 48, ey = py + 12 + hash(x, y, i + 91) * 44;
        ctx.beginPath(); ctx.moveTo(ex, ey);
        ctx.lineTo(ex + 12, ey + 7); ctx.lineTo(ex + 20, ey + 2); ctx.stroke();
      }
      ctx.lineCap = 'butt';
      const flicker = 0.5 + Math.sin(t / 160 + x * 3 + y) * 0.25;
      ctx.fillStyle = `rgba(255,140,50,${flicker})`;
      ctx.beginPath(); ctx.ellipse(px + 34, py + 40, 13, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd34d';
      ctx.beginPath(); ctx.ellipse(px + 34, py + 40, 6, 3.5, 0, 0, 7); ctx.fill();
    } else if (kind === 'I') {
      const grad = ctx.createLinearGradient(px, py, px + TILE, py + TILE);
      grad.addColorStop(0, '#c4e6f2'); grad.addColorStop(1, '#8abfd2');
      ctx.fillStyle = grad; ctx.fillRect(px, py, TILE, TILE);
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const ix = px + 8 + hash(x, y, i + 101) * 40, iy = py + 10 + hash(x, y, i + 111) * 44;
        ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix + 18, iy + 9); ctx.stroke();
      }
      ctx.fillStyle = '#eaf7fc'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('❄', px + 54, py + 20); ctx.textAlign = 'left';
    }
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1;
    ctx.strokeRect(px + .5, py + .5, TILE - 1, TILE - 1);
  }
  ctx.fillStyle = biome.tint;
  ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
}
function drawOverlays(ctx, view, t) {
  // Enemy threat zone: purple dots, under everything else.
  for (const tile of view.threatTiles || []) {
    ctx.fillStyle = 'rgba(180,90,220,.30)';
    ctx.beginPath();
    ctx.arc(tile.x * TILE + TILE / 2, tile.y * TILE + TILE / 2, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(220,160,255,.75)'; ctx.lineWidth = 2;
    ctx.strokeRect(tile.x * TILE + 4, tile.y * TILE + 4, TILE - 8, TILE - 8);
  }
  // Move range: bright cyan wash + cost number on each tile.
  for (const tile of view.moveTiles || []) {
    ctx.fillStyle = 'rgba(70,190,240,.45)';
    ctx.fillRect(tile.x * TILE + 2, tile.y * TILE + 2, TILE - 4, TILE - 4);
    ctx.strokeStyle = '#d6f4ff'; ctx.lineWidth = 2.5;
    ctx.strokeRect(tile.x * TILE + 2, tile.y * TILE + 2, TILE - 4, TILE - 4);
    ctx.fillStyle = '#eaf9ff'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(String(tile.cost), tile.x * TILE + TILE / 2, tile.y * TILE + TILE - 7);
    ctx.textAlign = 'left';
  }
  // Attack range: red corner brackets so terrain and units stay visible.
  for (const tile of view.attackTiles || []) {
    const px = tile.x * TILE, py = tile.y * TILE, L = 17, o = 3;
    ctx.fillStyle = 'rgba(255,70,50,.20)';
    ctx.fillRect(px + o, py + o, TILE - 2 * o, TILE - 2 * o);
    ctx.strokeStyle = '#ff6b4a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const [cx2, cy2, dx, dy] of [[px + o, py + o, 1, 1], [px + TILE - o, py + o, -1, 1],
        [px + o, py + TILE - o, 1, -1], [px + TILE - o, py + TILE - o, -1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(cx2 + dx * L, cy2); ctx.lineTo(cx2, cy2); ctx.lineTo(cx2, cy2 + dy * L);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  // Boss telegraph: pulsing red wash with a warning mark.
  const pulse = 0.34 + Math.sin(t / 220) * 0.13;
  for (const tile of view.telegraph || []) {
    ctx.fillStyle = `rgba(230,40,40,${pulse})`;
    ctx.fillRect(tile.x * TILE + 2, tile.y * TILE + 2, TILE - 4, TILE - 4);
    ctx.strokeStyle = '#ff5040'; ctx.lineWidth = 3;
    ctx.strokeRect(tile.x * TILE + 2, tile.y * TILE + 2, TILE - 4, TILE - 4);
  }
  // Route preview to the cursor tile.
  if (view.path && view.path.length && view.activePos) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.setLineDash([2, 9]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(view.activePos.x * TILE + TILE / 2, view.activePos.y * TILE + TILE / 2);
    for (const p of view.path) ctx.lineTo(p.x * TILE + TILE / 2, p.y * TILE + TILE / 2);
    ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt';
  }
  if (view.hover) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5;
    ctx.strokeRect(view.hover.x * TILE + 2, view.hover.y * TILE + 2, TILE - 4, TILE - 4);
  }
  if (view.targetPos) {
    const cx = view.targetPos.x * TILE + TILE / 2, cy = view.targetPos.y * TILE + TILE / 2;
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, cy, 31 + Math.sin(t / 160) * 2.5, 0, 7); ctx.stroke();
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * 34, cy + dy * 34); ctx.lineTo(cx + dx * 43, cy + dy * 43);
      ctx.stroke();
    }
  }
}
function drawUnit(ctx, u, active, selected, t) {
  const cx = u.x * TILE + TILE / 2, cy = u.y * TILE + TILE / 2 + Math.sin(t / 420 + u.id) * 1.6;
  const r = u.boss ? 27 : 22;
  // Team base ring + ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,.38)';
  ctx.beginPath(); ctx.ellipse(cx, cy + r + 3, r + 4, 8, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = u.side === 'player' ? '#ffd34d' : '#ff5040';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(cx, cy + r + 3, r + 4, 8, 0, 0, 7); ctx.stroke();
  if (active) {
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, r + 9 + Math.sin(t / 180) * 2, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('▼', cx, cy - r - 13); ctx.textAlign = 'left';
  } else if (selected) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r + 7, 0, 7); ctx.stroke();
  }
  drawUnitFigure(ctx, u, cx, cy, r);
  // Marked prey reticle.
  if (u.marked > 0) {
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.4, 13, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 11px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('MARK', cx, cy - r - 4); ctx.textAlign = 'left';
  }
  // HP plate: bar + big number, shield strip above.
  const w = 56, frac = Math.max(0, u.hp / u.maxHp);
  const plateY = cy + r + 9;
  ctx.fillStyle = 'rgba(10,14,10,.82)';
  ctx.beginPath(); ctx.roundRect(cx - w / 2 - 2, plateY - 2, w + 4, 15, 4); ctx.fill();
  ctx.fillStyle = frac > .5 ? '#7fe08a' : frac > .25 ? '#ffd34d' : '#ff6b5e';
  ctx.fillRect(cx - w / 2, plateY, w * frac, 6);
  if (u.shield > 0) {
    ctx.fillStyle = '#9fd8ff';
    ctx.fillRect(cx - w / 2, plateY - 5, Math.min(w, u.shield * 3.5), 4);
  }
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12.5px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(`${u.hp}/${u.maxHp}`, cx, plateY + 12); ctx.textAlign = 'left';
  const pips = [u.burn && '🔥', u.poison && '☠', u.rooted && '🌿',
    u.overwatch && '◎', u.braced && '⛨', u.hexed && '✦'].filter(Boolean);
  if (pips.length) { ctx.font = '15px Georgia'; ctx.fillText(pips.join(''), cx - 26, cy - r - 2); }
}
function drawFx(ctx, view, t) {
  for (const fx of view.fx || []) {
    const age = (t - fx.born) / 650;
    if (age > 1) continue;
    const cx = fx.x * TILE + TILE / 2, cy = fx.y * TILE + TILE / 2;
    ctx.globalAlpha = 1 - age;
    if (fx.kind === 'shot' && fx.x2 != null) {
      const tx = fx.x2 * TILE + TILE / 2, ty = fx.y2 * TILE + TILE / 2;
      const mx = (cx + tx) / 2, my = Math.min(cy, ty) - 46;
      ctx.strokeStyle = fx.color; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy - 8);
      ctx.quadraticCurveTo(mx, my, tx, ty - 8); ctx.stroke();
      const px2 = (1 - age) * (1 - age) * cx + 2 * (1 - age) * age * mx + age * age * tx;
      const py2 = (1 - age) * (1 - age) * (cy - 8) + 2 * (1 - age) * age * my + age * age * (ty - 8);
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(px2, py2, 5, 0, 7); ctx.fill();
      ctx.lineCap = 'butt';
    } else if (fx.kind === 'slash') {
      ctx.strokeStyle = fx.color; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(fx.x2 * TILE + TILE / 2, fx.y2 * TILE + TILE / 2, 24, -2.2 + age * 2.4, -0.9 + age * 2.4);
      ctx.stroke(); ctx.lineCap = 'butt';
    } else if (fx.kind === 'burst') {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + fx.x;
        const d = 8 + age * 34;
        ctx.fillStyle = i % 2 ? fx.color : '#ffd34d';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d - age * 10, 4.5 - age * 2.5, 0, 7);
        ctx.fill();
      }
      ctx.strokeStyle = fx.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, 10 + age * 30, 0, 7); ctx.stroke();
    } else if (fx.kind === 'sparkle') {
      ctx.fillStyle = fx.color; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
      for (let i = 0; i < 5; i++) {
        const sx = cx + (hash(fx.x, fx.y, i) - 0.5) * 52;
        const sy = cy + 12 - age * 44 - i * 5;
        ctx.fillText('✦', sx, sy);
      }
      ctx.textAlign = 'left';
    }
    ctx.globalAlpha = 1;
  }
}
function drawWeather(ctx, state, t) {
  const W = COLS * TILE, H = ROWS * TILE;
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(190,225,255,.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 90; i++) {
      const rx = (hash(i, 7) * W + t * 0.22) % W;
      const ry = (hash(i, 13) * H + t * 0.55) % H;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  } else if (state.weather === 'fog') {
    for (let i = 0; i < 7; i++) {
      const fy = (i / 7) * H + Math.sin(t / 1400 + i * 2) * 14;
      const grad = ctx.createLinearGradient(0, fy - 26, 0, fy + 26);
      grad.addColorStop(0, 'rgba(230,240,245,0)');
      grad.addColorStop(0.5, 'rgba(230,240,245,.30)');
      grad.addColorStop(1, 'rgba(230,240,245,0)');
      ctx.fillStyle = grad; ctx.fillRect(0, fy - 26, W, 52);
    }
  } else if (state.weather === 'wind') {
    ctx.strokeStyle = 'rgba(255,248,220,.5)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const wx = (hash(i, 29) * W + t * 0.4) % (W + 120) - 60;
      const wy = hash(i, 37) * H;
      ctx.beginPath(); ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 34, wy - 7, wx + 68, wy); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.fillStyle = 'rgba(168,224,99,.85)';
    for (let i = 0; i < 22; i++) {
      const lx = (hash(i, 43) * W + t * 0.3) % W;
      const ly = (hash(i, 47) * H + Math.sin(t / 300 + i) * 12 + H) % H;
      ctx.beginPath(); ctx.ellipse(lx, ly, 5, 2.5, t / 400 + i, 0, 7); ctx.fill();
    }
  }
}
export function drawBoard(ctx, state, view, t) {
  ctx.clearRect(0, 0, COLS * TILE, ROWS * TILE);
  drawTerrain(ctx, state, t);
  drawOverlays(ctx, { ...view, telegraph: view.telegraph ?? bossTelegraph(state) }, t);
  const sorted = [...state.units].filter((u) => u.hp > 0).sort((a, b) => a.y - b.y);
  for (const u of sorted) drawUnit(ctx, u, u.id === state.activeId, u.id === view.selectedId, t);
  drawFx(ctx, view, t);
  drawWeather(ctx, state, t);
  for (const c of view.callouts || []) {
    const age = (t - c.born) / 1700;
    if (age > 1) continue;
    ctx.globalAlpha = 1 - age * age;
    ctx.font = `bold ${c.big ? 31 : 22}px Georgia`; ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.8)';
    const x = Math.max(90, Math.min(COLS * TILE - 90, c.x * TILE + TILE / 2));
    const y = c.y * TILE + 14 - age * 30;
    ctx.strokeText(c.text, x, y); ctx.fillStyle = c.color; ctx.fillText(c.text, x, y);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
}
