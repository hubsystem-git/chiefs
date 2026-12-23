// Reads typed names: forgives case, accents, punctuation, nicknames and small typos.
import { PEOPLE, withJob } from './people.js';

// Other things people are called. Last names, first and last names, and full names are worked out below.
const NICKNAMES = {
  'macdonald': ['sir john a', 'john a'], 'mackenzie-king': ['king', 'william lyon mackenzie king', 'william king', 'wlm king', 'wlmk', 'willie king'], 'st-laurent': ['saint laurent', 'louis saint laurent', 'laurent', 'uncle louis'],
  'diefenbaker': ['dief', 'dief the chief', 'john g diefenbaker'], 'pearson': ['mike pearson', 'lester bowles pearson'], 'bennett': ['rb', 'richard bennett', 'richard bedford bennett'],
  'pierre-trudeau': ['pierre elliott trudeau', 'pet', 'p trudeau', 'p e trudeau', 'trudeau sr', 'trudeau senior'], 'justin-trudeau': ['j trudeau', 'trudeau jr', 'trudeau junior'], 'clark': ['charles joseph clark'], 'chretien': ['jean cretien'],
  'washington': ['general washington'], 'john-adams': ['j adams'], 'john-quincy-adams': ['quincy adams', 'jq adams', 'jqa', 'john q adams'], 'jackson': ['old hickory'], 'van-buren': ['buren'],
  'william-henry-harrison': ['wh harrison', 'william harrison', 'william h harrison', 'whh'], 'benjamin-harrison': ['b harrison', 'ben harrison'], 'lincoln': ['abe lincoln', 'honest abe'], 'andrew-johnson': ['a johnson'],
  'grant': ['us grant'], 'theodore-roosevelt': ['teddy roosevelt', 't roosevelt', 'teddy', 'tr'], 'taft': ['w h taft'], 'coolidge': ['cal coolidge', 'silent cal'],
  'franklin-roosevelt': ['fdr', 'fd roosevelt', 'f roosevelt', 'franklin delano roosevelt'], 'eisenhower': ['ike'], 'kennedy': ['jfk', 'jack kennedy'], 'lyndon-johnson': ['lbj', 'lb johnson', 'l johnson', 'lyndon baines johnson'],
  'nixon': ['dick nixon', 'tricky dick', 'richard m nixon'], 'ford': ['jerry ford', 'gerald r ford'], 'carter': ['james carter'],
  'george-hw-bush': ['hw bush', 'ghw bush', 'hw', 'bush sr', 'bush senior', 'george bush sr', 'george bush senior', 'george herbert walker bush', 'george h bush'],
  'george-w-bush': ['w bush', 'gw bush', 'w', 'dubya', 'bush jr', 'bush junior', 'george bush jr', 'george bush junior', 'george walker bush'], 'clinton': ['william clinton', 'william jefferson clinton'],
  'obama': ['barack hussein obama'], 'trump': ['donald j trump'], 'biden': ['joseph biden', 'joe r biden', 'joseph r biden'],
  'connaught': ['prince arthur'], 'tweedsmuir': ['john buchan', 'buchan'], 'grey': ['lord grey', 'gray', 'earl gray'], 'hnatyshyn': ['ramon hnatyshyn'], 'schreyer': ['ed schreyer'], 'massey': ['charles vincent massey'],
};
// One of these on its own could be more than one person, so the game asks which.
const SHARED = {
  'adams': ['john-adams', 'john-quincy-adams'], 'harrison': ['william-henry-harrison', 'benjamin-harrison'], 'johnson': ['andrew-johnson', 'lyndon-johnson'], 'roosevelt': ['theodore-roosevelt', 'franklin-roosevelt'],
  'bush': ['george-hw-bush', 'george-w-bush'], 'george bush': ['george-hw-bush', 'george-w-bush'], 'trudeau': ['pierre-trudeau', 'justin-trudeau'], 'mackenzie': ['alexander-mackenzie', 'mackenzie-king'],
};

// Lower-case letters only, so "Chrétien", "St. Laurent" and "mac donald" all compare cleanly.
export const plain = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’`.]/g, '').replace(/[^a-z]+/g, ' ').trim();
const squash = text => plain(text).replace(/^(the|sir|president|prime minister|governor general) /, '').replace(/ /g, '');

const shared = Object.fromEntries(Object.entries(SHARED).map(([name, ids]) => [squash(name), ids]));
const FORMS = {}, exactly = Object.fromEntries(Object.values(PEOPLE).flatMap(p => [[squash(p.name), p.id], [squash(p.said), p.id]])); // "John Adams" can't mean John Quincy Adams
for (const p of Object.values(PEOPLE)) {
  const words = plain(p.name.replace(/^(Lord|Duke of|Earl) /, '')).split(' '), last = plain(p.short.replace(/^([A-Z]\. )+/, '')), first = words[0];
  const forms = [p.name, p.said, p.short, last, words.filter(w => w.length > 1).join(' '), `${first} ${last}`, ...(NICKNAMES[p.id] || [])];
  FORMS[p.id] = [...new Set(forms.map(squash))].filter(f => f && !shared[f] && (exactly[f] ?? p.id) === p.id);
}

// Letters added, dropped, changed or swapped to get from one word to the other.
export function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    const same = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + same);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const allowance = word => (word.length <= 4 ? 0 : word.length <= 6 ? 1 : word.length <= 10 ? 2 : 3);
function closeness(typed, forms) {
  let best = Infinity;
  for (const f of forms) { const gap = distance(typed, f); if (gap <= allowance(f) && gap < best) best = gap; }
  return best;
}

// target: who the answer is. ids: everyone it could have been.
// Returns { right, typo, which, other, empty }: `which` lists the people a shared last name could mean, and `other` is the person the answer really names.
export function readAnswer(text, target, ids) {
  const typed = squash(text), none = { right: false, typo: false, which: null, other: null, empty: false };
  if (!typed) return { ...none, empty: true };
  if (FORMS[target].includes(typed)) return { ...none, right: true };
  const both = shared[typed];
  if (both) return both.includes(target) ? { ...none, which: both } : none;
  const exact = ids.find(id => FORMS[id].includes(typed));
  if (exact) return { ...none, other: exact };
  const own = closeness(typed, FORMS[target]), rivals = ids.filter(id => id !== target).map(id => [closeness(typed, FORMS[id]), id]).sort((a, b) => a[0] - b[0]);
  const [gap, rival] = rivals[0] || [Infinity, null];
  // A misspelled shared name, such as "Rosevelt", gets asked about too.
  const [near, name] = Object.keys(shared).map(n => [closeness(typed, [n]), n]).sort((a, b) => a[0] - b[0])[0];
  if (near < Infinity && near <= Math.min(own, gap)) return shared[name].includes(target) ? { ...none, which: shared[name] } : none;
  if (own < gap) return { ...none, right: true, typo: true };
  // On a tie, the first letter decides.
  const begins = id => FORMS[id].some(f => f[0] === typed[0]);
  if (own < Infinity && own === gap && begins(target) && !begins(rival)) return { ...none, right: true, typo: true };
  return gap < Infinity ? { ...none, other: rival } : none;
}

// Whose name this is, if it can only be one person's. Used for the names of picture files.
export function whoseName(text) {
  const typed = squash(text), hits = shared[typed] ? [] : ['pm', 'us', 'gg', 'no'].flatMap(withJob).filter(id => FORMS[id].includes(typed));
  return hits.length === 1 ? hits[0] : null;
}
