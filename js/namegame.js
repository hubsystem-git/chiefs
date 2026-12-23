// Name It: work out who it is, from a picture or a clue.
import { h, wait } from './dom.js';
import { JOBS, PEOPLE } from './people.js';
import { CLUES } from './clues.js';
import { answer, current, next } from './rules.js';
import { afterNaming, askWhich } from './words.js';
import { choiceList, gameBar, message, typeBox } from './parts.js';
import { portrait } from './portrait.js';

export function nameGame(ctx, g) {
  const { go, save } = ctx, s = g.setup, typed = s.by === 'type', pictures = s.ask === 'pictures';
  let live = true;
  const bar = gameBar(g, ctx), say = message(), prompt = h('h2', { class: 'prompt' }), question = h('div', { class: 'question' });
  const nextButton = h('button', { type: 'button', class: 'main-button', id: 'next', hidden: true, onclick: () => advance() }, 'Next');
  const box = typed ? typeBox(reply, () => advance(), 'Name') : null, list = typed ? null : choiceList(reply);
  const el = h('main', { class: 'quiz naming', 'data-by': s.by, 'data-ask': s.ask }, bar.el,
    h('section', { class: 'sheet plate' }, h('div', { class: 'paper' }, h('div', { class: 'asking' }, prompt, question), h('div', { class: 'answering' }, typed ? box.el : list.el, h('div', { class: 'after' }, say.el, nextButton)))));

  function reply(r) {
    if (g.phase !== 'ask') return;
    const id = current(g), last = answer(g, r);
    if (last.empty) return;
    if (last.which) { say.set(askWhich(last.which), 'nothing'); return; }
    save(g); shown(last, id);
    if (last.right) wait(last.typo ? 2200 : 1500).then(() => live && advance()); else if (!typed) nextButton.focus({ preventScroll: true });
  }
  function shown(last, id) {
    say.set(afterNaming(g, last, id), last.right ? 'right' : 'missed');
    if (typed) box.show(last.right, id); else list.show(last.choice, id);
    if (!pictures) question.replaceChildren(portrait(id).el, h('p', { class: 'clue' }, CLUES[id])); // who it was, beside the clue
    nextButton.hidden = last.right; bar.update();
  }
  function advance() { if (!live || g.phase !== 'shown') return; next(g); save(g); if (g.phase === 'over') go('results', g); else ask(); }
  function ask() {
    const id = current(g);
    prompt.textContent = pictures ? 'Who\'s this?' : `Which ${JOBS[PEOPLE[id].job].title}?`;
    // If a picture won't load, its placeholder would give away the name, so ask with the clue.
    const clue = () => question.replaceChildren(h('p', { class: 'clue' }, CLUES[id]));
    if (pictures) question.replaceChildren(portrait(id, { named: false, plain: true, failed: clue }).el); else clue();
    say.set(''); nextButton.hidden = true; if (typed) box.ask(); else list.ask(g.choices); bar.update();
  }
  const keys = e => { if (!typed && !e.target.closest?.('dialog') && /^[1-5]$/.test(e.key)) reply({ choice: +e.key - 1 }); };
  addEventListener('keydown', keys);
  return {
    el,
    begin() { const last = g.phase === 'shown' && g.last; ask(); if (last) shown(last, current(g)); },
    end() { live = false; removeEventListener('keydown', keys); },
  };
}
