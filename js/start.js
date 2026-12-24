// The start screen: the chart of history beside its key, where the key is the list of decks, games and settings.
import { h, svg } from './dom.js';
import { chart, thumbnail } from './chart.js';
import { CARDS, DECKS, PEOPLE, PERIODS, startYear } from './people.js';
import { MODES, SHORT, applies, cardsIn, gameSize, lengthsFor, onLine, peopleIn, periodsFor, pool, settle } from './rules.js';
import { anyPictures, hasPicture } from './pictures.js';
import { clock, count } from './words.js';
import { ERA } from './eras.js';
import { erasOn } from './learning.js';
import { progressMenu } from './progress.js';
import { SYMBOLS } from './parts.js';
import * as store from './store.js';

export const symbol = key => svg('svg', { class: 'symbol', viewBox: '0 0 32 32', 'aria-hidden': 'true' }, SYMBOLS[key].map(d => svg('path', { d })));

export function startScreen({ go, begin }) {
  let s = store.setup();
  const host = h('div', { class: 'view', 'aria-hidden': 'true' });
  const kept = store.keptGame();
  const form = h('form', { class: kept ? 'key has-resume' : 'key', onsubmit: e => { e.preventDefault(); store.saveSetup(s); begin(s); } });
  const menu = progressMenu(() => go('start'));
  const el = h('main', { class: 'start' }, h('section', { class: 'sheet' }, host, menu.button), form, menu.dialog);
  const change = part => { s = { ...s, ...part }; store.saveSetup(s); paint(); };

  const radio = (group, value, body, cls) => h('label', { class: cls, 'data-value': String(value) },
    h('input', { type: 'radio', name: group, value: String(value), id: `${group}-${value}`, onchange: () => change({ [group]: value }) }), body);
  const decks = h('fieldset', { class: 'decks' }, h('legend', null, 'Deck'), Object.entries(DECKS).map(([key, d]) => radio('deck', key, [thumbnail(d.jobs), h('span', null, d.name)], 'deck-choice')));
  const modes = h('fieldset', { class: 'modes' }, h('legend', null, 'Game'), Object.entries(MODES).map(([key, m]) => radio('mode', key, [symbol(key), h('span', null, h('b', null, m.name), h('small', null, m.line))], 'mode-choice')));
  const pair = (group, title, options) => h('fieldset', { class: 'seg', 'data-setting': group }, h('legend', null, title), options.map(([v, text]) => radio(group, v, h('span', null, text), 'seg-choice')));
  const toggle = (group, title, line) => h('label', { class: 'toggle', 'data-setting': group, for: `set-${group}` }, h('span', null, h('b', null, title), h('small', null, line)),
    h('input', { type: 'checkbox', role: 'switch', id: `set-${group}`, onchange: e => change({ [group]: e.target.checked }) }), h('i', { 'aria-hidden': 'true' }));
  const note = h('p', { class: 'note', 'data-setting': 'note' });
  const settings = h('div', { class: 'settings' },
    pair('length', 'Length', [['short', '15 people'], ['period', 'One period'], ['full', 'All']]),
    pair('period', 'Period', Object.entries(PERIODS).map(([k, p]) => [+k, p.name.replace(' to now', '–now')])),
    pair('ask', 'Ask with', [['pictures', 'Pictures'], ['clues', 'Clues']]),
    pair('by', 'Answer by', [['pick', 'Pick from 5'], ['type', 'Type it']]),
    toggle('gg', 'Governors general', 'Adds the 31 since 1867'),
    toggle('names', 'Names on pictures', 'Turn off for a harder game'),
    toggle('coach', 'Coaching', 'Explains each wrong guess'), note);
  const bestLine = h('p', { class: 'best' }), startButton = h('button', { type: 'submit', class: 'main-button', id: 'start' });
  const left = g => (g.setup.mode === 'learn' ? ERA[g.era].name : [settingName(g.setup), g.setup.mode === 'match' ? `${Object.keys(g.links).length} of ${g.ids.length} joined` : g.setup.mode === 'order' ? `line ${g.at + 1} of ${g.lines.length}` : `${Object.keys(g.results).length} of ${g.ids.length} done`].filter(Boolean).join(', '));
  const resume = kept && h('button', { type: 'button', class: 'resume', id: 'resume', onclick: () => go('game', kept) }, h('b', null, h('span', { class: 'full' }, 'Pick up where you left off'), h('span', { class: 'abbr' }, 'Continue')), h('small', null, `${MODES[kept.setup.mode].name}, ${left(kept)}`));

  form.append(h('header', null, h('h1', null, 'Canada & US Leaders Game'), h('p', null, '24 prime ministers and 45 presidents, 1789 to now.')),
    ...[resume].filter(Boolean), decks, modes, settings, h('footer', null, bestLine, startButton));

  let view = null;
  function paint() {
    const on = applies(s), real = settle(s), lengths = lengthsFor(s), jobs = [...new Set(peopleIn(real).map(id => PEOPLE[id].job))], periods = periodsFor(real);
    const all = peopleIn(real).length, have = peopleIn(real).filter(hasPicture).length, longest = pool({ ...real, length: 'full', period: null }).length;
    note.textContent = {
      learn: 'Each era has a short lesson, then a quiz on just those people.',
      match: 'Eight prime ministers and eight presidents. Everyone has one right partner.',
      picture: real.names ? `${have ? `Only ${count(have, 'picture')} so far` : 'No pictures yet'}, so the names give it away.` : have < all ? `${have} of the ${all} have a picture so far.` : '',
    }[s.mode] || '';
    // What's highlighted is what will be played, even if it's not what was last picked for another game.
    const shown = { ...s, deck: real.deck, length: real.length, period: real.period ?? s.period, ask: real.ask };
    for (const input of form.querySelectorAll('input[type=radio]')) input.checked = String(shown[input.name]) === input.value;
    for (const key of ['gg', 'names', 'coach']) form.querySelector(`#set-${key}`).checked = s[key];
    for (const choice of decks.querySelectorAll('.deck-choice')) { choice.querySelector('input').disabled = !on.deck; choice.toggleAttribute('data-off', !on.deck && choice.dataset.value !== 'na'); }
    for (const row of settings.children) row.hidden = row.dataset.setting === 'note' ? !note.textContent : !on[row.dataset.setting];
    if (longest <= SHORT) settings.querySelector('[data-setting=length]').hidden = true; // only a few pictures so far, so there's just the one length
    for (const choice of settings.querySelectorAll('[data-setting=length] .seg-choice')) choice.hidden = !lengths.includes(choice.dataset.value);
    for (const choice of settings.querySelectorAll('[data-setting=period] .seg-choice')) choice.hidden = !periods.includes(+choice.dataset.value);
    const text = (value, words) => { form.querySelector(`#length-${value}`).nextSibling.textContent = words; };
    text('short', s.mode === 'order' ? 'All years' : `${s.mode === 'sort' && s.gg ? 16 : 15} people`);
    text('full', `All ${longest}`);
    form.querySelector('#mode-name').parentNode.querySelector('small').textContent = anyPictures() ? 'Put a name to a face or a clue' : 'Work out who it is from a clue';
    startButton.textContent = s.mode === 'learn' ? 'Pick an era' : `Start ${MODES[s.mode].name}`;
    if (s.mode === 'learn') {
      const list = erasOn(s), done = list.filter(e => store.learned().includes(e.id)).length;
      bestLine.textContent = done ? `${done} of ${list.length} eras finished` : `${list.length} short lessons, no score`;
    } else {
      const b = store.best(s), n = gameSize(s);
      bestLine.textContent = b ? (s.mode === 'race' ? `Your best time: ${clock(b.ms)}` : `Your best: ${b.points} of ${b.outOf}`)
        : s.mode === 'order' ? 'Three lines of five' : s.mode === 'match' ? 'Eight pairs' : onLine(s.mode) ? `${n} people to place` : `${count(n, 'person', 'people')} to ${{ sort: 'sort', name: 'name', picture: 'find' }[s.mode]}`;
    }
    // The chart shows what's in the game, with anything left out grayed.
    const inGame = new Set(onLine(s.mode) ? cardsIn(real, real.period) : cardsIn(real)), lanes = ['us', 'pm', ...(s.gg && on.gg ? ['gg'] : [])];
    const period = real.period && PERIODS[real.period], look = id => ({ quiet: !inGame.has(id) || (period && (startYear(CARDS[id]) < period.from || startYear(CARDS[id]) > period.to)) || !jobs.includes(CARDS[id].job) });
    if (view) view.set({ jobs: lanes, look }); else view = chart(host, { jobs: lanes, look });
  }
  return { el, begin: paint, end() { view?.destroy(); }, repaint: paint };
}
// "Canada + US, 1914–1967"
export function settingName(s) {
  const deck = s.mode === 'sort' || s.mode === 'match' ? null : DECKS[s.deck].name;
  return [deck, s.period && PERIODS[s.period].name, s.gg && 'with governors general'].filter(Boolean).join(', ');
}
