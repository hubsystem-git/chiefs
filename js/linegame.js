// Place It and Race It: build a timeline, one person at a time.
import { h, wait, calm } from './dom.js';
import { GUESSES, current, drop, next } from './rules.js';
import { afterDrop, clock } from './words.js';
import { gameBar, message } from './parts.js';
import { lineView } from './line.js';
import { faceTile } from './placing.js';

export function lineGame(ctx, g) {
  const { go, save } = ctx, s = g.setup, racing = s.mode === 'race';
  let live = true, busy = racing;
  const bar = gameBar(g, ctx), say = message(), line = lineView({ names: s.names, onTap: (x, y, kind) => tile.tapped(x, y, kind) });
  const nextButton = h('button', { type: 'button', class: 'main-button', id: 'next', hidden: true, onclick: () => advance() }, 'Next');
  const tray = h('section', { class: 'tray' }), sheet = h('section', { class: 'sheet' }, line.el);
  const el = h('main', { class: 'play', 'data-kind': 'line' }, bar.el, sheet, tray);
  const tile = faceTile({ page: el, line, ready: () => live && !busy && g.phase === 'ask', askFirst: !racing, names: s.names,
    land: gap => land(gap).kind === 'right', blocked: gap => g.wrong.includes(gap) && afterDrop(g, { kind: 'repeat' }, current(g)), say: text => say.set(text, 'nothing') });
  const pips = racing ? null : h('div', { class: 'pips', role: 'img' });
  tray.append(...[pips, tile.el, say.el, nextButton].filter(Boolean));

  const states = () => Object.fromEntries(Object.entries(g.results).map(([id, r]) => [id, r.right ? 'right' : 'missed']));
  function refresh(fresh) {
    line.show(g.line, states(), fresh); line.tried(g.wrong); bar.update();
    if (!pips) return;
    const left = g.phase === 'shown' && !g.results[current(g)]?.right ? 0 : GUESSES - g.wrong.length;
    pips.replaceChildren(h('span', null, 'Guesses left'), ...Array.from({ length: GUESSES }, (_, i) => h('i', { class: i < left ? 'on' : '' })));
    pips.setAttribute('aria-label', `Guesses left: ${left}`);
  }
  function land(gap) {
    const id = current(g), result = drop(g, gap);
    say.set(afterDrop(g, result, id), result.kind); save(g);
    const placed = result.kind === 'right' || result.kind === 'missed';
    refresh(placed ? id : null);
    if (placed) line.reveal(id);
    if (result.kind === 'right') advance();
    else if (result.kind === 'missed') { tile.el.hidden = true; nextButton.hidden = false; if (matchMedia('(pointer: fine)').matches) nextButton.focus({ preventScroll: true }); }
    return result;
  }
  function advance() {
    if (!live || g.phase !== 'shown') return;
    next(g); save(g);
    if (g.phase === 'over') { bar.update(); busy = true; wait(calm() ? 0 : 900).then(() => live && go('results', g)); tile.el.hidden = true; return; }
    ask();
  }
  function ask() { nextButton.hidden = true; tile.el.hidden = false; tile.set(current(g), true); refresh(); }

  // ---------- Race It ----------
  let raf = 0;
  async function race() {
    const big = h('div', { class: 'countdown', role: 'status' }); sheet.append(big);
    line.show(g.line, {}); bar.update(); tile.set(current(g)); tile.el.disabled = true; tile.el.classList.add('waiting');
    for (const n of [3, 2, 1]) { big.replaceChildren(h('span', null, String(n))); await wait(800); if (!live) return; }
    big.remove(); tile.el.disabled = false; tile.el.classList.remove('waiting'); busy = false; ask();
    const began = performance.now() - g.ms;
    const tick = () => { if (!live || g.phase === 'over') return; g.ms = performance.now() - began; bar.time(clock(g.ms)); raf = requestAnimationFrame(tick); };
    tick();
  }

  return {
    el,
    begin() {
      if (!Object.keys(g.results).length) say.set('Drag the card to the right gap in the timeline, or tap the gap.');
      if (racing) race();
      else if (g.phase === 'shown') { tile.el.hidden = true; nextButton.hidden = false; refresh(); say.set('The right spot is in yellow.', 'missed'); } // picked up again after a reload, mid-answer
      else ask();
    },
    end() { live = false; cancelAnimationFrame(raf); tile.end(); line.destroy(); },
  };
}
