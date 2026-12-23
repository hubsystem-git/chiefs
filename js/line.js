// The growing timeline in Place It and Race It: people in a row that folds onto new lines, like text. A gap is a place between two people.
import { h, calm } from './dom.js';
import { CARDS } from './people.js';
import { portrait } from './portrait.js';

// "1861–65" on a card, and "2025–now" for someone still in office
export function span(id, months) {
  const { start, end } = CARDS[id], a = start.slice(0, 4), b = end?.slice(0, 4);
  if (months) return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+start.slice(5, 7) - 1]} ${a}`;
  return !b ? `${a}–now` : a === b ? a : `${a}–${a.slice(0, 2) === b.slice(0, 2) ? b.slice(2) : b}`;
}
const SIZES = [148, 132, 118, 104, 92, 82];

export function lineView({ names = true, onTap, onKey, label = 'Timeline' } = {}) {
  const cells = h('ol', { class: 'cells' }), marks = h('div', { class: 'marks', 'aria-hidden': 'true' }), track = h('div', { class: 'track-line' }, cells, marks);
  const el = h('div', { class: 'line', tabindex: '0', role: 'group', 'aria-label': label }, track);
  const made = new Map();
  let ids = [], wrong = [], hot = null, lit = null, width = 0;

  function cell(id) {
    if (made.has(id)) return made.get(id);
    const face = portrait(id, { named: names }), li = h('li', { class: 'cell', 'data-id': id }, face.el, h('span', { class: 'years' }, span(id)));
    li.setAttribute('aria-label', `${face.label}, ${span(id)}`);
    made.set(id, li); return li;
  }
  // The biggest cards that fit without scrolling. A long timeline scrolls, with the smallest ones.
  function fit() {
    const w = el.clientWidth, t = el.clientHeight; if (!w || !t || !ids.length) return;
    const small = w < 520, gap = small ? 14 : 26, most = small ? Math.floor((w - 34 + gap) / 4) - gap : 148; // four across on a phone, with room for the first and last gaps
    el.style.setProperty('--gap', `${gap}px`);
    for (const size of small ? [most] : SIZES) {
      const across = Math.floor((w - 40 + gap) / (size + gap)); width = size;
      if (size !== SIZES.at(-1) && !small && Math.ceil(ids.length / across) * (size * 1.27 + 38) > t) continue;
      el.dataset.names = size < 118 ? 'short' : 'full'; el.style.setProperty('--w', `${size}px`);
      if (track.offsetHeight <= t) break; // a long name can make a row taller than expected
    }
  }
  const at = li => ({ x: li.offsetLeft, y: li.offsetTop, w: li.offsetWidth });

  // list: everyone on the timeline. states: { id: 'right' | 'missed' }. fresh: someone who has just been added.
  function show(list, states = {}, fresh = null) {
    const before = new Map(ids.map(id => [id, at(made.get(id))]));
    ids = [...list]; cells.replaceChildren(...ids.map(cell)); fit();
    for (const id of ids) { const li = made.get(id), s = states[id]; if (s) li.dataset.state = s; else delete li.dataset.state; }
    if (!calm()) for (const id of ids) {
      const li = made.get(id), a = before.get(id), b = at(li);
      if (a && (a.x !== b.x || a.y !== b.y)) li.animate([{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.w / b.w})` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.7,.3,1)' });
      else if (id === fresh) li.animate([{ transform: 'scale(1.18)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
    }
    mark();
  }

  // Where a gap shows. One at a fold shows twice: at the end of one line and the start of the next.
  function spots(gap) {
    const space = parseFloat(el.style.getPropertyValue('--gap')) || 20, out = [], next = made.get(ids[gap]), last = made.get(ids[gap - 1]);
    if (next) out.push({ x: next.offsetLeft - space / 2, y: next.offsetTop, tall: next.offsetHeight - 26 });
    if (last && (!next || next.offsetTop !== last.offsetTop)) out.push({ x: last.offsetLeft + last.offsetWidth + space / 2, y: last.offsetTop, tall: last.offsetHeight - 26 });
    return out;
  }
  const sign = (gap, kind) => spots(gap).map(s => h('i', { 'data-kind': kind, style: `left:${s.x}px;top:${s.y}px;height:${s.tall}px` }));
  function mark() { marks.replaceChildren(...wrong.flatMap(g => sign(g, 'wrong')), ...(lit != null ? sign(lit, 'lit') : []), ...(hot != null && hot !== lit ? sign(hot, 'hot') : [])); }

  // The gap nearest a point on the screen, or null if it's off the timeline. Anywhere over the left half of a card means the gap before it.
  function hit(x, y) {
    const r = el.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom || !ids.length) return null;
    // Right on a card: go by where it's drawn, since it may still be sliding into place.
    const on = ids.findIndex(id => { const c = made.get(id).getBoundingClientRect(); return x >= c.left && x <= c.right && y >= c.top && y <= c.bottom; });
    if (on >= 0) { const c = made.get(ids[on]).getBoundingClientRect(); return x < c.left + c.width / 2 ? on : on + 1; }
    const t = track.getBoundingClientRect(), px = x - t.left, py = y - t.top, rows = [];
    ids.forEach((id, i) => { const li = made.get(id), row = rows.at(-1); if (row && row.top === li.offsetTop) row.list.push([i, li]); else rows.push({ top: li.offsetTop, bottom: li.offsetTop + li.offsetHeight, list: [[i, li]] }); });
    const row = rows.find(q => py < q.bottom + 6) || rows.at(-1), found = row.list.find(([, li]) => px < li.offsetLeft + li.offsetWidth / 2);
    return found ? found[0] : row.list.at(-1)[0] + 1;
  }

  el.addEventListener('click', e => onTap?.(e.clientX, e.clientY, e.pointerType));
  el.addEventListener('keydown', e => onKey?.(e));
  const watch = new ResizeObserver(() => { fit(); mark(); onMove?.(); }); watch.observe(el);
  let onMove = null; el.addEventListener('scroll', () => onMove?.(), { passive: true });

  return {
    el, show, hit, size: () => ids.length,
    set onMove(fn) { onMove = fn; },
    hover(gap) { if (hot !== gap) { hot = gap; mark(); } },
    light(gap) { lit = gap; mark(); },
    tried(gaps) { wrong = gaps; mark(); },
    // The top and bottom of a gap on the screen, and the middle of it. With a point, the nearer of two.
    onScreen(gap, x) { const t = track.getBoundingClientRect(), all = spots(gap).map(s => ({ x: t.left + s.x, top: t.top + s.y, bottom: t.top + s.y + s.tall })); return all.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; },
    // Brings a gap into view, for moving through a long timeline with the arrow keys.
    see(gap) { made.get(ids[Math.min(gap, ids.length - 1)])?.scrollIntoView({ block: 'nearest' }); },
    reveal(id) { const li = made.get(id); if (li) li.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); },
    // Scrolls a long timeline while something is held near its top or bottom edge.
    push(y) { const r = el.getBoundingClientRect(), edge = 56; if (y < r.top + edge) el.scrollTop -= 9; else if (y > r.bottom - edge) el.scrollTop += 9; },
    destroy() { watch.disconnect(); },
  };
}
