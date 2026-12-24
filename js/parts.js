// Pieces shared by more than one mode: the bar along the top, the five choices, the typing box.
import { h } from './dom.js';
import { PEOPLE } from './people.js';
import { tally } from './rules.js';
import { clock, whole } from './words.js';

// quitText: what the "Quit?" box says. nothingToLose(): whether to leave without asking. show(where, share done, text on the right) updates the bar.
export function topBar({ go, quitText, timed, what = 'game', nothingToLose = () => false }) {
  const where = h('span', { class: 'where' }), fill = h('i'), side = h('output', { class: timed ? 'score time' : 'score' });
  const dialog = h('dialog', { class: 'ask', 'aria-labelledby': 'quit-title' },
    h('h2', { id: 'quit-title' }, `Quit this ${what}?`), h('p', null, quitText),
    h('div', { class: 'row' },
      h('button', { type: 'button', class: 'plain-button', id: 'quit-yes', onclick: () => { dialog.close(); go('start'); } }, 'Quit'),
      h('button', { type: 'button', class: 'main-button', id: 'quit-no', onclick: () => dialog.close() }, what === 'game' ? 'Keep playing' : 'Keep going')));
  const el = h('header', { class: 'bar' },
    h('button', { type: 'button', class: 'plain-button', id: 'quit', onclick: () => (nothingToLose() ? go('start') : dialog.showModal()) }, 'Quit'),
    h('div', { class: 'progress' }, where, h('span', { class: 'track' }, fill)), side, dialog);
  return { el, side, show(text, share, right) { where.textContent = text; fill.style.width = `${100 * share}%`; if (right != null) side.textContent = right; } };
}
export function gameBar(g, { go }) {
  const { mode } = g.setup, timed = mode === 'race', n = mode === 'order' ? g.lines.length : g.ids.length;
  const bar = topBar({ go, timed, quitText: timed ? 'The clock is still running, and a race can\'t be picked up again later.' : 'You can pick it up again from the start screen.' });
  return {
    el: bar.el,
    update() {
      const matching = mode === 'match', done = matching ? Object.keys(g.links).length : mode === 'order' ? g.at + (g.phase === 'shown' ? 1 : 0) : Object.keys(g.results).length;
      bar.show(matching ? `${done} of ${n} joined` : `${mode === 'order' ? 'Line ' : ''}${Math.min(g.at + 1, n)} of ${n}`, Math.min(1, done / n),
        timed ? clock(g.ms) : matching && g.phase !== 'over' ? '' : `Score ${tally(g).points}`);
    },
    time(text) { bar.side.textContent = text; },
  };
}

// Five buttons. `right` is whose name is the answer.
export function choiceList(reply) {
  let choices = [];
  const buttons = Array.from({ length: 5 }, (_, i) => h('button', { type: 'button', class: 'choice', id: `choice-${i + 1}`, onclick: () => reply({ choice: i }) }));
  return {
    el: h('div', { class: 'choices', role: 'group', 'aria-label': 'Choices' }, buttons),
    ask(list) { choices = list; buttons.forEach((b, i) => { b.hidden = !choices[i]; if (b.hidden) return; b.textContent = choices[i].text; b.disabled = false; b.removeAttribute('data-state'); }); },
    show(picked, right) {
      buttons.forEach((b, i) => {
        if (!choices[i]) return;
        b.disabled = true;
        if (choices[i].id === right) b.setAttribute('data-state', picked === i ? 'right' : 'missed'); else if (picked === i) b.setAttribute('data-state', 'wrong');
      });
    },
  };
}

// One text box that stays put between questions, so an on-screen keyboard doesn't keep closing.
export function typeBox(reply, onNext, label) {
  let open = false;
  const input = h('input', { type: 'text', id: 'typed', 'aria-label': label, placeholder: label, autocomplete: 'off', autocorrect: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done' });
  const skip = h('button', { type: 'button', class: 'plain-button', id: 'skip', onclick: () => { if (open) reply({ giveUp: true }); input.focus(); } }, 'I don\'t know');
  const go = h('button', { type: 'submit', class: 'main-button', id: 'answer' }, 'Answer');
  const el = h('form', { class: 'typing', onsubmit: e => { e.preventDefault(); if (open) reply({ text: input.value }); else onNext(); } }, input, h('div', { class: 'row' }, skip, go));
  return {
    el, input,
    ask() { open = true; input.value = ''; input.removeAttribute('data-state'); skip.hidden = go.hidden = false; input.focus({ preventScroll: true }); },
    show(right, id) { open = false; skip.hidden = go.hidden = true; input.value = PEOPLE[id].name; input.setAttribute('data-state', right ? 'right' : 'missed'); },
  };
}

// A line under a chart or a game that keeps its height, so nothing jumps when it fills in.
export const message = () => {
  const el = h('p', { class: 'say', role: 'status', 'aria-live': 'polite' });
  return { el, set(text, kind) { el.textContent = whole(text); if (kind) el.dataset.kind = kind; else delete el.dataset.kind; } };
};

// Symbols for the modes and the piles, drawn on a 32-unit square.
export const SYMBOLS = {
  learn: ['M16 9c-3-2.4-7-3-12-2.7V24c5-.3 9 .3 12 2.7 3-2.4 7-3 12-2.7V6.3C23 6 19 6.6 16 9z', 'M16 9v17.5'],
  sort: ['M4 20h7v7H4zM12.5 20h7v7h-7zM21 20h7v7h-7z', 'M11 4h10v9H11z', 'M16 13v4.5'],
  place: ['M3 24h26', 'M5 11h6v9H5zM21 11h6v9h-6z', 'M16 5v13m-3.2-3 3.2 3.4 3.2-3.4'],
  race: ['M16 8a10 10 0 1 1 0 20 10 10 0 0 1 0-20z', 'M16 12v6l4 2.5', 'M13 4h6M16 4v4'],
  order: ['M4 9h6v10H4zM13 9h6v10h-6zM22 9h6v10h-6z', 'M5 25h21m-3.4-3.2L26 25l-3.4 3.2'],
  match: ['M7 8h.1M7 16h.1M7 24h.1M25 8h.1M25 16h.1M25 24h.1', 'M9 8.5 23 23.5M9 16 23 8.5M9 24l14-7.5'],
  name: ['M16 4.5c6 0 9.5 5 9.5 11.5S22 27.5 16 27.5 6.5 22.5 6.5 16 10 4.5 16 4.5z', 'M13.2 13.6c.2-3.6 6-3.2 5.6.2-.3 2-2.8 2-2.8 4.3', 'M16 21.8v.3'],
  picture: ['M7 4h18v24H7z', 'M16 8.5c2 0 3.3 1.6 3.3 3.7S18 16 16 16s-3.3-1.7-3.3-3.8S14 8.5 16 8.5z', 'M10.5 23.5c.3-3.2 2.5-4.7 5.5-4.7s5.2 1.5 5.5 4.7z'],
  us: ['M16 4.5 19 12.6l8.6.4-6.700 5.400 2.300 8.300L16 22l-7.200 4.700 2.300-8.300L4.400 13l8.600-.4z'],
  pm: ['M16 3.500l2.700 5 2.800-1.300-.9 6 3.600-3.200.9 2.600 3.700-.6-1.700 4 1.600 1.300-6.300 4.900.7 2.400-6.300-1v5h-1.600v-5l-6.300 1 .7-2.400-6.300-4.900L4.900 16l-1.700-4 3.700.6.9-2.600 3.600 3.200-.9-6 2.800 1.300z'],
  gg: ['M5 24V11l5.500 5L16 7l5.500 9 5.500-5v13z', 'M5 27.500h22'],
  no: ['M16 5a11 11 0 1 1 0 22 11 11 0 0 1 0-22z', 'M8.500 23.500l15-15'],
};
