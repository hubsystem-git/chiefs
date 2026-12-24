// The end of a game: the score, what was missed, and the finished timeline for Place It and Race It.
import { h } from './dom.js';
import { CARDS, JOBS, PEOPLE, personOf } from './people.js';
import { CLUES } from './clues.js';
import { MODES, isPractice, replayOf, tally } from './rules.js';
import { TERMS, Start, clock, rank, when, whole, years } from './words.js';
import { lineView } from './line.js';
import { settingName } from './start.js';

export function resultsScreen({ go, begin }, g) {
  const s = g.setup, t = tally(g), timeline = s.mode === 'place' || s.mode === 'race', { before, isBest } = g.recorded || { before: null, isBest: false };
  const score = t.timed ? clock(t.ms) : `${t.points} of ${t.outOf}`, moved = t.outOf - t.points;
  const parts = s.mode === 'order' ? [`${t.points} in order`, moved && `${moved} had to move`] : [`${t.firstTry} right${timeline ? ' first time' : ''}`, t.later && `${t.later} on a later guess`, !t.timed && t.missed.length && `${t.missed.length} missed`];
  const beat = before && (t.timed ? `your best time was ${clock(before.ms)}` : `your best was ${before.points}`);
  const bestText = g.replay ? 'Replays don\'t count toward your best.' : isPractice(s) ? 'The names were showing, so this doesn\'t count toward your best.' : isBest ? (before ? `A new best. Before this, ${beat}.` : 'Your first score for this game, so it\'s your best so far.')
    : `Your best is ${t.timed ? clock(before.ms) : `${before.points} of ${before.outOf}`}.`;
  const row = id => {
    const p = personOf(id), c = CARDS[id], pair = s.mode === 'match' ? PEOPLE[g.pairs[id]] : null;
    return h('li', null, h('b', null, c?.term ? `${p.name}, ${TERMS[c.term].toLowerCase()}` : p.name),
      h('span', null, whole(pair ? `with ${pair.name}` : p.job === 'no' ? Start(p.did) : s.mode === 'sort' ? `${JOBS[p.job].name}, ${when(p)}` : c ? years(c) : when(p))));
  };
  const again = t.missed.length && replayOf(g), lines = s.mode === 'order' && t.missed.length ? again.lines.length : 0;
  const info = h('p', { class: 'say', role: 'status' }, timeline ? 'Tap anyone to read about them.' : '');
  const panel = h('section', { class: 'tray results' },
    h('h1', { class: 'score-line' }, score),
    h('p', { class: 'sub' }, `${[MODES[s.mode].name, settingName(s)].filter(Boolean).join(', ')}. ${parts.filter(Boolean).join(', ')}.`), h('p', { class: 'sub' }, bestText),
    timeline ? info : null,
    t.missed.length ? h('div', { class: 'missed' }, h('h2', null, t.timed ? 'Took more than one guess' : s.mode === 'order' ? 'Had to move' : 'What you missed'), h('ul', null, t.missed.map(row))) : h('p', { class: 'perfect' }, t.timed ? 'Everyone right on the first guess.' : 'You got every one.'),
    h('div', { class: 'row' },
      t.missed.length ? h('button', { type: 'button', class: 'main-button', id: 'replay', onclick: () => begin(s, again) }, lines ? `Replay ${lines === 1 ? 'that line' : lines === g.lines.length ? 'those lines' : `those ${lines} lines`}` : `Replay the ${t.missed.length === 1 ? 'one' : t.missed.length} you missed`) : null,
      h('button', { type: 'button', class: t.missed.length ? 'plain-button' : 'main-button', id: 'again', onclick: () => begin(s) }, 'Play again'),
      h('button', { type: 'button', class: 'plain-button', id: 'change', onclick: () => go('start') }, 'Change game')));
  if (!timeline) return { el: h('main', { class: 'quiz done' }, h('section', { class: 'sheet plate' }, h('div', { class: 'paper' }, panel))) };

  const states = Object.fromEntries(Object.entries(g.results).map(([id, r]) => [id, t.timed ? (r.tries > 1 ? 'missed' : 'right') : r.right ? 'right' : 'missed']));
  const line = lineView({ onTap: (x, y) => {
    const id = document.elementFromPoint(x, y)?.closest('.cell')?.dataset.id; if (!id) return;
    const p = personOf(id); info.textContent = whole(`${p.name}, ${rank(p)}. ${CLUES[p.id]}`);
  } });
  const el = h('main', { class: 'play over', 'data-kind': 'line' }, h('section', { class: 'sheet' }, line.el), panel);
  return { el, begin() { line.show(g.line, states); }, end() { line.destroy(); } };
}
