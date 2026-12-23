// Putting a person on the timeline, by dragging their card to a gap or by tapping the gap. Used by Place It and Race It.
import { h, wait, calm } from './dom.js';
import { personOf } from './people.js';
import { portrait } from './portrait.js';

// page: the element the floating card and the question are added to. line: the timeline.
// ready(): whether someone can be placed now. land(gap): handles a guess and returns true if it was right. say(text): shows a message.
// askFirst: whether a tapped gap waits for a yes. Without it, a tap is a guess straight away.
export function faceTile({ page, line, ready, land, blocked, say, names, askFirst = true }) {
  const hold = h('span', { class: 'hold' }), grip = () => h('span', { class: 'grip', 'aria-hidden': 'true' });
  const el = h('button', { type: 'button', class: 'tile', id: 'tile' }, hold);
  let id = null;

  // ---------- tapping: the gap lights up, and a question beside it asks if that's the one ----------
  let picked = null; // { gap, x: where it was tapped }
  const question = h('p', { id: 'pick-question' });
  const no = h('button', { type: 'button', class: 'plain-button', id: 'pick-no', onclick: () => pick(null) }, 'No');
  const yes = h('button', { type: 'button', class: 'main-button', id: 'pick-yes', onclick: () => confirm() }, 'Yes');
  const box = h('div', { class: 'confirm', role: 'group', 'aria-labelledby': 'pick-question', hidden: true }, question, h('div', { class: 'row' }, no, yes));
  page.append(box);
  line.onMove = follow;

  function pick(p) {
    picked = p; line.light(p ? p.gap : null); box.hidden = !p;
    if (!p) return;
    question.textContent = `Put ${personOf(id).said} here?`; follow();
  }
  function confirm() { const p = picked; pick(null); if (p && ready()) land(p.gap); }
  // Keep the question beside the gap while the timeline moves: under it when there's room, otherwise above.
  function follow() {
    if (!picked) return;
    const spot = line.onScreen(picked.gap, picked.x), sheet = line.el.getBoundingClientRect();
    box.hidden = !spot || spot.bottom < sheet.top + 20 || spot.top > sheet.bottom - 20;
    if (box.hidden) return;
    const w = box.offsetWidth, tall = box.offsetHeight, above = spot.bottom + 14 + tall > innerHeight - 6, left = Math.max(8, Math.min(innerWidth - w - 8, spot.x - w / 2));
    box.dataset.side = above ? 'above' : 'below';
    box.style.transform = `translate(${left}px, ${above ? Math.max(6, spot.top - 14 - tall) : spot.bottom + 14}px)`;
    box.style.setProperty('--tip', `${Math.max(16, Math.min(w - 16, spot.x - left))}px`);
  }
  // Arrow keys move the light from gap to gap, for playing without a mouse or a touchscreen.
  function key(e) {
    if (!ready() || e.target.closest?.('dialog')) return;
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (by) { e.preventDefault(); const gap = Math.max(0, Math.min(line.size(), picked ? picked.gap + by : by < 0 ? line.size() : 0)); line.see(gap); pick({ gap, x: 0 }); }
    else if (picked && e.key === 'Escape') pick(null);
    else if (picked && e.key === 'Enter' && !e.target.closest?.('button')) { e.preventDefault(); confirm(); }
  }
  const keys = e => { if (e.target === line.el || e.target === document.body || picked) key(e); };
  addEventListener('keydown', keys);

  // ---------- dragging ----------
  const hint = () => say('Drag the card to a gap in the timeline, or tap the gap.');
  el.addEventListener('pointerdown', e => {
    if (!ready() || e.button > 0) return;
    e.preventDefault(); el.setPointerCapture(e.pointerId);
    // Keep the drop point clear of the fingertip.
    const lift = e.pointerType === 'touch' ? 46 : 0, from = [e.clientX, e.clientY];
    let ghost = null, tip = null, timer = 0;
    const aim = () => line.hover(line.hit(tip[0], tip[1]));
    const move = ev => {
      if (!ghost) {
        if (Math.hypot(ev.clientX - from[0], ev.clientY - from[1]) < 6) return;
        pick(null); ghost = h('div', { class: 'ghost', 'data-names': 'short', 'data-job': personOf(id).job }, portrait(id, { named: names }).el); page.append(ghost); el.classList.add('away');
        timer = setInterval(() => { if (tip) { line.push(tip[1]); aim(); } }, 16);
      }
      tip = [ev.clientX, ev.clientY - lift]; ghost.style.transform = `translate(${tip[0]}px, ${tip[1]}px)`; aim();
    };
    const up = ev => {
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      clearInterval(timer); line.hover(null);
      if (!ghost) { if (ev.type === 'pointerup') hint(); return; }
      const was = ghost, home = el.getBoundingClientRect(); el.classList.remove('away');
      const back = () => { was.classList.add('back'); was.style.transform = `translate(${home.left + home.width / 2}px, ${home.top + home.height / 2}px)`; wait(calm() ? 0 : 220).then(() => was.remove()); };
      if (ev.type !== 'pointerup' || !ready()) return back();
      if (document.elementFromPoint(...tip)?.closest('.tray, .bar')) { say(''); return back(); }
      if (land(line.hit(tip[0], tip[1]))) was.remove(); else back();
    };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !picked) { e.preventDefault(); if (ready()) hint(); } });

  return {
    el,
    tapped(x, y, kind) {
      if (!ready()) return;
      const gap = line.hit(x, y), why = gap != null && blocked(gap);
      if (why) say(why);
      if (!askFirst) { if (gap != null && !why) land(gap); return; }
      pick(gap != null && !why ? { gap, x } : null);
      if (picked && kind === 'mouse') yes.focus({ preventScroll: true });
    },
    set(next, fresh) {
      pick(null); id = next;
      const face = portrait(id, { named: names }); face.el.append(grip()); hold.replaceChildren(face.el);
      el.setAttribute('aria-label', `${face.label}. Drag the card to a gap in the timeline, or tap the gap.`);
      if (fresh) { el.classList.remove('fresh'); void el.offsetWidth; el.classList.add('fresh'); }
    },
    end() { removeEventListener('keydown', keys); },
  };
}
