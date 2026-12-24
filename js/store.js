// Keeps settings, best scores, finished lessons and an unfinished game in this browser. The game still works if storage is blocked.
import { DEFAULTS, MODES, beats, bestKey, isPractice, tally } from './rules.js';
import { CARDS, DECKS, PEOPLE } from './people.js';
import { ERA } from './eras.js';

const KEY = 'canada-us-leaders-game';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private browsing or blocked storage */ }
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* keep playing without saving */ } };

export function setup() {
  const s = { ...DEFAULTS, ...saved.setup };
  return MODES[s.mode] && DECKS[s.deck] ? s : { ...DEFAULTS };
}
export function saveSetup(s) { saved.setup = s; write(); }

export const best = s => saved.best?.[bestKey(s)] || null;
// Records a finished game. Returns the best from before, and whether this one beat it. Replays and practice never count.
export function record(g) {
  const key = g.key, before = saved.best?.[key] || null, now = tally(g);
  if (g.replay || isPractice(g.setup)) return { before, isBest: false };
  const isBest = beats(g.setup.mode, now, before);
  if (isBest) { (saved.best ??= {})[key] = { points: now.points, outOf: now.outOf, ms: now.ms, on: Date.now() }; write(); }
  return { before, isBest };
}

// Race It has no pause, so a race isn't kept.
export function keepGame(g) { if (g && g.setup.mode !== 'race' && g.phase !== 'over' && g.stage !== 'done') saved.game = g; else delete saved.game; write(); }
const known = ids => ids.every(id => PEOPLE[id] || CARDS[id]);
export function keptGame() {
  const g = saved.game, mode = g?.setup?.mode;
  try {
    if (mode === 'learn') return ERA[g.era] && Array.isArray(g.queue) && (g.stage !== 'lesson' || g.step > 0) ? g : null;
    if (!MODES[mode] || !known([...g.ids, ...(g.line || []), ...(g.order || [])])) return null;
    return Object.keys(g.results).length + Object.keys(g.links || {}).length ? g : null;
  } catch { return null; } // something saved by a different version
}

export const learned = () => (saved.learned || []).filter(id => ERA[id]);
export function markLearned(era) { saved.learned = [...new Set([...learned(), era])]; write(); }

// Everything that counts as progress, for the menu on the start screen.
export const progress = () => ({ learned: learned(), best: { ...saved.best }, game: !!keptGame() });
export function deleteProgress() { delete saved.learned; delete saved.best; delete saved.game; write(); }
// Adds progress from a code. Lessons add up, and the better of two scores wins, so nothing already here is lost.
export function addProgress(from) {
  const added = { lessons: 0, scores: 0, kept: 0 };
  for (const era of from.learned) if (!learned().includes(era)) { markLearned(era); added.lessons++; }
  for (const [key, b] of Object.entries(from.best)) {
    const before = saved.best?.[key], mode = key.split('/')[0];
    // A time from a code is rounded down to a tenth of a second, so the same time isn't an improvement.
    if (beats(mode, b, before && mode === 'race' ? { ms: Math.floor(before.ms / 100) * 100 } : before)) { (saved.best ??= {})[key] = { ...b, on: Date.now() }; added.scores++; } else added.kept++;
  }
  write();
  return added;
}
