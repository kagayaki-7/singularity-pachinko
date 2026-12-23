// Singularity Game pachinko, three.js version.
// 100 futures fall down a pegged chute. At each question a gate (a bar hinged on the wall) swings into the stream
// as far as the odds say, and the futures it catches roll off to that ending. Physics is a small 2D solver below.
// Where to change things: F = the questions and which of the game's answers each stands for; AK = which assumptions get sliders.
(function () {
'use strict';
const ICON = {"shared": "<path d=\"M3 21h18M4 9.5h16L12 3.5zM6 9.5V21M10 9.5V21M14 9.5V21M18 9.5V21\"/>", "zoo": "<path d=\"M3 21h18M4 9.5h16L12 3.5zM5.5 9.5V21M18.5 9.5V21\"/><rect x=\"9\" y=\"12\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M12 12v-2.5M12 18v3M9 15H7.5M15 15h1.5\"/>", "merge": "<circle cx=\"9\" cy=\"9\" r=\"5\"/><rect x=\"13\" y=\"13\" width=\"8\" height=\"8\" rx=\"1.5\"/><path d=\"M12.5 12.5l1.5 1.5M17 11v2M17 21v1.5M11.5 17H13M21 17h1.5\"/>", "upload": "<path d=\"M7 18a4.5 4.5 0 0 1-.6-8.9A6 6 0 0 1 18 10.5 3.8 3.8 0 0 1 17.5 18\"/><path d=\"M12 21v-9M8.5 15.5L12 12l3.5 3.5\"/>", "owners": "<path d=\"M4 21V8h3V5h3v3h4V5h3v3h3v13zM10 21v-5a2 2 0 0 1 4 0v5\"/>", "left": "<path d=\"M12 3v14M6 12l6 6 6-6M4 21h16\"/>", "orwell": "<path d=\"M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\" fill=\"currentColor\"/>", "cat": "<circle cx=\"8\" cy=\"16\" r=\"4.5\" fill=\"currentColor\"/><path d=\"M12 12l8-8M14 15l7-5M9 10l5-7\"/>", "doom": "<path d=\"M5 11a7 7 0 1 1 14 0v4l-2 1v3H7v-3l-2-1z\"/><circle cx=\"9.3\" cy=\"11\" r=\"1.6\" fill=\"currentColor\"/><circle cx=\"14.7\" cy=\"11\" r=\"1.6\" fill=\"currentColor\"/><path d=\"M10.5 19v-2M13.5 19v-2\"/>", "hybrid": "<circle cx=\"7.5\" cy=\"8\" r=\"3\"/><path d=\"M2.5 19.5c0-4.5 2-6.5 5-6.5s5 2 5 6.5\"/><rect x=\"15\" y=\"10\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M18 10V7M18 16v3.5M15 13h-2\"/>"};
const T = ['2027','2027.5','2027.75','2028','2028.5','2028.75','2029','2029.5','2029.75','2030','2030.5','2030.75','2031','2031.5','2031.75','2032','2032.5'];
const BASE = {'2027':'pace','2027.5':'license','2027.75':'dnascreen','2028':'pass','2028.5':'hold','2028.75':'rights','2029':'curb','2029.5':'liable','2029.75':'wbuild','2030':'hybrid','2030.5':'pass','2030.75':'loyal','2031':'social','2031.5':'defend','2031.75':'rfree','2032':'mchoice','2032.5':'pass'};
const NAME = { shared: 'Human government', hybrid: 'AI-human hybrid', zoo: 'AI government', merge: 'The merge', upload: 'Pantheon', owners: 'Technofeudalism', left: 'Underclass', orwell: 'Orwell', cat: 'Catastrophe', doom: 'Doom' };
const GIST = { doom: 'AI takes over', cat: 'Pandemic or war', zoo: 'AI runs the government', hybrid: 'AI does the routine, people decide', orwell: 'Watched, ruled from above', left: 'No work, so no pay', owners: 'AI owners hold everything', merge: 'Brains wired to AI', upload: 'Minds run as software', shared: 'People run the government' };
// ---- Japanese: ?lang=ja (answers and endings use the game's own Japanese) ----
const JA = new URLSearchParams(location.search).get('lang') === 'ja';
if (JA) { Object.assign(NAME, { shared: '人間の政府', hybrid: '人とAIの協働', zoo: 'AI政府', merge: '融合', upload: 'パンテオン', owners: 'テクノ封建制', left: '下層階級', orwell: 'オーウェル', cat: '大惨事', doom: '破滅' });
  Object.assign(GIST, { doom: 'AIが支配する', cat: 'パンデミックか戦争', zoo: 'AIが政府を動かす', hybrid: '日常業務はAI、最終決定は人間', orwell: '監視され、上から支配される', left: '仕事がなく、収入もない', owners: 'AIの所有者がすべてを握る', merge: '脳がAIとつながる', upload: '心がソフトウェアとして動く', shared: '人間が政府を動かす' }); }
const SWJA = { limit: ['知能に実用上の限界はない', '知能に実用上の限界がない'], slow: ['米中がともに減速する', '米国がAI競争に勝つ'], labs: ['超知能を作れるのは研究所だけ', '誰でも超知能を作れる'],
  dna: ['DNAの注文を審査する', '生物学AIが公開のままである'], work: ['UBIに就労を条件づける', 'UBIに就労が条件づけられる'], own: ['UBI＋AIの公的所有', 'UBIだけでAIの公的所有がない'],
  merge: ['仕事で脳チップを求めてよい', '仕事で脳チップを求められる'], upload: ['マインドアップロードに資金を出す', 'マインドアップロードに資金が出る'], surv: ['大規模監視', '大規模監視がある'], human: ['最終決定は人間', '重要なことすべてに人間が署名する'], hybrid: ['人とAIの協働による政府', ''], handover: ['最終決定はAI', '最終決定をAIがする'] };
const TX = JA ? { ft1: '玉1つ＝ゲームのモデルが描く100の未来の1つ（2045年まで300回試行、100あたりで表示）。各ゲートは、その結末の確率の分だけ開く。', ftYou: 'あなたの前提、ゲームのモデル。', ftOurs: '実用上の限界は当シリーズのチャート「Autocomplete to the Limit」より。', play: 'プレイ: ',
    copied: 'リンクをコピーしました。前提とゲートも保存されます。', nocopy: 'アドレスバーからこのリンクをコピーしてください。', base: 'もし知能に実用上の限界があり、日常的な決定はAIが行い、最終決定権は人間が持つとしたら？',
    h3: ['どれだけ賢く、どれだけ速く', 'どれだけ危険か'],
    sl: { limitYear: ['実用上の限界: 知能を増やしても得にならなくなる時期', 'シリーズの基準: 経済的な限界は2031年半ば。'], kPost: ['AGI後の普及の速さ', 'シナリオ上の仮定。'], econDouble: ['経済が倍増する最短期間', 'Davidson（Open Philanthropy、2021年）: 年30％超、約2.5年が爆発的成長の通常の基準。'],
      robotDouble: ['人型ロボットが倍増する期間', '2024〜2026年の実測: ごく小さな母数から年約5倍。'], keepPhys: ['人に頼みたい対面の仕事', '介護、教育、パフォーマンス。'], pControl: ['p(doom): AIが永久に支配する確率', '誰も測ったことがない。'],
      pOrwell: ['p(orwell): 少数の集団がAIで権力を握り続ける確率', '誰も測ったことがない。'], misuse: ['人為的な大惨事が起きる年あたりの確率', '人工パンデミック、サイバー破壊工作、戦争。誰もが研究者並みのAIを使えるようになった年から、防御が追いつくまで。'],
      lag: ['研究所のAIを誰でも動かせるまでの月数', 'Schneier（2026年12月）: オープンモデルは最先端から「ほんの数か月遅れ」。'] } } : null;
const BINS = ['doom', 'cat', 'orwell', 'left', 'owners', 'zoo', 'merge', 'upload', 'shared', 'hybrid'];   // shared (human government) and hybrid share the bottom of the chute
// the questions; each answer keeps the futures in the chute (down) or opens a gate to an ending, and maps to the game's own answers
const F = [
  { id: 'limits', y: 345, q: '', o: [{ k: 'on', lab: '', pos: 'down', pl: {} }, { k: 'off', lab: 'No limits', pos: 'left', end: 'doom', pl: {} }] },
  { id: 'labs', y: 345, q: 'Keep the best AI with checked labs?', o: [
    { k: 'on', lab: 'Checked labs', pos: 'down', pl: {} },
    { k: 'off', lab: 'Anyone runs it', pos: 'right', end: 'cat', pl: { '2028.5': 'open' } }] },
  { id: 'brakes', y: 515, q: 'Keep brakes on the race with China?', o: [
    { k: 'on', lab: 'Brakes on', pos: 'down', pl: {} },
    { k: 'off', lab: 'No brakes', pos: 'left', end: 'doom', pl: { '2027': 'accel', '2028': 'dominate', '2029.5': 'shield', '2028.75': 'deny' } }] },
  { id: 'bio', y: 515, q: 'Are there biological safeguards?', o: [
    { k: 'on', lab: 'Screen DNA orders', pos: 'down', pl: {} },
    { k: 'off', lab: 'Open science', pos: 'right', end: 'cat', pl: { '2027.75': 'bioopen' } }] },
  { id: 'jobs', y: 770, q: 'The jobs go. How do people get paid?', o: [
    { k: 'on', lab: 'Checks + a share', pos: 'down', pl: {} },
    { k: 'work', lab: 'Only if they work', pos: 'left', end: 'left', pl: { '2031': 'workreq' } },
    { k: 'ubi', lab: 'Checks, no share', pos: 'right', end: 'owners', pl: { '2031': 'ubi' } }] },
  { id: 'become', y: 1015, q: 'What do people become?', o: [
    { k: 'on', lab: 'Stay human', pos: 'down', pl: {} },
    { k: 'merge', lab: 'Merge with AI', pos: 'left', end: 'merge', pl: { '2032': 'merge' } },
    { k: 'upload', lab: 'Upload', pos: 'right', end: 'upload', pl: { '2032.5': 'upload' } }] },
  { id: 'charge', y: 1360, q: 'Who makes the final decision?', o: [
    { k: 'ai', lab: 'AI', pos: 'left', end: 'zoo', pl: { '2030': 'handover' } },
    { k: 'state', lab: 'Surveillance state', pos: 'right', end: 'orwell', pl: { '2029': 'race', '2031.5': 'surveil' } }] }];
const lead = () => BINS.slice().sort((a, b) => counts[b] - counts[a])[0];

// ---- board geometry (board units; x right, y down) ----
const BW = 1080, BH = 1860, CX = 540, CW = 110, XL = CX - CW / 2, XR = CX + CW / 2, R = 6.5, LB = 104;
const PITCH = 22 * Math.PI / 180, COSP = Math.cos(PITCH), SINP = Math.sin(PITCH), VH = BH * COSP;
const TOP = 236, END = 1470, TRAYW = 240, OUTL = 50, OUTR = 1030, INL = OUTL + TRAYW, INR = OUTR - TRAYW;
const G0 = 345;   // the fixed top gate: practical limits to intelligence
// one gate per side lane. key = what a future caught here is counted as; tier = which question
const GATES = [];
F.forEach((f, ti) => f.o.forEach(o => { if (o.pos === 'down') return; const s = o.pos === 'left' ? -1 : 1;
  GATES.push({ f, o, tier: ti, s, y: f.y, xw: s < 0 ? XL : XR, end: o.end, key: f.id === 'labs' ? 'catA' : f.id === 'bio' ? 'catB' : f.id === 'limits' ? 'doomA' : f.id === 'brakes' ? 'doomB' : o.end, chute: f.id === 'labs' || f.id === 'limits', reach: 0, cur: 0, n: 0 }); }));
const SEG = [];   // static walls: [ax, ay, bx, by, color key, only-for-gate, not-for-gate, invisible]
const seg = (ax, ay, bx, by, c, o) => SEG.push(Object.assign({ ax, ay, bx, by, c: c || 'ink' }, o || {}));
// hopper and chute walls, with a gap above each gate's hinge
seg(XL - 44, 190, XL, TOP); seg(XR + 44, 190, XR, TOP);
for (const s of [-1, 1]) { const xw = s < 0 ? XL : XR; let y = TOP; for (const g of GATES.filter(g => g.s === s)) { seg(xw, y, xw, g.y - LB); y = g.y; } seg(xw, y, xw, END); }
const UT = { x0: CX - 230, x1: CX + 230, top: END + 130, floor: END + 254 }, FL = { y: UT.top - 10, ye: END + 65 };   // FL: the flipper, hinged on the wedge between the two trays
const BT = { shared: { x0: UT.x0, x1: CX - 20, top: UT.top, floor: UT.floor }, hybrid: { x0: CX + 20, x1: UT.x1, top: UT.top, floor: UT.floor } };
seg(XL, END, XL, FL.ye); seg(XR, END, XR, FL.ye);   // the chute runs on down to the flipper
seg(XL, FL.ye, UT.x0, UT.top, 'shared'); seg(XR, FL.ye, UT.x1, UT.top, 'hybrid');
for (const k of ['shared', 'hybrid']) { const t = BT[k]; seg(t.x0, t.top, t.x0, t.floor, k); seg(t.x1, t.top, t.x1, t.floor, k); seg(t.x0, t.floor, t.x1, t.floor, k); }
seg(CX - 20, UT.top, CX, FL.y); seg(CX, FL.y, CX + 20, UT.top);   // the wedge's roof
const FLIP = { ax: CX, ay: FL.y, bx: XL, by: FL.ye, cur: -1, reach: -1 };   // cur -1: the bar leans left, so the futures roll right (hybrid); +1: to the left (human government)
SEG.push(Object.assign(FLIP, { c: 'ink', flip: 1 }));
for (const g of GATES) { const s = g.s, inn = s < 0 ? INL : INR, out = s < 0 ? OUTL : OUTR, floor = g.y + 158;
  seg(g.xw, g.y - LB, g.xw, g.y, null, { not: g, ghost: 1 });                       // the gap, closed to every future but this gate's
  seg(g.xw, g.y, g.xw - s * CW, g.y - 34, null, { only: g, ghost: 1 });             // a sure catch for this gate's futures
  if (!g.chute && g.key !== 'catB' && g.key !== 'doomB') seg(g.xw + s * 17, g.y - LB - 8, g.xw + s * 17, g.y - 38, g.end);                // a sleeve outside the gap, so what slips through drops onto the ramp
  if (g.chute) { seg(g.xw + s * 30, g.y - LB - 8, g.xw + s * 30, g.key === 'doomA' ? g.y + 40 : F.find(f => f.id === 'bio').y - 15, g.end); continue; }   // a chute down the outside of the wall to the next tray of the same ending
  seg(g.xw, g.y, inn + s * 18, g.y + 62, g.end);
  seg(inn, g.y + 66, inn, floor, g.end); seg(out, g.y + 40, out, floor, g.end); seg(inn, floor, out, floor, g.end);
  g.tray = { x0: Math.min(inn, out), x1: Math.max(inn, out), top: g.y + 62, floor }; }
// pegs: staggered rows in the chute between gates
const PEGS = [];
{ const bands = [[TOP + 22, F[0].y - LB - 14]]; F.forEach((f, i) => bands.push([f.y + 24, (F[i + 1] ? F[i + 1].y - LB : END + 14) - 14]));
  let row = 0; for (const [a, b] of bands) for (let y = a; y <= b; y += 30, row++) { const xs = row % 2 ? [CX - 14, CX + 14] : [CX - 27.5, CX, CX + 27.5]; for (const x of xs) PEGS.push([x, y]); } }
const PR = 4;

// ---- page ----
const $ = id => document.getElementById(id), stage = $('stage'), ov = $('ov'), cap = $('cap');
stage.style.aspectRatio = `${BW} / ${VH}`; ov.style.width = BW + 'px'; ov.style.height = VH + 'px';
const h = (tag, cls, txt, par) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; (par || ov).appendChild(e); return e; };
const at = (e, x, y, w) => { e.style.left = x + 'px'; e.style.top = (y * COSP) + 'px'; if (w) e.style.width = w + 'px'; return e; };
let tour = false, counts = null;
// ---- switches: one on/off switch beside each gate. on = the policy holds; a gate opens when its switch leaves its default ----
const NOLIM = 50;   // "no practical intelligence limit": the model has no switch for it, so it stands in as takeover odds of NOLIM %
const SW = [   // id, label, default, gate (question id + answer), side, y, title phrase when it leaves its default, ending
  ['limit', 'No practical intelligence limit', false, 'limitsoff', -1, G0, 'there is no practical limit to intelligence', 'doom'],
  ['slow', 'U.S. and China both slow down', true, 'brakesoff', -1, 500, 'the U.S. wins the AI race', 'doom'],
  ['labs', 'Only labs can build superintelligence', true, 'labsoff', 1, 705, 'anyone can build superintelligence', 'cat'],
  ['dna', 'Screen DNA orders', true, 'biooff', 1, 890, 'biology AI is kept open', 'cat'],
  ['work', 'Require work for UBI', false, 'jobswork', -1, 1100, 'UBI requires work', 'left'],
  ['own', 'UBI + public ownership of AI', true, 'jobsubi', 1, 1100, 'UBI comes with no public ownership', 'owners'],
  ['merge', 'Jobs can require brain chips', false, 'becomemerge', -1, 1315, 'jobs can require brain chips', 'merge'],
  ['upload', 'Fund mind uploads', false, 'becomeupload', 1, 1315, 'mind uploads are funded', 'upload'],
  ['surv', 'Mass surveillance', false, 'chargestate', 1, 1530, 'there is mass surveillance', 'orwell']];
// "Who makes the final decision?" has three answers, so it is three buttons and exactly one is on (the game's answer keys; hybrid is the game's recommended answer)
const SAY = [['human', 'Humans make the final decision', 'a person signs off on everything that matters', 'shared'], ['hybrid', 'AI-human hybrid government', '', 'hybrid'], ['handover', 'AI makes the final decision', 'AI makes the final decision', 'zoo']], SAYDEF = 'hybrid';
if (JA) for (const r of SAY) { r[1] = SWJA[r[0]][0]; r[2] = SWJA[r[0]][1]; }
if (JA) for (const r of SW) { r[1] = SWJA[r[0]][0]; r[6] = SWJA[r[0]][1]; }
for (const r of SW) if (r[3]) r[5] = F.find(f => r[3].startsWith(f.id)).y;   // each switch sits by its own gate
const sw = { say: SAYDEF }; for (const r of SW) sw[r[0]] = r[2];
const swEl = {}, plaques = {};
for (const [id, lab, def, gk, side, y, , end] of SW) { const b = h('button', 'tg' + (side < 0 ? ' l' : ''), null, ov); b.type = 'button'; b.setAttribute('role', 'switch'); b.style.setProperty('--c', `var(--${end})`);
  if (side < 0) { b.style.right = (BW - (id === 'slow' ? 420 : 440)) + 'px'; b.style.top = ((y - 50) * COSP) + 'px'; } else at(b, 640, y - 50);
  h('span', null, lab, b); b.onclick = () => { tour = false; sw[id] = !sw[id]; drop(); }; swEl[id] = b; }
const sayEl = {}, SAYY = F.find(f => f.id === 'charge').y;
SAY.forEach(([k, lab, , end], i) => { const b = h('button', 'tg l', null, ov); b.type = 'button'; b.setAttribute('role', 'radio'); b.style.setProperty('--c', `var(--${end})`);
  b.style.right = (BW - 440) + 'px'; b.style.top = ((SAYY - 138 + i * 46) * COSP) + 'px';
  h('span', null, lab, b); b.onclick = () => { tour = false; sw.say = k; drop(); }; sayEl[k] = b; });
// every gate bar is a button too: tap the gate itself to flip its switch
const hit = (xw, sd, y, lab, fn) => { const b = at(h('button', 'hit'), sd < 0 ? xw - 44 : xw - 34, y - LB - 6, 78); b.type = 'button'; b.tabIndex = -1; b.style.height = ((LB + 18) * COSP) + 'px'; b.setAttribute('aria-label', lab); b.onclick = fn; };
for (const g of GATES) { const r = SW.find(r => r[3] === g.f.id + g.o.k); if (r) hit(g.xw, g.s, g.y, r[1], () => swEl[r[0]].click()); }
hit(GATES.find(g => g.end === 'zoo').xw, -1, SAYY, SAY[2][1], () => sayEl[sw.say === 'handover' ? SAYDEF : 'handover'].click());   // the AI gate
{ const b = at(h('button', 'hit'), CX - 60, FL.ye - 12, 120); b.type = 'button'; b.tabIndex = -1; b.style.height = ((FL.y - FL.ye + 24) * COSP) + 'px'; b.setAttribute('aria-label', SAY[0][1]);
  b.onclick = () => sayEl[sw.say === 'human' ? SAYDEF : 'human'].click(); }   // the flipper: humans alone or the hybrid
// every tray reads the same way: how many balls above it, the ending's name under it
function plaque(k, t, cx, cy) { const nm = at(h('div', 'plq'), t.x0 - 30, t.floor + 6, t.x1 - t.x0 + 60), c = at(h('div', 'cnt', '0'), cx - 60, cy, 120);
  for (const e of [nm, c]) e.style.setProperty('--c', `var(--${k})`);
  const i = h('i', null, null, nm); i.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
  h('b', null, NAME[k], nm); nm.title = GIST[k]; plaques[k] = { el: { classList: { toggle: (n, v) => { nm.classList.toggle(n, v); c.classList.toggle(n, v); } } }, c }; }
for (const g of GATES) if (g.tray) plaque(g.end, g.tray, (g.tray.x0 + g.tray.x1) / 2, g.y + 14);
plaque('shared', BT.shared, UT.x0 - 50, UT.top - 44); plaque('hybrid', BT.hybrid, UT.x1 + 50, UT.top - 44);   // counts above the outer rims, off the balls' path
const ft1 = at(h('div', 'ft', JA ? TX.ft1 : 'One ball = one of 100 futures in the game\u2019s model (300 runs to 2045, per 100). Each gate swings out as far as its ending\u2019s odds.'), 44, UT.floor + 66, 1000);
const ft2 = at(h('div', 'ft', ''), 44, UT.floor + 92, 1000);

// ---- three.js scene: an orthographic camera tipped back, so board (x, y) lands at screen (x, y cos pitch) and the labels above line up ----
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-BW / 2, BW / 2, VH / 2, -VH / 2, 1, 6000);
cam.position.set(CX, -BH / 2 - 2000 * SINP, 2000 * COSP); cam.up.set(0, 1, 0); cam.lookAt(CX, -BH / 2, 0);
const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1.15), sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.position.set(CX - 500, -BH / 2 + 700, 1400); sun.target.position.set(CX, -BH / 2, 0); sun.castShadow = true; sun.shadow.mapSize.set(1024, 2048);
Object.assign(sun.shadow.camera, { left: -620, right: 620, top: 1100, bottom: -1100, near: 100, far: 4000 }); sun.shadow.bias = -0.0006; sun.shadow.radius = 3;
scene.add(hemi, sun, sun.target);
const M = {}, mat = (k, o) => (M[k] = M[k] || new THREE.MeshStandardMaterial(Object.assign({ roughness: .6, metalness: .05 }, o || {})));
const shadowMat = new THREE.ShadowMaterial({ opacity: .22 }), board = new THREE.Mesh(new THREE.PlaneGeometry(BW * 2, BH * 2), shadowMat); board.position.set(CX, -BH / 2, .8); board.receiveShadow = true; scene.add(board);
const FLAT = {};
const flat = (x0, y0, x1, y1, k) => { FLAT[k] = FLAT[k] || new THREE.MeshBasicMaterial(); const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0)), FLAT[k]); m.position.set((x0 + x1) / 2, -(y0 + y1) / 2, .4); scene.add(m); return m; };
flat(XL, 190, XR, END + 36, 'road');
function bar(ax, ay, bx, by, k, th, zh) { const len = Math.hypot(bx - ax, by - ay), m = new THREE.Mesh(new THREE.BoxGeometry(len + th, th, zh), mat(k)); m.position.set((ax + bx) / 2, -(ay + by) / 2, zh / 2); m.rotation.z = -Math.atan2(by - ay, bx - ax); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
for (const s of SEG) if (!s.ghost && !s.flip) bar(s.ax, s.ay, s.bx, s.by, s.c, 4, 15);
for (const g of GATES) if (g.tray) flat(g.tray.x0, g.tray.top + 24, g.tray.x1, g.tray.floor, 't-' + g.end);
for (const k of ['shared', 'hybrid']) flat(BT[k].x0, BT[k].top, BT[k].x1, BT[k].floor, 't-' + k);
{ const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(PR, PR, 13, 14), mat('peg', { roughness: .35, metalness: .4 }), PEGS.length), o = new THREE.Object3D(); o.rotation.x = Math.PI / 2;
  PEGS.forEach((p, i) => { o.position.set(p[0], -p[1], 6.5); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = true; scene.add(im); }
// the gates: a bright bar on a hinge post
function gateMesh(x, y, k) { const piv = new THREE.Group(); piv.position.set(x, -y, 0); const b = new THREE.Mesh(new THREE.BoxGeometry(7, LB, 19), mat('g-' + k, { roughness: .4 })); b.position.set(0, LB / 2, 9.5); b.castShadow = true; piv.add(b);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 22, 16), mat('ink')); post.rotation.x = Math.PI / 2; post.position.z = 11; post.castShadow = true; piv.add(post); scene.add(piv); return piv; }
for (const g of GATES) g.mesh = gateMesh(g.xw, g.y, g.end);
const FLN = Math.hypot(XL - CX, FL.ye - FL.y), FLA = Math.atan2(CX - XL, FL.y - FL.ye);   // flipper length and lean
FLIP.mesh = gateMesh(CX, FL.y, 'hybrid'); FLIP.mesh.children[0].scale.y = FLN / LB; FLIP.mesh.children[0].position.y = FLN / 2;
mat('g-shared', { roughness: .4 });
const flipSet = () => { const a = FLIP.cur * FLA; FLIP.bx = CX + FLN * Math.sin(a); FLIP.by = FL.y - FLN * Math.cos(a); }; flipSet();
const NB = 100, ballMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(R, 20, 14), new THREE.MeshStandardMaterial({ roughness: .3, metalness: .15 }), NB);
ballMesh.castShadow = true; ballMesh.frustumCulled = false; ballMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(ballMesh);
const COL = {}, css = k => getComputedStyle(document.documentElement).getPropertyValue('--' + k).trim();
function theme() { for (const k of BINS.concat(['paper', 'ink', 'grey', 'road', 'peg', 'mid'])) COL[k] = new THREE.Color(css(k));
  const dark = COL.paper.getHSL({}).l < .5; renderer.setClearColor(COL.paper); hemi.intensity = dark ? 2.6 : 2.2; sun.intensity = dark ? 2.6 : 2.2;
  shadowMat.opacity = dark ? .5 : .22; for (const k in FLAT) FLAT[k].color.copy(k.startsWith('t-') ? COL.paper.clone().lerp(COL[k.slice(2)], dark ? .13 : .1) : COL[k]);
  for (const k in M) { const c = k.startsWith('g-') ? COL[k.slice(2)] : COL[k]; M[k].color.copy(c); if (k.startsWith('g-')) { M[k].emissive.copy(c); M[k].emissiveIntensity = dark ? .35 : .12; } }
  paint(); }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
function size() { const w = stage.clientWidth; ov.style.transform = `scale(${w / BW})`; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, w * VH / BW, false); paint(); }

// ---- physics: 100 balls, gravity, pegs, walls, each other; the gates only catch the futures the model sends their way ----
const GRAV = 1500, H = 1 / 240, SPAWN = 0.032;
let balls = [], simT = 0, acc = 0, last = 0, raf = 0, landed = {}, seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
function hitSeg(b, ax, ay, bx, by, rad, e) { const dx = bx - ax, dy = by - ay; let t = ((b.x - ax) * dx + (b.y - ay) * dy) / (dx * dx + dy * dy); t = t < 0 ? 0 : t > 1 ? 1 : t;
  const px = ax + dx * t, py = ay + dy * t; let nx = b.x - px, ny = b.y - py; const d2 = nx * nx + ny * ny; if (d2 >= rad * rad || d2 === 0) return;
  const d = Math.sqrt(d2); nx /= d; ny /= d; b.x = px + nx * rad; b.y = py + ny * rad; const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) { const k = (1 + (vn > -40 ? 0 : e)) * vn; b.vx -= k * nx; b.vy -= k * ny; const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty; b.vx -= vt * tx * .004; b.vy -= vt * ty * .004; } }
function tip(g) { const a = Math.asin(Math.min(1, g.cur / LB)); return [g.xw - g.s * LB * Math.sin(a), g.y - LB * Math.cos(a)]; }
function step() { simT += H;
  for (const g of GATES) { const d = g.reach - g.cur; g.cur += Math.abs(d) < .4 ? d : d * Math.min(1, H * 9); }
  { const d = FLIP.reach - FLIP.cur; if (d) { FLIP.cur += Math.abs(d) < .005 ? d : d * Math.min(1, H * 9); flipSet(); } }
  for (const b of balls) { if (b.sleep || simT < b.t0) continue;
    if (!b.live) { b.live = true; b.x = CX + (rnd() - .5) * 60; b.y = 204; b.vx = (rnd() - .5) * 80; b.vy = 0; }
    let ax = 0;
    if (!b.out) for (const g of GATES) { if (b.y < g.y - LB - 170 || b.y > g.y) continue; const dw = (b.x - g.xw) * -g.s;   // distance in from this gate's wall
      if (b.g === g) ax += -g.s * Math.max(-2400, Math.min(2400, 70 * ((b.y < g.y - Math.sqrt(LB * LB - g.cur * g.cur) ? Math.max(R + 3, g.cur * (.25 + .5 * b.u)) : -30) - dw))) - 6 * b.vx;   // its futures drift over the bar, then out      // its futures drift toward it
      else if (g.cur > 1 && dw < g.cur + R + 10) ax += -g.s * Math.min(2400, 90 * (g.cur + R + 14 - dw)) - 6 * b.vx; }      // the rest keep clear of the bar
    b.vx += ax * H; b.vy += GRAV * H; b.x += b.vx * H; b.y += b.vy * H;
    if (b.x > OUTR - R) { b.x = OUTR - R; b.vx = -Math.abs(b.vx) * .3; } else if (b.x < OUTL + R) { b.x = OUTL + R; b.vx = Math.abs(b.vx) * .3; } }   // nothing leaves the board sideways
  for (let it = 0; it < 2; it++) {
    for (const b of balls) { if (!b.live || b.sleep) continue;
      for (const s of SEG) { if ((s.only && s.only !== b.g) || (s.not && s.not === b.g && !b.out)) continue; if (s.only && (b.out || b.y > s.ay + 4)) continue; hitSeg(b, s.ax, s.ay, s.bx, s.by, R + 2, .3); }
      if (!b.out) { for (const p of PEGS) { if (Math.abs(p[1] - b.y) > 12) continue; const nx = b.x - p[0], ny = b.y - p[1], d2 = nx * nx + ny * ny, rr = R + PR; if (d2 < rr * rr && d2 > 0) { const d = Math.sqrt(d2), ux = nx / d, uy = ny / d; b.x = p[0] + ux * rr; b.y = p[1] + uy * rr; const vn = b.vx * ux + b.vy * uy; if (vn < 0) { b.vx -= 1.45 * vn * ux; b.vy -= 1.45 * vn * uy; } } }
        for (const g of GATES) { if (b.y < g.y - LB - 10 || b.y > g.y + 10) continue; const [tx, ty] = tip(g);
          const side = ((tx - g.xw) * (b.y - g.y) - (ty - g.y) * (b.x - g.xw)) * -g.s;   // > 0: on the chute side of the bar
          if (b.g === g ? side > 0 : side <= 0) continue; hitSeg(b, g.xw, g.y, tx, ty, R + 3.5, .15); } } }
    for (let i = 0; i < balls.length; i++) { const a = balls[i]; if (!a.live) continue; for (let j = i + 1; j < balls.length; j++) { const b = balls[j]; if (!b.live || (a.sleep && b.sleep)) continue;
      let nx = b.x - a.x, ny = b.y - a.y; if (nx > 13 || nx < -13 || ny > 13 || ny < -13) continue; const d2 = nx * nx + ny * ny; if (d2 >= 4 * R * R || d2 === 0) continue;
      const d = Math.sqrt(d2), pen = 2 * R - d; nx /= d; ny /= d; const wa = a.sleep ? 0 : b.sleep ? 1 : .5, wb = 1 - wa; a.x -= nx * pen * wa; a.y -= ny * pen * wa; b.x += nx * pen * wb; b.y += ny * pen * wb;
      const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (vn < 0) { a.vx += vn * nx * wa; a.vy += vn * ny * wa; b.vx -= vn * nx * wb; b.vy -= vn * ny * wb; } } } }
  for (const b of balls) { if (!b.live || b.sleep) continue;
    if (!b.out && (b.x < XL - 3 || b.x > XR + 3 || b.y > END + 20)) { b.out = true; b.col = b.end; dirty = true; }
    if (!b.in) { lastIn = simT; const t = b.g ? GATES.find(g => g.end === b.end && g.tray).tray : BT[b.end]; if ((b.g ? b.out && b.y > t.top - 30 : b.y > t.top) && b.x > t.x0 && b.x < t.x1) { b.in = true; plaques[b.end].c.textContent = ++landed[b.end]; } }
    if (b.in) { if (b.vx * b.vx + b.vy * b.vy < 500) { if (++b.still > 90) { b.sleep = true; b.vx = b.vy = 0; } } else b.still = 0; }
    if (!b.in) { if (b.vx * b.vx + b.vy * b.vy < 400) { if (++b.still > 90) { b.still = 0; b.taps = (b.taps || 0) + 1; if (b.taps > 2) { b.x += (b.taps % 2 ? -1 : 1) * 11; b.vy = 60; } else { b.vx += (b.u < .5 ? -1 : 1) * 160; b.vy -= 120; } } } else b.still = 0; }   // a ball balanced on a peg gets a tap
    if (b.y > BH + 100 || simT > 30 || (b.in && simT > lastIn + 1.6)) b.sleep = true; } }
let dirty = true, lastIn = 0; const o3 = new THREE.Object3D();
function paint() { if (!counts) return; let i = 0;
  for (const b of balls) { if (b.live) o3.position.set(b.x, -b.y, R); else o3.position.set(-999, 0, 0); o3.updateMatrix(); ballMesh.setMatrixAt(i, o3.matrix); if (dirty) ballMesh.setColorAt(i, COL[b.col] || COL.grey); i++; }
  ballMesh.count = i; ballMesh.instanceMatrix.needsUpdate = true; if (dirty && ballMesh.instanceColor) ballMesh.instanceColor.needsUpdate = true; dirty = false;
  for (const g of GATES) g.mesh.rotation.z = g.s * Math.asin(Math.min(1, g.cur / LB));
  FLIP.mesh.rotation.z = -FLIP.cur * FLA;
  renderer.render(scene, cam); }
function frame(ts) { const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; acc += dt; while (acc >= H) { step(); acc -= H; } paint();
  if (balls.some(b => !b.sleep) || GATES.some(g => g.cur !== g.reach) || FLIP.cur !== FLIP.reach) raf = requestAnimationFrame(frame); else { raf = 0; if (tour) setTimeout(nextTour, 1600); } }

// ---- model ----
const PL = { slow: { '2028': 'dominate' }, labs: { '2028.5': 'open' }, dna: { '2027.75': 'bioopen' } };
const plan = () => { const pl = Object.assign({}, BASE); for (const k in PL) if (!sw[k]) Object.assign(pl, PL[k]);
  if (sw.work) pl['2031'] = 'workreq'; else if (!sw.own) pl['2031'] = 'ubi'; if (sw.merge) pl['2032'] = 'merge'; if (sw.upload) pl['2032.5'] = 'upload';
  if (sw.surv) pl['2031.5'] = 'surveil'; pl['2030'] = sw.say; return pl; };
const h100 = c => { const raw = {}, fl = {}; let s = 0; for (const k of BINS) { raw[k] = (c[k] || 0) / 3; fl[k] = Math.floor(raw[k]); s += fl[k]; } BINS.slice().sort((a, b) => (raw[b] - fl[b]) - (raw[a] - fl[a])).slice(0, 100 - s).forEach(k => fl[k]++); return fl; };
let capText = null;
// one title per combination: every switch left off its default is named, in board order; color = that switch's ending with the most futures
function scenario() { const c = SW.filter(r => sw[r[0]] !== r[2] && !(r[0] === 'own' && sw.work)).map(r => r.slice()); if (sw.say !== SAYDEF) { const r = SAY.find(r => r[0] === sw.say); c.push([r[0], , , , , , r[2], r[3]]); }
  if (!c.length) return [JA ? TX.base : 'What if intelligence has practical limits and AI handles the routine while people keep the final say?', 'hybrid'];
  const k = c.slice().sort((a, b) => counts[b[7]] - counts[a[7]])[0][7], w = c.map(r => r[6]);
  const t = w.length === 1 ? w[0] : w.length === 2 ? w.join(' and ') : w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1];
  if (JA) return ['もし' + w.join('、\u200b') + 'としたら？', k];   // breaks only after 、 (see #cap:lang(ja))
  return ['What if ' + t + '?', k]; }   // every title is a question
const syncBel = () => { const b = Object.assign({}, bel); if (sw.limit) b.pControl = Math.max(NOLIM, b.pControl || 0); window.GameModel.setBel(b); };
var drop = function (sync) { cancelAnimationFrame(raf); syncBel(); counts = h100(window.GameModel.run(plan(), T)); seed = 7;
  for (const [id, , def] of SW) { const b = swEl[id]; b.classList.toggle('on', sw[id]); b.classList.toggle('open', sw[id] !== def); b.setAttribute('aria-checked', sw[id]); }
  for (const [k, , , end] of SAY) { const b = sayEl[k]; b.classList.toggle('on', sw.say === k); b.classList.toggle('open', sw.say === k && k !== SAYDEF); b.setAttribute('aria-checked', sw.say === k); }
  swEl.own.disabled = sw.work;   // the game has one answer for pay: work rules win
  const [sn, sk] = scenario(); cap.textContent = sn; cap.style.color = `var(--${sk})`; const sl = JA ? sn.length * 1.9 : sn.length; cap.style.fontSize = (sl <= 36 ? 50 : sl <= 62 ? 40 : sl <= 110 ? 32 : sl <= 170 ? 26 : 21) + 'px';
  for (const k of BINS) { landed[k] = 0; if (plaques[k]) { plaques[k].c.textContent = '0'; plaques[k].el.classList.toggle('dim', !counts[k]); } }
  // how many futures each gate catches: Catastrophe's go through whichever of its two gates is open
  const n = { catA: !sw.labs ? (!sw.dna ? Math.floor(counts.cat / 2) : counts.cat) : 0, doomA: sw.limit ? (!sw.slow ? Math.floor(counts.doom / 2) : counts.doom) : 0 }; n.catB = counts.cat - n.catA; n.doomB = counts.doom - n.doomA;
  let rem = 100; const tiers = [...new Set(F.map(f => f.y))].map(y => GATES.filter(g => g.y === y));   // gates on one row share the stream
  for (const gs of tiers) { let caught = 0; for (const g of gs) { g.n = g.key in n ? n[g.key] : counts[g.end]; caught += g.n; }
    const pass = rem - caught, room = CW - (pass > 0 ? 24 : 4); let sum = 0; for (const g of gs) { g.reach = g.n ? Math.min(100, Math.max(20, CW * g.n / Math.max(1, rem))) : 0; sum += g.reach; }
    if (sum > room) { const big = gs.slice().sort((a, b) => b.reach - a.reach)[0]; big.reach = Math.max(20, big.reach - (sum - room)); } rem = pass; }
  const bot = counts.shared ? 'shared' : 'hybrid'; FLIP.reach = bot === 'shared' ? 1 : -1; FLIP.mesh.children[0].material = mat('g-' + bot);   // the model gives the people's futures one of the two, never both
  const ks = []; for (const g of GATES) for (let i = 0; i < g.n; i++) ks.push(g); for (let i = 0; i < counts.shared + counts.hybrid; i++) ks.push(null);
  for (let j = ks.length - 1; j > 0; j--) { const m = Math.floor(rnd() * (j + 1)); [ks[j], ks[m]] = [ks[m], ks[j]]; }
  balls = ks.map((g, i) => ({ g, u: rnd(), end: g ? g.end : bot, t0: .45 + i * SPAWN, x: 0, y: 0, vx: 0, vy: 0, live: false, out: false, in: false, sleep: false, still: 0, col: null }));
  simT = 0; acc = 0; lastIn = 0; dirty = true; if (sync) { FLIP.cur = FLIP.reach; flipSet(); }
  if (sync || matchMedia('(prefers-reduced-motion: reduce)').matches) { for (let i = 0; i < 240 * 30 && (balls.some(b => !b.sleep) || i < 480); i++) step(); paint(); return; }
  last = performance.now(); raf = requestAnimationFrame(frame); };
// the tour: flip gates one after another, as in the video
const TOUR = [{ say: 'handover' }, {}, { say: 'human' }, { limit: true }, { slow: false, labs: false, dna: false }, { work: true }, { own: false }, { merge: true }, { surv: true }, { upload: true }];
let ti = 0;
const resetSw = () => { for (const r of SW) sw[r[0]] = r[2]; sw.say = SAYDEF; };
function setTour(i) { resetSw(); Object.assign(sw, TOUR[i]); drop(); }
function nextTour() { if (!tour) return; ti = (ti + 1) % TOUR.length; setTour(ti); }
window.Board = { trace: null, setTour, TOUR, sw, resetSw, drop: sync => drop(sync), balls: () => balls, gates: () => GATES, busy: () => balls.some(b => !b.sleep), landed, counts: () => counts };
$('again').onclick = () => { tour = false; drop(); };
$('reset').onclick = () => { tour = false; resetSw(); drop(); };
$('tour').onclick = () => { tour = true; ti = 0; setTour(0); };

// ---- your assumptions: the game model's own dials, with its ranges and its notes on sources ----
const AK = [['How smart, how fast', ['limitYear', 'kPost', 'econDouble', 'robotDouble', 'keepPhys']], ['How dangerous', ['pControl', 'pOrwell', 'misuse', 'lag']]];
const PD = {}; for (const r of window.World.P) PD[r[0]] = r;
const bel = {}, sls = $('sls'), inputs = {};
const when = y => { const f = y - Math.floor(y); if (JA) return Math.floor(y) + '年' + (f < .2 ? '初め' : f < .45 ? '前半' : f < .7 ? '半ば' : '後半'); return (f < .2 ? 'start of ' : f < .45 ? 'early ' : f < .7 ? 'mid-' : 'late ') + Math.floor(y); };
const fmt = (k, v) => { const r = PD[k]; if (k === 'limitYear') return when(v); if (r[7] === 'year') return String(v); if (r[7] === '%') return v + '%'; if (r[7] === 'years') return v + (JA ? '年' : ' yrs'); if (r[7] === 'months') return v + (JA ? 'か月' : ' mo'); if (r[7] === '% a year') return v + (JA ? '%/年' : '%/yr'); if (r[7] === 'share of gap closed a year') return Math.round(v * 100) + (JA ? '%/年' : '%/yr'); return v + ' ' + r[7]; };
const firstSentence = t => { const m = t.match(/^.*?[.!?](\s|$)/); return m ? m[0].trim() : t; };
for (const [hd, ks] of AK) { h('h3', null, JA ? TX.h3[AK.findIndex(a => a[0] === hd)] : hd, sls);
  for (const k of ks) { const r = PD[k], d = h('div', 'sl', null, sls), lb = h('label', null, null, d), sp = h('span', null, JA ? TX.sl[k][0] : k === 'limitYear' ? 'Practical limit: more intelligence stops paying off' : r[6], lb), out = h('output', null, null, lb), inp = h('input', null, null, d);
    lb.htmlFor = inp.id = 'a-' + k; Object.assign(inp, { type: 'range', min: r[2], max: r[3], step: r[4], value: r[1] }); const note = h('p', null, JA ? TX.sl[k][1] : firstSentence(r[8] || ''), d); note.title = r[8] || '';
    const show = () => { const v = +inp.value; out.textContent = fmt(k, v); out.classList.toggle('chg', v !== r[1]); };
    inp.addEventListener('input', show); inp.addEventListener('change', () => { const v = +inp.value; if (v === r[1]) delete bel[k]; else bel[k] = v; apply(); });
    inputs[k] = { inp, show }; show(); } }
function apply(noHash) { const ly = bel.limitYear || PD.limitYear[1];
  ft2.textContent = JA ? (Object.keys(bel).length ? TX.ftYou : TX.ftOurs) + TX.play + 'kagayaki-7.github.io/singularity-game   @kagayakikiki' : (Object.keys(bel).length ? 'Your assumptions, the game\u2019s model.' : 'Practical limit from our chart series, Autocomplete to the Limit.') + ' Play it: kagayaki-7.github.io/singularity-game   @kagayakikiki';
  if (!noHash) writeHash(); tour = false; capText = null; drop(); }
function writeHash() { const a = Object.entries(bel).map(([k, v]) => k + ':' + v).join(','), g = SW.filter(r => sw[r[0]] !== r[2]).map(r => r[0] + ':' + (sw[r[0]] ? 'on' : 'off')).concat(sw.say !== SAYDEF ? ['say:' + sw.say] : []).join(','); const hs = (a ? 'a=' + a : '') + (a && g ? '&' : '') + (g ? 'g=' + g : ''); history.replaceState(null, '', hs ? '#' + hs : location.pathname + location.search); }
function readHash() { const q = new URLSearchParams(location.hash.slice(1));
  for (const x of (q.get('a') || '').split(',').filter(Boolean)) { const [k, v] = x.split(':'); if (PD[k] && inputs[k] && isFinite(+v)) { const r = PD[k], n = Math.min(r[3], Math.max(r[2], +v)); bel[k] = n; inputs[k].inp.value = n; inputs[k].show(); } }
  for (const x of (q.get('g') || '').split(',').filter(Boolean)) { const [id, k] = x.split(':'); if (id === 'say') { if (SAY.some(r => r[0] === k)) sw.say = k; } else if (id === 'people') sw.say = k === 'off' ? 'handover' : sw.say; else if (id in sw) sw[id] = k === 'on'; } }   // people: links made before the hybrid
const _drop = drop; drop = function (sync) { _drop(sync); writeHash(); };
$('areset').onclick = () => { for (const k in bel) delete bel[k]; for (const k in inputs) { inputs[k].inp.value = PD[k][1]; inputs[k].show(); } apply(); };
$('share').onclick = async () => { writeHash(); const c = $('copied'); try { await navigator.clipboard.writeText(location.href); c.textContent = JA ? TX.copied : 'Link copied. It keeps your assumptions and gates.'; } catch (e) { c.textContent = JA ? TX.nocopy : 'Copy this link from the address bar.'; } };
if (matchMedia('(max-width:860px)').matches) $('det').open = false;
new ResizeObserver(size).observe(stage);
// page text and the language button (?lang=ja keeps your hash)
{ const lb = $('lang'); lb.textContent = JA ? 'English' : '日本語'; lb.lang = JA ? 'en' : 'ja';
  lb.onclick = () => { const u = new URL(location.href); if (JA) u.searchParams.delete('lang'); else u.searchParams.set('lang', 'ja'); location.replace(u.href); };
  if (JA) { document.documentElement.lang = 'ja'; document.title = 'シンギュラリティ・ゲームのパチンコ: 100の未来の行き先';
    const T = { again: 'もう一度落とす', reset: 'ゲートを戻す', tour: 'ツアーを再生', areset: '元の値に戻す', share: 'リンクをコピー' }; for (const k in T) $(k).textContent = T[k];
    document.querySelector('#det summary').textContent = 'あなたの前提'; document.querySelector('h1.vh').textContent = '100の未来の行き先: シンギュラリティ・ゲームのパチンコ';
    document.querySelector('.notes').innerHTML = 'ボタンかそのゲートをタップすると、オン（塗りつぶし、黒い点）とオフ（点線の枠、白い点）が切り替わります。前提のスライダーを自分の予想に動かすこともできます。リンクには両方が保存されるので、自分の盤面を共有できます。玉の1つ1つは、シンギュラリティ・ゲーム自身のモデルが描く100の未来の1つです（2045年まで300回試行、100あたりで表示）。ゲートはその結末の確率の分だけ流れに開くので、開いたゲートは確率を上げますが、結末を確定させるわけではありません。ゲームのモデルには「知能に実用上の限界はない」という選択肢がないため、このボタンは代用です。AIが支配する確率を、ゲームの5％ではなく50％にします。この数字は私たちの推測で、測定値ではありません。初期値はゲームのものです。「最終決定は誰がするか」の三つの答えのうち、人とAIの協働はゲームの推奨の回答です。その数字（最終決定権の決まりが守られるのは100通りの未来のうち60、人間だけの場合は50。経済が2倍になるのに15%長くかかる。破滅の最初のオッズは1.25倍）はゲーム自身の推定で、研究の結果ではありません。AIの公的所有がないと、協働は多くの未来でテクノ封建制に終わります。<a href="https://kagayaki-7.github.io/singularity-game/?lang=ja">シンギュラリティ・ゲームをプレイ</a>。'; } }
readHash(); theme(); size(); apply(true);
})();
