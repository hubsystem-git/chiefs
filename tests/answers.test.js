import test from 'node:test';
import assert from 'node:assert/strict';
import { readAnswer, whoseName } from '../js/answers.js';
import { PEOPLE, withJob } from '../js/people.js';
import { take, hasPicture, pictureOf, forget } from '../js/pictures.js';

const LEADERS = [...withJob('pm'), ...withJob('us')], ALL = [...LEADERS, ...withJob('gg')];
const read = (text, id) => readAnswer(text, id, ALL);
const ok = (text, id) => assert.equal(read(text, id).right, true, `${text} should count for ${id}`);
const no = (text, id) => assert.equal(read(text, id).right, false, `${text} should not count for ${id}`);

test('every full name and every last name nobody shares is accepted', () => {
  for (const id of ALL) { const p = PEOPLE[id]; ok(p.name, id); ok(p.said, id); ok(p.short, id); }
  for (const [text, id] of [['Pearson', 'pearson'], ['Lincoln', 'lincoln'], ['Van Buren', 'van-buren'], ['st laurent', 'st-laurent'], ['Stanley', 'stanley'], ['Lester Pearson', 'pearson'], ['John Macdonald', 'macdonald'], ['James Polk', 'polk']]) ok(text, id);
});
test('case, accents, titles and punctuation do not matter', () => {
  ok('CHRETIEN', 'chretien'); ok('jean chrétien', 'chretien'); ok('Sir John A. Macdonald', 'macdonald'); ok('Saint Laurent', 'st-laurent'); ok('president lincoln', 'lincoln'); ok('Mac Donald', 'macdonald'); ok('the duke of connaught', 'connaught'); ok('Leger', 'leger');
});
test('nicknames people use are accepted', () => {
  for (const [t, id] of [['FDR', 'franklin-roosevelt'], ['F.D.R.', 'franklin-roosevelt'], ['JFK', 'kennedy'], ['LBJ', 'lyndon-johnson'], ['Dief', 'diefenbaker'], ['Teddy Roosevelt', 'theodore-roosevelt'], ['Ike', 'eisenhower'], ['King', 'mackenzie-king'], ['Quincy Adams', 'john-quincy-adams'], ['Pierre Elliott Trudeau', 'pierre-trudeau'], ['Dubya', 'george-w-bush'], ['John Buchan', 'tweedsmuir']]) ok(t, id);
});
test('small typos are accepted and flagged', () => {
  for (const [t, id] of [['Deifenbaker', 'diefenbaker'], ['Eisenhour', 'eisenhower'], ['Chretian', 'chretien'], ['Mulrony', 'mulroney'], ['Buchannan', 'buchanan'], ['Regan', 'reagan'], ['Kennady', 'kennedy'], ['Filmore', 'fillmore'], ['Lauriere', 'laurier'], ['Mackenzie Bowel', 'bowell'], ['Hnatishyn', 'hnatyshyn']]) {
    const r = read(t, id); assert.ok(r.right && r.typo, `${t}: ${JSON.stringify(r)}`);
  }
});
test('a shared last name gets asked about, spelled right or not', () => {
  for (const [t, id, n] of [['Bush', 'george-w-bush', 2], ['George Bush', 'george-hw-bush', 2], ['Trudeau', 'justin-trudeau', 2], ['Adams', 'john-adams', 2], ['Rosevelt', 'theodore-roosevelt', 2], ['Mackenzie', 'mackenzie-king', 2], ['Mackenzie', 'alexander-mackenzie', 2], ['Harrison', 'benjamin-harrison', 2]]) {
    const r = read(t, id); assert.equal(r.right, false); assert.equal(r.which?.length, n, `${t}: ${JSON.stringify(r)}`); assert.ok(r.which.includes(id));
  }
  assert.equal(read('Bush', 'clinton').which, null); no('Bush', 'clinton');
});
test('another person\'s name is never forgiven as a typo', () => {
  for (const a of ALL) for (const b of ALL) if (a !== b) for (const text of [PEOPLE[a].name, PEOPLE[a].said]) assert.equal(read(text, b).right, false, `${text} for ${b}`);
  assert.equal(read('Johnston', 'johnston').right, true); assert.equal(read('John Adams', 'john-quincy-adams').other, 'john-adams');
  // Without governors general in the deck, "Johnston" is just a misspelling, so it's asked about.
  assert.deepEqual(readAnswer('Johnstone', 'andrew-johnson', LEADERS).which, ['andrew-johnson', 'lyndon-johnson']);
});
test('nonsense and half answers are wrong', () => { no('nobody', 'lincoln'); no('John', 'john-adams'); no('George', 'washington'); no('Mac', 'macdonald'); });
test('picture files are matched by id or by any clear name, in any case', () => {
  assert.equal(whoseName('Lester Pearson'), 'pearson'); assert.equal(whoseName('Trudeau'), null); assert.equal(whoseName('Roosevelt'), null);
  assert.equal(take(['pearson.JPG', 'Abraham Lincoln.png', 'franklin-roosevelt.jpeg', 'Jean Chrétien.webp', 'trudeau.jpg', 'README.md', 'list.json', 'holiday.jpg', 'pearson.png']), 4);
  assert.ok(['pearson', 'lincoln', 'franklin-roosevelt', 'chretien'].every(hasPicture)); assert.equal(pictureOf('pearson'), 'pictures/pearson.JPG'); assert.equal(pictureOf('lincoln'), 'pictures/Abraham%20Lincoln.png');
  for (const id of ['pearson', 'lincoln', 'franklin-roosevelt', 'chretien']) forget(id);
  assert.equal(take(Object.keys(PEOPLE).map(id => `${id}.jpg`)), 124); Object.keys(PEOPLE).forEach(id => forget(id));
});
