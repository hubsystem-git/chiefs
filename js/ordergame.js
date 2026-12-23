// Order It: five people at once, dragged into order. Nothing is marked until Check.
import { h, wait, calm } from './dom.js';
import { LINE, checkLine, inOrder, next } from './rules.js';
import { gameBar, message } from './parts.js';
import { shelf } from './shelf.js';

export function orderGame(ctx, g) {
  const { go, save } = ctx;
  let live = true;
  const bar = gameBar(g, ctx), say = message(), row = shelf({ names: g.setup.names, onChange: ids => { g.order = ids; save(g); } });
  const button = h('button', { type: 'button', class: 'main-button', id: 'check', onclick: () => (g.phase === 'ask' ? check() : advance()) });
  const el = h('main', { class: 'ordering' }, bar.el, h('section', { class: 'sheet plate' }, h('div', { class: 'paper' }, row.el)), h('footer', { class: 'under' }, say.el, button));

  async function check() {
    g.order = row.ids(); const stay = checkLine(g), slipped = g.order.length - stay.length;
    save(g); row.lock(); bar.update(); button.disabled = true;
    row.mark(Object.fromEntries(g.order.map(id => [id, stay.includes(id) ? 'right' : 'wrong'])));
    say.set(slipped ? `${stay.length} of ${LINE} in order.` : 'All five in order.', slipped ? 'missed' : 'right');
    if (slipped) { await wait(calm() ? 0 : 1100); if (!live) return; settle(); } else row.years();
    button.disabled = false; button.textContent = g.at + 1 < g.lines.length ? 'Next line' : 'See your score'; button.focus({ preventScroll: true });
  }
  // Everyone goes where they belong. The ones who had to move are in yellow.
  function settle() {
    const moved = g.order.filter(id => !g.results[`${g.at}/${id}`].right);
    row.arrange(inOrder(g.order)); row.mark(Object.fromEntries(g.order.map(id => [id, moved.includes(id) ? 'missed' : 'right']))); row.years();
  }
  function advance() { next(g); save(g); if (g.phase === 'over') go('results', g); else ask(); }
  function ask() {
    row.set(g.order); bar.update(); button.disabled = false; button.textContent = 'Check';
    say.set(g.at ? '' : 'Drag them into order, or tap one and then the spot where they belong.');
  }
  return {
    el,
    begin() {
      ask();
      if (g.phase === 'shown') { row.lock(); settle(); button.textContent = g.at + 1 < g.lines.length ? 'Next line' : 'See your score'; say.set(`${g.order.filter(id => g.results[`${g.at}/${id}`].right).length} of ${LINE} in order.`, 'missed'); }
    },
    end() { live = false; },
  };
}
