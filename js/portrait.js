// A person's card: an oval picture on a colored mount, with their name printed under it.
// Until someone has a real picture, the oval holds a plain figure, and the name always shows.
import { h, svg } from './dom.js';
import { CARDS, PEOPLE } from './people.js';
import { forget, pictureOf } from './pictures.js';
import { TERMS, ordinal } from './words.js';

const BUST = 'M50 16c12 0 19.500 9.500 19.500 23 0 9.500-4 17.500-9.500 22v9c18 4 34 13 34 50H6c0-37 16-46 34-50v-9c-5.500-4.500-9.500-12.500-9.500-22C30.500 25.500 38 16 50 16z';

// id: a person or one of their terms. plain: leaves out the color that says which job they had. named: whether a real picture has the name under it.
// failed(): called if the picture won't load, after a placeholder has taken its place.
export function portrait(id, { plain = false, named = true, failed } = {}) {
  const card = CARDS[id], p = PEOPLE[card?.person || id], term = card?.term ? TERMS[card.term] : null;
  const oval = h('span', { class: 'oval' }), el = h('span', { class: 'face', 'data-job': plain ? null : p.job }, oval);
  const name = () => h('span', { class: 'who' }, h('span', { class: 'full' }, p.name), h('span', { class: 'abbr' }, p.short));
  const figure = () => { oval.replaceChildren(svg('svg', { viewBox: '0 0 100 118', preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': 'true' }, svg('path', { d: BUST }))); el.removeAttribute('data-picture'); };
  const file = pictureOf(p.id);
  if (file) {
    el.setAttribute('data-picture', '');
    oval.append(h('img', { src: file, alt: named ? '' : 'Portrait', draggable: 'false', onerror: () => { forget(p.id); figure(); if (!el.querySelector('.who')) oval.after(name()); failed?.(); } }));
  } else figure();
  if (named || !file) el.append(name());
  if (term) el.append(h('small', { class: 'term' }, h('span', { class: 'full' }, term), h('span', { class: 'abbr' }, `${ordinal(card.term)} term`)));
  return {
    el, label: [p.name, term?.toLowerCase()].filter(Boolean).join(', '), hidden: !!file && !named, // hidden: the name isn't showing
    show() { el.dataset.job = p.job; }, // brings the color back
  };
}
