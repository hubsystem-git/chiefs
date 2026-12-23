// Which people have a real picture yet. Everyone else gets a placeholder with their name on it.
// A picture is a file in pictures/ named for the person, such as pearson.jpg. Full names work too, and so do capitals and accents.
import { PEOPLE } from './people.js';
import { whoseName } from './answers.js';

const found = new Map(); // person's id -> file name

export const pictureOf = id => (found.has(id) ? `pictures/${encodeURIComponent(found.get(id))}` : null);
export const hasPicture = id => found.has(id);
export const anyPictures = () => found.size > 0;
export const forget = id => found.delete(id); // a file that wouldn't load

// Takes a list of file names. Returns how many people got a picture who didn't have one.
export function take(files) {
  const before = found.size;
  for (const file of files) {
    const [, name] = /^(.+)\.(?:jpe?g|png|webp|gif)$/i.exec(file) || [];
    const id = name && (PEOPLE[name.toLowerCase()] ? name.toLowerCase() : whoseName(name.replace(/[-_]+/g, ' ')));
    if (id && !found.has(id)) found.set(id, file);
  }
  return found.size - before;
}

// pictures/list.json is what's known to be there. `npm run pictures` keeps it up to date.
export async function readList() {
  try { const r = await fetch('pictures/list.json'); return r.ok ? take(await r.json()) : 0; } catch { return 0; }
}
// On GitHub Pages, also ask GitHub what's in the folder, so a new picture turns up even before the list has it.
export async function askGitHub() {
  const [, owner] = /^([\w-]+)\.github\.io$/.exec(location.hostname) || [], repo = location.pathname.split('/')[1];
  if (!owner || !repo) return 0;
  try {
    const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/pictures`);
    return r.ok ? take((await r.json()).map(f => f.name)) : 0;
  } catch { return 0; }
}
