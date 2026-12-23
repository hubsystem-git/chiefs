import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, DECKS, KNOWN_GG, PEOPLE, PERIODS, overlap, startYear, withJob } from '../js/people.js';
import { CLUES } from '../js/clues.js';
import { ERAS } from '../js/eras.js';
import { plain } from '../js/answers.js';

const cards = job => Object.values(CARDS).filter(c => c.job === job).sort((a, b) => (a.start < b.start ? -1 : 1));

test('24 prime ministers, 45 presidents, 31 governors general and 24 who were none of those', () => {
  assert.deepEqual(['pm', 'us', 'gg', 'no'].map(j => withJob(j).length), [24, 45, 31, 24]);
  assert.deepEqual(['pm', 'us', 'gg'].map(j => cards(j).length), [29, 47, 31]);
  assert.equal(Object.keys(PEOPLE).length, 124);
});
test('terms run forward, never overlap within a job, and only the last one is still going', () => {
  for (const job of ['pm', 'us', 'gg']) cards(job).forEach((c, i, all) => {
    assert.match(c.start, /^\d{4}-\d\d-\d\d$/);
    const next = all[i + 1];
    if (next) { assert.ok(c.end && c.start < c.end && c.end <= next.start, `${c.id} then ${next.id}`); } else assert.equal(c.end, null, c.id);
  });
});
test('presidents follow each other without a day in between', () => {
  cards('us').forEach((c, i, all) => { if (i) assert.equal(c.start, all[i - 1].end, c.id); });
});
test('the six who came back have a card for each time, and nobody else does', () => {
  const back = Object.values(PEOPLE).filter(p => p.cards.length > 1).map(p => [p.id, p.cards.length]);
  assert.deepEqual(back, [['macdonald', 2], ['meighen', 2], ['mackenzie-king', 3], ['pierre-trudeau', 2], ['cleveland', 2], ['trump', 2]]);
  for (const c of Object.values(CARDS)) assert.equal(c.term > 0, PEOPLE[c.person].cards.length > 1);
});
test('numbers count people in Canada and terms in the US', () => {
  assert.deepEqual([CARDS.lincoln.number, CARDS['cleveland-1'].number, CARDS['cleveland-2'].number, CARDS['trump-2'].number], [16, 22, 24, 47]);
  assert.deepEqual([CARDS['mackenzie-king-1'].number, CARDS['mackenzie-king-3'].number, CARDS.carney.number, CARDS.arbour.number], [10, 10, 24, 31]);
});
test('either order counts only for people who started within two weeks of each other', () => {
  const all = Object.values(CARDS), tied = all.flatMap(a => all.filter(b => a.id < b.id && a.rank === b.rank).map(b => [a.id, b.id].join(' and '))).sort();
  assert.deepEqual(tied, ['borden and connaught', 'mackenzie-king-2 and willingdon', 'mackenzie-king-3 and tweedsmuir', 'macdonald-1 and monck'].sort());
  assert.ok(CARDS['william-henry-harrison'].rank < CARDS.tyler.rank);
});
test('periods hold 17, 20, 17 and 22 cards on Canada + US', () => {
  const n = Object.values(PERIODS).map(p => Object.values(CARDS).filter(c => DECKS.na.jobs.includes(c.job) && startYear(c) >= p.from && startYear(c) <= p.to).length);
  assert.deepEqual(n, [17, 20, 17, 22]);
});
test('the first 16 presidents never overlapped with a prime minister, and every other one did', () => {
  const alone = withJob('us').filter(us => withJob('pm').every(pm => !overlap(pm, us)));
  assert.deepEqual(alone, withJob('us').slice(0, 16)); assert.equal(alone.at(-1), 'lincoln');
  assert.equal(overlap('tupper', 'cleveland'), 68); assert.equal(overlap('carney', 'biden'), 0);
});
test('every leader has a short, finished clue that doesn\'t name them', () => {
  const leaders = ['pm', 'us', 'gg'].flatMap(withJob);
  assert.deepEqual(Object.keys(CLUES).sort(), [...leaders].sort());
  for (const id of leaders) {
    const clue = CLUES[id];
    assert.ok(clue.length <= 130, `${id}: ${clue.length}`); assert.match(clue, /[.!?]["”]?$/, id); assert.doesNotMatch(clue, / {2}|undefined/);
    for (const word of plain(PEOPLE[id].name).split(' ')) if (word.length > 2 && !['lord', 'duke', 'earl'].includes(word)) assert.doesNotMatch(plain(clue), new RegExp(`\\b${word}\\b`), `${id} is named in the clue`);
  }
  assert.equal(new Set(Object.values(CLUES)).size, leaders.length);
});
test('the eras cover every leader once, in order, 5 to 8 at a time', () => {
  for (const job of ['pm', 'us', 'gg']) assert.deepEqual(ERAS.filter(e => e.job === job).flatMap(e => e.ids), withJob(job));
  assert.deepEqual(['pm', 'us', 'gg'].map(j => ERAS.filter(e => e.job === j).length), [4, 8, 5]);
  for (const e of ERAS) { assert.ok(e.ids.length >= 5 && e.ids.length <= 8, e.id); assert.ok(e.intro.length <= 200, e.id); assert.ok(e.ids.flatMap(id => PEOPLE[id].cards).length <= 8, e.id); }
});
test('file names are safe, and names fit together', () => {
  for (const p of Object.values(PEOPLE)) { assert.match(p.id, /^[a-z]+(-[a-z]+)*$/); assert.ok(p.short.length <= 14, p.short); }
  for (const key of ['name', 'short']) assert.equal(new Set(Object.values(PEOPLE).map(p => p[key])).size, 124, `two people share a ${key}`);
  for (const id of KNOWN_GG) assert.equal(PEOPLE[id].job, 'gg');
});
