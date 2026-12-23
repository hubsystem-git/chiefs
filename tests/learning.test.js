import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/learning.js';
import { ERAS } from '../js/eras.js';
import { inOrder } from '../js/rules.js';

const na = { deck: 'na', gg: false };
test('each deck gets its own eras', () => {
  const n = (deck, gg) => L.erasOn({ mode: 'learn', deck, gg }).length;
  assert.deepEqual([n('ca', false), n('us', false), n('na', false), n('ca', true), n('na', true), n('us', true)], [4, 8, 12, 9, 17, 8]);
});
test('pages run from the introduction to the last person and no further', () => {
  const g = L.newLesson('us-founders', na); L.turnPage(g, -1); assert.equal(g.step, -1);
  for (let i = 0; i < 9; i++) L.turnPage(g, 1);
  assert.equal(g.step, 4); assert.ok(L.lastPage(g));
});
test('round 1: choices come only from the era, and misses come back until they\'re right', () => {
  for (const e of ERAS) {
    const g = L.newLesson(e.id, na); L.startQuiz(g); const missed = new Set(); let asks = 0;
    while (g.stage === 'who') {
      const id = L.asked(g); asks++;
      assert.equal(g.choices.length, 5); assert.ok(g.choices.every(c => e.ids.includes(c.id))); assert.equal(g.choices.filter(c => c.id === id).length, 1);
      if (!missed.has(id)) { missed.add(id); assert.equal(L.reply(g, e.ids.find(o => o !== id)), false); } else assert.equal(L.reply(g, id), true);
      const before = g.queue.length; L.carryOn(g);
      if (g.stage === 'who' && before > 1 && g.queue.length === before) assert.notEqual(L.asked(g), id);
      assert.ok(asks < 100);
    }
    assert.equal(asks, e.ids.length * 2); assert.equal(g.stage, 'order');
  }
});
test('round 2: the whole era, with every term, until it\'s in order', () => {
  for (const e of ERAS) for (let i = 0; i < 20; i++) {
    const g = L.newLesson(e.id, na); L.startOrder(g);
    assert.equal(L.checkOrder(g), false); assert.ok(g.wrong.length); assert.equal(g.stage, 'order');
    g.order = inOrder(g.order); assert.equal(L.checkOrder(g), true); assert.equal(g.stage, 'done'); assert.deepEqual(g.wrong, []);
  }
  assert.equal(L.cardsOf(L.newLesson('ca-wars', na)).length, 8);
});
test('the next era is the first one left after this, then from the top', () => {
  assert.equal(L.nextEra('ca-first', na, ['ca-first']), 'ca-wars'); assert.equal(L.nextEra('us-now', na, ['us-now', 'ca-first']), 'ca-wars');
  assert.equal(L.nextEra('us-now', na, ERAS.map(e => e.id)), null); assert.equal(L.nextEra('ca-now', { deck: 'ca', gg: true }, ['ca-now']), 'gg-first');
});
