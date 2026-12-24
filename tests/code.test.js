import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, fromCode, toCode } from '../js/code.js';
import { ERAS } from '../js/eras.js';
import { PEOPLE } from '../js/people.js';
import { forget, take } from '../js/pictures.js';
import { DEFAULTS, MODES, answer, bestKey, isPractice, newGame, next, settle } from '../js/rules.js';
import * as store from '../js/store.js';

const SAMPLE = {
  learned: ['ca-first', 'us-founders', 'gg-now'],
  best: {
    'sort/-/no-gg/short/-/-/names/coach': { points: 13, outOf: 15, ms: 0 }, 'place/na/no-gg/short/-/-/names/coach': { points: 39, outOf: 45, ms: 0 },
    'race/ca/no-gg/3/-/-/names/coach': { points: 8, outOf: 8, ms: 41200 }, 'order/us/-/short/-/-/names/-': { points: 12, outOf: 15, ms: 0 }, 'match/-/-/-/-/-/names/-': { points: 8, outOf: 8, ms: 0 },
  },
};
const CODE = toCode(SAMPLE);

test('everything that can be saved has a place', () => {
  const keys = new Set(ITEMS.map(i => i.key)), used = new Set(), everyone = Object.keys(PEOPLE);
  // Once with no pictures at all, and once with everyone's.
  for (const files of [[], everyone.map(id => `${id}.jpg`)]) {
    take(files);
    for (const mode of Object.keys(MODES)) if (mode !== 'learn') for (const deck of ['ca', 'us', 'na']) for (const gg of [true, false]) for (const length of ['short', 'period', 'full']) for (const period of [1, 2, 3, 4]) for (const ask of ['clues', 'pictures']) for (const by of ['pick', 'type']) for (const names of [true, false]) for (const coach of [true, false]) {
      const s = { ...DEFAULTS, mode, deck, gg, length, period, ask, by, names, coach }, key = bestKey(s); if (isPractice(settle(s))) continue; // never saved
      used.add(key); assert.ok(keys.has(key), key);
    }
  }
  everyone.forEach(forget);
  assert.equal(used.size, ITEMS.length - ERAS.length, 'and nothing has a place that can never be used');
  assert.equal(ITEMS.filter(i => i.era).length, ERAS.length); assert.equal(new Set(ITEMS.map(i => i.key || i.era)).size, ITEMS.length);
});
test('a code made by the first version still loads, and still comes out the same', () => {
  const first = 'C132-0C84-1850-171C-709B-3803-5820-41E2-6000-13FE';
  assert.equal(CODE, first); assert.deepEqual(fromCode(first), SAMPLE);
});
test('any progress survives the trip', () => {
  for (let i = 0; i < 2000; i++) {
    const share = Math.random(), learned = [], best = {};
    for (const item of ITEMS) if (Math.random() < share) {
      const outOf = 5 + Math.floor(Math.random() * 300);
      if (item.era) learned.push(item.era); else best[item.key] = item.timed ? { points: outOf, outOf, ms: Math.floor(Math.random() ** 3 * 4e6) * 100 } : { points: Math.floor(Math.random() * (outOf + 1)), outOf, ms: 0 };
    }
    const code = toCode({ learned, best }); assert.match(code, /^C[0-9A-F]{3}(-[0-9A-F]{4})+$/); assert.deepEqual(fromCode(code), { learned, best });
  }
});
test('however it is typed: small letters, spaces, no dashes, O for zero, I or L for one', () => {
  for (const typed of [CODE.toLowerCase(), CODE.replaceAll('-', ''), CODE.replaceAll('-', ' '), `  ${CODE}\n`, CODE.replaceAll('-', '\u2013'), CODE.replaceAll('0', 'O').replaceAll('1', 'l')]) assert.deepEqual(fromCode(typed), SAMPLE, typed);
});
test('every single wrong character is caught', () => {
  const digits = CODE.replaceAll('-', '');
  for (let i = 0; i < digits.length; i++) for (const d of '0123456789ABCDEF') if (d !== digits[i]) assert.ok(fromCode(digits.slice(0, i) + d + digits.slice(i + 1)).problem, `${d} at ${i}`);
});
test('it says what is wrong, including a code from the Map Game', () => {
  assert.equal(fromCode('  - ').problem, 'empty'); assert.equal(fromCode('hello there').problem, 'letters'); assert.equal(fromCode('C').problem, 'mistake');
  assert.equal(fromCode('1175-102E-CE7B-3810-219D-8000-DECD').problem, 'map');
  for (let i = 0; i < 20000; i++) fromCode(Array.from({ length: 1 + Math.floor(Math.random() * 40) }, () => '0123456789ABCDEF'[Math.floor(Math.random() * 16)]).join('')); // never throws
});
test('Picture It scores count only once there are pictures', () => {
  store.deleteProgress(); const play = () => { const g = newGame({ ...DEFAULTS, mode: 'picture', deck: 'ca' }); while (g.phase !== 'over') { answer(g, { choice: 0 }); next(g); } return store.record(g); };
  assert.equal(play().isBest, false); assert.deepEqual(store.progress().best, {});
  const some = ['macdonald', 'laurier', 'borden', 'pearson', 'campbell', 'carney']; take(some.map(id => `${id}.jpg`));
  play(); play(); some.forEach(forget);
  assert.ok(Object.keys(store.progress().best).every(key => key === 'picture/ca/no-gg/short/-/-/faces/coach')); store.deleteProgress();
});
test('loading adds lessons and keeps the better score, both ways round', () => {
  store.deleteProgress();
  assert.deepEqual(store.addProgress(SAMPLE), { lessons: 3, scores: 5, kept: 0 }); assert.deepEqual(store.addProgress(SAMPLE), { lessons: 0, scores: 0, kept: 5 });
  const other = { learned: ['ca-first', 'ca-wars'], best: { 'place/na/no-gg/short/-/-/names/coach': { points: 30, outOf: 45, ms: 0 }, 'race/ca/no-gg/3/-/-/names/coach': { points: 8, outOf: 8, ms: 39900 } } };
  assert.deepEqual(store.addProgress(other), { lessons: 1, scores: 1, kept: 1 });
  const now = store.progress(); assert.equal(now.best['place/na/no-gg/short/-/-/names/coach'].points, 39); assert.equal(now.best['race/ca/no-gg/3/-/-/names/coach'].ms, 39900);
  store.deleteProgress(); assert.deepEqual(store.progress(), { learned: [], best: {}, game: false });
});
