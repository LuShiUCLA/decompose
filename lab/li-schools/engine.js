// engine.js: SMAA-style decision engine (Lahdelma, Hokkanen & Salminen 1998; Lahdelma & Salminen 2001).
// Each Monte Carlo draw samples criterion weights around the user's stated importance (Dirichlet) and the
// uncertain attribute values, scores every feasible district with an additive value model, and records the
// ranking. Output: rank-acceptability (P best, P top-3) and the mean value score of each district.
(function (root) {
  'use strict';
  var STATE = { ela: 44.4, math: 57.9 };            // NYS grades 3-5 proficiency, 2025-26 (NYSED)
  var KAPPA = { low: 4, mid: 15, high: 60 };        // Dirichlet concentration: how sure the user is of her weights
  // Probability of a free district pre-K seat for 2027-28, by district status and by when the family becomes resident.
  // Assumptions (no published odds): see the method section of index.html.
  var PREK = {
    early:  { nyc: [0.9, 1], open: [0.75, 1], lottery: [0.2, 0.8], unknown: [0, 1] },    // resident before the winter 2027 deadlines
    summer: { nyc: [0.6, 1], open: [0.5, 1], lottery: [0, 0.2], unknown: [0, 0.5] }      // arrives summer 2027: lotteries are over
  };
  var ASSUME = { transferMin: 10, windowMin: 120, sd: 3, testedRef: 85, asianWidth: 40, tieGap: 0.03 };
  var CRIT = ['commute', 'school', 'community', 'prek'];

  function rng(seed) {                               // mulberry32
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0; var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function normal(r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function gamma(r, k) {                             // Marsaglia-Tsang; k < 1 via boost
    if (k < 1) { return gamma(r, k + 1) * Math.pow(r(), 1 / k); }
    var d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) {
      var x, v; do { x = normal(r); v = 1 + c * x; } while (v <= 0);
      v = v * v * v; var u = r();
      if (u < 1 - 0.0331 * x * x * x * x) return d * v;
      if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
    }
  }
  function triangular(r, a, m, b) {
    if (b <= a) return m;
    var u = r(), f = (m - a) / (b - a);
    return u < f ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m));
  }
  function clip01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function fin(v, d) { v = +v; return isFinite(v) ? v : d; }

  function defaults() {
    return {
      move: 'summer',        // 'early' = resident before winter 2027 pre-K deadlines; 'summer' = moves summer 2027; 'k' = by Sept 2028
      home: 10, last: 10,    // minutes: home -> station, terminal -> desk
      ideal: 45, max: 80,    // door-to-desk minutes, one way
      w: { commute: 8, school: 8, community: 4, prek: 5 },
      conf: 'mid', metric: 'avg', good: 85, asianIdeal: 50,
      queens: true, suffolk: true,
      z26: null, z28: null   // optional: proficiency of a specific NYC zoned school (same subject as metric)
    };
  }
  function clean(P) {                                // guard every numeric input the page or a share link can supply
    var Q = defaults(), w = (P && P.w) || {};
    Q.move = { early: 1, summer: 1, k: 1 }[P && P.move] ? P.move : Q.move;
    Q.conf = KAPPA[P && P.conf] ? P.conf : Q.conf;
    Q.metric = { avg: 1, ela: 1, math: 1 }[P && P.metric] ? P.metric : Q.metric;
    ['home', 'last', 'ideal', 'max', 'good', 'asianIdeal'].forEach(function (k) { Q[k] = fin(P && P[k], Q[k]); });
    CRIT.forEach(function (k) { Q.w[k] = Math.max(0, fin(w[k], Q.w[k])); });
    Q.max = Math.max(Q.max, 10); Q.ideal = Math.min(Q.ideal, Q.max - 5);
    Q.queens = !(P && P.queens === false); Q.suffolk = !(P && P.suffolk === false);
    ['z26', 'z28'].forEach(function (k) {
      var v = P && P[k]; Q[k] = (v === null || v === undefined || String(v).trim() === '' || !isFinite(+v)) ? null : Math.min(100, Math.max(0, +v));
    });
    return Q;
  }

  function describe(d, P) {
    var wait = ASSUME.windowMin / (2 * Math.max(d.trains, 1));
    var transfer = ASSUME.transferMin * (1 - d.oneSeat / 100);
    var score = P.metric === 'ela' ? d.ela : P.metric === 'math' ? d.math : (d.ela + d.math) / 2;
    var ov = d.id === 'bayside' ? P.z26 : d.id === 'foresthills' ? P.z28 : null;
    var hasOv = ov !== null && ov !== undefined;
    if (hasOv) score = ov;
    var sd = ASSUME.sd + (!hasOv && d.tested < ASSUME.testedRef ? (ASSUME.testedRef - d.tested) / 4 : 0);
    return { door: P.home + d.tMed + P.last + wait + transfer, wait: wait, transfer: transfer, score: score, sd: sd, override: hasOv };
  }
  function included(d, P) { return !((d.nyc && !P.queens) || (d.suffolk && !P.suffolk)); }

  function run(D, P0, opt) {
    opt = opt || {};
    var P = clean(P0), N = opt.n || 4000, seed = opt.seed === undefined ? 20261218 : opt.seed;
    var floor = P.metric === 'ela' ? STATE.ela : P.metric === 'math' ? STATE.math : (STATE.ela + STATE.math) / 2;
    var good = Math.max(P.good, floor + 1), span = Math.max(P.max - P.ideal, 1);
    var w0 = {}, tot = 0, fallback = false;
    CRIT.forEach(function (k) { w0[k] = P.w[k]; });
    if (P.move === 'k') w0.prek = 0;                // moving in after the pre-K year: district pre-K is irrelevant
    CRIT.forEach(function (k) { tot += w0[k]; });
    var active = CRIT.filter(function (k) { return w0[k] > 0; });
    if (!active.length) { active = ['commute', 'school']; w0.commute = w0.school = 1; tot = 2; fallback = true; }
    var kappa = KAPPA[P.conf], prek = PREK[P.move === 'early' ? 'early' : 'summer'];
    var desc = D.map(function (d) { return describe(d, P); });
    var inc = D.map(function (d) { return included(d, P); });
    var best = new Float64Array(D.length), top3 = new Float64Array(D.length), feas = new Float64Array(D.length), usum = new Float64Array(D.length);
    var vsum = D.map(function () { return { commute: 0, school: 0, community: 0, prek: 0, n: 0 }; });
    var none = 0, u = new Float64Array(D.length), w = {};

    for (var s = 0; s < N; s++) {
      // common random numbers: each draw has its own weight stream and attribute stream, so scenarios that
      // differ only in weights see identical attribute draws, and a rejection in the gamma sampler cannot shift later draws
      var rW = rng(seed * 31 + s * 2654435761), rA = rng(seed * 17 + s * 40503 + 7);
      var g = 0;
      CRIT.forEach(function (k) { w[k] = 0; });
      active.forEach(function (k) { w[k] = gamma(rW, kappa * w0[k] / tot + 0.05); g += w[k]; });
      active.forEach(function (k) { w[k] /= g; });
      var anyFeasible = false;
      for (var i = 0; i < D.length; i++) {
        var d = D[i], x = desc[i];
        var train = triangular(rA, d.tFast, d.tMed, 2 * d.tMed - d.tFast);
        var sc = x.score + x.sd * normal(rA);
        var pr = prek[d.upk] || prek.unknown, pk = pr[0] + (pr[1] - pr[0]) * rA();
        var tie = rA() * 1e-9;                      // random tie-break: exact ties no longer go to the first district in the list
        if (!inc[i]) { u[i] = -Infinity; continue; }
        var door = P.home + train + P.last + x.wait + x.transfer;
        if (door > P.max) { u[i] = -Infinity; continue; }
        anyFeasible = true; feas[i]++;
        var v = {
          commute: clip01((P.max - door) / span),
          school: clip01((Math.min(100, Math.max(0, sc)) - floor) / (good - floor)),
          community: clip01(1 - Math.abs(d.asian - P.asianIdeal) / ASSUME.asianWidth),
          prek: pk
        };
        var ui = w.commute * v.commute + w.school * v.school + w.community * v.community + w.prek * v.prek;
        u[i] = ui + tie; usum[i] += ui;
        var a = vsum[i]; a.commute += v.commute; a.school += v.school; a.community += v.community; a.prek += v.prek; a.n++;
      }
      if (!anyFeasible) { none++; continue; }
      var order = [];
      for (var j = 0; j < D.length; j++) if (u[j] > -Infinity) order.push(j);
      order.sort(function (p, q) { return u[q] - u[p]; });
      best[order[0]]++;
      for (var t = 0; t < Math.min(3, order.length); t++) top3[order[t]]++;
    }
    var res = D.map(function (d, i) {
      var a = vsum[i], n = Math.max(a.n, 1);
      return {
        id: d.id, name: d.name, pBest: best[i] / N, pTop3: top3[i] / N, pFeasible: feas[i] / N, included: inc[i],
        meanU: a.n ? usum[i] / a.n : 0,
        value: { commute: a.commute / n, school: a.school / n, community: a.community / n, prek: a.prek / n },
        door: desc[i].door, score: desc[i].score, sd: desc[i].sd, override: desc[i].override
      };
    });
    res.sort(function (p, q) { return q.pBest - p.pBest || q.pTop3 - p.pTop3; });
    var close = res.length > 1 && res[0].pBest > 0 && res[0].pBest - res[1].pBest < ASSUME.tieGap;
    return { rows: res, pNone: none / N, n: N, weightsUsed: w0, fallback: fallback, close: close, P: P };
  }

  // What would change the answer: set one criterion's importance to 0 or to 10 (skipping the user's current level) and re-run
  // with the same N and seed. A "flip" needs the new leader to beat the old one by more than the Monte Carlo tie gap.
  function sensitivity(D, P0, base) {
    var P = clean(P0), leader = base.rows[0];
    return CRIT.map(function (k) {
      var out = { k: k };
      [0, 10].forEach(function (lvl) {
        if (P.w[k] === lvl) { out[lvl] = { current: true }; return; }
        var Q = JSON.parse(JSON.stringify(P)); Q.w[k] = lvl;
        var r2 = run(D, Q, { n: base.n }), lead = r2.rows[0];
        var same = r2.rows.filter(function (x) { return x.id === leader.id; })[0];
        var pOld = same ? same.pBest : 0;
        out[lvl] = { leader: lead.id, leaderName: lead.name, pLeader: lead.pBest, pOld: pOld, pNone: r2.pNone, fallback: r2.fallback,
                     flip: lead.id !== leader.id && lead.pBest - pOld > ASSUME.tieGap };
      });
      return out;
    });
  }

  var api = { run: run, sensitivity: sensitivity, defaults: defaults, clean: clean, describe: describe, STATE: STATE, ASSUME: ASSUME, PREK: PREK, KAPPA: KAPPA, CRIT: CRIT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LIEngine = api;
})(this);
