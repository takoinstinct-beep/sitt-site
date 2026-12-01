// Build: inject shared header/footer partials into pages-src/*.html -> root *.html
// Edit pages in pages-src/, then run: node build.mjs  (before vercel deploy)
import { readFileSync, writeFileSync, readdirSync } from 'fs';
const header = readFileSync('src/partials/header.html', 'utf8');
const footer = readFileSync('src/partials/footer.html', 'utf8');
// Which nav link is highlighted per page (replicates current live state)
const ACTIVE = { shop: 'shop.html', shirts: 'shirts.html', story: 'story.html' };
let n = 0;
for (const f of readdirSync('pages-src')) {
  if (!f.endsWith('.html')) continue;
  const name = f.slice(0, -5);
  let h = header;
  const act = ACTIVE[name];
  if (act) h = h.replace(`<a href="${act}"`, `<a href="${act}" class="active"`);
  let t = readFileSync('pages-src/' + f, 'utf8');
  t = t.replace('<!--@header-->', () => h).replace('<!--@footer-->', () => footer);
  writeFileSync(f, t);
  n++;
}
console.log('built', n, 'pages');
