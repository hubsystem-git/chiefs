// The rules of the seven scored modes, with no drawing code. (Learn It has its own, in learning.js.) A game is a plain object, so it can be saved as is.
import { CARDS, DECKS, KNOWN_GG, PEOPLE, PERIODS, overlap, personOf, startYear, withJob } from './people.js';
import { anyPictures, hasPicture } from './pictures.js';
import { readAnswer } from './answers.js';

export const MODES = {
  learn: { name: 'Learn It', line: 'A lesson, then a gentle quiz' },
  sort: { name: 'Sort It', line: 'PM, POTUS or neither?' },
  place: { name: 'Place It', line: 'Build a timeline, one by one' },
  race: { name: 'Race It', line: 'The same, against the clock' },
  order: { name: 'Order It', line: 'Put five people in order' },
  match: { name: 'Match It', line: 'Pair up leaders by their years' },
  name: { name: 'Name It', line: 'Work out who it is' },
  picture: { name: 'Picture It', line: 'Find the face for the name' },
};
export const GUESSES = 3, SHORT = 15, LINE = 5, LINES = 3, PAIRS = 8, FACES = 6;
export const DEFAULTS = { mode: 'sort', deck: 'na', gg: false, length: 'short', period: 3, ask: 'clues', by: 'pick', names: true, coach: true };

// ---------- settings ----------

export const onLine = mode => mode === 'place' || mode === 'race' || mode === 'order';
const LENGTHS = { place: ['short', 'period', 'full'], race: ['short', 'period', 'full'], order: ['short', 'period'], sort: ['short', 'full'], name: ['short', 'full'], picture: ['short', 'full'] };
export const lengthsFor = s => LENGTHS[s.mode] || [];

// Which settings mean anything for this mode and deck.
export function applies(s) {
  const { mode } = s, both = mode === 'sort' || mode === 'match';
  return {
    deck: !both, gg: mode === 'sort' || (mode !== 'match' && s.deck !== 'us'),
    length: !!LENGTHS[mode], period: onLine(mode) && s.length === 'period',
    ask: mode === 'name' && peopleIn(s).some(hasPicture), by: mode === 'name',
    names: anyPictures() && (both || onLine(mode)), coach: ['sort', 'place', 'race', 'name', 'picture'].includes(mode),
  };
}
// The settings a game is really played with: anything that doesn't apply is set to its plain value.
export function settle(s) {
  const on = applies(s), length = on.length ? (lengthsFor(s).includes(s.length) ? s.length : 'short') : null, now = { mode: s.mode, deck: on.deck ? s.deck : 'na', gg: on.gg && s.gg };
  const periods = periodsFor(now);
  return { ...now, length, period: length === 'period' ? (periods.includes(+s.period) ? +s.period : periods[0]) : null,
    ask: s.mode === 'name' ? (on.ask && s.ask === 'pictures' ? 'pictures' : 'clues') : null, by: on.by ? s.by : null, names: on.names ? s.names : s.mode !== 'picture' || !enoughPictures(now), coach: on.coach ? s.coach : null };
}
const jobsIn = s => [...DECKS[s.mode === 'sort' || s.mode === 'match' ? 'na' : s.deck].jobs, ...(s.gg && s.deck !== 'us' || s.gg && s.mode === 'sort' ? ['gg'] : [])];
export const peopleIn = s => jobsIn(s).flatMap(withJob);
export const cardsIn = (s, period = null) => peopleIn(s).flatMap(id => PEOPLE[id].cards).filter(id => !period || (startYear(CARDS[id]) >= PERIODS[period].from && startYear(CARDS[id]) <= PERIODS[period].to));
export const periodsFor = s => Object.keys(PERIODS).map(Number).filter(p => cardsIn(s, p).length > LINE);

// Picture It uses only people with a real picture, once a deck has enough of them. Until then it makes do with placeholders,
// and since those have names on them, it's only practice: the score isn't kept.
const enoughPictures = s => peopleIn(s).filter(hasPicture).length >= FACES;
export const isPractice = s => s.mode === 'picture' && s.names;

// Everyone a game could deal.
export function pool(s) {
  if (onLine(s.mode)) return cardsIn(s, s.period);
  if (s.mode === 'sort') return [...peopleIn(s), ...withJob('no')];
  return s.ask === 'pictures' || (s.mode === 'picture' && !s.names) ? peopleIn(s).filter(hasPicture) : peopleIn(s);
}
export function gameSize(setup) {
  const s = settle(setup), n = pool(s).length;
  if (s.mode === 'match') return PAIRS;
  if (s.mode === 'order') return LINES * LINE;
  if (s.mode === 'sort') return s.length === 'full' ? n : s.gg ? 16 : SHORT;
  // The timeline starts with one person already on it.
  if (onLine(s.mode)) return (s.length === 'short' ? Math.min(SHORT + 1, n) : n) - 1;
  return s.length === 'short' ? Math.min(SHORT, n) : n;
}
// Best scores are kept separately for each combination of the settings that apply.
export function bestKey(setup) {
  const s = settle(setup), on = applies(setup);
  return [s.mode, on.deck ? s.deck : '-', on.gg ? (s.gg ? 'gg' : 'no-gg') : '-', s.length === 'period' ? s.period : s.length || '-', s.ask || '-', s.by || '-', s.names ? 'names' : 'faces', on.coach ? (s.coach ? 'coach' : 'alone') : '-'].join('/');
}

// ---------- dealing ----------

export function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Draws n, keeping the same mix of prime ministers, presidents and governors general as the whole list.
export function draw(ids, n, random = Math.random) {
  if (ids.length <= n) return shuffle(ids, random);
  const groups = Object.values(Object.groupBy ? Object.groupBy(ids, id => personOf(id).job) : ids.reduce((all, id) => { (all[personOf(id).job] ??= []).push(id); return all; }, {}));
  const shares = groups.map(group => ({ group: shuffle(group, random), exact: n * group.length / ids.length })).map(g => ({ ...g, n: Math.floor(g.exact) }));
  const left = n - shares.reduce((sum, g) => sum + g.n, 0);
  [...shares].sort((a, b) => (b.exact - b.n) - (a.exact - a.n)).slice(0, left).forEach(g => { g.n++; });
  return shuffle(shares.flatMap(g => g.group.slice(0, g.n)), random);
}
export const inOrder = ids => [...ids].sort((a, b) => CARDS[a].rank - CARDS[b].rank || (CARDS[a].start < CARDS[b].start ? -1 : 1));
const isInOrder = ids => ids.every((id, i) => !i || CARDS[ids[i - 1]].rank <= CARDS[id].rank);

// Sort It: the same number for each pile, so no answer is a safe guess.
export const pileOf = (id, gg) => { const { job } = PEOPLE[id]; return job === 'gg' && !gg ? 'no' : job; };
export const pilesFor = s => ['pm', 'us', ...(s.gg ? ['gg'] : []), 'no'];
function dealPiles(s, random) {
  if (s.length === 'full') return shuffle(pool(s), random);
  const piles = pilesFor(s), each = s.gg ? 4 : SHORT / piles.length;
  return shuffle(piles.flatMap(pile => shuffle(pile === 'no' ? [...withJob('no'), ...(s.gg ? [] : KNOWN_GG)] : withJob(pile), random).slice(0, each)), random);
}

// Order It: three lines of five. Nobody repeats within a line, or at all until everyone has been dealt.
export function dealLines(ids, random = Math.random) {
  const lines = []; let bag = [];
  while (lines.length < LINES) {
    const line = [];
    while (line.length < LINE) {
      let i = bag.findIndex(id => line.every(o => CARDS[o].rank !== CARDS[id].rank));
      if (i < 0) { bag = shuffle(ids.filter(id => !line.includes(id)), random); i = bag.findIndex(id => line.every(o => CARDS[o].rank !== CARDS[id].rank)); }
      line.push(...bag.splice(i, 1));
    }
    let mixed = line; while (isInOrder(mixed)) mixed = shuffle(line, random);
    lines.push(mixed);
  }
  return lines;
}

// Match It: pairs of a prime minister and a president who overlapped, where nobody also overlaps with someone from another pair.
const MET = Object.fromEntries(withJob('pm').map(pm => [pm, withJob('us').filter(us => overlap(pm, us) > 0)]));
export const met = (pm, us) => MET[pm].includes(us);
const PAIRED = withJob('pm').flatMap(pm => MET[pm].map(us => [pm, us])), LEADERS = [...new Set(PAIRED.flat())];
export function dealPairs(random = Math.random) {
  for (;;) {
    const pairs = [];
    // Going through everyone in a random order gives those with few partners, such as Gerald Ford, a fair chance to come up.
    for (const id of shuffle(LEADERS, random)) {
      const pair = shuffle(PAIRED, random).find(([pm, us]) => (pm === id || us === id) && pairs.every(([p, u]) => p !== pm && u !== us && !met(p, us) && !met(pm, u)));
      if (pair) pairs.push(pair);
      if (pairs.length === PAIRS) return pairs;
    }
  }
}

// Name It: the right answer with four people who held the same office at around the same time.
export function fiveChoices(id, random = Math.random) {
  const list = withJob(PEOPLE[id].job), at = list.indexOf(id), near = list.filter(o => o !== id).sort((a, b) => Math.abs(list.indexOf(a) - at) - Math.abs(list.indexOf(b) - at)).slice(0, 7);
  return shuffle([id, ...shuffle(near, random).slice(0, 4)], random).map(o => ({ id: o, text: PEOPLE[o].name }));
}

// Picture It: the right face among six, from the same office at around the same time. With only a few pictures, the other office fills in.
export function sixFaces(id, from, random = Math.random) {
  const when = o => CARDS[PEOPLE[o].cards[0]].rank, near = from.filter(o => o !== id).sort((a, b) => Math.abs(when(a) - when(id)) - Math.abs(when(b) - when(id)));
  const same = near.filter(o => PEOPLE[o].job === PEOPLE[id].job).slice(0, 8), rest = near.filter(o => PEOPLE[o].job !== PEOPLE[id].job).slice(0, FACES - 1);
  return shuffle([id, ...[...shuffle(same, random), ...rest].slice(0, FACES - 1)], random).map(o => ({ id: o }));
}

// ---------- playing ----------

// ids: who to ask about, for a replay. line: who's on the timeline from the start. lines: Order It's lines.
export function newGame(setup, { ids, line, lines, replay = false, random = Math.random } = {}) {
  const s = settle(setup), g = { setup: s, key: bestKey(setup), ids: [], at: 0, results: {}, wrong: [], phase: 'ask', ms: 0, replay };
  if (s.mode === 'order') { g.lines = lines || dealLines(pool(s), random); g.order = [...g.lines[0]]; return g; }
  if (s.mode === 'match') {
    g.pairs = Object.fromEntries(ids ? ids.map(([a, b]) => [a, b]) : dealPairs(random));
    g.ids = shuffle(Object.keys(g.pairs), random); g.right = shuffle(Object.values(g.pairs), random); g.links = {};
    return g;
  }
  if (onLine(s.mode)) {
    const all = ids ? [...ids, ...line] : draw(pool(s), s.length === 'short' ? SHORT + 1 : Infinity, random);
    g.line = inOrder(line || [inOrder(all)[Math.floor(all.length / 2)]]);
    g.ids = shuffle(all.filter(id => !g.line.includes(id)), random);
  } else g.ids = ids ? shuffle(ids, random) : s.mode === 'sort' ? dealPiles(s, random) : draw(pool(s), s.length === 'short' ? SHORT : Infinity, random);
  prepare(g, random);
  return g;
}
export const current = g => g.ids[g.at];
// A game picked up again before the pictures have loaded still needs six people.
const facesFor = s => { const list = pool(s); return list.length < FACES ? peopleIn(s) : list; };
function prepare(g, random) {
  g.wrong = []; g.last = null;
  const id = g.phase === 'ask' ? current(g) : null;
  g.choices = !id ? null : g.setup.mode === 'picture' ? sixFaces(id, facesFor(g.setup), random) : g.setup.by === 'pick' ? fiveChoices(id, random) : null;
}
export function next(g, random = Math.random) {
  g.at++;
  if (g.setup.mode === 'order') {
    if (g.at >= g.lines.length) g.phase = 'over'; else { g.phase = 'ask'; g.order = [...g.lines[g.at]]; }
    return;
  }
  g.phase = g.at >= g.ids.length ? 'over' : 'ask';
  prepare(g, random);
}

// Place It and Race It. Gap 0 is before everyone on the timeline, and gap n is after the first n people.
export const spot = (line, id) => { const i = line.findIndex(o => CARDS[o].rank > CARDS[id].rank); return i < 0 ? line.length : i; };
export function fits(line, id, gap) {
  const { rank } = CARDS[id];
  return (gap === 0 || CARDS[line[gap - 1]].rank <= rank) && (gap === line.length || rank <= CARDS[line[gap]].rank);
}
// The person was put in `gap`, or nowhere. The caller moves on with next() after 'right' and after 'missed'.
export function drop(g, gap) {
  const id = current(g), limited = g.setup.mode === 'place';
  if (gap == null) return { kind: 'nothing' };
  if (g.wrong.includes(gap)) return { kind: 'repeat' };
  if (fits(g.line, id, gap)) {
    const tries = g.wrong.length + 1;
    g.results[id] = { right: true, tries, points: limited ? GUESSES + 1 - tries : 1 };
    g.line.splice(gap, 0, id); g.wrong = []; g.phase = 'shown';
    return { kind: 'right', tries };
  }
  g.wrong.push(gap);
  const way = gap < spot(g.line, id) ? 'later' : 'earlier', beside = g.line[way === 'later' ? gap : gap - 1];
  if (limited && g.wrong.length >= GUESSES) {
    g.results[id] = { right: false, tries: GUESSES, points: 0 };
    g.line.splice(spot(g.line, id), 0, id); g.wrong = []; g.phase = 'shown';
    return { kind: 'missed', way, beside };
  }
  return { kind: 'wrong', way, beside, left: limited ? GUESSES - g.wrong.length : null };
}

// Sort It, Name It and Picture It. `reply` is { pile }, { choice } (an index), { text } or { giveUp: true }.
export function answer(g, reply) {
  const id = current(g);
  let got = { right: false, typo: false, other: null };
  if (reply.pile) got.right = reply.pile === pileOf(id, g.setup.gg);
  else if (reply.choice != null) { const { id: picked } = g.choices[reply.choice]; got = { ...got, right: picked === id, other: picked === id ? null : picked }; }
  else if (!reply.giveUp) { got = readAnswer(reply.text, id, peopleIn(g.setup)); if (got.empty || got.which) return got; }
  g.results[id] = { right: got.right, tries: 1, points: got.right ? 1 : 0 };
  g.phase = 'shown';
  g.last = { ...got, pile: reply.pile || null, choice: reply.choice ?? null, gaveUp: !!reply.giveUp };
  return g.last;
}

// Order It: the most people who can stay where they are, because they're already in order. Everyone else has to move.
export function staying(order) {
  const rank = order.map(id => CARDS[id].rank), length = [], from = [];
  order.forEach((_, i) => {
    length[i] = 1; from[i] = -1;
    for (let j = 0; j < i; j++) if (rank[j] <= rank[i] && length[j] + 1 > length[i]) { length[i] = length[j] + 1; from[i] = j; }
  });
  const stay = []; let i = length.indexOf(Math.max(...length));
  while (i >= 0) { stay.unshift(order[i]); i = from[i]; }
  return stay;
}
export function checkLine(g) {
  const stay = staying(g.order);
  for (const id of g.order) g.results[`${g.at}/${id}`] = { right: stay.includes(id), tries: 1, points: stay.includes(id) ? 1 : 0 };
  g.phase = 'shown';
  return stay;
}

// Match It: one line per person, changeable until Check.
export function link(g, pm, us) {
  for (const [p, u] of Object.entries(g.links)) if (u === us) delete g.links[p];
  g.links[pm] = us;
}
export const unlink = (g, pm) => { delete g.links[pm]; };
export function checkMatches(g) {
  for (const id of g.ids) { const right = g.links[id] === g.pairs[id]; g.results[id] = { right, tries: 1, points: right ? 1 : 0 }; }
  g.phase = 'over'; g.at = g.ids.length;
}

// ---------- scoring ----------

export function tally(g) {
  const { mode } = g.setup, done = Object.entries(g.results), timed = mode === 'race';
  return {
    timed, ms: g.ms,
    points: done.reduce((sum, [, r]) => sum + r.points, 0),
    outOf: mode === 'order' ? g.lines.length * LINE : g.ids.length * (mode === 'place' ? GUESSES : 1),
    // In Race It everyone ends up in the right place, so "missed" means it took more than one guess.
    missed: mode === 'order' ? [...new Set(done.filter(([, r]) => !r.right).map(([key]) => key.split('/')[1]))] : g.ids.filter(id => g.results[id] && (timed ? g.results[id].tries > 1 : !g.results[id].right)),
    firstTry: done.filter(([, r]) => r.right && r.tries === 1).length,
    later: done.filter(([, r]) => r.right && r.tries > 1).length,
  };
}
// What newGame needs to ask again about only what was missed.
export function replayOf(g) {
  const { missed } = tally(g), { mode } = g.setup;
  if (mode === 'order') return { replay: true, lines: g.lines.filter((line, i) => line.some(id => !g.results[`${i}/${id}`].right)) };
  if (mode === 'match') return { replay: true, ids: missed.map(id => [id, g.pairs[id]]) };
  // Everyone else is already on the timeline.
  return onLine(mode) ? { replay: true, ids: missed, line: g.line.filter(id => !missed.includes(id)) } : { replay: true, ids: missed };
}
export const beats = (mode, now, before) => !before || (mode === 'race' ? now.ms < before.ms : now.points > before.points);
