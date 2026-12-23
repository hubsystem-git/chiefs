// The first screen of Learn It: pick an era from the chart or the list.
import { h } from './dom.js';
import { chart, spanOf } from './chart.js';
import { CARDS, PEOPLE } from './people.js';
import { erasOn, newLesson } from './learning.js';
import * as store from './store.js';

// "1867–1896"
export function eraYears(era) {
  const cards = era.ids.flatMap(id => PEOPLE[id].cards).map(id => CARDS[id]), last = cards.map(c => c.end || 'now').sort().at(-1);
  return `${cards[0].start.slice(0, 4)}–${last === 'now' ? 'now' : last.slice(0, 4)}`;
}
export function erasScreen({ go }, setup) {
  const list = erasOn(setup), done = store.learned(), finished = list.filter(e => done.includes(e.id)).length, home = {};
  const pick = e => go('game', newLesson(e.id, setup)), jobs = [...new Set(list.map(e => e.job))];
  list.forEach((e, i) => e.ids.flatMap(id => PEOPLE[id].cards).forEach(id => { home[id] = { era: e, shade: list.filter(o => o.job === e.job).indexOf(e) % 2 }; }));
  const row = e => h('button', { type: 'button', class: 'era', id: `era-${e.id}`, onclick: () => pick(e) }, h('i', { 'data-job': e.job, 'aria-hidden': 'true' }), h('b', null, e.name), done.includes(e.id) ? h('em', null, '\u2713 Learned') : h('small', null, eraYears(e)));
  const host = h('div', { class: 'view' });
  const heads = { us: 'Presidents', pm: 'Prime ministers', gg: 'Governors general' };
  const el = h('main', { class: 'play', 'data-kind': 'pick' },
    h('header', { class: 'bar' }, h('button', { type: 'button', class: 'plain-button', id: 'back', onclick: () => go('start') }, 'Back'), h('h1', { class: 'bar-title' }, 'Pick an era to learn')),
    h('section', { class: 'sheet' }, host),
    h('section', { class: 'tray era-list', 'aria-label': 'Eras' },
      h('p', { class: 'best' }, finished === list.length ? `All ${list.length} eras finished. Pick any of them to go over it again.` : finished ? `${finished} of ${list.length} eras finished.` : 'Tap one on the chart or in the list.'),
      jobs.map(j => h('div', { class: 'rows' }, jobs.length > 1 ? h('h2', null, heads[j]) : null, list.filter(e => e.job === j).map(row)))));
  let view = null;
  return {
    el,
    begin() { view = chart(host, { jobs, events: false, ...(jobs.includes('us') ? {} : { from: 1865 }), look: id => ({ shade: home[id].shade }), groups: list.map(e => ({ name: e.name, ids: e.ids.flatMap(id => PEOPLE[id].cards), done: done.includes(e.id) })), onPick: id => pick(home[id].era) }); },
    end() { view?.destroy(); },
  };
}
// The years an era's chart covers, with a little room at each end.
export function eraSpan(ids) { const all = ids.map(spanOf), a = Math.min(...all.map(x => x[0])), b = Math.max(...all.map(x => x[1])), room = (b - a) * 0.05; return [a - room, b + room]; }
