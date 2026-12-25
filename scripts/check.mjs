// Checks that every piece the page uses exists, that the linked samples are full
// HTML pages, and that no file names a real brand the portfolio must not show.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
const page = readFileSync('index.html', 'utf8'), labjs = readFileSync('lab.js', 'utf8');
const live = [...labjs.matchAll(/^  \['([a-z]+)', '/gm)].map(m => m[1]);
const linked = [...page.slice(page.indexOf("$('reel').innerHTML")).split('\n')[0].matchAll(/\['([a-z-]+)', '/g)].map(m => m[1]);
let bad = 0;
const fail = m => { console.error('FAIL', m); bad++; };
if (live.length !== 10) fail(`${live.length} live pieces listed, expected 10`);
if (linked.length !== 2) fail(`${linked.length} samples linked, expected 2`);
const films = [...page.slice(page.indexOf('const FILMS'), page.indexOf('const PAGES')).matchAll(/^  \['([a-z-]+)', '/gm)].map(m => m[1]);
if (!films.length) fail('no films listed');
for (const id of films) for (const f of ['.mp4', '.jpg', '-tall.mp4', '-tall.jpg']) if (!existsSync(`films/${id}${f}`)) fail(`films/${id}${f} missing`);
for (const id of live) { if (!existsSync(`media/${id}.mp4`)) fail(`media/${id}.mp4 missing`); if (!new RegExp(`^    ${id}\\(name, L\\)`, 'm').test(labjs)) fail(`lab.js has no piece "${id}"`); }
for (const id of linked) { if (!existsSync(`media/${id}.jpg`)) fail(`media/${id}.jpg missing`); if (!existsSync(`work/${id}.html`)) fail(`work/${id}.html missing`); }
for (const f of readdirSync('work')) if (!/<!doctype html>/i.test(readFileSync(`work/${f}`, 'utf8').slice(0, 200))) fail(`work/${f} is not a full HTML page`);
const banned = /\b(binance|coinbase|nike|adidas|anthropic|openai|google|microsoft|tesla)\b/i;
for (const f of ['index.html', 'film.js', 'lab.js', ...readdirSync('work').map(f => `work/${f}`)]) {
  const m = readFileSync(f, 'utf8').replace(/fonts\.(googleapis|gstatic)\.com/g, '').match(banned); if (m) fail(`${f} mentions ${m[0]}`);
}
for (const f of ['favicon.svg', 'vendor/three.min.js', 'media/share.jpg']) if (!existsSync(f)) fail(`${f} missing`);
console.log(bad ? `${bad} problem(s)` : `ok: ${live.length} live pieces, ${films.length} films, ${linked.length} samples`);
process.exit(bad ? 1 : 0);
