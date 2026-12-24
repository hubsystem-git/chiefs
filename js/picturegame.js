// Picture It: a name, and six faces to pick from. It's Name It the other way around.
import { h, wait } from './dom.js';
import { PEOPLE } from './people.js';
import { answer, current, next } from './rules.js';
import { afterPicturing } from './words.js';
import { gameBar, message } from './parts.js';
import { portrait } from './portrait.js';

export function pictureGame(ctx, g) {
  const { go, save } = ctx;
  let live = true, faces = [];
  const bar = gameBar(g, ctx), say = message(), name = h('h1', { class: 'sought' }), wall = h('div', { class: 'faces', role: 'group', 'aria-label': 'Pictures' });
  const nextButton = h('button', { type: 'button', class: 'main-button', id: 'next', hidden: true, onclick: () => advance() }, 'Next');
  const el = h('main', { class: 'picturing' }, bar.el, h('section', { class: 'sheet plate' }, h('div', { class: 'paper' }, name, wall)), h('footer', { class: 'under' }, say.el, nextButton));

  // One row, two or three: whichever makes the faces biggest.
  function fit() {
    const wide = wall.clientWidth, tall = wall.clientHeight, gap = wide < 520 ? 10 : 20;
    let size = 0, across = 3;
    for (const n of [3, 2, 6]) { const rows = 6 / n, w = Math.min(260, (wide - gap * (n - 1)) / n, (tall - gap * (rows - 1)) / rows / 1.27); if (w > size) { size = w; across = n; } }
    wall.style.setProperty('--w', `${Math.floor(size)}px`); wall.style.setProperty('--across', across); wall.style.setProperty('--gap', `${gap}px`);
    wall.dataset.names = size < 118 ? 'short' : 'full';
  }
  const watch = new ResizeObserver(fit);

  function reply(choice) {
    if (g.phase !== 'ask' || !g.choices[choice]) return;
    const id = current(g), last = answer(g, { choice });
    save(g); shown(last, id);
    if (last.right) wait(1700).then(() => live && advance()); else if (matchMedia('(pointer: fine)').matches) nextButton.focus({ preventScroll: true });
  }
  function shown(last, id) {
    say.set(afterPicturing(g, last, id), last.right ? 'right' : 'missed');
    faces.forEach(({ face, button }, i) => {
      const who = g.choices[i].id;
      button.disabled = true;
      if (who === id) button.dataset.state = last.right ? 'right' : 'missed'; else if (i === last.choice) button.dataset.state = 'wrong';
      // Everyone gets their name, so a miss teaches six faces instead of one.
      if (!button.querySelector('.who')) button.append(h('span', { class: 'strip' }, PEOPLE[who].name));
      button.setAttribute('aria-label', PEOPLE[who].name);
      face.show();
    });
    nextButton.hidden = last.right; bar.update();
  }
  function advance() { if (!live || g.phase !== 'shown') return; next(g); save(g); if (g.phase === 'over') go('results', g); else ask(); }
  function ask() {
    name.textContent = PEOPLE[current(g)].name;
    faces = g.choices.map(({ id }, i) => {
      // A picture that won't load is replaced by a placeholder with the name on it.
      const face = portrait(id, { named: false, plain: true, failed: () => button.setAttribute('aria-label', PEOPLE[id].name) });
      const button = h('button', { type: 'button', class: 'pick', id: `face-${i + 1}`, 'aria-label': face.hidden ? `Picture ${i + 1}` : PEOPLE[id].name, onclick: () => reply(i) }, face.el);
      return { face, button };
    });
    wall.replaceChildren(...faces.map(f => f.button));
    say.set(g.at ? '' : 'Tap the picture that goes with the name.'); nextButton.hidden = true; bar.update();
  }
  const keys = e => { if (!e.target.closest?.('dialog') && /^[1-6]$/.test(e.key)) reply(+e.key - 1); };
  addEventListener('keydown', keys);
  return {
    el,
    begin() { const last = g.phase === 'shown' && g.last; watch.observe(wall); fit(); ask(); if (last) shown(last, current(g)); },
    end() { live = false; watch.disconnect(); removeEventListener('keydown', keys); },
  };
}
