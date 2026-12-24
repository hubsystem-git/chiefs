// Everything the game says after a guess, including coaching, and how it writes years.
import { CARDS, JOBS, PEOPLE, personOf } from './people.js';

export const Start = text => text[0].toUpperCase() + text.slice(1);
export const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const TERMS = ['', 'First term', 'Second term', 'Third term'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const month = text => MONTHS[+text.slice(5, 7) - 1];

export function clock(ms) {
  const tenths = Math.floor(ms / 100), m = Math.floor(tenths / 600), s = Math.floor(tenths / 10) % 60;
  return `${m}:${String(s).padStart(2, '0')}.${tenths % 10}`;
}

// "1861–65", "1897–1901", "1896", "since 2025"
export function years({ start, end }) {
  const a = start.slice(0, 4), b = end?.slice(0, 4);
  return !b ? `since ${a}` : a === b ? a : `${a}–${a.slice(0, 2) === b.slice(0, 2) ? b.slice(2) : b}`;
}
// Keeps "2001–09" from breaking across two lines.
export const whole = text => text.replace(/(\d{4})–(?=\d|now)/g, '$1\u2060–\u2060');
const listed = parts => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`);
export const when = p => listed(p.cards.map(id => years(CARDS[id])));
export const ordinal = n => `${n}${{ 1: 'st', 2: 'nd', 3: 'rd' }[n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'}`;
// "16th president, 1861–65"
export function rank(p) { return `${listed([...new Set(p.cards.map(id => ordinal(CARDS[id].number)))])} ${JOBS[p.job].title}, ${when(p)}`; }
// "Lincoln was president, 1861–65." "Carney has been prime minister since 2025."
export function about(id, name = 'said') {
  const p = PEOPLE[id], who = Start(p[name]);
  if (p.job === 'no') return `${who} ${p.did}.`;
  const { title } = JOBS[p.job], now = !CARDS[p.cards.at(-1)].end;
  if (!now) return `${who} was ${title}, ${when(p)}.`;
  return p.cards.length === 1 ? `${who} has been ${title} ${when(p)}.` : `${who} was ${title} ${listed(p.cards.slice(0, -1).map(c => years(CARDS[c])))}, and has been again ${years(CARDS[p.cards.at(-1)])}.`;
}
// "Cleveland's second term", or just "Lincoln"
export const cardName = id => { const c = CARDS[id], { said } = personOf(id); return c.term ? `${said}'s ${TERMS[c.term].toLowerCase()}` : said; };

// Place It and Race It. `result` is what rules.drop returned, and `id` is the card that was being placed.
export function afterDrop(g, result, id) {
  const { mode, coach } = g.setup, name = Start(cardName(id)), racing = mode === 'race';
  if (result.kind === 'nothing') return 'That didn\'t land on the timeline, so it doesn\'t count.';
  if (result.kind === 'repeat') return 'You\'ve already tried that gap, so it doesn\'t count.';
  if (result.kind === 'right') return racing ? 'Right.' : ['Right. 3 points.', 'Right on the second guess. 2 points.', 'Right on the third guess. 1 point.'][result.tries - 1];
  let hint = 'Not there.';
  if (coach) {
    const a = CARDS[id], b = CARDS[result.beside], same = a.start.slice(0, 4) === b.start.slice(0, 4);
    // Years alone don't settle it for two people who started in the same one.
    hint = same ? `${name} and ${cardName(b.id)} both began in ${a.start.slice(0, 4)}, but ${month(a.start)} comes ${result.way === 'later' ? 'after' : 'before'} ${month(b.start)}.` : `${name} came ${result.way}.`;
  }
  if (result.kind === 'missed') return `${hint} The right spot is in yellow.`;
  return racing ? hint : `${hint} ${count(result.left, 'guess', 'guesses')} left.`;
}

export function afterSorting(g, last, id) {
  const p = PEOPLE[id];
  if (last.right) return p.job === 'no' || p.job === 'gg' && !g.setup.gg ? `Right. ${about(id)}` : `Right. ${Start(JOBS[p.job].title)}, ${when(p)}.`;
  if (!g.setup.coach) return 'The right pile is in yellow.';
  return about(id);
}

export function afterNaming(g, last, id) {
  const p = PEOPLE[id];
  if (last.right) return last.typo ? `Right. It's spelled ${p.name}.` : `Right. ${Start(rank(p))}.`;
  const lines = [`It's ${p.name}, ${rank(p)}.`];
  if (g.setup.coach && last.other) lines.push(about(last.other));
  return lines.join(' ');
}
export function afterPicturing(g, last, id) {
  if (last.right) return `Right. ${Start(rank(PEOPLE[id]))}.`;
  return g.setup.coach ? `That's ${PEOPLE[last.other].name}. ${about(id)}` : 'The right one is in yellow.';
}
export const askWhich = ids => `Which one: ${ids.map(id => PEOPLE[id].name).join(' or ')}? That didn't use up your guess.`;
