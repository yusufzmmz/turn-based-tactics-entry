// Mouse and keyboard: click tiles/units, hover previews, hotkeys.
import { TILE } from './render-board.js';
export function attachInput(canvas, app) {
  const tileOf = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: Math.floor((ev.clientX - r.left) / TILE), y: Math.floor((ev.clientY - r.top) / TILE) };
  };
  canvas.addEventListener('mousemove', (ev) => app.onHover(tileOf(ev)));
  canvas.addEventListener('click', (ev) => app.onTile(tileOf(ev)));
  window.addEventListener('keydown', (ev) => {
    if (ev.key === ' ') { ev.preventDefault(); app.onAction('end'); }
    else if (ev.key === 'Escape') app.onAction('cancel');
    else if (ev.key === 'Tab') { ev.preventDefault(); app.onAction('inspect'); }
    else if (ev.key >= '1' && ev.key <= '7') {
      app.onAction(['ability', 'order:overwatch', 'order:brace', 'order:shove',
        'order:focus', 'order:guard', 'order:sprint'][Number(ev.key) - 1]);
    } else if (ev.key === 'd' || ev.key === 'D') app.onAction('danger'); else if (ev.key.startsWith('Arrow')) {
      ev.preventDefault();
      const d = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[ev.key];
      app.moveCursor(d[0], d[1]);
    } else if (ev.key === 'Enter' && app.cursor) app.onTile({ ...app.cursor });
  });
}
