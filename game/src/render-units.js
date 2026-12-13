// Unit silhouettes: every one of the 16 hero classes and 16 enemy kinds
// has its own body shape (ears, beak, antlers, shell, wings, robe) and
// weapon, readable at contact-sheet size without relying on letters.
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  const b = Math.min(255, Math.round((n & 255) * f));
  return `rgb(${r},${g},${b})`;
}
function body(ctx, cx, cy, r, color, dark) {
  ctx.fillStyle = color; ctx.strokeStyle = dark; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.28, r * 0.92, r * 0.78, 0, 0, 7);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.45, r * 0.52, r * 0.42, 0, 0, 7); ctx.fill();
}
function head(ctx, cx, cy, r, color, dark) {
  ctx.fillStyle = color; ctx.strokeStyle = dark; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx, cy - r * 0.42, r * 0.58, 0, 7); ctx.fill(); ctx.stroke();
}
function eyes(ctx, cx, cy, r, angry) {
  ctx.fillStyle = '#1c1408';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.arc(cx + s * r * 0.22, cy - r * 0.46, r * 0.09, 0, 7); ctx.fill();
  }
  if (angry) {
    ctx.strokeStyle = '#1c1408'; ctx.lineWidth = 2.5;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(cx + s * r * 0.34, cy - r * 0.66);
      ctx.lineTo(cx + s * r * 0.1, cy - r * 0.56); ctx.stroke();
    }
  }
}
function ears(ctx, cx, cy, r, color, dark, len, pointy) {
  ctx.fillStyle = color; ctx.strokeStyle = dark; ctx.lineWidth = 2;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    if (pointy) {
      ctx.moveTo(cx + s * r * 0.18, cy - r * 0.82);
      ctx.lineTo(cx + s * r * 0.52, cy - r * (0.82 + len));
      ctx.lineTo(cx + s * r * 0.58, cy - r * 0.6);
    } else {
      ctx.ellipse(cx + s * r * 0.42, cy - r * (0.78 + len * 0.4), r * 0.2, r * (0.2 + len * 0.5), s * 0.35, 0, 7);
    }
    ctx.fill(); ctx.stroke();
  }
}
function beak(ctx, cx, cy, r, long) {
  ctx.fillStyle = '#e8a33d'; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.16, cy - r * 0.36);
  ctx.lineTo(cx + r * (long ? 0.85 : 0.42), cy - r * 0.22);
  ctx.lineTo(cx - r * 0.12, cy - r * 0.12);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}
function wing(ctx, cx, cy, r, color, dark) {
  ctx.fillStyle = shade(color.startsWith('#') ? color : '#888888', 0.72);
  ctx.strokeStyle = dark; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.62, cy + r * 0.18, r * 0.34, r * 0.58, 0.5, 0, 7);
  ctx.fill(); ctx.stroke();
}
function horns(ctx, cx, cy, r, kind) {
  ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    if (kind === 'antler') {
      ctx.moveTo(cx + s * r * 0.3, cy - r * 0.85);
      ctx.lineTo(cx + s * r * 0.95, cy - r * 1.55);
      ctx.moveTo(cx + s * r * 0.62, cy - r * 1.2);
      ctx.lineTo(cx + s * r * 1.05, cy - r * 1.22);
      ctx.moveTo(cx + s * r * 0.45, cy - r * 1.02);
      ctx.lineTo(cx + s * r * 0.4, cy - r * 1.38);
    } else if (kind === 'curl') {
      ctx.arc(cx + s * r * 0.62, cy - r * 0.62, r * 0.34, 0, 5.2);
    } else {
      ctx.moveTo(cx + s * r * 0.32, cy - r * 0.8);
      ctx.quadraticCurveTo(cx + s * r * 0.95, cy - r * 1.05, cx + s * r * 0.9, cy - r * 0.55);
    }
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
}
function weapon(ctx, u, cx, cy, r) {
  const w = u.weapon;
  ctx.lineCap = 'round';
  if (w === 'banner') {
    ctx.strokeStyle = '#3d2c1c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx + r * 0.85, cy - r * 1.5); ctx.lineTo(cx + r * 0.85, cy + r * 0.8); ctx.stroke();
    ctx.fillStyle = '#b33a2b'; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.85, cy - r * 1.5); ctx.lineTo(cx + r * 1.75, cy - r * 1.28);
    ctx.lineTo(cx + r * 0.85, cy - r * 1.02); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (w === 'bow') {
    ctx.strokeStyle = '#5d4423'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx + r * 0.95, cy - r * 0.1, r * 0.85, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5;
    const x1 = cx + r * 0.95 + Math.cos(-1.25) * r * 0.85, y1 = cy - r * 0.1 + Math.sin(-1.25) * r * 0.85;
    const x2 = cx + r * 0.95 + Math.cos(1.25) * r * 0.85, y2 = cy - r * 0.1 + Math.sin(1.25) * r * 0.85;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx + r * 0.2, cy - r * 0.1); ctx.lineTo(cx + r * 1.55, cy - r * 0.1); ctx.stroke();
  } else if (w === 'lance' || w === 'spear') {
    ctx.strokeStyle = '#6d4a26'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx + r * 0.55, cy + r * 0.75); ctx.lineTo(cx + r * 1.35, cy - r * 1.15); ctx.stroke();
    ctx.fillStyle = '#dfe6ee'; ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + r * 1.35, cy - r * 1.5); ctx.lineTo(cx + r * 1.58, cy - r * 0.95);
    ctx.lineTo(cx + r * 1.18, cy - r * 0.92); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (w === 'shield' || w === 'shell') {
    ctx.fillStyle = w === 'shield' ? '#c9cfd8' : '#6b7a68';
    ctx.strokeStyle = '#3d444d'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.25, cy - r * 0.65); ctx.lineTo(cx - r * 0.45, cy - r * 0.65);
    ctx.lineTo(cx - r * 0.45, cy + r * 0.55); ctx.lineTo(cx - r * 0.85, cy + r * 0.95);
    ctx.lineTo(cx - r * 1.25, cy + r * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.arc(cx - r * 0.85, cy - r * 0.05, r * 0.18, 0, 7); ctx.fill();
  } else if (w === 'staff' || w === 'orb') {
    ctx.strokeStyle = '#5d4423'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx + r * 0.9, cy + r * 0.85); ctx.lineTo(cx + r * 1.05, cy - r * 1.05); ctx.stroke();
    ctx.fillStyle = w === 'staff' ? '#7fe08a' : '#c99aff';
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx + r * 1.08, cy - r * 1.2, r * 0.3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.arc(cx + r * 0.98, cy - r * 1.3, r * 0.1, 0, 7); ctx.fill();
  } else if (w === 'dagger' || w === 'claw') {
    ctx.strokeStyle = '#dfe6ee'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + r * (0.75 + i * 0.22), cy + r * 0.35);
      ctx.lineTo(cx + r * (1.25 + i * 0.22), cy - r * 0.25);
      ctx.stroke();
    }
  } else if (w === 'bomb' || w === 'flask') {
    ctx.fillStyle = w === 'bomb' ? '#2e2a33' : '#e07a3f';
    ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx + r * 1.05, cy + r * 0.25, r * 0.42, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx + r * 1.05, cy - r * 0.17);
    ctx.quadraticCurveTo(cx + r * 1.3, cy - r * 0.55, cx + r * 1.5, cy - r * 0.5); ctx.stroke();
    ctx.fillStyle = '#ff9d3c';
    ctx.beginPath(); ctx.arc(cx + r * 1.52, cy - r * 0.5, r * 0.13, 0, 7); ctx.fill();
  } else if (w === 'maul' || w === 'club') {
    ctx.strokeStyle = '#5d4423'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx + r * 0.7, cy + r * 0.7); ctx.lineTo(cx + r * 1.25, cy - r * 0.75); ctx.stroke();
    ctx.fillStyle = '#8a8f98'; ctx.strokeStyle = '#4c5058'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx + r * 1.32, cy - r * 0.95, r * 0.34, r * 0.48, 0.6, 0, 7);
    ctx.fill(); ctx.stroke();
  } else if (w === 'eye') {
    ctx.fillStyle = '#fff3c4'; ctx.strokeStyle = '#8a6d2e'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx + r * 1.05, cy - r * 0.75, r * 0.42, r * 0.28, 0, 0, 7);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#20344d';
    ctx.beginPath(); ctx.arc(cx + r * 1.05, cy - r * 0.75, r * 0.15, 0, 7); ctx.fill();
  } else if (w === 'tongue') {
    ctx.strokeStyle = '#e86a8a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx + r * 0.3, cy - r * 0.25);
    ctx.quadraticCurveTo(cx + r * 1.1, cy - r * 0.5, cx + r * 1.45, cy - r * 0.15); ctx.stroke();
  } else if (w === 'fang' || w === 'tusk' || w === 'sting') {
    ctx.fillStyle = '#fff8e8'; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * r * 0.28, cy - r * 0.08);
      ctx.lineTo(cx + s * r * 0.42, cy + r * 0.34);
      ctx.lineTo(cx + s * r * 0.08, cy + r * 0.05);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  ctx.lineCap = 'butt';
}

// Draw one unit figure centred at (cx, cy) with body radius r.
export function drawUnitFigure(ctx, u, cx, cy, r) {
  const color = u.color;
  const dark = u.side === 'player' ? 'rgba(60,40,10,.85)' : 'rgba(30,8,14,.9)';
  const shape = u.shape || 'bird';
  const angry = u.side === 'enemy';

  if (shape === 'spider') {
    ctx.strokeStyle = shade(color, 0.7); ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + s * r * 0.5, cy + (i - 1) * r * 0.35);
      ctx.lineTo(cx + s * r * 1.35, cy + (i - 1) * r * 0.75 - r * 0.25);
      ctx.lineTo(cx + s * r * 1.55, cy + (i - 1) * r * 0.75 + r * 0.35);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    body(ctx, cx, cy, r, color, dark); head(ctx, cx, cy, r * 0.8, color, dark);
    ctx.fillStyle = '#ff5040';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * r * 0.18, cy - r * 0.4, r * 0.1, 0, 7); ctx.fill(); }
    weapon(ctx, u, cx, cy, r); return;
  }
  if (shape === 'snake') {
    ctx.strokeStyle = color; ctx.lineWidth = r * 0.52; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.85, cy + r * 0.75);
    ctx.quadraticCurveTo(cx + r * 0.9, cy + r * 0.95, cx + r * 0.55, cy + r * 0.3);
    ctx.quadraticCurveTo(cx + r * 0.25, cy - r * 0.25, cx + r * 0.35, cy - r * 0.75);
    ctx.stroke();
    ctx.strokeStyle = shade(color, 0.65); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - r * 0.85, cy + r * 0.75);
    ctx.quadraticCurveTo(cx + r * 0.9, cy + r * 0.95, cx + r * 0.55, cy + r * 0.3); ctx.stroke();
    ctx.lineCap = 'butt';
    head(ctx, cx + r * 0.35, cy - r * 0.35, r * 0.85, color, dark);
    eyes(ctx, cx + r * 0.35, cy - r * 0.35, r * 0.85, angry);
    ctx.strokeStyle = '#e86a8a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + r * 0.75, cy - r * 0.62);
    ctx.lineTo(cx + r * 1.25, cy - r * 0.72); ctx.stroke();
    weapon(ctx, u, cx, cy, r); return;
  }
  if (shape === 'witch' || shape === 'thornmother') {
    ctx.fillStyle = color; ctx.strokeStyle = dark; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.55);
    ctx.lineTo(cx + r * 0.95, cy + r * 1.0); ctx.lineTo(cx - r * 0.95, cy + r * 1.0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    head(ctx, cx, cy - r * 0.15, r * 0.8, '#e8d8c8', dark);
    eyes(ctx, cx, cy - r * 0.15, r * 0.8, true);
    if (shape === 'witch') {
      ctx.fillStyle = shade(color, 0.6); ctx.strokeStyle = dark;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.75, cy - r * 0.95); ctx.lineTo(cx + r * 0.75, cy - r * 0.95);
      ctx.lineTo(cx + r * 0.15, cy - r * 1.85); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      horns(ctx, cx, cy - r * 0.15, r * 0.9, 'antler');
      ctx.fillStyle = '#ffd34d';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.4, cy - r * 1.0); ctx.lineTo(cx - r * 0.2, cy - r * 1.35);
      ctx.lineTo(cx, cy - r * 1.05); ctx.lineTo(cx + r * 0.2, cy - r * 1.35);
      ctx.lineTo(cx + r * 0.4, cy - r * 1.0); ctx.closePath(); ctx.fill();
    }
    weapon(ctx, u, cx, cy, r); return;
  }
  if (shape === 'wasp' || shape === 'moth') {
    ctx.fillStyle = 'rgba(220,240,255,.75)'; ctx.strokeStyle = 'rgba(90,120,150,.8)'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + s * r * 0.85, cy - r * 0.55, r * 0.62, r * 0.3, s * -0.55, 0, 7);
      ctx.fill(); ctx.stroke();
    }
    body(ctx, cx, cy, r * 0.85, color, dark);
    ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 4;
    for (const dy of [0.15, 0.5]) {
      ctx.beginPath(); ctx.moveTo(cx - r * 0.55, cy + r * dy); ctx.lineTo(cx + r * 0.55, cy + r * dy); ctx.stroke();
    }
    head(ctx, cx, cy, r * 0.85, color, dark); eyes(ctx, cx, cy, r * 0.85, angry);
    weapon(ctx, u, cx, cy, r); return;
  }
  if (shape === 'beetle') {
    ctx.fillStyle = color; ctx.strokeStyle = dark; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.15, r * 1.0, r * 0.9, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = shade(color, 0.55); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.72); ctx.lineTo(cx, cy + r * 0.95); ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.arc(cx + s * r * 0.45, cy + r * 0.1, r * 0.32, 0, 7); ctx.stroke();
    }
    head(ctx, cx, cy - r * 0.35, r * 0.7, shade(color, 0.8), dark);
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy - r * 1.0); ctx.lineTo(cx, cy - r * 1.55); ctx.stroke();
    ctx.lineCap = 'butt';
    eyes(ctx, cx, cy - r * 0.35, r * 0.7, angry);
    weapon(ctx, u, cx, cy, r); return;
  }

  // Four-legged / bird family: tail, body, head, ears or beak.
  if (['fox','lynx','hound','otter','pike'].includes(shape)) {
    ctx.strokeStyle = shade(color, 0.8); ctx.lineWidth = r * 0.34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - r * 0.8, cy + r * 0.55);
    ctx.quadraticCurveTo(cx - r * 1.5, cy + r * 0.4, cx - r * 1.45, cy - r * 0.35); ctx.stroke();
    ctx.lineCap = 'butt';
  }
  body(ctx, cx, cy, r, color, dark);
  if (['bird','finch','raven','crow','owl','heron'].includes(shape)) {
    wing(ctx, cx, cy, r, color, dark);
    if (shape === 'heron') {
      ctx.strokeStyle = color; ctx.lineWidth = r * 0.34; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx + r * 0.25, cy - r * 0.1);
      ctx.quadraticCurveTo(cx + r * 0.75, cy - r * 0.75, cx + r * 0.45, cy - r * 1.05); ctx.stroke();
      ctx.lineCap = 'butt';
      head(ctx, cx + r * 0.45, cy - r * 0.68, r * 0.72, color, dark);
      beak(ctx, cx + r * 0.45, cy - r * 0.68, r * 0.72, true);
      eyes(ctx, cx + r * 0.45, cy - r * 0.68, r * 0.72, angry);
    } else {
      head(ctx, cx, cy, r, color, dark);
      if (shape === 'owl') {
        ctx.fillStyle = '#fff8e8';
        for (const s of [-1, 1]) {
          ctx.beginPath(); ctx.arc(cx + s * r * 0.24, cy - r * 0.46, r * 0.21, 0, 7); ctx.fill();
        }
        ears(ctx, cx, cy, r, color, dark, 0.28, true);
      }
      if (shape === 'raven' || shape === 'crow') ears(ctx, cx, cy, r, shade(color, 0.8), dark, 0.3, true);
      beak(ctx, cx, cy, r, shape === 'raven' || shape === 'crow');
      eyes(ctx, cx, cy, r, angry);
    }
  } else if (shape === 'toad' || shape === 'frog') {
    for (const s of [-1, 1]) {
      ctx.fillStyle = color; ctx.strokeStyle = dark; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx + s * r * 0.42, cy - r * 0.78, r * 0.3, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1c1408';
      ctx.beginPath(); ctx.arc(cx + s * r * 0.42, cy - r * 0.8, r * 0.13, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.28, r * 0.42, 0.25, Math.PI - 0.25); ctx.stroke();
    if (shape === 'toad') {
      ctx.fillStyle = shade(color, 0.7);
      for (const [dx, dy] of [[-0.5, 0.25], [0.45, 0.45], [-0.15, 0.65]]) {
        ctx.beginPath(); ctx.arc(cx + dx * r, cy + dy * r, r * 0.14, 0, 7); ctx.fill();
      }
    }
  } else {
    if (shape === 'hare') ears(ctx, cx, cy, r, color, dark, 1.05, false);
    else if (['fox','lynx','hound'].includes(shape)) ears(ctx, cx, cy, r, color, dark, 0.55, true);
    else if (['badger','bear','brute','golem','mole','boar','boarking'].includes(shape)) {
      ears(ctx, cx, cy, r, color, dark, 0.18, false);
    }
    head(ctx, cx, cy, r, color, dark);
    // muzzle / snout
    ctx.fillStyle = 'rgba(255,248,232,.85)';
    ctx.beginPath(); ctx.ellipse(cx + r * 0.18, cy - r * 0.18, r * 0.34, r * 0.24, 0, 0, 7); ctx.fill();
    ctx.fillStyle = shape === 'mole' ? '#e86a8a' : '#1c1408';
    ctx.beginPath(); ctx.arc(cx + r * 0.42, cy - r * 0.24, r * 0.11, 0, 7); ctx.fill();
    if (shape === 'badger') {
      ctx.fillStyle = '#2e2a33';
      ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.62, r * 0.5, r * 0.2, 0, 0, 7); ctx.fill();
    }
    if (shape === 'goat' || shape === 'ram') horns(ctx, cx, cy, r, shape === 'ram' ? 'curl' : 'curve');
    if (shape === 'stag') horns(ctx, cx, cy, r, 'antler');
    if (shape === 'boarking') {
      ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#8a6d2e'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.45, cy - r * 0.95); ctx.lineTo(cx - r * 0.45, cy - r * 1.35);
      ctx.lineTo(cx - r * 0.15, cy - r * 1.08); ctx.lineTo(cx + r * 0.15, cy - r * 1.4);
      ctx.lineTo(cx + r * 0.45, cy - r * 1.08); ctx.lineTo(cx + r * 0.45, cy - r * 0.95);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (shape === 'spearman') {
      ctx.fillStyle = '#8a8f98'; ctx.strokeStyle = dark; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy - r * 0.52, r * 0.6, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#a84f6d'; ctx.fillRect(cx - r * 0.09, cy - r * 1.45, r * 0.18, r * 0.45);
    }
    eyes(ctx, cx, cy, r, angry);
  }
  weapon(ctx, u, cx, cy, r);
}
