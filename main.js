(() => {
const S = window.SITE || {};
const work = [
  // [file, title, filter, tag, background, what it is, what clients use it for]
  ['orvo', 'Orvo product hero', 'WebGL', '3D', 'linear-gradient(135deg,#efe7dc,#d8c3a5 55%,#c2603d)', 'A full landing page with a live 3D speaker you turn and recolour.', '3D product pages and configurators'],
  ['tallyfold', 'Tallyfold case study film', 'Film', 'Film', 'linear-gradient(135deg,#060b1c,#14306a 60%,#3df2c4)', '30 second B2B story: data sources, quality checks, a 3x faster launch.', 'SaaS launch and explainer films'],
  ['logo-reveal', 'Logo reveal studio', 'Logo', 'Logo', 'linear-gradient(135deg,#120705,#3a160b 60%,#ff6a3d)', 'Three reveal styles for any brand name, in 16:9, 9:16 and 1:1.', 'Logo intros, Reels and ad stings'],
  ['keystone', 'KEYSTONE', 'Film', 'Film', 'linear-gradient(135deg,#030206,#3a1f08 60%,#ffb347)', '45 second 3D film with soundtrack and an add-your-logo end card.', 'Brand films and title sequences'],
  ['omni', 'OMNI', 'Film', 'Film', 'linear-gradient(135deg,#050507,#23262e 60%,#d9dde6)', '45 second brand film with kinetic type that blurs into place.', 'Product launch films'],
  ['helixa', 'Helixa DNA loop', 'WebGL', 'Loop', 'linear-gradient(135deg,#02100f,#05403a 60%,#5ef2d0)', 'A seamless 6 second 3D helix built as a biotech site header.', 'Website background loops'],
  ['bloom', 'BLOOM', 'Film', 'Film', 'linear-gradient(135deg,#1a0612,#6b1d48 60%,#ff8fc0)', 'Brand film with a scrubbable timeline under the canvas.', 'Lifestyle and beauty brands'],
  ['motion-lab', 'Motion lab', 'WebGL', 'WebGL', 'linear-gradient(135deg,#0a0c5c,#1b1fd8 60%,#ff5a36)', 'Live shaders: liquid chrome, warped ink and a gyroid tunnel.', 'Creative studio sites'],
  ['measured-light', 'Measured Light', 'WebGL', 'WebGL', 'linear-gradient(135deg,#061525,#14507a 60%,#f2c98a)', 'Ocean, sky and clouds rendered live, tuned to real reference frames.', 'Immersive hero sections'],
  ['unix-vault', 'UNIX VAULT', 'Film', 'Titles', 'linear-gradient(135deg,#020402,#06260c 60%,#39ff6a)', '45 second phosphor-green title sequence for a command-line guide.', 'Developer tool promos']
];
const byId = Object.fromEntries(work.map(w => [w[0], w]));
const grid = document.getElementById('grid');
const touch = matchMedia('(hover: none)').matches;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

grid.innerHTML = work.map(([id, n, f, k, bg, d, use]) =>
  `<button class="card" data-id="${id}" data-f="${f}" aria-label="Watch ${esc(n)}"><div class="th" style="background:${bg}"><em>${k}</em><span>${esc(n)}</span><span class="play" aria-hidden="true">▶</span></div><div class="meta"><h3>${esc(n)}</h3><p>${esc(d)}</p><b>${esc(use)}</b></div></button>`).join('');

// Filters
document.querySelectorAll('.filters button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.filters button').forEach(x => x.classList.toggle('on', x === b));
  grid.querySelectorAll('.card').forEach(c => c.hidden = b.dataset.f !== 'all' && c.dataset.f !== b.dataset.f);
}));

// Hover preview: load the live piece into the thumbnail, unload on leave.
if (!touch && !still) grid.querySelectorAll('.card').forEach(c => {
  let t, fr;
  c.addEventListener('mouseenter', () => { t = setTimeout(() => {
    fr = document.createElement('iframe'); fr.src = `work/${c.dataset.id}.html`; fr.tabIndex = -1; fr.setAttribute('aria-hidden', 'true');
    c.querySelector('.th').appendChild(fr); }, 350); });
  c.addEventListener('mouseleave', () => { clearTimeout(t); if (fr) { fr.remove(); fr = null; } });
});

// Full-screen player, with a shareable link: ?w=orvo opens that piece.
const P = document.getElementById('player'), F = document.getElementById('pFrame');
let last;
function open(id, push = true) {
  const w = byId[id]; if (!w) return;
  last = document.activeElement;
  document.getElementById('pTitle').textContent = w[1];
  document.getElementById('pDesc').textContent = w[5];
  document.getElementById('pOpen').href = `work/${id}.html`;
  F.src = `work/${id}.html`; P.hidden = false; document.body.style.overflow = 'hidden';
  document.getElementById('pClose').focus();
  if (push) history.pushState({ w: id }, '', `?w=${id}#work`);
}
function close(push = true) {
  if (P.hidden) return;
  P.hidden = true; F.src = 'about:blank'; document.body.style.overflow = '';
  if (push) history.pushState({}, '', location.pathname + '#work');
  if (last) last.focus();
}
grid.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) open(c.dataset.id); });
document.getElementById('pClose').addEventListener('click', () => close());
addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
addEventListener('popstate', () => { const id = new URLSearchParams(location.search).get('w'); id ? open(id, false) : close(false); });
const first = new URLSearchParams(location.search).get('w'); if (first) open(first, false);

// Packages and process
const svc = [['Logo reveal', 'A 5 to 30 second animation of your logo for intros, Reels and ads.', [['Basic: 5 to 8 s, 1080p, one format', '$40'], ['Standard: 15 s, loop and vertical cut', '$90'], ['Premium: 30 s sting with music, 3 formats', '$180']]],
  ['Promo or explainer film', 'A 15 to 60 second film for a product, app or case study.', [['Basic: 15 s, one format', '$80'], ['Standard: 30 s, 16:9 and 9:16', '$150'], ['Premium: 60 s with 30 and 15 s cut-downs', '$300']]],
  ['WebGL hero section', 'An interactive 3D or shader hero, coded for your site.', [['Basic: one animated shader background', '$150'], ['Standard: 3D model with drag and colours', '$300'], ['Premium: full landing page, mobile tuned', '$600']]]];
document.getElementById('svc').innerHTML = svc.map(([h, p, t]) => `<div><h3>${h}</h3><p>${p}</p>${t.map(([a, b]) => `<div class="tier"><span>${a}</span><strong>${b}</strong></div>`).join('')}</div>`).join('');
const steps = [['Brief', 'Day 0: your logo, colours, script', 12], ['Style frame', 'Day 1: one still to approve', 28], ['First cut', 'Day 3: full animation preview', 55], ['Revisions', 'Day 4: two rounds included', 78], ['Delivery', 'Day 5: MP4 in every format, plus source', 100]];
document.getElementById('steps').innerHTML = steps.map(([b, s, w]) => `<div class="step"><b>${b}</b><div class="bar"><span style="width:${w}%">${s}</span></div></div>`).join('');

// Contact
document.getElementById('yr').textContent = new Date().getFullYear();
document.getElementById('where').textContent = [S.basedIn, S.replyTime].filter(Boolean).join('. ');
const btns = [];
if (S.email) btns.push(`<a class="btn solid" href="mailto:${esc(S.email)}">${esc(S.email)}</a>`);
if (S.github) btns.push(`<a class="btn" href="${esc(S.github)}" target="_blank" rel="noopener">GitHub</a>`);
document.getElementById('contactBtns').innerHTML = btns.join('');
document.getElementById('footLinks').innerHTML = [['GitHub', S.github], ...(S.links || [])].filter(l => l[1]).map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('');
const form = document.getElementById('brief');
if (!S.email) { form.querySelector('button').disabled = true; document.getElementById('briefNote').textContent = 'The brief form switches on once an email address is set in config.js.'; }
form.addEventListener('submit', e => {
  e.preventDefault(); if (!S.email) return;
  const d = Object.fromEntries(new FormData(form));
  const body = `Hi,\n\nI'm ${d.name} from ${d.product}.\nWhat I need: ${d.need}\nLaunch date or deadline: ${d.date || 'not set yet'}\n\n${d.notes || ''}\n`;
  location.href = `mailto:${S.email}?subject=${encodeURIComponent('Motion brief: ' + d.product)}&body=${encodeURIComponent(body)}`;
});

// Flowing lines in the hero
const c = document.getElementById('fx'), x = c.getContext('2d'); let W, H, dp, tt = 0, vis = true, run = false;
function size() { dp = Math.min(2, devicePixelRatio || 1); W = c.width = c.clientWidth * dp; H = c.height = c.clientHeight * dp; }
new ResizeObserver(size).observe(c); size();
new IntersectionObserver(([en]) => { vis = en.isIntersecting; if (vis && !still && !run) { run = true; requestAnimationFrame(draw); } }).observe(c);
function draw() {
  x.fillStyle = '#1b1fd8'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { x.beginPath(); const off = i / 26;
    for (let k = 0; k <= 60; k++) { const px = W * (0.25 + k / 60 * 0.85), py = H * (0.1 + off * 0.85) + Math.sin(k * 0.18 + tt + i * 0.35) * H * 0.06 * (0.4 + off) + Math.cos(k * 0.07 - tt * 0.6 + i) * H * 0.03; k ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.strokeStyle = i % 5 === 0 ? 'rgba(255,90,54,.85)' : `rgba(255,255,255,${0.08 + off * 0.22})`; x.lineWidth = (i % 5 === 0 ? 2.2 : 1.2) * dp; x.stroke(); }
  if (!still && vis) { tt += 0.008; requestAnimationFrame(draw); } else run = false;
}
run = !still; draw();
})();
