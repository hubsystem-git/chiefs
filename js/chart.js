// The chart of history: everyone's time in office, drawn to scale. It works like a map of time. Blocks are land, and years with nobody in them are sea.
// Years run down the page when there's room, and across it on a short, wide strip.
import { h, svg } from './dom.js';
import { CARDS, JOBS, personOf, yearsAsNumber } from './people.js';

const EVENTS = [[1812.5, 1815.1, 'War of 1812'], [1861.3, 1865.3, 'Civil War'], [1867.5, 1867.5, 'Confederation'], [1914.6, 1918.9, 'First World War'], [1929.8, 1939.5, 'Great Depression'], [1939.7, 1945.7, 'Second World War'], [1969.55, 1969.55, 'Moon landing']];
const TODAY = yearsAsNumber(new Date().toISOString().slice(0, 10));
const LANES = ['us', 'pm', 'gg'];
export const spanOf = id => [yearsAsNumber(CARDS[id].start), CARDS[id].end ? yearsAsNumber(CARDS[id].end) : TODAY];
const START = 1787, END = Math.ceil(TODAY) + 1, GUTTER = 162; // the space events need

const pen = document.createElement('canvas').getContext('2d');
const widthOf = (text, font) => { pen.font = font; return pen.measureText(text).width; };
const SERIF = '"Caslon Text", Georgia, serif';

// Moves labels apart so none overlap, keeping them as close as possible to where they want to be.
function spread(labels, gap, low, high) {
  labels.sort((a, b) => a.at - b.at);
  labels.forEach((l, i) => { l.y = Math.max(l.at, i ? labels[i - 1].y + gap : low); });
  for (let i = labels.length - 1; i >= 0; i--) labels[i].y = Math.min(labels[i].y, i < labels.length - 1 ? labels[i + 1].y - gap : high);
  return labels;
}

// jobs: which lanes to draw. from, to: years, or everything. look: how each block is drawn, as { state, name, quiet, shade } for a card's id.
// groups: names written over several blocks at once, as [{ ids, name, done }].
export function chart(host, options) {
  let o = { jobs: LANES, from: START, to: END, look: () => ({}), groups: [], events: true, ...options };
  const root = svg('svg', { class: 'chart', 'aria-hidden': 'true' });
  host.append(root);

  function draw() {
    const w = host.clientWidth, t = host.clientHeight;
    if (!w || !t) return;
    const tall = t > w * 0.72, jobs = LANES.filter(j => o.jobs.includes(j)), room = { a: tall ? 46 : 8, b: tall ? 12 : 24 };
    const length = (tall ? t : w) - (tall ? room.a + room.b : 20), first = tall ? room.a : 10, at = year => first + (Math.min(o.to, Math.max(o.from, year)) - o.from) / (o.to - o.from) * length;
    const scale = length / (o.to - o.from), out = [];
    root.setAttribute('viewBox', `0 0 ${w} ${t}`); root.setAttribute('width', w); root.setAttribute('height', t);

    // The lanes: where each one starts, and how wide it is. Events go between the two countries.
    const left = tall ? 54 : room.a, full = (tall ? w - 16 : t - room.b) - left, middle = tall && o.events && full > 380 ? GUTTER : tall ? 14 : 8, near = tall ? 12 : 6;
    const mixed = jobs.includes('us') && jobs.length > 1, gaps = mixed ? middle + near * (jobs.length - 2) : near * (jobs.length - 1) + (tall && o.events && full > 380 ? GUTTER : 0);
    const wide = Math.min((full - gaps) / jobs.length, tall ? 330 : 999), lanes = {};
    let x = left + (tall ? Math.max(0, (full - gaps - wide * jobs.length) / 2) : 0);
    for (const j of jobs) { lanes[j] = x; x += wide + (j === 'us' && mixed ? middle : near); }
    const eventsAt = !tall || !o.events || full <= 380 ? null : mixed ? lanes.us + wide : x - near;
    const box = (j, a, b, props) => svg('rect', { ...(tall ? { x: lanes[j], y: a, width: wide, height: b - a } : { x: a, y: lanes[j], width: b - a, height: wide }), ...props });

    // Year lines, like a map's grid.
    const step = [1, 2, 5, 10, 20, 50].find(n => n * scale >= (tall ? 34 : 46)) || 50;
    for (let y = Math.ceil(o.from / step) * step; y <= o.to; y += step) {
      const p = at(y);
      out.push(svg('path', { class: 'grid', d: tall ? `M44 ${p}H${w}` : `M${p} 0V${t - 20}` }));
      if (tall ? p > 26 && p < t - 6 : p > 18 && p < w - 18) out.push(svg('text', { class: 'year', x: tall ? 40 : p, y: tall ? p + 5 : t - 6, 'text-anchor': tall ? 'end' : 'middle' }, String(y)));
    }

    const cards = Object.values(CARDS).filter(c => jobs.includes(c.job)).map(c => { const [a, b] = spanOf(c.id); return { ...c, a, b }; }).filter(c => c.b > o.from && c.a < o.to);
    for (const c of cards) { c.p = at(c.a); c.q = Math.max(at(c.b), c.p + 2.5); out.push(box(c.job, c.p, c.q, { class: 'shore' })); }

    // Canada's column is empty until 1867. On a small chart, that stretch has room for its name or a button, but not both.
    const crowded = tall && eventsAt == null && at(1867.5) - at(o.from) < 150;
    if (lanes.pm != null && o.from < 1840 && !crowded) {
      const a = at(o.from), b = at(1867.5), cx = tall ? lanes.pm + wide / 2 : (a + b) / 2, cy = tall ? (a + b) / 2 : lanes.pm + wide * 0.3;
      if (b - a > (tall ? 90 : 170)) out.push(svg('text', { class: 'sea-name', x: cx, y: cy - 6 }, svg('tspan', { x: cx }, 'Before'), svg('tspan', { x: cx, dy: '1.35em' }, 'Confederation')));
    }
    if (eventsAt != null) {
      const seen = EVENTS.filter(([a, b]) => b > o.from && a < o.to).map(([a, b, name]) => ({ a: at(a), b: at(b), at: (at(a) + at(b)) / 2, name }));
      for (const e of spread(seen, 17, room.a + 8, t - 14)) {
        out.push(svg('path', { class: 'event', d: e.b - e.a > 3 ? `M${eventsAt + 13} ${e.a}V${e.b}` : `M${eventsAt + 9} ${e.at}h8` }), svg('text', { class: 'event-name', x: eventsAt + 21, y: e.y + 4.5 }, e.name));
      }
    }

    const labels = {}, marks = [];
    cards.sort((a, b) => a.a - b.a).forEach((c, i) => {
      const look = o.look(c.id) || {}, r = box(c.job, c.p, c.q, { class: 'block', 'data-id': c.id, 'data-job': c.job, 'data-state': look.state, 'data-quiet': look.quiet, 'data-shade': look.shade ?? c.number % 2 });
      out.push(r);
      if (!look.name || !tall) return;
      const { name, short } = personOf(c.id), size = Math.min(19, Math.max(14, wide / 15)), text = widthOf(name, `400 ${size}px ${SERIF}`) < wide - 16 ? name : short;
      if (c.q - c.p >= size + 3) marks.push(svg('text', { class: 'name', 'data-state': look.state, 'data-quiet': look.quiet, x: lanes[c.job] + wide / 2, y: (c.p + c.q) / 2 + size * 0.34, 'font-size': size }, text));
      else (labels[c.job] ??= []).push({ at: (c.p + c.q) / 2, text: short, look, size: 14 });
    });
    // Someone in office too briefly for their name to fit gets it at the side, with a line to their block, if there's room beside the lane.
    for (const [job, list] of Object.entries(labels)) {
      const i = jobs.indexOf(job), before = lanes[job] - (i ? lanes[jobs[i - 1]] + wide : left), after = (jobs[i + 1] ? lanes[jobs[i + 1]] : w - 6) - lanes[job] - wide, way = after > before ? 1 : -1;
      if (Math.max(before, after) < 96) continue;
      const edge = way > 0 ? lanes[job] + wide : lanes[job];
      for (const l of spread(list, 16, room.a, t - 10)) marks.push(svg('path', { class: 'lead', d: `M${edge} ${l.at}L${edge + way * 14} ${l.y}` }),
        svg('text', { class: 'name side', 'data-quiet': l.look.quiet, x: edge + way * 17, y: l.y + 5, 'font-size': l.size, style: `text-anchor:${way < 0 ? 'end' : 'start'}` }, l.text));
    }
    for (const g of o.groups) {
      const spans = g.ids.map(id => cards.find(c => c.id === id)).filter(Boolean); if (!spans.length || !tall) continue;
      const a = Math.min(...spans.map(c => c.p)), b = Math.max(...spans.map(c => c.q)), { job } = spans[0];
      const text = `${g.done ? '\u2713 ' : ''}${g.name}`, size = Math.min(16, 16 * (wide - 10) / widthOf(text, `700 16px ${SERIF}`));
      marks.push(svg('text', { class: 'group', x: lanes[job] + wide / 2, y: (a + b) / 2 + 6, style: `font-size:${size.toFixed(1)}px` }, text));
    }
    if (tall) {
      const titles = jobs.map(j => JOBS[j].many[0].toUpperCase() + JOBS[j].many.slice(1)), size = Math.min(21, ...titles.map(title => 21 * (wide - 6) / widthOf(title, `italic 400 21px ${SERIF}`)));
      jobs.forEach((j, i) => marks.push(svg('text', { class: 'lane', x: lanes[j] + wide / 2, y: 29, style: `font-size:${size.toFixed(1)}px` }, titles[i])));
    }
    root.replaceChildren(...out, ...marks);

    // The middle of an empty stretch of sea, where a button can go without covering anyone.
    const sheet = host.closest('.sheet'), free = tall ? [eventsAt != null ? eventsAt + (mixed ? middle : GUTTER) / 2 : lanes.pm + wide / 2, eventsAt != null ? t - 46 : at(crowded ? 1827 : 1853)] : [at(1867.5) / 2, lanes.pm + wide * (at(1867.5) > 170 ? 0.74 : 0.5)];
    sheet.style.setProperty('--free-x', `${free[0]}px`); sheet.style.setProperty('--free-y', `${free[1]}px`);

    // The black and white blocks around the sheet become a scale of decades.
    const rect = host.getBoundingClientRect(), outer = sheet.getBoundingClientRect(), decade = Math.ceil(o.from / 10) * 10;
    sheet.dataset.scale = tall ? 'down' : 'across';
    sheet.style.setProperty('--decade', `${10 * scale}px`); sheet.style.setProperty('--first', `${at(decade) + (tall ? rect.top - outer.top : rect.left - outer.left)}px`);
  }
  const watch = new ResizeObserver(draw); watch.observe(host);
  if (o.onPick) root.addEventListener('click', e => { const id = e.target.closest('.block')?.dataset.id; if (id) o.onPick(id); });
  return { el: root, set(more) { o = { ...o, ...more }; draw(); }, destroy() { watch.disconnect(); root.remove(); } };
}

// A small picture of a deck, for the start screen's three choices.
export function thumbnail(jobs) {
  const bars = [], lane = jobs.length > 1 ? { us: [4, 19], pm: [27, 19] } : { us: [10, 30], pm: [10, 30] };
  for (const c of Object.values(CARDS)) if (jobs.includes(c.job)) {
    const [a, b] = spanOf(c.id), x = (a - START) / (END - START) * 120, [y, tall] = lane[c.job];
    bars.push(svg('rect', { class: 'block', 'data-job': c.job, 'data-shade': c.number % 2, x: x.toFixed(2), y, width: Math.max(0.8, (b - a) / (END - START) * 120).toFixed(2), height: tall }));
  }
  return svg('svg', { viewBox: '0 0 120 50', 'aria-hidden': 'true' }, bars);
}
