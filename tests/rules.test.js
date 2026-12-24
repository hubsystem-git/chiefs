import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/rules.js';
import { CARDS, PEOPLE, PERIODS, overlap, personOf, startYear, withJob } from '../js/people.js';
import { afterDrop, afterNaming, afterPicturing, afterSorting } from '../js/words.js';
import { forget, take } from '../js/pictures.js';

const setup = o => ({ ...R.DEFAULTS, ...o });
const jobs = ids => ids.reduce((n, id) => { const { job } = personOf(id); n[job] = (n[job] || 0) + 1; return n; }, {});
const wrongGap = g => Array.from({ length: g.line.length + 1 }, (_, i) => i).find(i => !R.fits(g.line, R.current(g), i) && !g.wrong.includes(i));
const rightGap = g => R.spot(g.line, R.current(g));
const sorted = line => line.every((id, i) => !i || CARDS[line[i - 1]].rank <= CARDS[id].rank);

test('Sort It deals five of each, or four of each with governors general', () => {
  for (let i = 0; i < 300; i++) {
    const g = R.newGame(setup({ mode: 'sort' })), piles = g.ids.map(id => R.pileOf(id, false));
    assert.equal(new Set(g.ids).size, 15); for (const p of ['pm', 'us', 'no']) assert.equal(piles.filter(x => x === p).length, 5);
    const h = R.newGame(setup({ mode: 'sort', gg: true }));
    assert.equal(h.ids.length, 16); assert.deepEqual(jobs(h.ids), { pm: 4, us: 4, gg: 4, no: 4 });
  }
  assert.equal(R.newGame(setup({ mode: 'sort', length: 'full' })).ids.length, 93);
  assert.equal(R.newGame(setup({ mode: 'sort', length: 'full', gg: true })).ids.length, 124);
});
test('a governor general counts as neither, unless they have a pile of their own', () => {
  assert.equal(R.pileOf('stanley', false), 'no'); assert.equal(R.pileOf('stanley', true), 'gg');
  const g = R.newGame(setup({ mode: 'sort' }), { ids: ['stanley'] });
  const last = R.answer(g, { pile: 'no' }); assert.equal(last.right, true); assert.match(afterSorting(g, last, 'stanley'), /governor general/);
});
test('short timelines keep the mix of the deck, plus one person to start from', () => {
  for (let i = 0; i < 200; i++) {
    const g = R.newGame(setup({ mode: 'place' })); assert.equal(g.ids.length, 15); assert.equal(g.line.length, 1);
    assert.deepEqual(jobs([...g.ids, ...g.line]), { pm: 6, us: 10 }); assert.equal(new Set([...g.ids, ...g.line]).size, 16);
  }
  const all = R.newGame(setup({ mode: 'place', gg: true })); assert.deepEqual(jobs([...all.ids, ...all.line]), { pm: 4, us: 7, gg: 5 });
});
test('whole timelines hold 29, 47, 76, 60 and 107 cards', () => {
  const size = o => { const g = R.newGame(setup({ mode: 'place', length: 'full', ...o })); return g.ids.length + g.line.length; };
  assert.deepEqual([size({ deck: 'ca' }), size({ deck: 'us' }), size({}), size({ deck: 'ca', gg: true }), size({ gg: true })], [29, 47, 76, 60, 107]);
  assert.equal(size({ deck: 'us', gg: true }), 47);
});
test('one period deals everyone who started in it, and the sizes shown match what\'s dealt', () => {
  for (const mode of ['place', 'race']) for (const deck of ['ca', 'us', 'na']) for (const gg of [false, true]) for (const length of ['short', 'period', 'full']) for (const period of [1, 2, 3, 4]) {
    const s = setup({ mode, deck, gg, length, period }), g = R.newGame(s);
    assert.equal(g.ids.length, R.gameSize(s), JSON.stringify(s));
    if (length === 'period') { const { from, to } = PERIODS[g.setup.period]; assert.ok([...g.ids, ...g.line].every(id => startYear(CARDS[id]) >= from && startYear(CARDS[id]) <= to)); }
  }
  assert.deepEqual(R.periodsFor(setup({ mode: 'place', deck: 'ca' })), [2, 3, 4]);
  assert.equal(R.settle(setup({ mode: 'place', deck: 'ca', length: 'period', period: 1 })).period, 2);
});
test('Place It: 3, 2, 1, then nothing after three misses, and the timeline stays in order', () => {
  for (let round = 0; round < 60; round++) {
    const g = R.newGame(setup({ mode: 'place', deck: round % 2 ? 'na' : 'ca', gg: true, length: 'full' }));
    while (g.phase !== 'over') {
      const id = R.current(g), misses = Math.floor(Math.random() * 4); let last;
      for (let i = 0; i < misses; i++) { const gap = wrongGap(g); if (gap == null) break; last = R.drop(g, gap); if (last.kind === 'wrong') assert.equal(last.left, 2 - i); }
      if (g.phase === 'ask') { const tries = g.wrong.length + 1; assert.equal(R.drop(g, rightGap(g)).kind, 'right'); assert.equal(g.results[id].points, 4 - tries); }
      else { assert.equal(last.kind, 'missed'); assert.equal(g.results[id].points, 0); }
      assert.ok(g.line.includes(id)); assert.ok(sorted(g.line)); R.next(g);
    }
    assert.equal(g.line.length, 60 + (round % 2 ? 47 : 0));
  }
});
test('drops that do not count: off the timeline, and gaps already tried', () => {
  const g = R.newGame(setup({ mode: 'place' })); assert.equal(R.drop(g, null).kind, 'nothing');
  const gap = wrongGap(g); assert.equal(R.drop(g, gap).kind, 'wrong'); assert.equal(R.drop(g, gap).kind, 'repeat'); assert.equal(g.wrong.length, 1);
});
test('hints point the right way, and settle it when two people started in the same year', () => {
  const g = R.newGame(setup({ mode: 'place' }), { ids: ['pearson'], line: ['diefenbaker', 'lyndon-johnson', 'nixon'] });
  assert.match(afterDrop(g, R.drop(g, 0), 'pearson'), /^Pearson came later\. 2 guesses left\.$/);
  assert.match(afterDrop(g, R.drop(g, 2), 'pearson'), /both began in 1963, but April comes before November/);
  assert.equal(R.drop(g, 1).kind, 'right'); assert.equal(g.results.pearson.points, 1);
  const h = R.newGame(setup({ mode: 'race' }), { ids: ['cleveland-2'], line: ['cleveland-1', 'benjamin-harrison', 'mckinley'] });
  assert.equal(afterDrop(h, R.drop(h, 3), 'cleveland-2'), 'Cleveland\'s second term came earlier.');
  assert.match(afterDrop({ setup: setup({ mode: 'place', coach: false }) }, { kind: 'wrong', way: 'later', beside: 'nixon', left: 1 }, 'ford'), /^Not there\. 1 guess left\.$/);
});
test('Macdonald and Monck started on the same day, so either side is right', () => {
  for (const [id, line] of [['monck', ['macdonald-1']], ['macdonald-1', ['monck']]]) for (const gap of [0, 1]) assert.ok(R.fits(line, id, gap));
  assert.ok(!R.fits(['william-henry-harrison'], 'tyler', 0));
});
test('Race It: no limit on guesses, and misses are the ones that took more than one', () => {
  const g = R.newGame(setup({ mode: 'race', length: 'full' })); let slow = null;
  while (g.phase !== 'over') {
    if (!slow && g.line.length > 8) { slow = R.current(g); for (let i = 0; i < 6; i++) assert.equal(R.drop(g, wrongGap(g)).kind, 'wrong'); }
    assert.equal(R.drop(g, rightGap(g)).kind, 'right'); R.next(g);
  }
  assert.deepEqual(R.tally(g).missed, [slow]); assert.equal(R.tally(g).firstTry, 74);
});
test('Order It deals three lines of five, shuffled, with no repeats in a line and no ties', () => {
  for (let i = 0; i < 400; i++) for (const o of [{}, { deck: 'ca', length: 'period', period: 2 }, { gg: true, length: 'period', period: 3 }, { deck: 'us', length: 'period', period: 3 }]) {
    const g = R.newGame(setup({ mode: 'order', ...o })); assert.deepEqual(g.lines.map(l => l.length), [5, 5, 5]);
    for (const line of g.lines) { assert.equal(new Set(line.map(id => CARDS[id].rank)).size, 5); assert.ok(!sorted(line)); }
    if (!o.deck && !o.gg) assert.equal(new Set(g.lines.flat()).size, 15);
  }
});
test('Order It scores everyone who can stay put, so one slip costs one point', () => {
  const right = ['washington', 'lincoln', 'macdonald-1', 'laurier', 'pearson'];
  assert.equal(R.staying(right).length, 5); assert.equal(R.staying([...right.slice(1), right[0]]).length, 4);
  assert.deepEqual(R.staying([right[4], ...right.slice(0, 4)]), right.slice(0, 4)); assert.equal(R.staying([...right].reverse()).length, 1);
  const g = R.newGame(setup({ mode: 'order' }), { lines: [[...right].reverse(), right] });
  g.order = [right[4], ...right.slice(0, 4)]; R.checkLine(g); R.next(g); g.order = right; R.checkLine(g); R.next(g);
  const t = R.tally(g); assert.equal(g.phase, 'over'); assert.deepEqual([t.points, t.outOf, t.missed], [9, 10, ['pearson']]);
  assert.deepEqual(R.replayOf(g).lines, [[...right].reverse()]);
});
test('Match It: everyone has exactly one right partner', () => {
  for (let i = 0; i < 500; i++) {
    const g = R.newGame(setup({ mode: 'match' })); assert.equal(g.ids.length, 8); assert.equal(new Set(g.right).size, 8);
    for (const pm of g.ids) assert.deepEqual(g.right.filter(us => overlap(pm, us) > 0), [g.pairs[pm]]);
  }
});
test('Match It: lines can be redrawn, each end holds one line, 1 point per right pair', () => {
  const g = R.newGame(setup({ mode: 'match' })), [a, b, ...rest] = g.ids;
  R.link(g, a, g.pairs[b]); R.link(g, b, g.pairs[b]); assert.equal(g.links[a], undefined);
  R.link(g, a, g.pairs[a]); for (const id of rest) R.link(g, id, g.pairs[id]);
  R.link(g, a, g.pairs[b]); R.link(g, b, g.pairs[a]); R.checkMatches(g);
  const t = R.tally(g); assert.deepEqual([t.points, t.outOf], [6, 8]); assert.deepEqual([...t.missed].sort(), [a, b].sort());
  assert.deepEqual(Object.keys(R.newGame(g.setup, R.replayOf(g)).pairs).sort(), [a, b].sort());
});
test('five choices: the right answer and four who held the same office close by', () => {
  for (const id of ['pm', 'us', 'gg'].flatMap(withJob)) for (let i = 0; i < 20; i++) {
    const c = R.fiveChoices(id); assert.equal(new Set(c.map(x => x.text)).size, 5); assert.equal(c.filter(x => x.id === id).length, 1);
    assert.ok(c.every(x => PEOPLE[x.id].job === PEOPLE[id].job)); const list = withJob(PEOPLE[id].job); assert.ok(c.every(x => Math.abs(list.indexOf(x.id) - list.indexOf(id)) <= 7));
  }
});
test('Name It: a shared last name or an empty box does not use up the guess', () => {
  const g = R.newGame(setup({ mode: 'name', by: 'type' }), { ids: ['george-w-bush'] });
  assert.equal(R.answer(g, { text: ' ' }).empty, true); assert.deepEqual(R.answer(g, { text: 'Bush' }).which, ['george-hw-bush', 'george-w-bush']);
  assert.equal(g.phase, 'ask'); assert.deepEqual(g.results, {});
  const last = R.answer(g, { text: 'George H. W. Bush' }); assert.equal(last.other, 'george-hw-bush');
  assert.match(afterNaming(g, last, 'george-w-bush'), /^It's George W\. Bush, 43rd president, 2001–09\. George H\. W\. Bush was president, 1989–93\.$/);
});
test('a replay asks only about what was missed, with everyone else already in place', () => {
  const g = R.newGame(setup({ mode: 'place' })); const missed = [];
  while (g.phase !== 'over') {
    if (g.line.length > 6 && missed.length < 2) { missed.push(R.current(g)); for (let i = 0; i < 3; i++) R.drop(g, wrongGap(g)); } else R.drop(g, rightGap(g));
    R.next(g);
  }
  const again = R.newGame(g.setup, R.replayOf(g)); assert.deepEqual([...again.ids].sort(), [...missed].sort()); assert.equal(again.line.length, 14); assert.equal(again.replay, true);
});
test('best scores are separate for each combination that matters, and only those', () => {
  const key = o => R.bestKey(setup(o));
  assert.notEqual(key({ mode: 'place', coach: true }), key({ mode: 'place', coach: false })); assert.notEqual(key({ mode: 'place', length: 'period', period: 2 }), key({ mode: 'place', length: 'period', period: 3 }));
  assert.equal(key({ mode: 'place', by: 'pick' }), key({ mode: 'place', by: 'type' })); assert.equal(key({ mode: 'sort', deck: 'ca' }), key({ mode: 'sort', deck: 'us' }));
  assert.equal(key({ mode: 'place', deck: 'us', gg: true }), key({ mode: 'place', deck: 'us', gg: false })); assert.equal(key({ mode: 'sort', length: 'period' }), key({ mode: 'sort', length: 'short' }));
  assert.equal(key({ mode: 'order', length: 'full' }), key({ mode: 'order', length: 'short' })); assert.equal(key({ mode: 'place', length: 'short', period: 2 }), key({ mode: 'place', length: 'short', period: 3 }));
  assert.ok(R.beats('race', { ms: 900 }, { ms: 1000 })); assert.ok(!R.beats('place', { points: 5 }, { points: 5 }));
});
test('Picture It: six faces, the right one once, from the same office close by', () => {
  for (const o of [{}, { deck: 'ca' }, { deck: 'us' }, { gg: true }]) {
    const g = R.newGame(setup({ mode: 'picture', length: 'full', ...o }));
    while (g.phase !== 'over') {
      const id = R.current(g), ids = g.choices.map(c => c.id); assert.equal(new Set(ids).size, 6); assert.equal(ids.filter(x => x === id).length, 1);
      const list = withJob(PEOPLE[id].job); assert.ok(ids.every(x => PEOPLE[x].job === PEOPLE[id].job && Math.abs(list.indexOf(x) - list.indexOf(id)) <= 8), `${id}: ${ids}`);
      R.answer(g, { choice: ids.indexOf(id) }); R.next(g);
    }
    assert.equal(R.tally(g).points, g.ids.length);
  }
  assert.equal(R.newGame(setup({ mode: 'picture' })).ids.length, 15);
});
test('Picture It: once six people have pictures, only they come up', () => {
  const s = setup({ mode: 'picture' }), some = ['washington', 'lincoln', 'obama', 'macdonald', 'pearson'];
  take(some.map(id => `${id}.jpg`)); assert.ok(R.isPractice(R.settle(s))); assert.equal(R.gameSize(s), 15);
  take(['campbell.jpg']); some.push('campbell'); assert.ok(!R.isPractice(R.settle(s))); assert.equal(R.gameSize(s), 6);
  // Too few from one office to fill six, so the other one helps out, and nobody without a picture does.
  const g = R.newGame(s); while (g.phase !== 'over') { assert.deepEqual(g.choices.map(c => c.id).sort(), [...some].sort()); R.answer(g, { choice: 0 }); R.next(g); }
  // The US deck still has only three pictures, so it's still on placeholders.
  assert.equal(R.gameSize({ ...s, deck: 'us', length: 'full' }), 45);
  // A game picked up again before the pictures have loaded still has six people to choose from.
  const kept = R.newGame(s); some.forEach(forget); R.answer(kept, { choice: 0 }); R.next(kept); assert.equal(new Set(kept.choices.map(c => c.id)).size, 6);
});
test('Picture It says who was picked, and who was wanted', () => {
  const g = R.newGame(setup({ mode: 'picture' }), { ids: ['lincoln'] }), i = g.choices.findIndex(c => c.id !== 'lincoln'), last = R.answer(g, { choice: i });
  assert.equal(afterPicturing(g, last, 'lincoln'), `That's ${PEOPLE[g.choices[i].id].name}. Lincoln was president, 1861–65.`); assert.deepEqual(R.replayOf(g).ids, ['lincoln']);
  assert.equal(afterPicturing({ setup: { coach: false } }, last, 'lincoln'), 'The right one is in yellow.'); assert.equal(afterPicturing(g, { right: true }, 'pearson'), 'Right. 14th prime minister, 1963–68.');
});
