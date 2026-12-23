// World model behind the scenario charts. Pure functions, no DOM. Runs in the browser and in node.
// Every number here is either MEASURED (source named) or an ASSUMPTION exposed as a parameter.
(function (root) {
  const T0 = 2025, T1 = 2050, DT = 0.05;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lin = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1], b = K[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return K[K.length - 1][1]; };

  // ---- measured starting points (see the page's source list) ----
  const M = {
    usGW: [[2025, 10], [2026, 18]],        // US AI data-center power, GW, year-end (series estimate from Goldman, SemiAnalysis, Epoch)
    usShare: 0.72,                          // US share of world AI compute (Epoch, mid-2026)
    wpg0: 4.7,                              // million full-time workers' worth per GW at end-2026 (Epoch agents x 4.2 FTE / ~2M H100e per GW)
    hours0: 296,                            // bn paid hours, US, 2025 (BLS)
    hoursPerJob: 1738,                      // hours a job a year, so 296bn hours = 170.3M jobs (BLS)
    infoShare: 0.67,                        // share of US work hours that is not physical (McKinsey 2025)
    feasible0: 0.66,                        // share of information work today's AI could do (McKinsey: agents 44% of all hours)
    aiShare0: 0.02,                         // share of US work hours AI does, 2025 (St. Louis Fed)
    robots0: [[2024, 0.003], [2025, 0.025], [2026, 0.08]], // humanoids in the world, millions, year-end (IDC, Counterpoint; 2026 = sum)
    pop: [[2025, 8.2], [2030, 8.57], [2037, 9.0], [2045, 9.4], [2050, 9.7]], // bn (UN WPP 2024)
    usPay: 52.2, usOwn: 15.6, usBen: 14.5,  // $k per resident 2025 (BEA)
    wOut: 21.3, wPay: 11.2,                 // $k per adult on Earth 2026: output, pay (IMF, ILO labour share 52.4%)
    wealth: [.37, .38, .23, .02],           // top 1%, next 9%, middle 40%, bottom 50% (World Inequality Report 2026)
    stockOwn: [.51, .37, .11, .01],         // who owns stocks (Fed DFA Q2 2026, US as proxy)
    day: { sleep: 9.39, work: 6.09, leisure: 3.99, chores: 1.56, care: 0.56, meaning: 0.27, rest: 2.13 }, // full-time worker's day (BLS ATUS 2025)
    usHouseholds: 135,                      // million
    physJobs: 57,                           // million US jobs that are physical (1/3 of 171M)
  };

  // ---- assumptions: [key, default, low, high, step, group, label, unit, why/source] ----
  const P = [
    ['powerAdd', 20, 8, 45, 1, 'Compute', 'US AI power added a year, 2028 on', 'GW', 'Grid hook-ups are the limit. Goldman Sachs Research (as reported 15 June 2026): 8.5 GW added in 2025, 13.6 GW scheduled for 2026, and historically about 72% of what is scheduled within a year opens on time.'],
    ['hwEff', 13, 5, 25, 1, 'Compute', 'Chips get more work per watt', '% a year', 'Nvidia generations (Rubin, Rubin Ultra, Feynman). Series path: 4 to 8 million workers per GW, 2025 to 2030.'],
    ['algo', 3, 1.5, 6, 0.1, 'Compute', 'Software makes each chip go further', '× a year', 'Epoch trend is about 3× a year, range 2 to 6.'],
    ['selfBuild', 2034, 2030, 2045, 1, 'Compute', 'Factories start copying themselves', 'year', 'After this, power and robots are built by robots. Series date 2034. No source dates it.'],
    ['limitYear', 2031.5, 2029, 2040, 0.25, 'Capability', 'More intelligence stops paying off', 'year', 'The series anchor: the economic limit, mid-2031. Under the recommended compute path. Move compute and this date moves with it.'],
    ['kPre', 0.012, 0.002, 0.15, 0.002, 'Adoption', 'Speed of adoption before AGI', 'share of gap closed a year', 'How fast employers hand over work AI can already do. St. Louis Fed: 2.0% to 2.2% of hours in half a year.'],
    ['kPost', 0.32, 0.03, 0.8, 0.01, 'Adoption', 'Speed of adoption after AGI', 'share of gap closed a year', 'The scenario bet. Published forecasts (BLS, Goldman) imply about 0.03.'],
    ['ramp', 6, 0.5, 12, 0.5, 'Adoption', 'Years for adoption to reach full speed', 'years', 'Rules, contracts and habits give way over time, not at once. Dock contract runs to Sept 2030.'],
    ['keepInfo', 5, 0, 50, 1, 'Adoption', 'Desk work people still want a person for', '%', 'Someone has to be responsible for the decision. Judgment.'],
    ['keepPhys', 40, 0, 70, 1, 'Adoption', 'Hands-on work people still want a person for', '%', 'Care, teaching, performance. Judgment.'],
    ['robotDouble', 1.0, 0.6, 3, 0.05, 'Robots', 'Humanoid robots double every', 'years', '2024 to 2026 measured: about ×5 a year from a tiny base. Davidson and Hadshar (Forethought, 2025): robots that build robots could double in about a year with today\'s technology.'],
    ['robotWork', 2, 0.5, 4, 0.1, 'Robots', 'One robot does the work of', 'workers', 'Two shifts a day at a person\'s pace. Judgment.'],
    ['wageFloor', 20, 0, 100, 5, 'Economy', 'Pay per hour ends at', '% of today', 'Hanson: pay falls toward the running cost of a copy, which is far below a wage. The series has it at half by 2034; this is where it ends once AI does most work. 100% means pay holds.'],
    ['econDouble', 2.5, 0.1, 20, 0.05, 'Economy', 'Fastest the economy can double', 'years', 'Davidson (Open Philanthropy, 2021): over 30% a year, about 2.5 years, is the usual bar for explosive growth. The series\' charts used 1 year. Hanson (Nov 2026): a month or less. Today: about 23 years. The endings come out the same from 1 year to 4.'],
    ['ceiling', 3, 1.5, 6, 0.25, 'Economy', 'The boom tops out at', '×10^', 'Output per person against 2025. Energy and materials cap it somewhere. No chart in the series goes past 16×, so this only bends the line after that. Judgment.'],
    ['valuation', 0.6, 0.3, 1, 0.05, 'Economy', 'Stock prices follow profits', 'power', '1 = prices rise as fast as profits. Below 1, markets discount taxes and competition.'],
    ['ubiYear', 2032, 2027, 2045, 0.5, 'Policy', 'UBI starts', 'year', 'Series: forced by 2032, emergency cash the year before.'],
    ['ubiRate', 25, 0, 60, 1, 'Policy', 'UBI takes', '% of non-wage income', 'Paid equally to everyone. Series 2050 share: 24% of all income.'],
    ['fundYear', 2033, 2027, 2045, 0.5, 'Policy', 'Public fund starts paying', 'year', 'Series: 2033. The prosperity chart argues it must be owned by 2030.'],
    ['fundStake', 20, 0, 60, 1, 'Policy', 'Public fund owns', '% of the machines', 'OpenAI has reportedly offered 5%. Sanders: 50%. Series: 20%.'],
    ['sign', 10, 0, 100, 5, 'Policy', 'Decisions where a human has the final say', '%', 'The rest are left to AI because it works better. Today that is nearly all of them. Series: people hand over the keys around 2029.5. Two pieces of evidence that comfortable people let go: Juvenal, Satire 10 (about AD 100), on Romans who once handed out commands and now wanted only bread and circuses; and Kern and Hainmueller (Political Analysis, 2009), who found East Germans who could watch West German television were more content with the regime. Neither gives the 90%.'],
    ['merge', 0, 0, 100, 5, 'Policy', 'People who think with AI built in, by 2040', '%', 'Kurzweil: people merge with AI in the 2030s, so its decisions are theirs. Sam Altman called it the merge (2017) and “probably our best-case scenario”. Nobody has measured a path to this. 0 means it does not happen in time. At 50% or more the world ends in the merge, its own ending; below that, merged people only count as deciding for themselves.'],
    ['upload', 0, 0, 100, 5, 'Policy', 'People who live as uploaded minds, by 2040', '%', 'Mind uploading, also called whole brain emulation: a brain is scanned and run as software. It is the future of the TV series Pantheon and of Robin Hanson’s The Age of Em (2016). The Allen Institute (May 2026) said that emulating a human brain is likely a few decades away, so any value above 0 assumes AI speeds the science up. At 50% or more the world ends in p(pantheon), its own ending.'],
    ['copies', 0, 0, 100, 5, 'Policy', 'Votes cast by AI copies', '%', 'The series rules that copies do not vote: anything that can be copied cheaply breaks one person, one vote. Raise this to see why. Human say shrinks by the copies\' share, and power goes to whoever runs the most copies.'],
    ['pace', 0, 0, 60, 5, 'Policy', 'Laws and treaties slow AI progress by', '%', 'Best estimate 0: no binding limit on frontier AI exists in December 2026. It is the one lever on speed: export controls (Nvidia said in November 2026 it no longer ships H200 chips to China: Nvidia 10-Q), compute limits, a treaty. Hanson expects regulation strong enough to stall AI altogether.'],
    ['pControl', 5, 0, 99, 0.5, 'Danger', 'p(doom): chance AI takes over for good', '%', 'Nobody has measured this. AI Impacts survey median 5% (2023). Pinker calls most takeover stories preposterous and gives no number. Hanson: it needs AIs to coordinate far better than people can. Amodei: 25%. A faster run-up raises it; keeping humans in charge of decisions lowers it.'],
    ['pOrwell', 5, 0, 50, 1, 'Danger', 'p(orwell): chance a small group uses AI to take and keep control', '%', 'Nobody has measured this. People call it p(orwell): the odds that AI ends in mass surveillance, censorship and power in a few hands. Davidson, Finnveden and Hadshar (Forethought, April 2025) set out three ways a small group could use AI to seize power: AI loyal to them alone, hidden loyalties, or exclusive access. Gunitsky and Schneier (Foreign Affairs, October 2026): AI promises rulers control without relying on people who can refuse. 80,000 Hours puts permanent world totalitarianism below 1%; this dial is wider (a takeover that holds to 2045), and 5% is judgment. A public stake in AI halves the lab route here. A human with the final say cuts it by up to half, because a takeover then still needs many people to go along. Laws strict enough to stop AI need an enforcer whose reach keeps growing (Hanson, September 2026), which raises it. A long gap between labs and everyone else raises it. Sizes are judgment.'],
    ['misuse', 0.3, 0, 3, 0.05, 'Danger', 'Chance a year of a man-made catastrophe', '% a year', 'Engineered pandemic, cyber-sabotage or war, from the year anyone can use a researcher-level AI until defences catch up. Judgment; no source gives a yearly rate.'],
    ['agentRisk', 100, 0, 300, 10, 'Danger', 'Extra catastrophe risk when AI acts with no human check', '%', 'Schneier, November 2026: an AI that hacks a system on its own, with no bad intent, is worse than one told to, because we might never know it happened. 100 means the yearly risk doubles if no decision is checked. The size is judgment.'],
    ['lag', 6, 0, 24, 1, 'Danger', 'Months until anyone can run what the labs have', 'months', 'Schneier, December 2026: open models are “just a few months behind the state of the art”. Epoch AI, May 2026: about 4 months, and probably more in practice. The dangerous years start this long after a lab has a researcher-level AI.'],
  ];
  const defaults = () => Object.fromEntries(P.map(p => [p[0], p[1]]));

  // thresholds on the capability line: scenario dates under the recommended set ("Autocomplete to the Limit" v10)
  const TH = [
    ['research', 2027.5, 'Autonomous researcher'],
    ['successor', 2028.5, 'Designs its successor'],
    ['experts', 2028.9, 'Passes the best human experts'],
    ['agi', 2029.5, 'AGI: does most paid work'],
    ['science', 2030.25, 'A decade of science in a year'],
    ['limit', 2031.5, 'Limit: information work solved'],
  ];

  function capPath(p) { // doublings of effective compute since end-2026, on the time grid
    const out = [], K0 = [[2026, 8], [2027, 18], [2028, p.powerAdd]], hw = 1 + p.hwEff / 100, la = Math.log2(p.algo); let gw = 10, add;
    for (let t = T0; t <= T1 + 1e-9; t += DT) {
      if (t <= 2026) gw = lin(M.usGW, t);
      else { add = t < 2028 ? lin(K0, t) : p.powerAdd; if (t > p.selfBuild) add = p.powerAdd * Math.pow(1.4, t - p.selfBuild); gw += add * DT; }
      const wpg = M.wpg0 * Math.pow(hw, t - 2026);
      const L = Math.log2(gw / 18) + Math.log2(wpg / M.wpg0) + la * (t - 2026);
      out.push({ t, gw, wpg, L });
    }
    return out;
  }
  let LREF = null; // capability level at each scenario date, under the recommended set
  function calibrate() { const c = capPath(defaults()); LREF = {}; for (const [k, y] of TH) LREF[k] = c[Math.round((y - T0) / DT)].L; }

  // lean: keep only the whole-year states and skip the derived events. The numbers kept are the same; monte uses it when only the endings are wanted.
  function run(pIn, lean) {
    if (!LREF) calibrate();
    const p = Object.assign(defaults(), pIn || {});
    const cap = capPath(p);
    // moving the limit year stretches or squeezes every threshold in proportion
    const stretch = (p.limitYear - 2026.96) / (2031.5 - 2026.96) / (1 - p.pace / 100);
    const S = [], ev = {};
    let aInfo = M.aiShare0 / M.infoShare, aPhys = 0, lnY = 0, robots = 0.025;
    const a0 = aInfo;
    // wealth state (world, 2025 units)
    const es = .35; let E = M.stockOwn.map(x => es * x), O = M.wealth.map((w, i) => w - es * M.stockOwn[i]), F = 0, lastM = 1, fundTaken = false;
    let E2 = E.slice(), O2 = O.slice();
    for (let i = 0; i < cap.length; i++) {
      const { t, gw, wpg, L } = cap[i];
      const Leff = L / stretch;
      for (let j = 0; j < TH.length; j++) { const k = TH[j][0]; if (!(k in ev) && Leff >= LREF[k]) ev[k] = t; }
      if (lean && t > (p.sortYear || 2040) + DT / 2) continue; // the endings are judged on the sort year (2040 unless sortYear says otherwise) and on the dates above; nothing later is read
      // work AI could do
      const fInfo = clamp(M.feasible0 + (1 - M.feasible0) * clamp(Leff / LREF.limit));
      const k = ('agi' in ev) ? p.kPre + (p.kPost - p.kPre) * clamp((t - ev.agi) / p.ramp) : p.kPre;
      aInfo += k * Math.max(0, fInfo - aInfo) * DT;
      // robots
      if (t > 2026) robots *= Math.pow(2, DT / (p.robotDouble * (p.robotSlow && t >= p.robotSlowYear ? p.robotSlow : 1))); else robots = lin(M.robots0, t);
      if (p.robotStop && t >= p.robotStop) robots = 0; // a ban on humanoids: none are built and those in use are retired
      const pop = lin(M.pop, t) * 1000; robots = Math.min(robots, 1.5 * pop);
      const usRobots = robots * 0.15;
      const physTarget = clamp(usRobots * p.robotWork / M.physJobs);
      aPhys += 0.35 * Math.max(0, physTarget - aPhys) * DT;
      // hours and jobs
      const lf = t < 2030 ? Math.pow(1.0035, t - 2025) : Math.pow(1.0035, 5);
      const D = M.infoShare * (1 - p.keepInfo / 100) * (aInfo - a0) / (1 - a0) + (1 - M.infoShare) * (1 - p.keepPhys / 100) * aPhys;
      const hours = M.hours0 * lf * (1 - D);
      const jobs = hours / M.hoursPerJob * 1000;
      const aiDone = 1 - (1 - M.aiShare0) * (1 - D);
      // pay per hour
      const wf = p.wageFloor / 100, w1 = Math.max(0.5, wf); const wage = D <= 0.29 ? 1 - (1 - w1) * clamp(D / 0.29) : w1 - (w1 - wf) * clamp((D - 0.29) / 0.5);
      // output
      const g = 0.031 + (Math.LN2 / p.econDouble - 0.031) * Math.pow(clamp((D - 0.012) / 0.29), 0.75);
      const cap16 = Math.log(16), capMax = p.ceiling * Math.LN10; const damp = lnY > cap16 ? clamp(1 - (lnY - cap16) / Math.max(0.1, capMax - cap16)) : 1;
      if (i) lnY += Math.max(0.02, g * damp) * DT; const Y = Math.exp(lnY);
      // US income per head, 2025 $k
      const tot = (M.usPay + M.usOwn + M.usBen) * Y;
      const pay = M.usPay * (hours / M.hours0) * wage;
      const ben = M.usBen * (p.benWork ? hours / M.hours0 : 1); // benWork: benefits only for hours worked
      const N = Math.max(0, tot - pay - ben);
      const basic = p.noUbi ? 0 : N * p.ubiRate / 100 * clamp((t - (p.ubiYear - 1)) / 1.5);
      const div = (N - basic) * p.fundStake / 100 * clamp((t - p.fundYear) / 1);
      const own = N - basic - div;
      const floor = pay + ben + basic + div; // someone who owns nothing
      // world per adult, 2026 $k
      const adults = Math.pow(1.009, t - 2026);
      const wOut = M.wOut * Y / Math.exp(0.031) / adults, wPay = M.wPay * (hours / M.hours0) * wage / adults;
      const Nw = (wOut - wPay) / (M.wOut - M.wPay);
      const isYear = Math.abs(t - Math.round(t)) < DT / 2, keep = !lean || isYear;
      let aiWorkersWorld = 0, aiWorkersUS = 0, day = null, robotChores = 0;
      if (keep) {
      // AI workers
      aiWorkersWorld = gw / M.usShare * wpg; aiWorkersUS = gw * wpg;
      // time use
      const hr = hours / M.hours0 / lf, d = M.day, freed = d.work * (1 - hr);
      const cp = [[2030, 0], [2034, 0.05], [2037, 0.25], [2040, 0.5], [2043, 0.7], [2046, 0.8]]; let cpath = 0; for (let i = 0; i < cp.length - 1; i++) if (t >= cp[i][0]) cpath = cp[i][1] + (cp[i + 1][1] - cp[i][1]) * clamp((t - cp[i][0]) / (cp[i + 1][0] - cp[i][0]));
      robotChores = cpath * clamp(robots / Math.min(12000, 0.08 * Math.pow(2, t - 2027))); const fc = d.chores * robotChores;
      const extra = freed * 0.30 + fc * 0.6;
      day = { work: d.work * hr, sleep: d.sleep + freed * 0.25, leisure: d.leisure + freed * 0.45 + fc * 0.4, chores: d.chores - fc, care: d.care + extra * 0.45, meaning: d.meaning + extra * 0.35, rest: d.rest + extra * 0.20 };
      }
      // wealth, once a year
      let ws = null, ws2 = null;
      if (isYear) {
        const Mv = Math.pow(Math.max(Nw, 0.01), p.valuation), gE = Mv / lastM; lastM = Mv;
        const gap = floor < (M.usPay + M.usBen) * 0.95 && t > 2026;
        const gH = t <= 2025 ? 1 : gap ? 0.96 : 1.03;
        const step = (E, O, stake) => {
          E = E.map(x => x * gE); O = O.map(x => x * gH);
          if (gap) for (const [j, f] of [[2, .10], [3, .15]]) { const s = (E[j] + O[j]) * f; E[j] *= 1 - f; O[j] *= 1 - f; E[0] += s * .58; E[1] += s * .42; }
          return [E, O];
        };
        [E, O] = step(E, O); [E2, O2] = step(E2, O2);
        if (!fundTaken && t >= p.fundYear - 1e-9 && p.fundStake > 0) { F = E2.reduce((a, b) => a + b) * p.fundStake / 100; E2 = E2.map(x => x * (1 - p.fundStake / 100)); fundTaken = true; } else if (fundTaken) F *= gE;
        const sh = (E, O, F) => { const W = E.map((x, j) => x + O[j] + F * [.01, .09, .40, .50][j]), s = W.reduce((a, b) => a + b); return W.map(x => x / s); };
        ws = sh(E, O, 0); ws2 = sh(E2, O2, F);
      }
      if (keep) S[i] = ({ t, gw, wpg, L: Leff, fInfo, aInfo, aPhys, robots, pop, D, hours, jobs, aiDone, wage, Y, g, tot, pay, ben, basic, div, own, floor, wOut, wPay, wShare: (wOut - wPay) * p.fundStake / 100 * clamp((t - p.fundYear) / 1), aiWorkersWorld, aiWorkersUS, day, robotChores, ws, ws2 });
    }
    if (lean) return { S, ev, p };
    // derived events
    const first = f => { const s = S.find(f); return s ? s.t : null; };
    ev.aiPassJobs = first(s => s.aiWorkersUS > s.jobs);
    ev.jobsPeak = S.reduce((a, s) => s.jobs > a.jobs ? s : a).t;
    ev.jobsHalf = first(s => s.jobs < 85);
    ev.payHalf = first(s => s.pay < M.usPay / 2);
    ev.payoutsPassPay = first(s => s.basic + s.div > s.pay);
    ev.robotsPassPeople = first(s => s.robots > s.pop);
    const base = M.usPay + M.usBen; const gapS = S.filter(s => s.t > 2026 && s.floor < base * 0.95);
    ev.gapStart = gapS.length ? gapS[0].t : null; ev.gapEnd = gapS.length ? gapS[gapS.length - 1].t : null;
    ev.gapDepth = gapS.length ? Math.min(...gapS.map(s => s.floor / base - 1)) : 0;
    return { S, ev, p };
  }
  // ---- how a simulated world ends ----
  const OUT = [['doom', 'p(doom)', 'AI takes control and people lose it for good.'], ['orwell', 'p(orwell)', 'A small group uses AI to watch and control everyone else.'], ['cat', 'Catastrophic misuse', 'Pandemic, sabotage or war. People survive it.'], ['left', 'Permanent underclass', 'People survive, but someone who owns nothing lives worse than in 2025.'], ['merge', 'The merge', 'Comfortable, and most people think with AI built in. Whether they are still us is the argument.'], ['upload', 'p(pantheon)', 'Most people live as uploaded minds, run as software. Whether an upload is the person, and what happens to the copies, is the argument.'], ['zoo', 'AI government', 'Comfortable but powerless. AI makes the decisions.'], ['owners', 'Technofeudalism', 'Comfortable, but the richest 1% hold 45% or more.'], ['shared', 'Human government', 'Comfortable, everyone owns a share and humans decide.'], ['hybrid', 'AI-human hybrid', 'Comfortable, everyone owns a share, AI does the routine work and humans decide.']];
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function orwellOdds(p) { const fund = 1 - 0.5 * clamp(p.fundStake / 20), lab = fund * (1 + (p.lag - 6) / 36) * (1 - p.pace / 60), state = 1 + 1.5 * p.pace / 60; const human = 1 - 0.5 * p.sign / 100 * (1 - (p.copies || 0) / 100); return clamp((p.pOrwell || 0) / 100 * human * (lab + state) / 2, 0, 0.95); }
  function classify(R, r1, r2, r3) {
    const p = R.p, e = R.ev, last = 2045;
    const run = Math.max(0.5, (e.limit || last) - (e.experts || last - 1));
    const pc = p.pControl / 100 * clamp(Math.sqrt(2.6 / run), 0.5, 2) * (1 - 0.5 * p.sign / 100);
    if (r1 < pc) return 'doom';
    const a = (e.research || last) + p.lag / 12, b = Math.min(last, (e.science || last) + 2);
    const yrs = Math.max(0, b - a) + 0.2 * Math.max(0, last - b);
    if (r2 < 1 - Math.exp(-p.misuse / 100 * (1 + p.agentRisk / 100 * (1 - p.sign / 100)) * yrs)) return 'cat';
    if (r3 != null && e.experts != null && r3 < orwellOdds(p)) return 'orwell';
    const s = at(R, p.sortYear || 2040), base = M.usPay + M.usBen;
    if (s.floor < base) return 'left';
    if ((p.upload || 0) >= 50 && (p.upload || 0) >= p.merge) return 'upload';
    if (p.merge >= 50) return 'merge';
    if (s.aiDone * (1 - p.sign / 100 * (1 - (p.copies || 0) / 100)) * (1 - p.merge / 100) * (1 - (p.upload || 0) / 100) > 0.5) return 'zoo';
    if (s.ws2 && s.ws2[0] >= 0.45) return 'owners';
    return p.hybrid ? 'hybrid' : 'shared'; // people decide: with AI doing the routine work (hybrid), or on their own
  }
  function monte(pIn, n = 300, seed = 7, lean = false) {
    const p0 = Object.assign(defaults(), pIn || {}), r = rng(seed), runs = [], counts = Object.fromEntries(OUT.map(o => [o[0], 0])), order = [];
    for (let i = 0; i < n; i++) { const q = {};
      for (const [k, , lo, hi] of P) { if (k === 'pace' || k === 'copies' || k === 'pOrwell' || k === 'upload') { q[k] = p0[k]; continue; } const w = (hi - lo) * 0.2, u = r() + r() - 1; q[k] = clamp(p0[k] + u * w, lo, hi); }
      q.pControl = p0.pControl; q.misuse = p0.misuse; q.pace = p0.pace; q.pOrwell = p0.pOrwell; // the danger odds are the viewer's own; not blurred
      for (const k of ['robotStop', 'robotSlow', 'robotSlowYear', 'noUbi', 'benWork', 'sortYear', 'hybrid']) if (p0[k] != null) q[k] = p0[k];
      // optional: uploading only arrives in a share of the worlds (uploadOdds, 0..1), drawn from a sequence of its own so no other draw moves; where it does not arrive nothing changes, and where it does, pay can fall (uploadWage)
      if (p0.uploadOdds != null) { const hit = ((i * 0.6180339887 + 0.19) % 1) < p0.uploadOdds; q.upload = hit ? p0.upload : 0; if (hit && p0.uploadWage) q.wageFloor = q.wageFloor * p0.uploadWage; }
      // optional: brain chips only become good enough to think with in a share of the worlds (mergeOdds, 0..1), from a sequence of its own; where they do not, at most the personal-choice share merges
      if (p0.mergeOdds != null) { const hit = ((i * 0.6180339887 + 0.37) % 1) < p0.mergeOdds; if (!hit) q.merge = Math.min(q.merge, 20); }
      // optional: a law that keeps a person's final say only holds in a share of the worlds (signOdds, 0..1), again from a sequence of its own; where it holds the say is signHold, where it wears down the say is signMiss and the slow-down it cost (signDrag) is undone
      if (p0.signOdds != null) { const hold = ((i * 0.6180339887 + 0.61) % 1) < p0.signOdds, to = hold ? (p0.signHold == null ? p0.sign : p0.signHold) : (p0.signMiss == null ? 10 : p0.signMiss); q.sign = clamp(to + (q.sign - p0.sign), 0, 100); if (!hold && p0.signDrag) q.econDouble = q.econDouble / p0.signDrag; }
      const R = run(q, lean), c = classify(R, (i * 0.6180339887 + 0.37) % 1, (i * 0.7548776662 + 0.11) % 1, (i * 0.5698402910 + 0.73) % 1); counts[c]++; order.push(c); runs.push(R); }
    return { counts, order, runs, n };
  }
  function band(mc, f, years) { return years.map(y => { const v = mc.runs.map(R => f(at(R, y))).sort((a, b) => a - b); return [y, v[Math.floor(v.length * 0.1)], v[Math.floor(v.length * 0.9)]]; }); }
  const at = (R, t) => R.S[Math.round((clamp(t, T0, T1) - T0) / DT)];
  root.World = { run, at, monte, band, classify, OUT, P, M, TH, defaults, T0, T1, DT, lin, clamp };
})(typeof module !== 'undefined' ? module.exports : window);
(function(){const W=window.World, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));let moves=[], BEL={};
  const PK = { bioboth: ['dnascreen', 'biolock'], social: ['ubi', 'fund'], votes: ['rights', 'vote'], chinaboth: ['treaty', 'deter'], realboth: ['label', 'verify'] };
  const BASE = { fundStake: 0, sign: 10, ubiYear: 2032, ubiRate: 25, sortYear: 2045 };
  function params() {
    const d = W.defaults(), p = Object.assign({}, BASE, BEL); let pace = 0, rule = 0, drag = 1, backs = 0;
    const g = k => (k in p ? p[k] : d[k]);
    // chances are moved on the odds scale (odds = p / (1 - p)), so several answers together can never pass 100%
    const od = (k, m) => { const v = Math.min(0.999, Math.max(0, g(k) / 100)), o = v / (1 - v) * m; p[k] = 100 * o / (1 + o); };
    for (const [k, y] of moves.flatMap(([k0, y]) => (PK[k0] || [k0]).map(k => [k, y]))) {
      if (k === 'ban') { pace += 40 * clamp((2031.5 - y) / 4.5); p.misuse = g('misuse') * 1.5; }
      if (k === 'pace') pace += 10 * clamp((2031.5 - y) / 4.5);
      if (k === 'pause') { pace += 20 * clamp((2031.5 - y) / 4.5); p.misuse = g('misuse') * 1.2; }
      if (k === 'treaty') { pace += 30 * clamp((2031.5 - y) / 4.5); p.misuse = g('misuse') * 1.1; }
      if (k === 'accel') { p.powerAdd = g('powerAdd') * 1.33; p.kPost = Math.min(0.8, g('kPost') * 1.2); od('pControl', 1.5); }
      if (k === 'race') { p.valuation = Math.max(0.3, g('valuation') - 0.3); p.powerAdd = g('powerAdd') * 1.33; p.misuse = g('misuse') * 1.3; od('pControl', 1.15); od('pOrwell', 2); }
      if (k === 'dominate') { p.powerAdd = g('powerAdd') * 1.33; od('pControl', 2.5); p.misuse = g('misuse') * 2.5; od('pOrwell', 3); }
      if (k === 'deter') { pace += 5 * clamp((2031.5 - y) / 4.5); od('pOrwell', 0.8); p.misuse = g('misuse') * 1.1; }
      if (k === 'open') { od('pControl', 1.5); p.misuse = g('misuse') * 1.5; od('pOrwell', 0.85); }
      if (k === 'curb') { p.valuation = Math.max(0.3, g('valuation') - 0.2); od('pOrwell', 0.8); p.powerAdd = g('powerAdd') * 0.9; }
      if (k === 'veto') { p.kPost = g('kPost') * 0.7; p.econDouble = g('econDouble') * 1.15; }
      if (k === 'liable') { backs++; p.agentRisk = g('agentRisk') * 0.6; p.kPost = g('kPost') * 0.95; }
      if (k === 'ailiable') { od('pControl', 0.9); p.agentRisk = Math.min(300, g('agentRisk') * 1.25); }
      if (k === 'shield') { p.agentRisk = Math.min(300, g('agentRisk') * 1.5); od('pControl', 1.5); p.kPost = Math.min(0.8, g('kPost') * 1.05); }
      if (k === 'wnuke') p.misuse = g('misuse') * 3;
      if (k === 'workreq') { p.noUbi = 1; p.benWork = 1; }
      if (k === 'defend') p.misuse = g('misuse') * 0.6;
      if (k === 'public') { p.valuation = Math.max(0.3, g('valuation') - 0.1); od('pOrwell', 0.9); }
      if (k === 'wban') { od('pOrwell', 0.8); p.misuse = g('misuse') * 1.1; }
      if (k === 'surveil') { p.misuse = g('misuse') * 0.3; od('pOrwell', 3); }
      if (k === 'handover') { rule = 0; p.sign = 0; p.handed = 1; p.econDouble = g('econDouble') * 0.85; od('pControl', 1.5); }
      if (k === 'license') { backs++; pace += 3; p.lag = g('lag') + (y <= 2028 ? 12 : 6); od('pControl', 0.68); p.valuation = Math.min(1, g('valuation') + 0.15); }
      if (k === 'hold') { p.lag = g('lag') + (y <= 2028 ? 12 : 6); p.kPost = g('kPost') * 0.9; p.misuse = g('misuse') * 0.75; }
      if (k === 'human') { delete p.handed; delete p.hybrid; rule = 0.5; drag = 1.3; p.econDouble = g('econDouble') * drag; }
      if (k === 'hybrid') { delete p.handed; rule = 0.6; drag = 1.15; p.hybrid = 1; p.econDouble = g('econDouble') * drag; od('pControl', 1.25); }
      if (k === 'ubi') p.ubiYear = Math.min(p.ubiYear, y);
      if (k === 'fund') { p.fundStake = 20; p.fundYear = y; p.powerAdd = g('powerAdd') * 0.9; }
      if (k === 'dnascreen') p.misuse = g('misuse') * 0.7;
      if (k === 'biolock') { p.misuse = g('misuse') * 0.75; p.econDouble = g('econDouble') * 1.03; }
      if (k === 'bioopen') { p.misuse = g('misuse') * 2.5; p.econDouble = g('econDouble') * 0.98; }
      if (k === 'rights') { od('pControl', 0.8); p.rightsCut = 10; }
      if (k === 'deny') { od('pControl', 1.5); p.denyAdd = 3; }
      if (k === 'vote') p.copies = 90;
      if (k === 'label') od('pOrwell', 0.9);
      if (k === 'verify') { p.misuse = g('misuse') * 0.9; od('pOrwell', 1.1); }
      if (k === 'afree') { p.loyalAdd = -5; od('pControl', 1.2); od('pOrwell', 0.9); }
      if (k === 'loyal') { backs++; p.loyalAdd = 5; od('pOrwell', 0.9); }
      if (k === 'rban') { p.robotStop = y; p.econDouble = g('econDouble') * 1.6; }
      if (k === 'rtax') { p.robotSlow = 1.5; p.robotSlowYear = y; p.econDouble = g('econDouble') * 1.15; }
      if (k === 'merge') { p.merge = 60; p.mergeOdds = 0.4; }
      if (k === 'mchoice') p.merge = 20;
      if (k === 'mban') p.merge = 0;
      if (k === 'uban') p.upload = 0;
      if (k === 'upload') { p.upload = 60; p.uploadOdds = 0.35; p.uploadWage = 0.5; }
    }
    // stopping or pausing alone does not stop China: until a treaty is signed, the odds that one state ends up in control rise
    { const sp = moves.find(([k]) => k === 'ban' || k === 'pause'), tr = moves.some(([k]) => k === 'treaty' || k === 'chinaboth'); if (sp && !tr) od('pOrwell', sp[0] === 'ban' ? 2 : 1.5); if (sp && tr) od('pControl', sp[0] === 'ban' ? 0.5 : 0.75); }
    if (p.rightsCut) { p.sign = Math.max(0, p.sign - p.rightsCut); delete p.rightsCut; }
    if (p.denyAdd) { if (!p.handed) p.sign = Math.min(100, p.sign + p.denyAdd); delete p.denyAdd; }
    if (p.loyalAdd) { if (!p.handed) p.sign = Math.min(100, p.sign + p.loyalAdd); delete p.loyalAdd; }
    // a person's final say holds in a share of the futures: half with the law, six in ten with a hybrid, a tenth more for each answer that backs it (a regulator who inspects, company liability, an assistant loyal to its user)
    { const odds = Math.round(10 * (rule + 0.1 * backs)) / 10; if (odds > 0 && !p.handed) { const miss = g('sign'); p.signMiss = miss; p.signHold = Math.min(100, 60 + miss); p.signOdds = odds; if (rule) { p.sign = p.signHold; p.signDrag = drag; } } }
    delete p.handed; p.powerAdd = Math.min(45, g('powerAdd')); p.pOrwell = Math.min(90, g('pOrwell')); p.pace = Math.min(60, Math.round(pace)); p.lag = Math.min(24, g('lag')); p.pControl = Math.min(99, g('pControl')); p.misuse = Math.min(12, g('misuse')); return p;
  }window.GameModel={setBel(b){BEL=b;},run(pl,T){moves=T.map(y=>[pl[y],Math.floor(+y)]);const p=Object.assign(W.defaults(),params());return W.monte(p,300,7,true).counts;}};})();
