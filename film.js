/* The film engine. One pure function draws any moment of the film:
   film(ctx, W, H, T, {name, kind, look, wire}). Plain Canvas 2D, so it plays
   in every browser, with or without a graphics card. */
const LEN = 24, BEAT = .5;
const LOOKS = [
  { id: 'Signal', ink: '#1e0f2b', a: '#ff4d2e', b: '#ffb3d6', c: '#ffe14f', d: '#4b5dff', paper: '#fff5ea' },
  { id: 'Lagoon', ink: '#0b2530', a: '#1fc7a6', b: '#bfe6ff', c: '#ffd447', d: '#ff5f57', paper: '#f4fbff' },
  { id: 'Citrus', ink: '#22200f', a: '#ff8b1f', b: '#d3ec9f', c: '#fff06b', d: '#d9264a', paper: '#fffdf0' },
  { id: 'Velvet', ink: '#1f0d16', a: '#e2a64f', b: '#f2d6cb', c: '#fbeed3', d: '#8e1f43', paper: '#fffaf3' }
];
const KINDS = {
  app:  { label: 'App', end: 'The app. Out now.' },
  web:  { label: 'Software', end: 'Open a tab. It is live.' },
  box:  { label: 'Physical product', end: 'In the box, today.' },
  game: { label: 'Game', end: 'Press start.' }
};

const TAU = Math.PI * 2;
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const mix = (a, b, k) => a + (b - a) * k;
const sg = (t, a, b) => cl((t - a) / (b - a));
const io = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
const out = x => 1 - (1 - x) ** 4;
const inn = x => x ** 3;
const spr = x => x <= 0 ? 0 : 1 - Math.exp(-6.5 * x) * Math.cos(11 * x);
const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const blendCache = {};
const blend = (p, q, k) => blendCache[p + q + k] ||= (() => {
  const A = rgb(p), B = rgb(q);
  return '#' + A.map((v, i) => Math.round(mix(v, B[i], k)).toString(16).padStart(2, '0')).join('');
})();

const FACE = 'Unbounded, "Arial Black", sans-serif', BODY = '"Golos Text", Arial, sans-serif';
let widths = {}, rasters = {};
const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
const qw = w => Math.round(cl(w, 200, 900) / 25) * 25;
function charW(ch, w) {
  return widths[ch + w] ||= (probe.font = `${w} 100px ${FACE}`, probe.measureText(ch).width / 100 || .3);
}
const nameW = (s, w) => [...s].reduce((n, ch) => n + charW(ch, w) - .015, 0);
const fit = (s, w, maxW, maxH) => Math.min(maxH, maxW / nameW(s, w));
function fontsChanged() { widths = {}; rasters = {}; }

/* pen: every shape goes through here, so "wire" can show the skeleton */
function pen(c, W, H, L, wire) {
  const g = {
    c, W, H, L, wire,
    ink(col, alpha) {
      if (wire) {
        const m = c.getTransform(), s = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
        c.lineWidth = Math.max(1.1, W / 1100) / s; c.strokeStyle = L.ink; c.globalAlpha = .85; c.stroke(); c.globalAlpha = 1;
      } else { if (alpha != null) c.globalAlpha = alpha; c.fillStyle = col; c.fill(); c.globalAlpha = 1; }
    },
    bg(col) {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = wire ? L.paper : col; c.fillRect(0, 0, W, H);
      if (wire) {
        const n = Math.max(28, W / 26); c.beginPath();
        for (let x = (W / 2) % n; x < W; x += n) { c.moveTo(x, 0); c.lineTo(x, H); }
        for (let y = (H / 2) % n; y < H; y += n) { c.moveTo(0, y); c.lineTo(W, y); }
        c.globalAlpha = .1; c.lineWidth = 1; c.strokeStyle = L.ink; c.stroke(); c.globalAlpha = 1;
      }
      c.restore();
    },
    circ(x, y, r, col, alpha) { if (r <= 0) return; c.beginPath(); c.arc(x, y, r, 0, TAU); g.ink(col, alpha); g.key(x, y); },
    key(x, y) { if (!wire) return; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.moveTo(x, y - 7); c.lineTo(x, y + 7); g.ink(); },
    rr(x, y, w, h, r, col, alpha) { if (w <= 0 || h <= 0) return; c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); g.ink(col, alpha); },
    poly(p, col, alpha) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); g.ink(col, alpha); },
    ring(x, y, r, w, col, a0 = 0, a1 = TAU) {
      if (r <= w / 2) return;
      c.beginPath(); c.arc(x, y, r + w / 2, a0, a1); c.arc(x, y, r - w / 2, a1, a0, true); c.closePath(); g.ink(col);
    },
    txt(s, x, y, size, w, col, al = 'center', face = FACE) {
      if (size <= 0) return;
      c.font = `${qw(w)} ${size}px ${face}`; c.textAlign = al; c.textBaseline = 'middle';
      if (wire) {
        const m = c.getTransform(), k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
        c.lineWidth = Math.max(1.1, W / 1100) / k; c.strokeStyle = L.ink; c.strokeText(s, x, y);
      } else { c.fillStyle = col; c.fillText(s, x, y); }
    },
    ball(x, y, r, col) {
      g.circ(x, y, r, col); if (wire) return;
      c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
      c.beginPath(); c.arc(x, y, r * 1.02, 0, TAU); c.arc(x - r * .38, y - r * .38, r * 1.08, 0, TAU, true);
      c.fillStyle = blend(col, L.ink, .28); c.fill(); c.restore();
    },
    star(x, y, r, n, rot, col, k = .55) {
      const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
      g.poly(p, col);
    },
    cube(x, y, s, yaw, pit, col) {
      yaw = ((yaw % (TAU / 4)) + TAU / 4) % (TAU / 4);
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), h = s / 2;
      const P = (X, Y, Z) => [x + X * cy + Z * sy, y - Y * cp + (-X * sy + Z * cy) * sp];
      g.poly([P(-h, h, -h), P(h, h, -h), P(h, h, h), P(-h, h, h)], blend(col, L.paper, .35));
      g.poly([P(-h, h, h), P(h, h, h), P(h, -h, h), P(-h, -h, h)], col);
      g.poly([P(-h, h, -h), P(-h, h, h), P(-h, -h, h), P(-h, -h, -h)], blend(col, L.ink, .35));
    }
  };
  return g;
}

/* ---------- scenes: x,y are design units with 0,0 in the middle ---------- */

function sDot(g, t, S) {                       // a dot walks in and leaves shapes behind
  const { L, c } = g, fl = Math.min(150, S.hh * .5), r = 44;
  g.bg(L.b);
  const lw = S.hw * out(sg(t, 0, .6)); g.rr(-lw, fl, lw * 2, 7, 0, L.ink);
  const k = i => spr((t - .5 - i * .5) * 1.5);
  const q0 = k(0), q1 = k(1), q2 = k(2);
  if (t > .5) { const s = 170 * q0; g.rr(-425, fl - s, 170, s, 0, L.d); if (s > 90) g.rr(-372, fl - 74, 64, 74, 32, L.b); }
  if (t > 1) { const s = 250 * q1; c.beginPath(); c.moveTo(-205, fl); c.lineTo(-205, fl - s + 85); c.arc(-120, fl - s + 85, 85, Math.PI, 0); c.lineTo(-35, fl); c.closePath(); g.ink(L.a); if (s > 120) for (let i = 0; i < 3; i++) g.circ(-120, fl - 45 - i * 55, 15, L.b); }
  if (t > 1.5) { const s = 210 * q2; g.poly([[60, fl], [250, fl], [250, fl - s]], L.c); g.poly([[250, fl], [360, fl], [250, fl - s]], L.ink); }
  const hits = [0, .5, 1, 1.5, 2.5], xs = [-560, -340, -120, 155, 0], hs = [0, 300, 330, 440];
  let i = 0; while (i < 3 && t >= hits[i + 1]) i++;
  const p = cl((t - hits[i]) / (hits[i + 1] - hits[i]));
  const land = [fl, fl - 170 * q0, fl - 250 * q1, fl - 105 * q2, fl];
  const y0 = i ? land[i] : -S.hh - 200, y1 = land[i + 1];
  const y = i ? mix(y0, y1, p) - hs[i] * 4 * p * (1 - p) : mix(y0, y1, p * p);
  const x = mix(xs[i], xs[i + 1], p), sq = i ? Math.exp(-(((t - hits[i]) * 11) ** 2)) * .42 : 0, st = (1 - sq) * (1 + .22 * Math.abs(p - .5) * (i ? 1 : 0));
  if (g.wire) { c.beginPath(); for (let n = 0; n <= 40; n++) { const pp = n / 40, yy = (i ? mix(y0, y1, pp) - hs[i] * 4 * pp * (1 - pp) : mix(y0, y1, pp * pp)) - r, xx = mix(xs[i], xs[i + 1], pp); n ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } g.ink(); for (let n = 0; n <= 10; n++) g.key(mix(xs[i], xs[i + 1], n / 10), (i ? mix(y0, y1, n / 10) - hs[i] * 4 * (n / 10) * (1 - n / 10) : mix(y0, y1, (n / 10) ** 2)) - r); }
  hits.slice(1, 4).forEach((h, n) => { const a = sg(t, h, h + .55); if (a > 0 && a < 1) g.ring(xs[n + 1], land[n + 1], 40 + 150 * out(a), 16 * (1 - a), L.paper, Math.PI, TAU); });
  c.save(); c.translate(x, y); c.scale(1 / Math.sqrt(st), st); g.ball(0, -r, r, L.ink); c.restore();
}

function sName(g, t, S) {                      // the name arrives letter by letter
  const { L, c } = g, s = S.name, D = Math.hypot(S.hw, S.hh);
  g.bg(L.a);
  const sun = spr(sg(t, .1, 1.5) * 1.2), R = Math.min(S.hw, S.hh * 1.5) * .92 * sun;
  c.save(); c.translate(0, S.hh * .34); c.rotate(t * .18);
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18; g.poly([[0, 0], [Math.cos(a) * D * 1.7, Math.sin(a) * D * 1.7], [Math.cos(a + .17) * D * 1.7, Math.sin(a + .17) * D * 1.7]], blend(L.a, L.c, .22), out(sg(t, .3, 1))); }
  c.restore();
  g.circ(0, S.hh * .34, R * .74, L.c);
  const env = io(sg(t, 1.6, 2)) * (1 - io(sg(t, 3.1, 3.5)));
  const W = i => qw(900 - 640 * env * (.5 + .5 * Math.sin(t * 6.3 - i * .8)));
  const size = fit(s, 900, S.hw * 1.72, S.hh * .78);
  const sq = inn(sg(t, 3.75, 4.12)), ang = .95 + io(sg(t, 1.7, 3.4)) * Math.PI * 1.25, e = size * .17 * (1 - sq);
  const ws = [...s].map((ch, i) => charW(ch, W(i)) - .015), tot = ws.reduce((a, b) => a + b, 0);
  c.save(); c.scale(1 + sq * .2, 1 - sq * .985);
  const pos = []; let x = -tot / 2;
  [...s].forEach((ch, i) => {
    const q = spr((t - .38 - i * Math.min(.09, .6 / s.length)) * 1.15), dir = i % 2 ? 1 : -1;
    pos.push([ch, (x + ws[i] / 2) * size, (1 - q) * (S.hh * 1.7) * dir, (1 - q) * .9 * dir, W(i), q]); x += ws[i];
  });
  const n = g.wire ? 1 : 12;
  for (let k = n; k >= 0; k--) for (const [ch, px, py, ro, w, q] of pos) {
    if (q === 0) continue;
    c.save(); c.translate(px + Math.cos(ang) * e * k / n, py + Math.sin(ang) * e * k / n + size * .03); c.rotate(ro);
    g.txt(ch, 0, 0, size, w, k ? L.ink : L.paper); c.restore();
  }
  c.restore();
}

function faces(g, kind, t, S) {                // live screens, one list of layers per product type
  const { L, c } = g, s = S.name, up = i => out(cl((t - .7 - i * .12) / .7));
  if (kind === 'app') return [
    () => g.rr(-137, -297, 274, 594, 36, L.b),
    () => {
      g.txt(s, -112, -205, fit(s, 800, 205, 44), 800, L.ink, 'left');
      [.45, .7, .5, .92, .66].forEach((h, i) => { const b = 150 * h * up(i) * (1 + .08 * Math.sin(t * 5 + i * 1.7)); g.rr(-112 + i * 46, -8 - b, 36, b, 9, i === 3 ? L.a : L.ink); });
    },
    () => { g.rr(-116, 22, 232, 128, 26, L.paper); g.ring(-56, 86, 33, 14, L.b); g.ring(-56, 86, 33, 14, L.d, -Math.PI / 2, -Math.PI / 2 + TAU * .78 * up(3) + .001); g.rr(0, 62, 92 * up(4), 14, 7, L.ink); g.rr(0, 92, 62 * up(5), 14, 7, L.a); },
    () => { g.rr(-116, 170, 232, 62, 31, L.a); g.circ(-84, 201, 17, L.c); g.rr(-52, 194, 128 * up(6), 14, 7, L.paper); const q = (t * 1) % 1; g.ring(62, 250, 20 + 34 * q, 9 * (1 - q), L.ink); g.circ(62, 250, 17, L.ink); }
  ];
  if (kind === 'web') return [
    () => { g.rr(-364, -219, 728, 438, 14, L.paper); [L.a, L.c, L.d].forEach((k, i) => g.circ(-338 + i * 26, -196, 8, k)); g.rr(-250, -210, 260, 28, 14, L.b); g.txt(s, -236, -195, Math.min(15, 220 / nameW(s, 700)), 700, L.ink, 'left'); },
    () => { g.rr(-348, -166, 150, 368, 14, L.b); for (let i = 0; i < 5; i++) g.rr(-328, -140 + i * 40, (i ? 82 : 110) * up(i), 14, 7, i === 1 ? L.a : L.ink); [0, 1, 2].forEach(i => { g.rr(-180 + i * 178, -166, 162, 90, 14, i ? blend(L.c, L.paper, .4) : L.c); g.rr(-162 + i * 178, -146, 58, 11, 5, L.ink); g.rr(-162 + i * 178, -120, 108 * up(i + 1), 26, 8, i === 1 ? L.d : L.ink); }); },
    () => {
      g.rr(-180, -58, 518, 260, 14, L.ink); const N = 24, p = []; const m = up(3);
      for (let i = 0; i <= N; i++) { const u = i / N; p.push([-160 + 478 * u, 175 - (40 + 150 * u ** 1.4 + 22 * Math.sin(i * .9 + t * 2)) * m]); }
      g.poly([...p, [318, 182], [-160, 182]], L.a); const e = p[Math.floor(cl(sg(t, 1, 3.4)) * N)]; g.circ(e[0], e[1], 15, L.c); g.circ(e[0], e[1], 7, L.ink);
    },
    () => { const q = sg(t, 1.8, 2.3), k = 1 - .1 * Math.exp(-(((t - 2.4) * 9) ** 2)); c.save(); c.translate(258, 166); c.scale(k, k); g.rr(-76, -26, 152, 52, 26, L.d); g.rr(-42, -7, 84, 14, 7, L.paper); c.restore(); const x = mix(120, 268, io(q)), y = mix(20, 176, io(q)); g.poly([[x, y], [x, y + 54], [x + 13, y + 42], [x + 23, y + 63], [x + 33, y + 58], [x + 23, y + 38], [x + 40, y + 37]], L.ink); }
  ];
  if (kind === 'box') return [
    () => { g.rr(-190, -235, 380, 470, 8, L.b); g.rr(-190, 120, 380, 115, 0, L.a); },
    () => { g.star(0, -20, 172 * up(0), 16, t * .5, L.c, .72); g.circ(0, -20, 104 * up(1), L.paper); },
    () => { g.txt(s, 0, -18, fit(s, 900, 330, 92), 900, L.ink); g.rr(-90 * up(3), 166, 180 * up(3), 20, 10, L.paper); },
    () => { c.save(); c.translate(128, -170); c.rotate(-.2 + .12 * Math.sin(t * 4)); g.star(0, 0, 66 * up(4), 12, 0, L.d, .84); g.txt('New', 0, 2, 27 * up(4), 800, L.paper); c.restore(); }
  ];
  return [
    () => { g.rr(-222, -138, 444, 276, 20, L.ink); g.rr(-206, -122, 412, 244, 10, L.b); },
    () => {
      g.circ(130, -58, 34, L.c); g.poly([[-206, 122], [-206, 50], [-120, -20], [-30, 62], [50, 6], [206, 96], [206, 122]], L.a); g.rr(-206, 92, 412, 30, 0, L.ink);
      g.rr(-318, -22, 72, 26, 8, L.ink); g.rr(-295, -45, 26, 72, 8, L.ink); [[300, -34, L.d], [270, 0, L.c], [330, 0, L.a], [300, 34, L.ink]].forEach(([x, y, k]) => g.circ(x, y, 17, k));
    },
    () => { const p = (t * 1) % 1, y = 92 - 120 * 4 * p * (1 - p); for (let i = 0; i < 4; i++) { const x = 190 - ((t * 190 + i * 105) % 400); g.ball(x, 6, 13, L.c); } g.rr(-92, y - 46, 46, 46, 12, L.d); g.circ(-60, y - 28, 6, L.paper); },
    () => { g.rr(-190, -108, 178, 38, 19, L.paper); g.txt(s, -101, -88, Math.min(20, 150 / nameW(s, 800)), 800, L.ink); g.rr(98, 38, 92 * up(4), 20, 10, L.paper); }
  ];
}

function sProduct(g, t, S) {                   // the product turns, then comes apart in layers
  const { L, c } = g, kind = S.kind;
  g.bg(L.c);
  const [w, h, d, r] = { app: [300, 620, 46, 48], web: [760, 470, 26, 24], box: [380, 470, 150, 10], game: [760, 330, 62, 90] }[kind];
  const k = Math.min(S.hh * 2 / (kind === 'app' ? 800 : 690), S.hw * 2 / (kind === 'app' ? 620 : 1010));
  const R = Math.max(S.hh, S.hw) * .62;
  g.circ(0, 0, R * out(sg(t, 0, 1)), blend(L.c, L.paper, .45)); g.circ(0, 0, R * .66 * out(sg(t, .15, 1.2)), L.b);
  const ex = io(sg(t, 2.35, 3.2)) - io(sg(t, 4.35, 4.95));
  const yaw = -1.25 + 1.68 * out(sg(t, .1, 2.1)) + .3 * ex + .09 * Math.sin(t * 1.3), pit = .2 + .34 * ex, up = spr(sg(t, .1, 1.7) * 1.4);
  const props = []; for (let i = 0; i < 11; i++) { const a = t * .75 + i * TAU / 11, q = spr((t - .8 - i * .05) * 1.2), rx = Math.min(S.hw * .84, 520 * k + 60) * (.86 + .2 * rnd(i)); props.push([Math.cos(a) * rx * q, Math.sin(a) * S.hh * .34 * q + (rnd(i + 9) - .5) * S.hh * .75 * q, Math.sin(a), i, q]); }
  const prop = ([x, y, z, i, q]) => { const s = (20 + 22 * rnd(i + 3)) * (1 + .3 * z) * k * q; if (s < 1) return; const col = [L.a, L.d, L.ink, L.paper][i % 4]; i % 3 === 0 ? g.ball(x, y, s, col) : i % 3 === 1 ? g.cube(x, y, s * 1.6, t * 1.4 + i, .5, col) : g.ring(x, y, s, s * .55, col); };
  const front = p => p[2] >= 0 && Math.abs(p[0]) > w * k * .5;
  props.filter(p => !front(p)).forEach(prop);
  c.save(); c.translate(-70 * ex * k, (1 - up) * S.hh * 2.2 + 46 * ex * k); c.scale(k, k); c.rotate(-.06 + .06 * Math.sin(t * .9));
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
  const plane = (z, f) => { c.save(); c.transform(cy, sy * sp, 0, cp, z * sy, -z * cy * sp); f(); c.restore(); };
  const bod = kind === 'box' ? blend(L.a, L.ink, .18) : kind === 'game' ? L.d : L.ink, edge = blend(bod, kind === 'game' || kind === 'box' ? L.ink : L.paper, .28);
  if (!g.wire) { c.save(); c.translate(26, 34); plane(-d / 2, () => g.rr(-w / 2, -h / 2, w, h, r, L.ink, .16)); c.restore(); }
  const step = g.wire ? d : 2.5; for (let z = -d / 2; z < d / 2; z += step) plane(z, () => g.rr(-w / 2, -h / 2, w, h, r, edge));
  plane(d / 2, () => g.rr(-w / 2, -h / 2, w, h, r, bod));
  faces(g, kind, t, S).forEach((f, i) => plane(d / 2 + 1 + i * 82 * ex, f));
  if (g.wire && ex > .1) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const P = z => [a * w * .45 * cy + z * sy, a * w * .45 * sy * sp + b * h * .45 * cp - z * cy * sp]; c.beginPath(); c.moveTo(...P(d / 2)); c.lineTo(...P(d / 2 + 246 * ex)); g.ink(); });
  c.restore();
  props.filter(front).forEach(prop);
}

function sType(g, t, S) {                      // a wall of type, with a lens crossing it
  const { L, c } = g, s = S.name + ' \u2022 ', D = Math.hypot(S.hw, S.hh);
  const wall = (cols, bg, zoom) => {
    g.bg(bg); c.save(); c.rotate(-.14); c.scale(zoom, zoom);
    const rows = 7, rh = D * 2 / rows * .92, z = rh * .98;
    for (let i = 0; i < rows; i++) {
      const w = qw(560 + 340 * Math.sin(t * 3.2 + i * .95)), tw = nameW(s, w) * z || 1, b = t / BEAT + i * .25, mv = (Math.floor(b) + io(cl((b % 1) * 1.7))) * .3 * (i % 2 ? 1 : -1);
      const y = (i - (rows - 1) / 2) * rh, n = Math.ceil(D * 2.4 / tw) + 1, off = (((mv * z * 2) % tw) + tw) % tw;
      for (let j = -1; j < n; j++) { let x = -D * 1.2 + off + j * tw; for (const ch of s) { const cw = (charW(ch, w) - .015) * z; if (x > -D * 1.2 && x < D * 1.2) g.txt(ch, x + cw / 2, y, z * .94, w, cols[(i + 7) % cols.length]); x += cw; } }
    }
    c.restore();
  };
  wall([L.a, L.b, L.c, L.d], L.ink, 1);
  const q = spr(sg(t, .5, 2) * 1.3), lx = Math.sin(t * 1.35 - .6) * S.hw * .46, ly = Math.cos(t * 1.9) * S.hh * .2, r = Math.min(S.hh, S.hw) * .56 * q;
  if (r > 2) { g.circ(lx + 14, ly + 18, r, L.ink, .5); c.save(); c.beginPath(); c.arc(lx, ly, r, 0, TAU); c.clip(); wall([L.ink, L.a], L.c, 1.55); c.restore(); g.ring(lx, ly, r, r * .06, L.paper); }
}

function raster(s) {                           // the name as a small grid of on/off cells
  return rasters[s] ||= (() => {
    probe.font = `900 100px ${BODY}`; const em = probe.measureText(s).width / 100, fs = Math.max(9, Math.min(15, 80 / em)), tw = Math.ceil(em * fs), w = tw + 18, h = Math.round(fs) + 20;
    const cv = probe.canvas; cv.width = w; cv.height = h; probe.font = `900 ${fs}px ${BODY}`; probe.textAlign = 'center'; probe.textBaseline = 'middle'; probe.fillStyle = '#000'; probe.fillText(s, w / 2, h / 2 + .5);
    const px = probe.getImageData(0, 0, w, h).data, m = new Float32Array(w * h); for (let i = 0; i < m.length; i++) m[i] = cl((px[i * 4 + 3] - 70) / 90); return { w, h, m, tw };
  })();
}

function sBars(g, t, S, touch) {               // a city of bars rises into the name
  const { L, c } = g, { w, h, m, tw } = raster(S.name), ground = S.ground || L.d;
  g.bg(ground);
  const yaw = touch ? -.32 + touch.yaw : mix(-.62, .4, io(sg(t, 0, 5.2))), pit = touch ? .86 : mix(.62, 1.02, io(sg(t, .4, 4.6)));
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), rise = touch ? 1 : io(sg(t, 1.3, 2.6)), gone = touch ? 0 : inn(sg(t, 5, 5.5));
  const u = Math.min(S.hw * 1.72 / (tw * cy + 6), S.hh * 1.5 / (13 * sp + tw * Math.abs(sy) * sp + 5)), ht = new Float32Array(w * h);
  for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) {
    const i = z * w + x, dx = x - w / 2, dz = z - h / 2, a = out(cl((t - .15 - Math.hypot(dx, dz * 2) * .014) / .8));
    let v = .5 + .85 * (.5 + .5 * Math.sin(x * .33 + t * 3.4) * Math.cos(z * .5 - t * 2.3)) * mix(2.6, .55, rise) + m[i] * 5.2 * rise * (1 + .1 * Math.sin(t * TAU + x * .25));
    if (touch) { const q = Math.exp(-((x - touch.x * w) ** 2 / 18 + (z - touch.y * h) ** 2 / 9)); v += q * 4.5 * touch.k; }
    ht[i] = v * a * (1 - gone);
  }
  const X = (x, z) => ((x - w / 2) * cy + (z - h / 2) * sy) * u, Y = (x, z, v) => (((z - h / 2) * cy - (x - w / 2) * sy) * sp - v * cp) * u + S.hh * .1;
  const cols = [0, 1].map(on => { const b = on ? L.c : blend(ground, L.paper, .1); return [b, on ? L.a : blend(ground, L.ink, .3), on ? blend(L.a, L.ink, .4) : blend(ground, L.ink, .52)]; });
  const quad = (p, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.lineTo(p[4], p[5]); c.lineTo(p[6], p[7]); c.fill(); };
  if (g.wire) c.beginPath();
  for (let z = 0; z < h; z++) for (let q = 0; q < w; q++) {
    const x = sy > 0 ? w - 1 - q : q, i = z * w + x, v = ht[i], k = cols[m[i] > .45 ? 1 : 0], e = .94;
    if (g.wire) { c.moveTo(X(x, z), Y(x, z, v)); c.lineTo(X(x + e, z), Y(x + e, z, v)); c.lineTo(X(x + e, z + e), Y(x + e, z + e, v)); if (m[i] > .45) { c.moveTo(X(x, z + e), Y(x, z + e, v)); c.lineTo(X(x, z + e), Y(x, z + e, 0)); } continue; }
    const f = z < h - 1 ? ht[i + w] : 0, sx = sy > 0 ? x : x + e, nx = sy > 0 ? (x ? ht[i - 1] : 0) : (x < w - 1 ? ht[i + 1] : 0);
    if (v > nx - .3) { const n = Math.min(v, nx) - .3; quad([X(sx, z), Y(sx, z, v), X(sx, z + e), Y(sx, z + e, v), X(sx, z + e), Y(sx, z + e, n), X(sx, z), Y(sx, z, n)], k[2]); }
    if (v > f - .3) { const n = Math.min(v, f) - .3; quad([X(x, z + e), Y(x, z + e, v), X(x + e, z + e), Y(x + e, z + e, v), X(x + e, z + e), Y(x + e, z + e, n), X(x, z + e), Y(x, z + e, n)], k[1]); }
    quad([X(x, z), Y(x, z, v), X(x + e, z), Y(x + e, z, v), X(x + e, z + e), Y(x + e, z + e, v), X(x, z + e), Y(x, z + e, v)], k[0]);
  }
  if (g.wire) g.ink();
}

function sEnd(g, t, S) {                       // lock-up, then the dot rolls back to the start
  const { L, c } = g, s = S.name, bye = inn(sg(t, 3.75, 4.45)), size = fit(s + '.', 900, S.hw * 1.6, S.hh * .62), tot = (nameW(s, 900) + .32) * size;
  g.bg(L.b);
  c.save(); c.translate(0, bye * S.hh * 2.4);
  for (let i = 0; i < 5; i++) { const q = spr((t - .1 - i * .07) * 1.1), R = Math.max(S.hw, S.hh) * (1.02 - i * .17); g.circ(0, S.hh * 1.02 + (1 - q) * R * 1.3, R, [L.c, L.a, L.d, L.ink, L.paper][i]); }
  for (let i = 0; i < 30; i++) {
    const p = (t - .75) * 1.0; if (p < 0) break; const a = -Math.PI * (.06 + .88 * rnd(i)), v = (.7 + .8 * rnd(i + 40)) * S.hh * 1.9, x = Math.cos(a) * v * p * 1.15, y = S.hh * .05 + Math.sin(a) * v * p + S.hh * 1.25 * p * p;
    if (y > S.hh * 1.2) continue; c.save(); c.translate(x, y); c.rotate(p * 7 * (rnd(i + 7) - .5) * 2); c.scale(1, Math.cos(p * 9 + i)); const k = [L.a, L.d, L.c, L.ink, L.paper][i % 5]; i % 3 ? g.rr(-13, -8, 26, 16, i % 2 ? 0 : 8, k) : g.poly([[-13, 11], [13, 11], [0, -13]], k); c.restore();
  }
  let x = -tot / 2; const by = -S.hh * .3;
  [...s].forEach((ch, i) => { const w = charW(ch, 900) - .015, q = spr((t - .5 - i * .045) * 1.4); c.save(); c.translate(x * 1 + w * size / 2, by + size * .36); c.scale(1, Math.max(0, q)); g.txt(ch, 0, -size * .36, size, 900, L.ink); c.restore(); x += w * size; });
  const dq = sg(t, .9, 1.4), dr = size * .1, bounce = Math.abs(Math.cos(sg(t, 1.4, 2.4) * Math.PI * 2.5)) * (1 - sg(t, 1.4, 2.4)) * size * .3;
  g.ball(x + dr * 1.5, mix(-S.hh * 1.5, by + size * .36 - dr, dq * dq) - (dq === 1 ? bounce : 0), dr, L.a);
  const m = out(sg(t, 1.5, 2.1)), cs = Math.min(40, S.hw * .075);
  c.save(); c.beginPath(); c.rect(-S.hw, by + size * .5, S.hw * 2, cs * 1.7); c.clip(); probe.font = `600 100px ${BODY}`; const pw = probe.measureText(KINDS[S.kind].end).width / 100 * cs + cs * 1.4; g.rr(-pw / 2, by + size * .5 + (1 - m) * cs * 2, pw, cs * 1.66, cs, L.paper); g.txt(KINDS[S.kind].end, 0, by + size * .5 + cs * .85 + (1 - m) * cs * 2, cs, 600, L.ink, 'center', BODY); c.restore();
  c.restore();
}

/* the cut: start time, scene, and the shape each scene enters through */
const CUT = [
  [0, sDot], [2.5, sName, 'dot'], [6.625, sProduct, 'door'], [11.625, sType, 'slats'], [14.625, sBars, 'diamond'], [19.5, sEnd, 'dot']
];
const SCENES = ['A dot walks in', 'Your name arrives', 'The product comes apart', 'A wall of type', 'A city spells it', 'The sign-off'];

function gate(g, kind, k, S) {
  const { c } = g, D = Math.hypot(S.hw, S.hh); c.beginPath();
  if (kind === 'dot') c.arc(0, Math.min(150, S.hh * .5), inn(k) * D * 1.6 + 1, 0, TAU);
  if (kind === 'door') { const h = S.hh * io(k) + 1; c.rect(-S.hw, -h, S.hw * 2, h * 2); }
  if (kind === 'slats') { const n = 9, w = S.hw * 2 / n; for (let i = 0; i < n; i++) { const q = io(cl(k * 1.7 - i * .08)); if (q > 0) c.rect(-S.hw + i * w, i % 2 ? -S.hh : S.hh - S.hh * 2 * q, w + 1, S.hh * 2 * q); } }
  if (kind === 'diamond') { const r = inn(k) * D * 1.7 + 1, a = k * 1.2; for (let i = 0; i < 4; i++) { const q = a + i * TAU / 4; i ? c.lineTo(Math.cos(q) * r, Math.sin(q) * r) : c.moveTo(Math.cos(q) * r, Math.sin(q) * r); } c.closePath(); }
}

function setup(ctx, W, H, o) {
  const u = Math.min(W / 1200, H / 675);
  return { S: { name: o.name || 'Aiez', kind: o.kind || 'app', hw: W / 2 / u, hh: H / 2 / u, ground: o.ground }, u, g: pen(ctx, W, H, o.look, o.wire) };
}
function film(ctx, W, H, T, o) {
  const { S, u, g } = setup(ctx, W, H, o); T = ((T % LEN) + LEN) % LEN;
  let i = CUT.length - 1; while (i && T < CUT[i][0]) i--;
  const blendIn = .55, inside = i && T < CUT[i][0] + blendIn;
  ctx.save(); ctx.setTransform(u, 0, 0, u, W / 2, H / 2);
  if (inside) {
    ctx.save(); CUT[i - 1][1](g, T - CUT[i - 1][0], S); ctx.restore();
    gate(g, CUT[i][2], (T - CUT[i][0]) / blendIn, S); if (g.wire) g.ink(); ctx.clip();
  }
  CUT[i][1](g, T - CUT[i][0], S);
  ctx.restore(); return i;
}
function bars(ctx, W, H, t, o, touch) {
  const { S, u, g } = setup(ctx, W, H, o); ctx.save(); ctx.setTransform(u, 0, 0, u, W / 2, H / 2); sBars(g, t, S, touch); ctx.restore();
}

/* the score: written in code too, locked to the same clock (120 beats a minute) */
const score = {
  ac: null, next: 0, on: false,
  start(T) {
    this.ac ||= new (window.AudioContext || window.webkitAudioContext)(); this.ac.resume();
    if (!this.bus) {
      const ac = this.ac; this.bus = ac.createGain(); const cp = ac.createDynamicsCompressor(); this.bus.connect(cp).connect(ac.destination); this.bus.gain.value = 0;
      const n = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
    }
    this.bus.gain.setTargetAtTime(.5, this.ac.currentTime, .03); this.on = true; this.seek(T);
  },
  stop() { this.on = false; this.bus?.gain.setTargetAtTime(0, this.ac.currentTime, .03); },
  seek(T) { this.next = Math.ceil(T * 8 - 1e-6); },
  tone(at, f, f2, len, vol, type = 'sine') { const ac = this.ac, o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f2, at + len); a.gain.setValueAtTime(0, at); a.gain.linearRampToValueAtTime(vol, at + .005); a.gain.exponentialRampToValueAtTime(.0008, at + len); o.connect(a).connect(this.bus); o.start(at); o.stop(at + len + .02); },
  hiss(at, len, vol, hz, type = 'highpass') { const ac = this.ac, s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = this.noise; f.type = type; f.frequency.value = hz; a.gain.setValueAtTime(vol, at); a.gain.exponentialRampToValueAtTime(.0008, at + len); s.connect(f).connect(a).connect(this.bus); s.start(at, Math.random() * .5); s.stop(at + len + .02); },
  tick(T) {
    if (!this.on) return; if (this.next / 8 - T > 1) this.next -= LEN * 8;
    while (this.next / 8 < T + .14) { this.step(((this.next % (LEN * 8)) + LEN * 8) % (LEN * 8), this.ac.currentTime + Math.max(0, this.next / 8 - T)); this.next++; }
  },
  step(n, at) {
    const T = n / 8, bar = Math.floor(T / 2), root = [55, 55, 65.4, 73.4][Math.floor(bar / 2) % 4], hz = s => root * 4 * 2 ** (s / 12);
    if (T === .5 || T === 1 || T === 1.5) { this.tone(at, 180 + T * 90, 70, .22, .7); this.tone(at, hz([0, 7, 12][T * 2 - 1]), hz([0, 7, 12][T * 2 - 1]), .5, .22, 'triangle'); }
    if (T === 2.5 || T === 6.625 || T === 11.625 || T === 14.625 || T === 19.5) { this.tone(at, 150, 32, .9, .95); this.hiss(at, 1.1, .22, 3500); }
    if (T >= 3 && T < 23) {
      if (n % 4 === 0) this.tone(at, 150, 42, .24, .8);
      if (n % 4 === 2) this.hiss(at, .06, .13, 7500);
      if (n % 8 === 4) this.hiss(at, .16, .2, 1800, 'bandpass');
      if ([0, 3, 6, 10, 12].includes(n % 16)) this.tone(at, root, root, .2, .34, 'sawtooth');
      const p = [0, 3, 7, 10, 12, 10, 7, 3][n % 8]; if (T >= 6.6 && n % 2 === (T > 14.6 ? 0 : bar % 2)) this.tone(at, hz(p), hz(p), .28, .1, 'square');
    }
    if (T === 23.25) this.tone(at, 700, 120, .7, .2, 'triangle');
  }
};
