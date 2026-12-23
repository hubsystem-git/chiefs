// Learn It: a lesson on one era, then two gentle rounds on the same people. The rules are in learning.js.
import { h, wait, calm } from './dom.js';
import { chart } from './chart.js';
import { CARDS, JOBS, PEOPLE } from './people.js';
import { CLUES } from './clues.js';
import { ERA } from './eras.js';
import { asked, cardsOf, carryOn, checkOrder, lastPage, newLesson, nextEra, peopleOf, reply, startOrder, startQuiz, turnPage } from './learning.js';
import { Start, rank, whole } from './words.js';
import { choiceList, message, topBar } from './parts.js';
import { portrait } from './portrait.js';
import { shelf } from './shelf.js';
import { eraSpan, eraYears } from './erascreen.js';
import * as store from './store.js';

const NUMBER = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

export function lessonScreen({ go, save }, g) {
  const era = ERA[g.era], ids = peopleOf(g), n = ids.length, cards = cardsOf(g), { title, many } = JOBS[era.job];
  let live = true, view = null;
  const bar = topBar({ go, what: 'lesson', quitText: 'You can pick it up again from the start screen.', nothingToLose: () => g.stage === 'done' || (g.stage === 'lesson' && g.step < 1) });
  const host = h('div', { class: 'view' }), panel = h('section', { class: 'tray lesson' }), sheet = h('section', { class: 'sheet' }, host);
  const el = h('main', { class: 'play', 'data-kind': 'learn' }, bar.el, sheet, panel);
  const say = message(), clue = h('p', { class: 'clue' });
  const next = h('button', { type: 'button', class: 'main-button', id: 'next', onclick: () => forward() }, 'Next');
  const back = h('button', { type: 'button', class: 'plain-button', id: 'page-back', onclick: () => { turnPage(g, -1); save(g); page(); } }, 'Back');
  const list = choiceList(r => name(r.choice)), row = shelf({ onChange: order => { g.order = order; save(g); } });
  const check = h('button', { type: 'button', class: 'main-button', id: 'check', onclick: () => ordered() }, 'Check');

  // The chart shows this era, with whoever led the other country at the time beside it in gray.
  const [from, to] = eraSpan(cards), jobs = era.job === 'gg' ? ['pm', 'gg'] : ['us', 'pm'];
  function look(id) {
    const { person, job } = CARDS[id];
    if (job !== era.job || !ids.includes(person)) return { quiet: true, name: job !== era.job };
    if (g.stage === 'lesson') { const i = ids.indexOf(person); return { state: i === g.step ? 'ask' : null, name: i <= g.step }; }
    if (g.stage === 'done') return { state: 'right', name: true };
    const shown = g.phase === 'shown' && g.stage === 'who';
    if (shown && person === asked(g)) return { state: g.picked === person ? 'right' : 'missed', name: true };
    if (shown && person === g.picked) return { state: 'wrong', name: true };
    return g.got.includes(person) ? { state: 'right', name: true } : {};
  }
  function paint() {
    view?.set({ look });
    const round = g.stage === 'who' ? 'Round 1 of 2' : g.stage === 'order' ? 'Round 2 of 2' : '';
    if (g.stage === 'lesson') bar.show(g.step < 0 ? `${n} ${many}` : `${g.step + 1} of ${n}`, (g.step + 1) / n, eraYears(era));
    else bar.show(g.stage === 'order' ? 'Put them in order' : `${g.got.length} of ${n} learned`, g.stage === 'order' ? 1 : g.got.length / n, round);
    el.dataset.stage = g.stage;
  }

  // ---------- the lesson ----------
  function page() {
    const id = ids[g.step], p = PEOPLE[id];
    back.disabled = g.step < 0; next.hidden = false; next.textContent = g.step < 0 ? 'Show me the first one' : lastPage(g) ? 'Try the quiz' : 'Next';
    if (!id) { clue.textContent = era.intro; panel.replaceChildren(h('div', { class: 'words' }, h('h1', null, era.name), clue), next); }
    else {
      clue.textContent = CLUES[id];
      panel.replaceChildren(h('div', { class: 'words', role: 'status' }, portrait(id).el, h('div', null, h('h1', null, p.name), h('p', { class: 'fact' }, whole(Start(rank(p)))), clue)), h('div', { class: 'row' }, back, next));
    }
    paint();
  }
  function forward() {
    if (g.stage === 'lesson') { if (lastPage(g)) { startQuiz(g); save(g); question(); } else { turnPage(g, 1); save(g); page(); } return; }
    if (g.stage !== 'who' || g.phase !== 'shown') return;
    carryOn(g); save(g); if (g.stage === 'order') ordering(true); else question();
  }

  // ---------- round 1: who was it? ----------
  function question() {
    const id = asked(g);
    say.set(''); clue.textContent = CLUES[id]; next.textContent = 'Next'; next.hidden = true;
    panel.replaceChildren(h('h2', { class: 'prompt' }, `Which ${title}?`), clue, list.el, say.el, next); list.ask(g.choices); paint();
  }
  function name(i) {
    if (g.stage !== 'who' || g.phase !== 'ask') return;
    const id = asked(g), right = reply(g, g.choices[i].id);
    save(g); paint(); list.show(i, id); say.set(right ? 'Right.' : `It's ${PEOPLE[id].name}, ${rank(PEOPLE[id])}.`, right ? 'right' : 'missed');
    if (right) wait(900).then(() => live && forward()); else { next.hidden = false; if (matchMedia('(pointer: fine)').matches) next.focus({ preventScroll: true }); }
  }

  // ---------- round 2: put the era in order ----------
  function ordering(first) {
    sheet.replaceChildren(h('div', { class: 'paper' }, row.el)); row.set(g.order);
    say.set(first ? `You know all ${NUMBER[n]}. Now put them in order.` : 'Put them in order, earliest first.');
    panel.replaceChildren(h('div', { class: 'words' }, h('h1', null, 'In what order?'), h('p', { class: 'clue' }, cards.length > n ? 'Anyone who left and came back has a card for each time.' : 'Drag them, or tap one and then the spot where they belong.')), say.el, check); paint();
  }
  function ordered() {
    g.order = row.ids(); const right = checkOrder(g); save(g);
    if (!right) { row.mark(Object.fromEntries(g.wrong.map(id => [id, 'wrong']))); say.set(g.wrong.length === 1 ? 'Almost. The one in red needs to move.' : `Not yet. The ${NUMBER[g.wrong.length] || g.wrong.length} in red need to move.`, 'missed'); return; }
    row.lock(); row.mark(Object.fromEntries(g.order.map(id => [id, 'right']))); row.years(); store.markLearned(era.id);
    say.set('That\'s the whole era in order.', 'right'); check.disabled = true; wait(calm() ? 0 : 1200).then(() => live && finished());
  }

  // ---------- the end ----------
  function finished() {
    const after = nextEra(era.id, g.setup, store.learned()), button = (id, text, onclick, main) => h('button', { type: 'button', id, class: main ? 'main-button' : 'plain-button', onclick }, text);
    if (host.parentNode !== sheet) sheet.replaceChildren(host);
    panel.replaceChildren(h('div', { class: 'words' }, h('h1', null, 'Era finished'), h('p', { class: 'clue' }, whole(`That's all ${NUMBER[n]} ${many} from ${eraYears(era)}, by name and in order.`)), after ? null : h('p', { class: 'clue' }, 'It was the last one, so you\'re ready for the whole timeline.')),
      h('div', { class: 'row' },
        after ? button('next-lesson', `Next: ${ERA[after].name}`, () => go('game', newLesson(after, g.setup)), true) : button('play-place', 'Try Place It', () => { store.saveSetup({ ...store.setup(), mode: 'place' }); go('start'); }, true),
        button('again', 'Go over it again', () => go('game', newLesson(era.id, g.setup))), button('all-eras', 'All eras', () => go('eras', { setup: g.setup }))));
    paint(); bar.show(`${n} of ${n} learned`, 1, 'Done');
  }
  const keys = e => {
    if (e.target.closest?.('dialog, button') && (e.key === 'Enter' || e.key === ' ')) return;
    if (g.stage === 'lesson' && (e.key === 'ArrowRight' || e.key === 'Enter')) forward(); else if (g.stage === 'lesson' && e.key === 'ArrowLeft' && g.step >= 0) back.click();
    else if (g.stage === 'who' && g.phase === 'ask' && /^[1-5]$/.test(e.key) && g.choices[+e.key - 1]) name(+e.key - 1);
  };
  addEventListener('keydown', keys);
  return {
    el,
    begin() {
      view = chart(host, { jobs, from, to, look });
      if (g.stage === 'lesson') page(); else if (g.stage === 'done') finished(); else if (g.stage === 'order') ordering();
      else { if (g.phase === 'shown') carryOn(g); if (g.stage === 'order') ordering(); else question(); }
    },
    end() { live = false; removeEventListener('keydown', keys); view?.destroy(); },
  };
}
