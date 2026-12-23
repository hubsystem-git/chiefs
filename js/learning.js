// The rules of Learn It, with no drawing code: a lesson on one era, then two gentle rounds on the same people. There's no score.
// Round 1 asks who each clue was about, and anyone missed comes back until they're right. Round 2 puts the whole era in order.
import { PEOPLE } from './people.js';
import { ERA, ERAS } from './eras.js';
import { inOrder, peopleIn, shuffle, staying } from './rules.js';

export const erasOn = setup => { const jobs = new Set(peopleIn(setup).map(id => PEOPLE[id].job)); return ERAS.filter(e => jobs.has(e.job)); };

export const newLesson = (era, { deck, gg }) => ({ setup: { mode: 'learn', deck, gg }, era, stage: 'lesson', step: -1, queue: [], got: [], picked: null, phase: 'ask', choices: null, order: null, wrong: [] });
export const peopleOf = g => ERA[g.era].ids;
export const cardsOf = g => inOrder(peopleOf(g).flatMap(id => PEOPLE[id].cards));
export const asked = g => g.queue[0];

// Step -1 is the introduction to the era; 0 onward are its people.
export function turnPage(g, by) { g.step = Math.max(-1, Math.min(peopleOf(g).length - 1, g.step + by)); }
export const lastPage = g => g.step === peopleOf(g).length - 1;

export function startQuiz(g, random = Math.random) {
  Object.assign(g, { stage: 'who', queue: shuffle(peopleOf(g), random), got: [] });
  ready(g, random);
}
function ready(g, random) {
  g.phase = 'ask'; g.picked = null;
  // Choices come from this era only, so the quiz never strays past the lesson.
  const want = asked(g), others = shuffle(peopleOf(g).filter(id => id !== want), random).slice(0, 4);
  g.choices = shuffle([want, ...others], random).map(id => ({ id, text: PEOPLE[id].name }));
}
export function reply(g, id) { g.phase = 'shown'; g.picked = id; return id === asked(g); }

// Moves on after an answer in round 1. Returns the stage we're now in.
export function carryOn(g, random = Math.random) {
  const id = g.queue.shift();
  if (g.picked === id) g.got.push(id);
  else g.queue.splice(Math.min(2, g.queue.length), 0, id); // back again after a couple of others
  if (g.queue.length) ready(g, random); else startOrder(g, random);
  return g.stage;
}

export function startOrder(g, random = Math.random) {
  const cards = cardsOf(g);
  let order = shuffle(cards, random); while (staying(order).length === cards.length) order = shuffle(cards, random);
  Object.assign(g, { stage: 'order', phase: 'ask', order, wrong: [], choices: null, picked: null });
}
// Marks whoever is out of place. Returns true once the whole era is in order.
export function checkOrder(g) {
  const stay = staying(g.order);
  g.wrong = g.order.filter(id => !stay.includes(id));
  if (!g.wrong.length) g.stage = 'done';
  return !g.wrong.length;
}

// The era to go to next: the first one left after this, or from the top. null once they're all done.
export function nextEra(era, setup, done) {
  const list = erasOn(setup).map(e => e.id), i = list.indexOf(era);
  return [...list.slice(i + 1), ...list.slice(0, i)].find(e => !done.includes(e)) || null;
}
