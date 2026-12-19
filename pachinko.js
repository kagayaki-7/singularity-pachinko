// Singularity Game pachinko: 100 futures fall through six gates into nine endings.
// The gates (F) map each answer to the game's own answers; the sliders are the model's own dials (World.P in model.js).
{
const ICON = {"shared":"<circle cx=\"12\" cy=\"11\" r=\"4\"/><path d=\"M12 2v3M4.5 5.5l2 2M19.5 5.5l-2 2M2 13h3M19 13h3M3 19h18\"/>","zoo":"<path d=\"M5 21V10a7 7 0 0 1 14 0v11M3 21h18M9 21V4.6M15 21V4.6M12 21V1.5\"/>","merge":"<circle cx=\"9\" cy=\"9\" r=\"5\"/><rect x=\"13\" y=\"13\" width=\"8\" height=\"8\" rx=\"1.5\"/><path d=\"M12.5 12.5l1.5 1.5M17 11v2M17 21v1.5M11.5 17H13M21 17h1.5\"/>","upload":"<path d=\"M7 18a4.5 4.5 0 0 1-.6-8.9A6 6 0 0 1 18 10.5 3.8 3.8 0 0 1 17.5 18\"/><path d=\"M12 21v-9M8.5 15.5L12 12l3.5 3.5\"/>","owners":"<path d=\"M4 21V8h3V5h3v3h4V5h3v3h3v13zM10 21v-5a2 2 0 0 1 4 0v5\"/>","left":"<path d=\"M12 3v14M6 12l6 6 6-6M4 21h16\"/>","orwell":"<path d=\"M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\" fill=\"currentColor\"/>","cat":"<circle cx=\"8\" cy=\"16\" r=\"4.5\" fill=\"currentColor\"/><path d=\"M12 12l8-8M14 15l7-5M9 10l5-7\"/>","doom":"<path d=\"M5 11a7 7 0 1 1 14 0v4l-2 1v3H7v-3l-2-1z\"/><circle cx=\"9.3\" cy=\"11\" r=\"1.6\" fill=\"currentColor\"/><circle cx=\"14.7\" cy=\"11\" r=\"1.6\" fill=\"currentColor\"/><path d=\"M10.5 19v-2M13.5 19v-2\"/>"};
const T = ['2027','2027.5','2027.75','2028','2028.5','2028.75','2029','2029.5','2029.75','2030','2030.5','2030.75','2031','2031.5','2031.75','2032','2032.5'];
const BASE = {'2027':'pace','2027.5':'license','2027.75':'dnascreen','2028':'pass','2028.5':'hold','2028.75':'rights','2029':'curb','2029.5':'liable','2029.75':'wbuild','2030':'human','2030.5':'pass','2030.75':'loyal','2031':'social','2031.5':'defend','2031.75':'rfree','2032':'mchoice','2032.5':'pass'};
const NAME = {shared:'Utopia',zoo:'Zoo',merge:'The merge',upload:'Pantheon',owners:'Technofeudalism',left:'Underclass',orwell:'Orwell',cat:'Catastrophe',doom:'Doom'};
const BINS = ['doom','cat','orwell','left','owners','zoo','merge','upload','shared'];
const CX = 540, DW = 340, DH = 120, LX = 190, RX = 890, BW = 300, BH = 108;
// the gates; each answer either keeps the futures on the trunk (down) or opens a side road to an ending, and maps to the game's own answers
const F = [
 { id: 'brakes', y: 500, q: 'Keep brakes on the race with China?', o: [
   { k: 'on', lab: 'Brakes on', pos: 'down', pl: {} },
   { k: 'off', lab: 'No brakes', pos: 'left', end: 'doom', pl: { '2027': 'accel', '2028': 'dominate', '2029.5': 'shield', '2028.75': 'deny' } }] },
 { id: 'labs', y: 705, q: 'Keep the best AI with checked labs?', o: [
   { k: 'on', lab: 'Checked labs', pos: 'down', pl: {} },
   { k: 'off', lab: 'Anyone runs it', pos: 'right', end: 'cat', pl: { '2028.5': 'open' } }] },
 { id: 'bio', y: 890, q: 'Are there biological safeguards?', o: [
   { k: 'on', lab: 'Screen DNA orders', pos: 'down', pl: {} },
   { k: 'off', lab: 'Open science', pos: 'right', end: 'cat', pl: { '2027.75': 'bioopen' } }] },
 { id: 'charge', y: 1100, q: 'Who is in charge?', o: [
   { k: 'on', lab: 'People', pos: 'down', pl: {} },
   { k: 'ai', lab: 'AI', pos: 'left', end: 'zoo', pl: { '2030': 'handover' } },
   { k: 'state', lab: 'Surveillance state', pos: 'right', end: 'orwell', pl: { '2029': 'race', '2031.5': 'surveil' } }] },
 { id: 'jobs', y: 1315, q: 'The jobs go. How do people get paid?', o: [
   { k: 'on', lab: 'Checks + a public share', pos: 'down', pl: {} },
   { k: 'work', lab: 'Only if they work', pos: 'left', end: 'left', pl: { '2031': 'workreq' } },
   { k: 'ubi', lab: 'Checks, no share', pos: 'right', end: 'owners', pl: { '2031': 'ubi' } }] },
 { id: 'become', y: 1530, q: 'What do people become?', o: [
   { k: 'on', lab: 'Stay human', pos: 'down', pl: {} },
   { k: 'merge', lab: 'Merge with AI', pos: 'left', end: 'merge', pl: { '2032': 'merge' } },
   { k: 'upload', lab: 'Upload', pos: 'right', end: 'upload', pl: { '2032.5': 'upload' } }] }];
const BIN = { doom: [LX, 552], cat: [RX, 942], zoo: [LX, 1152], orwell: [RX, 1152], left: [LX, 1367], owners: [RX, 1367], merge: [LX, 1582], upload: [RX, 1582] };
const GIST = { doom: 'AI takes over', cat: 'Pandemic or war', zoo: 'Fed, comfy, powerless', orwell: 'Watched, ruled from above', left: 'No work, so no pay', owners: 'AI owners hold everything', merge: 'Brains wired to AI', upload: 'Minds run as software', shared: 'Abundance, people still in charge' };
const st = {}; for (const f of F) st[f.id] = 'on';
const NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('b');
const el = (n, a, p, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; (p || svg).appendChild(e); return e; };
const opt = f => f.o.find(x => x.k === st[f.id]);
const exitOf = k => { if (k === 'shared') return null; if (k === 'cat') return st.labs === 'off' && st.bio === 'on' ? F[1] : F[2]; return F.find(f => f.o.some(o => o.end === k)); };
const sideX = (f, k) => f.o.find(o => o.end === k).pos === 'left' ? LX : RX;
function wrap(s, n) { const out = []; let cur = ''; for (const x of s.split(' ')) { if (cur && (cur + ' ' + x).length > n) { out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); } return out.concat(cur); }
// static layer
el('rect', { width: 1080, height: 1920, fill: 'var(--paper)' });
el('text', { class: 't1', x: 44, y: 70 }, null, 'Where 100 futures land');
el('text', { class: 't2', x: 44, y: 110 }, null, 'Each ball is one future in the Singularity Game. Flip a gate, send them another way.');
const cap = el('text', { class: 'cap', x: CX, y: 160 }, null, '');
const roads = el('g', {}), pegs = el('g', {}), bins = el('g', {}), gates = el('g', {}), ballG = el('g', {}), signs = el('g', {}), pills = el('g', {});
svg.appendChild(signs); svg.appendChild(ballG); svg.appendChild(pills);
const road = (d, w, c, g, extra) => el('path', Object.assign({ d, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, extra || {}), g || roads);
// trunk from the funnel to the Utopia bin
road(`M${CX} 204V1650`, 68, 'var(--road)');
el('path', { d: `M${CX - 40} 176h80l-22 26h-36z`, fill: 'var(--ink)' });
for (let y = 214; y < 1640; y += 26) { const s = (Math.round(y / 26) % 2) ? -1 : 1; el('circle', { cx: CX + s * 13, cy: y, r: 3.2, fill: 'var(--peg)' }, pegs); }
// the fixed top gate
const G0 = 350;
// a gate: a sign over the track on two posts
const SX0 = 346, SX1 = 500;
function signAt(y, q) { const ls = wrap(q, 14), b = y - 46, h = ls.length * 23 + 18, t = b - h;
  el('rect', { x: SX0, y: t, width: SX1 - SX0, height: h, rx: 9, fill: 'var(--paper)', stroke: 'var(--ink)', 'stroke-width': 3 }, signs);
  el('path', { d: `M${SX1 - 28} ${b}L${SX1 + 1} ${b + 12}L${SX1 - 10} ${b}`, fill: 'var(--paper)', stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linejoin': 'round' }, signs);
  el('path', { d: `M${SX1 - 25.5} ${b}H${SX1 - 12}`, stroke: 'var(--paper)', 'stroke-width': 4.5 }, signs);
  ls.forEach((ln, j) => el('text', { class: 'sgn', x: (SX0 + SX1) / 2, y: t + 29 + j * 23 }, signs, ln)); }
// a barrier arm at the mouth of a lane: raised when the lane is open, lowered (with a gap a few futures slip through) when closed
const ARMS = {};
function leaf(px, py, ux, uy, L, col, open) { const g = el('g', { class: 'arm', transform: `translate(${px},${py})` }, gates), r = el('g', {}, g), vx = -uy, vy = ux, n = Math.floor((L - 4) / 12);
  // a gate leaf drawn closed across the lane: two rails and pickets (a few futures slip between the pickets)
  let d = `M${vx * -8} ${vy * -8}L${ux * L + vx * -8} ${uy * L + vy * -8}M${vx * 8} ${vy * 8}L${ux * L + vx * 8} ${uy * L + vy * 8}`;
  for (let i = 0; i < n; i++) { const t = 10 + i * 12; d += `M${ux * t + vx * -14} ${uy * t + vy * -14}L${ux * t + vx * 14} ${uy * t + vy * 14}`; }
  el('path', { d, stroke: 'var(--paper)', 'stroke-width': 10, 'stroke-linecap': 'round' }, r); el('path', { d, stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round' }, r);
  el('rect', { x: -10, y: -10, width: 20, height: 20, rx: 4, fill: 'var(--ink)' }, g);
  return { g, set: o => { r.style.transform = `rotate(${o ? open : 0}deg)`; } }; }
function armAt(pos, y, col) { return leaf(pos === 'left' ? CX - 84 : CX + 84, y - 24, 0, 1, 48, col, pos === 'left' ? 90 : -90); }
road(`M${CX + 34} ${G0}H${RX - BW / 2 + 8}`, 3, 'var(--mid)', gates, { 'stroke-dasharray': '8 7' });
el('text', { class: 'gl', x: (CX + 80 + RX - BW / 2) / 2, y: G0 - 12, 'text-anchor': 'middle' }, gates, 'no');
signAt(G0, 'Will there be practical limits to intelligence?');
armAt('right', G0, 'var(--mid)').set(false);
el('rect', { x: RX - BW / 2 + 10, y: G0 - 48, width: BW - 10, height: 96, rx: 14, fill: 'none', stroke: 'var(--mid)', 'stroke-width': 2.5, 'stroke-dasharray': '8 7' }, gates);
el('text', { class: 'en', x: RX - BW / 2 + 28, y: G0 - 10, style: 'fill:var(--mid)' }, gates, 'Runaway intelligence');
el('text', { class: 'es', x: RX - BW / 2 + 28, y: G0 + 18 }, gates, 'Not our bet: what pays off is');
el('text', { class: 'es', x: RX - BW / 2 + 28, y: G0 + 38 }, gates, 'human-shaped, and tops out');
const g0lab = el('text', { class: 'gl', x: CX + 48, y: G0 + 76 }, gates, 'yes, mid-2031, human-shaped');
// bins
const B = {};
function bin(k, x, y, w, h) { const g = el('g', {}, bins);
  const r = el('rect', { x: x - w / 2, y, width: w, height: h, rx: 14, fill: `var(--${k})`, 'fill-opacity': .1, stroke: `var(--${k})`, 'stroke-width': 3 }, g);
  const ic = el('g', { transform: `translate(${x - w / 2 + 14},${y + 10}) scale(1.4)`, fill: 'none', stroke: `var(--${k})`, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); ic.innerHTML = ICON[k];
  el('text', { class: 'en', x: x - w / 2 + 58, y: y + 33, style: `fill:var(--${k})` + (NAME[k].length > 12 ? ';font-size:21px' : '') }, g, NAME[k]);
  const c = el('text', { class: 'ec', x: x + w / 2 - 16, y: y + 33, style: `fill:var(--${k})` }, g, '0');
  const sub = el('text', { class: 'es', x: x - w / 2 + 58, y: y + 56 }, g, GIST[k]);
  B[k] = { x, y, w, h, c, g, n: 0, per: Math.floor((w - 20) / 11) }; }
for (const k in BIN) bin(k, BIN[k][0], BIN[k][1], BW, BH);
bin('shared', CX, 1660, 380, 150);
// gates and their side roads
const sideRoads = {};
for (const f of F) {
  for (const o of f.o) { if (o.pos === 'down') continue; const sx = o.pos === 'left' ? CX - DW / 2 : CX + DW / 2, bx = o.pos === 'left' ? LX : RX, by = BIN[o.end][1];
    sideRoads[f.id + o.k] = road(`M${CX} ${f.y}H${bx}V${by - 2}`, 48, 'var(--road)'); }
  signAt(f.y, f.q);
  for (const o of f.o) { if (o.pos === 'down') continue; const a = armAt(o.pos, f.y, `var(--${o.end})`); ARMS[f.id + o.k] = a; a.g.addEventListener('click', () => { tour = false; st[f.id] = st[f.id] === o.k ? 'on' : o.k; drop(); }); } }
function drawPills() { pills.textContent = '';
  for (const f of F) for (const o of f.o) { const on = st[f.id] === o.k, off = on && o.k !== 'on', ls = o.pos === 'down' ? wrap(o.lab, 13) : [o.lab], w = Math.max(...ls.map(l => l.length)) * (ls.length > 1 ? 10.2 : 10.6) + 30, h = ls.length > 1 ? 60 : 36;
    let x, y; if (o.pos === 'down') { x = CX + 42 + w / 2; y = f.y + 26 + h / 2; } else { x = o.pos === 'left' ? Math.min((CX - DW / 2 + LX) / 2 - 8, 336 - w / 2) : (CX + DW / 2 + RX) / 2 + 8; y = f.y - 32; x = Math.max(w / 2 + 12, Math.min(1068 - w / 2, x)); }
    if (ARMS[f.id + o.k]) ARMS[f.id + o.k].set(on);
    if (o.end) sideRoads[f.id + o.k].setAttribute('stroke', off ? `var(--${o.end})` : 'var(--road)'), sideRoads[f.id + o.k].setAttribute('stroke-opacity', off ? .35 : 1);
    const g = el('g', { class: 'pl' + (on ? ' on' : '') + (off ? ' off' : ''), tabindex: 0, role: 'button', 'aria-pressed': on, 'aria-label': f.q + ' ' + o.lab, style: o.end ? `--c:var(--${o.end})` : '' }, pills);
    el('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 18 }, g); ls.forEach((ln, j) => el('text', { x, y: y + 7 + (j - (ls.length - 1) / 2) * 23, 'text-anchor': 'middle' }, g, ln));
    const go = () => { tour = false; st[f.id] = on && off ? 'on' : o.k; drop(); };
    g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); } }
el('text', { class: 'ft', x: 44, y: 1856 }, null, 'One ball = one of 100 futures in the game\u2019s model (300 runs to 2045, per 100). A few slip through a closed gate.');
const ft2 = el('text', { class: 'ft', x: 44, y: 1884 }, null, '');
// model
const plan = () => { const pl = Object.assign({}, BASE); for (const f of F) Object.assign(pl, opt(f).pl); return pl; };
const h100 = c => { const raw = {}, fl = {}; let s = 0; for (const k of BINS) { raw[k] = (c[k] || 0) / 3; fl[k] = Math.floor(raw[k]); s += fl[k]; } BINS.slice().sort((a, b) => (raw[b] - fl[b]) - (raw[a] - fl[a])).slice(0, 100 - s).forEach(k => fl[k]++); return fl; };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
let balls = [], t0 = 0, raf = 0, tour = false, counts = null, capText = null;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, GAP = 34, SPD = 1.05;
function pathFor(k, o, ph) { const f = exitOf(k), endY = f ? f.y : 1660, pts = [];
  const shut = F.filter(g => g.y < endY && st[g.id] !== 'on');
  for (let y = 196; y <= endY; y += 6) { let x = CX + o + 9 * Math.sin(y / 26 * Math.PI + ph) * Math.min(1, (y - 196) / 40);
    for (const g of shut) { const d = y - (g.y + 40);  }
    pts.push([x, y]); }
  if (f) { const bx = sideX(f, k), by = BIN[k][1], ax = bx < CX ? CX - 68 : CX + 68, cl = opt(f).end !== k; pts.push([CX + o * .3, f.y]); const n = Math.ceil(Math.abs(bx - CX) / 8);
    for (let i = 1; i <= n; i++) { const x = CX + (bx - CX) * i / n, w = 0; pts.push([x, f.y + o * .3 * (1 - w) + 8 * w]); } for (let y = f.y + 10; y <= by + 4; y += 10) pts.push([bx + o * .3, y]); }
  return pts; }
var drop = function () { cancelAnimationFrame(raf); ballG.textContent = ''; drawPills();
  counts = h100(window.GameModel.run(plan(), T)); seed = 7;
  const L = BINS.slice().sort((a, b) => counts[b] - counts[a])[0];
  cap.textContent = capText || `Most likely: ${NAME[L]}, ${counts[L]} of 100`; cap.style.fill = `var(--${L})`;
  for (const k of BINS) { B[k].n = 0; B[k].c.textContent = '0'; B[k].g.style.opacity = counts[k] ? 1 : .4; }
  const ks = []; for (const k of BINS) for (let n = 0; n < counts[k]; n++) ks.push(k); for (let j = ks.length - 1; j > 0; j--) { const m = Math.floor(rnd() * (j + 1)); [ks[j], ks[m]] = [ks[m], ks[j]]; }
  balls = ks.map((k, n) => { const o = (rnd() - .5) * 30, pts = pathFor(k, o, rnd() * 6.28), Ls = [0]; for (let q = 1; q < pts.length; q++) Ls.push(Ls[q - 1] + Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]));
    const f = exitOf(k), exL = f ? Ls[pts.findIndex(p => p[1] >= f.y)] : Ls[Ls.length - 1] - 80;
    return { k, pts, L: Ls, exL, c: el('circle', { r: 6.5, cx: CX, cy: 190, fill: 'var(--grey)', opacity: 0 }, ballG), start: n * GAP, spd: SPD * (.9 + rnd() * .2), done: false }; });
  if (reduce) { for (const b of balls) land(b); return; } t0 = performance.now(); raf = requestAnimationFrame(step); };
function land(b) { b.done = true; const bn = B[b.k], s = bn.n++, row = Math.floor(s / bn.per), col = s % bn.per;
  b.c.setAttribute('cx', bn.x - (bn.per - 1) * 5.5 + col * 11); b.c.setAttribute('cy', bn.y + bn.h - 12 - row * 11); b.c.setAttribute('fill', `var(--${b.k})`); b.c.setAttribute('r', 5.3); b.c.setAttribute('opacity', 1); bn.c.textContent = bn.n; }
function step(ts) { const t = ts - t0; let live = 0;
  for (const b of balls) { if (b.done) continue; live++; const d = (t - b.start) * b.spd; if (d < 0) continue; const end = b.L[b.L.length - 1];
    if (d >= end) { land(b); continue; }
    let q = 1; while (b.L[q] < d) q++; const a = b.pts[q - 1], c = b.pts[q], f = (d - b.L[q - 1]) / ((b.L[q] - b.L[q - 1]) || 1);
    b.c.setAttribute('cx', a[0] + (c[0] - a[0]) * f); b.c.setAttribute('cy', a[1] + (c[1] - a[1]) * f); b.c.setAttribute('opacity', 1);
    if (d >= b.exL && !b.col) { b.col = 1; b.c.setAttribute('fill', `var(--${b.k})`); } }
  if (live) raf = requestAnimationFrame(step); else if (tour) setTimeout(nextTour, 1800); }
// the tour: flip gates one after another, as in the video
const TOUR = [['All gates on', {}], ['No brakes on the race', { brakes: 'off' }], ['No brakes, and anyone runs it', { brakes: 'off', labs: 'off' }], ['No brakes, anyone, open science', { brakes: 'off', labs: 'off', bio: 'off' }],
  ['AI is handed the keys', { charge: 'ai' }], ['A surveillance state', { charge: 'state' }], ['Paid only if they work', { jobs: 'work' }], ['Checks, but no share', { jobs: 'ubi' }], ['People merge with AI', { become: 'merge' }], ['Minds upload', { become: 'upload' }], ['All gates on', {}]];
let ti = 0;
function setTour(i) { for (const f of F) st[f.id] = 'on'; Object.assign(st, TOUR[i][1]); drop(); const L = BINS.slice().sort((a, b) => counts[b] - counts[a])[0], fl = BINS.filter(k => k !== 'shared' && Object.values(TOUR[i][1]).length && F.some(f => opt(f).end === k));
  const k = fl.length ? fl.sort((a, b) => counts[b] - counts[a])[0] : L; cap.textContent = `${TOUR[i][0]}: ${NAME[k]} ${counts[k]} of 100`; cap.style.fill = `var(--${k})`; }
function nextTour() { if (!tour) return; ti = (ti + 1) % TOUR.length; setTour(ti); }
window.Board = { setTour, TOUR, st, drop };
document.getElementById('again').onclick = () => { tour = false; drop(); };
document.getElementById('reset').onclick = () => { tour = false; for (const f of F) st[f.id] = 'on'; drop(); };
document.getElementById('tour').onclick = () => { tour = true; ti = 0; setTour(0); };
// ---- your assumptions: the game model's own dials, with its ranges and its notes on sources ----
const AK = [['How smart, how fast', ['limitYear', 'kPost', 'econDouble', 'robotDouble', 'keepPhys']], ['How dangerous', ['pControl', 'pOrwell', 'misuse', 'lag']]];
const PD = {}; for (const r of window.World.P) PD[r[0]] = r;
const bel = {}, sls = document.getElementById('sls'), inputs = {};
const when = y => { const f = y - Math.floor(y); return (f < .2 ? 'start of ' : f < .45 ? 'early ' : f < .7 ? 'mid-' : 'late ') + Math.floor(y); };
const fmt = (k, v) => { const r = PD[k]; if (k === 'limitYear') return when(v); if (r[7] === 'year') return String(v); if (r[7] === '%') return v + '%'; if (r[7] === 'years') return v + ' yrs'; if (r[7] === 'months') return v + ' mo'; if (r[7] === '% a year') return v + '%/yr'; if (r[7] === 'share of gap closed a year') return Math.round(v * 100) + '%/yr'; return v + ' ' + r[7]; };
const firstSentence = t => { const m = t.match(/^.*?[.!?](\s|$)/); return m ? m[0].trim() : t; };
for (const [h, ks] of AK) { const hd = document.createElement('h3'); hd.textContent = h; sls.appendChild(hd);
  for (const k of ks) { const r = PD[k], d = document.createElement('div'); d.className = 'sl';
    const lb = document.createElement('label'), sp = document.createElement('span'), out = document.createElement('output'), inp = document.createElement('input');
    sp.textContent = k === 'limitYear' ? 'Practical limit: more intelligence stops paying off' : r[6]; lb.htmlFor = inp.id = 'a-' + k; lb.append(sp, out);
    Object.assign(inp, { type: 'range', min: r[2], max: r[3], step: r[4], value: r[1] }); const note = document.createElement('p'); note.textContent = firstSentence(r[8] || ''); note.title = r[8] || '';
    const show = () => { const v = +inp.value; out.textContent = fmt(k, v); out.classList.toggle('chg', v !== r[1]); };
    inp.addEventListener('input', show); inp.addEventListener('change', () => { const v = +inp.value; if (v === r[1]) delete bel[k]; else bel[k] = v; apply(); });
    d.append(lb, inp, note); sls.appendChild(d); inputs[k] = { inp, show }; show(); } }
function apply(noHash) { window.GameModel.setBel(Object.assign({}, bel)); const ly = bel.limitYear || PD.limitYear[1];
  g0lab.textContent = `yes, ${when(ly)}, human-shaped`; ft2.textContent = Object.keys(bel).length ? 'Your assumptions, the game\u2019s model. Play it: kagayaki-7.github.io/singularity-game   @kagayakikiki' : 'Practical limit from our chart series, Autocomplete to the Limit. Play it: kagayaki-7.github.io/singularity-game   @kagayakikiki';
  if (!noHash) writeHash(); tour = false; capText = null; drop(); }
function writeHash() { const a = Object.entries(bel).map(([k, v]) => k + ':' + v).join(','), g = F.filter(f => st[f.id] !== 'on').map(f => f.id + ':' + st[f.id]).join(','); const h = (a ? 'a=' + a : '') + (a && g ? '&' : '') + (g ? 'g=' + g : ''); history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); }
function readHash() { const h = new URLSearchParams(location.hash.slice(1));
  for (const x of (h.get('a') || '').split(',').filter(Boolean)) { const [k, v] = x.split(':'); if (PD[k] && inputs[k] && isFinite(+v)) { const r = PD[k], n = Math.min(r[3], Math.max(r[2], +v)); bel[k] = n; inputs[k].inp.value = n; inputs[k].show(); } }
  for (const x of (h.get('g') || '').split(',').filter(Boolean)) { const [id, k] = x.split(':'), f = F.find(f => f.id === id); if (f && f.o.some(o => o.k === k)) st[id] = k; } }
const _drop = drop; drop = function () { _drop(); writeHash(); };
document.getElementById('areset').onclick = () => { for (const k in bel) delete bel[k]; for (const k in inputs) { inputs[k].inp.value = PD[k][1]; inputs[k].show(); } apply(); };
document.getElementById('share').onclick = async () => { writeHash(); const c = document.getElementById('copied'); try { await navigator.clipboard.writeText(location.href); c.textContent = 'Link copied. It keeps your assumptions and gates.'; } catch (e) { c.textContent = 'Copy this link from the address bar.'; } };
if (matchMedia('(max-width:860px)').matches) document.getElementById('det').open = false;
readHash(); apply(true);
}
