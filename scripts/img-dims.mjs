// Stamps width= and height= onto every <img> in the baked HTML, measured from the file on disk.
//
// WHY. An <img> with no width/height gives the browser no way to reserve its box before the
// bytes arrive, so the page reflows as each image lands. The site measures CLS 0 today only
// because app.css happens to size most of these containers; that is a coincidence of the
// current CSS, not a guarantee, and it does nothing for a slow connection where the image
// arrives after first paint. 201 of 342 <img> tags shipped without the pair before this ran.
//
// WHY A BUILD STEP rather than attributes in the JSX. The same <img> markup is written in ~20
// components, several of them loops over data, and the numbers have to change whenever the
// artwork is replaced. Hand-written attributes would be 200 chances to state a size the file
// does not have — which is worse than stating nothing, because the browser reserves the wrong
// box and the reflow comes back. Measuring at build time means the numbers cannot drift.
//
// SAFETY. width/height on an <img> are presentational hints: any CSS rule beats them. The one
// case where they would bite is an image whose CSS sets a width but no height — there the
// height attribute would apply and squash the picture. app.css now carries a global
// `img { height: auto }` (see the comment beside it) precisely so that case cannot arise.
//
// RUNS AFTER gen-resources.mjs, last of the HTML-writing steps, so it sees the root pages and
// the generated case-study and resource pages alike. Idempotent: an <img> that already carries
// both attributes is left exactly as it is, including hand-written values.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { imageSize } from './lib/image-size.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PAGES = 'index product consulting case-studies meet-the-team community pricing faq contact privacy resources events videos 404'
  .split(' ').map((p) => p + '.html');
for (const dir of ['case-studies', 'resources']) {
  const d = path.join(root, dir);
  if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.endsWith('.html')) PAGES.push(dir + '/' + f);
}

const sizes = new Map();
const sizeOf = (rel) => {
  if (sizes.has(rel)) return sizes.get(rel);
  const s = imageSize(path.join(root, rel));
  sizes.set(rel, s);
  return s;
};

let stamped = 0, skipped = 0;
const unmeasured = new Set();

for (const page of PAGES) {
  const file = path.join(root, page);
  if (!fs.existsSync(file)) continue;
  const before = fs.readFileSync(file, 'utf8');
  const after = before.replace(/<img\b[^>]*>/g, (tag) => {
    if (/\bwidth=/.test(tag) && /\bheight=/.test(tag)) { skipped++; return tag; }
    const src = /\bsrc="([^"]*)"/.exec(tag);
    if (!src) return tag;
    // Strip the ?v= cache-buster hash-assets.mjs added, and the leading slash, to get a repo path.
    const rel = src[1].split('?')[0].replace(/^\//, '');
    if (/^https?:/i.test(src[1]) || /\.svg$/i.test(rel)) return tag;   // remote, or scalable
    const s = sizeOf(rel);
    if (!s) { unmeasured.add(rel); return tag; }
    stamped++;
    return tag.replace(/<img\b/, `<img width="${s.w}" height="${s.h}"`);
  });
  if (after !== before) fs.writeFileSync(file, after);
}

console.log(`Image dimensions: ${stamped} <img> stamped from the file on disk, ${skipped} already had both.`);
if (unmeasured.size) console.log('  not measurable (left bare): ' + [...unmeasured].join(', '));
