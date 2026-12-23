// Sort It: prime minister, president or neither?
import { h, wait, calm } from './dom.js';
import { JOBS, personOf } from './people.js';
import { answer, current, next, pileOf, pilesFor } from './rules.js';
import { afterSorting } from './words.js';
import { gameBar, message } from './parts.js';
import { portrait } from './portrait.js';
import { symbol } from './start.js';

export function sortGame(ctx, g) {
  const { go, save } = ctx, s = g.setup, piles = pilesFor(s);
  let live = true, face = null;
  const bar = gameBar(g, ctx), say = message();
  const nextButton = h('button', { type: 'button', class: 'main-button', id: 'next', hidden: true, onclick: () => advance() }, 'Next');
  const card = h('div', { class: 'big-card', id: 'card' });
  const buttons = piles.map((pile, i) => h('button', { type: 'button', class: 'pile', id: `pile-${pile}`, 'data-pile': pile, onclick: () => reply(pile) }, symbol(pile), h('b', null, JOBS[pile].name)));
  const el = h('main', { class: 'sorting', 'data-piles': piles.length }, bar.el,
    h('section', { class: 'sheet plate' }, h('div', { class: 'paper' }, card, h('div', { class: 'after' }, say.el, nextButton))),
    h('div', { class: 'piles', role: 'group', 'aria-label': 'Which pile?' }, buttons));

  function reply(pile) {
    if (g.phase !== 'ask') return;
    const id = current(g), last = answer(g, { pile });
    save(g); shown(last, id);
    if (last.right) wait(personOf(id).job === 'no' || pileOf(id, true) !== pileOf(id, s.gg) ? 2100 : 1100).then(() => live && advance());
    else if (matchMedia('(pointer: fine)').matches) nextButton.focus({ preventScroll: true });
  }
  function shown(last, id) {
    const right = pileOf(id, s.gg);
    say.set(afterSorting(g, last, id), last.right ? 'right' : 'missed');
    for (const b of buttons) { const { pile } = b.dataset; b.disabled = true; if (pile === right) b.dataset.state = last.right ? 'right' : 'missed'; else if (pile === last.pile) b.dataset.state = 'wrong'; }
    face.show(); nextButton.hidden = last.right; bar.update();
  }
  function advance() { if (!live || g.phase !== 'shown') return; next(g); save(g); if (g.phase === 'over') go('results', g); else ask(); }
  function ask() {
    const id = current(g);
    face = portrait(id, { plain: true, named: s.names }); card.replaceChildren(face.el); card.style.transform = ''; card.setAttribute('aria-label', face.hidden ? 'Portrait' : face.label);
    for (const b of buttons) { b.disabled = false; delete b.dataset.state; }
    say.set(g.at ? '' : 'Drag the card to a pile, or tap the pile.'); nextButton.hidden = true; bar.update();
    if (!calm()) card.animate([{ transform: 'translateY(14px)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' });
  }

  // ---------- dragging the card to a pile ----------
  card.addEventListener('pointerdown', e => {
    if (g.phase !== 'ask' || e.button > 0) return;
    e.preventDefault(); card.setPointerCapture(e.pointerId);
    const from = [e.clientX, e.clientY], home = card.getBoundingClientRect(); let held = false, over = null;
    // Whichever pile the finger or the middle of the card is on.
    const under = (x, y) => buttons.find(b => { const r = b.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; }) || null;
    const move = ev => {
      const dx = ev.clientX - from[0], dy = ev.clientY - from[1];
      if (!held) { if (Math.hypot(dx, dy) < 6) return; held = true; card.setAttribute('data-held', ''); }
      card.style.transform = `translate(${dx}px, ${dy - 58}px) scale(.62)`; // held a little high, so the pile's name still shows
      const t = under(ev.clientX, ev.clientY) || under(home.left + home.width / 2 + dx, home.top + home.height / 2 + dy);
      if (t !== over) { over?.removeAttribute('data-over'); t?.setAttribute('data-over', ''); over = t; }
    };
    const up = ev => {
      card.removeEventListener('pointermove', move); card.removeEventListener('pointerup', up); card.removeEventListener('pointercancel', up);
      over?.removeAttribute('data-over'); card.removeAttribute('data-held');
      const was = card.style.transform; card.style.transform = '';
      if (held && !calm()) card.animate([{ transform: was }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
      if (held && over && ev.type === 'pointerup') reply(over.dataset.pile);
    };
    card.addEventListener('pointermove', move); card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
  });
  const keys = e => { const pile = piles[+e.key - 1]; if (pile && !e.target.closest?.('dialog')) reply(pile); };
  addEventListener('keydown', keys);
  return {
    el,
    begin() { const last = g.phase === 'shown' && g.last; ask(); if (last) shown(last, current(g)); },
    end() { live = false; removeEventListener('keydown', keys); },
  };
}
