// Checks that every piece the page lists exists, is a full HTML page,
// and that no file names a real brand the portfolio must not show.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
const main = readFileSync('main.js', 'utf8');
const ids = [...main.matchAll(/^\s*\['([a-z-]+)', '/gm)].map(m => m[1]);
let bad = 0;
const fail = m => { console.error('FAIL', m); bad++; };
if (ids.length < 6) fail(`only ${ids.length} pieces listed`);
for (const id of ids) {
  const f = `work/${id}.html`;
  if (!existsSync(f)) { fail(`${f} missing`); continue; }
  const s = readFileSync(f, 'utf8');
  if (!/<!doctype html>/i.test(s.slice(0, 200))) fail(`${f} is not a full HTML page`);
}
const listed = new Set(ids.map(i => `${i}.html`));
for (const f of readdirSync('work')) if (!listed.has(f)) fail(`work/${f} is not listed on the page`);
const banned = /\b(binance|coinbase|nike|adidas|anthropic|openai|google|microsoft|tesla)\b/i;
for (const f of ['index.html', 'main.js', ...readdirSync('work').map(f => `work/${f}`)]) {
  const s = readFileSync(f, 'utf8').replace(/fonts\.(googleapis|gstatic)\.com/g, '');
  const m = s.match(banned); if (m) fail(`${f} mentions ${m[0]}`);
}
for (const f of ['index.html', 'styles.css', 'main.js', 'config.js', 'favicon.svg']) if (!existsSync(f)) fail(`${f} missing`);
console.log(bad ? `${bad} problem(s)` : `ok: ${ids.length} pieces`);
process.exit(bad ? 1 : 0);
