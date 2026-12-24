// Starts the game and switches between screens.
import { startScreen } from './start.js';
import { sortGame } from './sortgame.js';
import { lineGame } from './linegame.js';
import { orderGame } from './ordergame.js';
import { matchGame } from './matchgame.js';
import { nameGame } from './namegame.js';
import { pictureGame } from './picturegame.js';
import { resultsScreen } from './results.js';
import { erasScreen } from './erascreen.js';
import { lessonScreen } from './lesson.js';
import { newGame } from './rules.js';
import { askGitHub, readList } from './pictures.js';
import * as store from './store.js';

const root = document.getElementById('app'), GAMES = { learn: lessonScreen, sort: sortGame, place: lineGame, race: lineGame, order: orderGame, match: matchGame, name: nameGame, picture: pictureGame };
let screen = null;
const now = { name: 'start', game: null };

const ctx = {
  save: g => store.keepGame(g),
  begin(setup, options) { if (setup.mode === 'learn') go('eras', { setup }); else go('game', newGame(setup, options)); },
  go,
};
function go(name, game = null) {
  screen?.end?.();
  Object.assign(now, { name, game });
  if (name === 'results') { game.recorded ||= store.record(game); store.keepGame(null); }
  screen = name === 'start' ? startScreen(ctx) : name === 'results' ? resultsScreen(ctx, game) : name === 'eras' ? erasScreen(ctx, game.setup) : GAMES[game.setup.mode](ctx, game);
  root.dataset.screen = name;
  root.replaceChildren(screen.el); root.scrollTop = 0;
  screen.begin?.();
}

// Shrink to the space above an on-screen keyboard, and pick a side-by-side or stacked layout from the shape that's left.
function fitScreen() {
  const v = window.visualViewport, height = v && v.scale < 1.05 ? v.height : innerHeight;
  root.style.height = `${Math.round(height)}px`; root.style.setProperty('--seen', root.style.height);
  const keyboard = height < innerHeight * 0.8 || (document.activeElement?.id === 'typed' && height < innerHeight - 120);
  root.dataset.keyboard = keyboard ? 'open' : 'closed';
  root.dataset.layout = innerWidth >= 700 && innerWidth / innerHeight > 1.05 ? 'side' : 'stack';
  root.dataset.short = height < 800 ? 'yes' : 'no';
  root.dataset.size = Math.min(innerWidth, innerHeight) < 560 ? 'small' : 'large';
  if (keyboard) scrollTo(0, 0);
}
addEventListener('resize', fitScreen);
window.visualViewport?.addEventListener('resize', fitScreen);

async function boot(saved) {
  fitScreen();
  // Everything the chart measures has to be loaded first, or its headings come out too wide.
  const fonts = Promise.all(['400 16px "Caslon Text"', 'italic 400 16px "Caslon Text"', '700 16px "Caslon Text"', '400 16px "Caslon Display"', '400 16px Cabin', '600 16px Cabin'].map(f => document.fonts.load(f))).catch(() => {});
  await Promise.race([Promise.all([fonts, readList()]), new Promise(done => setTimeout(done, 2500))]);
  try { sessionStorage.removeItem('refetched'); } catch { /* blocked storage */ } // see index.html
  // Come back to the same screen after a new version loads. A race can't be paused, so it starts over.
  const g = saved?.game;
  if (g && saved.name === 'game' && g.setup.mode !== 'race') go('game', g); else if (g && (saved.name === 'results' || saved.name === 'eras')) go(saved.name, g); else go('start');
  // Pictures added since the list was last updated.
  if (await askGitHub() && now.name === 'start') screen.repaint();
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ ...now }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
