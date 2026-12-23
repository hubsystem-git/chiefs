// Run with `npm run pictures` after adding pictures. It writes pictures/list.json, ticks people off in pictures/README.md, and says who still needs one.
// The live site finds new pictures without it, but other copies of the game don't.
import fs from 'node:fs';
import { JOBS, PEOPLE, withJob } from '../js/people.js';
import { hasPicture, pictureOf, take } from '../js/pictures.js';

const folder = new URL('../pictures/', import.meta.url), files = fs.readdirSync(folder).filter(f => /\.(jpe?g|png|webp|gif)$/i.test(f)).sort();
const strays = files.filter(f => take([f]) === 0); // nobody's name, or a second picture of someone
fs.writeFileSync(new URL('list.json', folder), `${JSON.stringify(files.filter(f => !strays.includes(f)), null, 1)}\n`);

const readme = new URL('README.md', folder), MARK = '<!-- Everything below is written by `npm run pictures`. -->\n', TITLES = { pm: 'Prime ministers', us: 'Presidents', gg: 'Governors general', no: 'Neither' };
const lists = Object.keys(JOBS).map(job => { const all = withJob(job); return `## ${TITLES[job]}: ${all.filter(hasPicture).length} of ${all.length}\n\n${all.map(id => `- [${hasPicture(id) ? 'x' : ' '}] \`${hasPicture(id) ? decodeURIComponent(pictureOf(id)).slice(9) : `${id}.jpg`}\` ${PEOPLE[id].name}`).join('\n')}\n`; });
fs.writeFileSync(readme, fs.readFileSync(readme, 'utf8').split(MARK)[0] + MARK + '\n' + lists.join('\n'));

for (const job of Object.keys(JOBS)) { const all = withJob(job), left = all.filter(id => !hasPicture(id)); console.log(`${TITLES[job]}: ${all.length - left.length} of ${all.length}${left.length && left.length < all.length ? `. Still needed: ${left.join(', ')}` : ''}`); }
if (strays.length) console.log(`Not used, because the name doesn't match anyone or they already have a picture: ${strays.join(', ')}`);
