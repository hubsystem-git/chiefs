// A row of people to drag into order, used by Order It and by Learn It's second round. It's a row where there's room, and a list on a phone.
import { h, calm } from './dom.js';
import { portrait } from './portrait.js';
import { span } from './line.js';
import { startYear, CARDS } from './people.js';

export function shelf({ names = true, onChange } = {}) {
  const list = h('ol', { class: 'shelf', 'aria-label': 'Earliest to latest' });
  const el = h('div', { class: 'shelf-box' }, h('span', { class: 'end-label' }, 'Earliest'), list, h('span', { class: 'end-label' }, 'Latest'));
  let items = [], locked = true, picked = null;

  const ids = () => items.map(i => i.dataset.id);
  const main = li => (down() ? li.offsetTop : li.offsetLeft), down = () => items.length > 1 && items[1].offsetTop > items[0].offsetTop + 4;

  // Moves everyone to where they now belong, sliding from where they were.
  function flow(next, held = null) {
    const before = new Map(items.map(li => [li, [li.offsetLeft, li.offsetTop]]));
    items = next; list.append(...items);
    if (calm()) return;
    for (const li of items) {
      if (li === held || !before.has(li)) continue;
      const [x, y] = before.get(li), dx = x - li.offsetLeft, dy = y - li.offsetTop;
      if (dx || dy) li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: held ? 170 : 420, easing: 'cubic-bezier(.2,.7,.3,1)' });
    }
  }
  function move(li, to, held) {
    const from = items.indexOf(li), next = [...items]; to = Math.max(0, Math.min(items.length - 1, to));
    if (from === to) return false;
    next.splice(from, 1); next.splice(to, 0, li); flow(next, held ? li : null); clear(); onChange?.(ids());
    return true;
  }
  const clear = () => items.forEach(li => { delete li.dataset.state; });
  function pick(li) { picked?.removeAttribute('data-picked'); picked = li; li?.setAttribute('data-picked', ''); }

  function item(id) {
    const face = portrait(id, { named: names });
    const li = h('li', { class: 'slot', 'data-id': id, tabindex: '0', role: 'button', 'aria-label': `${face.label}. Drag it into place, or use the arrow keys.` }, face.el, h('span', { class: 'years' }), h('span', { class: 'grip', 'aria-hidden': 'true' }));
    li.addEventListener('pointerdown', e => {
      if (locked || e.button > 0) return;
      e.preventDefault(); li.setPointerCapture(e.pointerId); li.focus({ preventScroll: true });
      const from = [e.clientX, e.clientY], origin = list.getBoundingClientRect(), grab = [e.clientX - origin.left - li.offsetLeft, e.clientY - origin.top - li.offsetTop];
      let held = false;
      const drag = ev => {
        if (!held) { if (Math.hypot(ev.clientX - from[0], ev.clientY - from[1]) < 6) return; held = true; pick(null); li.setAttribute('data-held', ''); }
        const box = list.getBoundingClientRect(), x = ev.clientX - box.left - grab[0], y = ev.clientY - box.top - grab[1];
        const step = items.length > 1 ? (main(items.at(-1)) - main(items[0])) / (items.length - 1) : 1, to = Math.round(((down() ? y : x) - main(items[0])) / step);
        move(li, to, true);
        li.style.transform = `translate(${x - li.offsetLeft}px, ${y - li.offsetTop}px)`;
      };
      const drop = ev => {
        li.removeEventListener('pointermove', drag); li.removeEventListener('pointerup', drop); li.removeEventListener('pointercancel', drop);
        if (held) {
          const was = li.style.transform; li.style.transform = ''; li.removeAttribute('data-held');
          if (!calm()) li.animate([{ transform: was }, { transform: 'none' }], { duration: 150, easing: 'ease-out' });
        } else if (ev.type === 'pointerup') tap(li);
      };
      li.addEventListener('pointermove', drag); li.addEventListener('pointerup', drop); li.addEventListener('pointercancel', drop);
    });
    // Tapping works too: one person, then the spot where they should go.
    li.addEventListener('keydown', e => {
      if (locked) return;
      const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      if (by) { e.preventDefault(); e.stopPropagation(); move(li, items.indexOf(li) + by); li.focus({ preventScroll: true }); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); tap(li); }
    });
    return li;
  }
  function tap(li) { if (!picked) pick(li); else if (picked === li) pick(null); else { const p = picked; pick(null); move(p, items.indexOf(li)); } }

  return {
    el, ids,
    set(order) { items = order.map(item); list.replaceChildren(...items); list.style.setProperty('--n', items.length); picked = null; locked = false; el.removeAttribute('data-locked'); },
    lock() { locked = true; pick(null); el.setAttribute('data-locked', ''); },
    // states: { id: 'right' | 'wrong' | 'missed' }
    mark(states) { for (const li of items) { const s = states[li.dataset.id]; if (s) li.dataset.state = s; else delete li.dataset.state; } },
    arrange(order) { flow(order.map(id => items.find(li => li.dataset.id === id))); },
    // Two people who started in the same year get months as well, or their years wouldn't explain the order.
    years() { for (const li of items) { const id = li.dataset.id, y = startYear(CARDS[id]); li.querySelector('.years').textContent = span(id, items.some(o => o !== li && startYear(CARDS[o.dataset.id]) === y)); } },
  };
}
