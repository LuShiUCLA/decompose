// Behavioural tests for engine.js: run with `node test_engine.js`
const E = require('./engine.js');
const D = require('./districts.json');
let fails = 0;
function ok(cond, msg) { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; }
const clone = o => JSON.parse(JSON.stringify(o));
const P0 = E.defaults();
const sum = r => r.rows.reduce((a, x) => a + x.pBest, 0) + r.pNone;

// 1. probabilities form a distribution
const base = E.run(D, P0);
ok(Math.abs(sum(base) - 1) < 1e-9, 'P(best) over districts + P(none feasible) = 1 (got ' + sum(base).toFixed(6) + ')');
ok(base.rows.every(x => x.pTop3 >= x.pBest - 1e-12 && x.pTop3 <= 1), 'P(top3) >= P(best) for every district');
ok(Math.abs(base.rows.reduce((a, x) => a + x.pTop3, 0) - 3 * (1 - base.pNone)) < 0.02 || base.rows.filter(x => x.pFeasible > 0).length < 3, 'top-3 shares sum to ~3 when >=3 options are feasible');

// 2. determinism (seeded)
const again = E.run(D, P0);
ok(JSON.stringify(again.rows) === JSON.stringify(base.rows), 'same inputs give identical results');

// 3. hard commute cap is respected
const tight = clone(P0); tight.max = 20;
const rt = E.run(D, tight);
ok(rt.pNone === 1, 'a 20-minute door-to-desk cap leaves no feasible district (pNone=' + rt.pNone + ')');
const capped = clone(P0); capped.max = 70;
const rc = E.run(D, capped);
const tv = rc.rows.find(x => x.id === 'threevillage');
ok(tv.pBest === 0 && tv.pFeasible === 0, 'Three Village (99-min train) is never feasible under a 70-min cap');

// 4. exclusion toggles
const noQ = clone(P0); noQ.queens = false;
const rq = E.run(D, noQ);
ok(rq.rows.filter(x => ['bayside', 'foresthills'].includes(x.id)).every(x => x.pBest === 0), 'excluding Queens gives Queens options P=0');
const noS = clone(P0); noS.suffolk = false;
ok(E.run(D, noS).rows.filter(x => ['coldspringharbor', 'halfhollowhills', 'threevillage', 'commack'].includes(x.id)).every(x => x.pBest === 0), 'excluding Suffolk gives Suffolk options P=0');

// 5. Pre-K weight is ignored when moving after the Pre-K year
const kOnly = clone(P0); kOnly.move = 'k';
const kOnly2 = clone(kOnly); kOnly2.w.prek = 10;
ok(JSON.stringify(E.run(D, kOnly).rows.map(x => x.pBest)) === JSON.stringify(E.run(D, kOnly2).rows.map(x => x.pBest)), 'move="k": Pre-K importance has no effect');

// 6. commute-only preference favours the shortest door-to-desk option
const conly = clone(P0); conly.w = { commute: 10, school: 0, community: 0, prek: 0 }; conly.conf = 'high';
const rco = E.run(D, conly);
ok(rco.rows[0].id === 'foresthills', 'commute-only: Forest Hills (14-min train) leads (got ' + rco.rows[0].id + ', ' + rco.rows[0].pBest.toFixed(2) + ')');

// 7. school-only preference (no satiation) favours the top-scoring feasible district
const sonly = clone(P0); sonly.w = { commute: 0, school: 10, community: 0, prek: 0 }; sonly.good = 100; sonly.conf = 'high'; sonly.max = 200;
const rso = E.run(D, sonly);
const topScore = D.slice().sort((a, b) => (b.ela + b.math) - (a.ela + a.math))[0].id;
ok(rso.rows[0].id === topScore, 'school-only: highest ELA+math average leads (' + topScore + ' expected, got ' + rso.rows[0].id + ')');

// 8. monotonicity: raising commute importance should not lower Forest Hills' P(best)
let prev = -1, mono = true;
[0, 2, 4, 6, 8, 10].forEach(l => { const Q = clone(P0); Q.w.commute = l; const p = E.run(D, Q, { n: 6000 }).rows.find(x => x.id === 'foresthills').pBest; if (p + 0.02 < prev) mono = false; prev = p; });
ok(mono, 'P(best) of the shortest-commute option is non-decreasing in commute importance (2pp MC tolerance)');

// 9. NYC zoned-school override moves Bayside up when the school scores high
const ov = clone(P0); ov.z26 = 95;
ok(E.run(D, ov).rows.find(x => x.id === 'bayside').pBest > base.rows.find(x => x.id === 'bayside').pBest, 'entering a 95% zoned school raises Bayside P(best)');

// 10. no NaN anywhere, all-zero weights handled
const zero = clone(P0); zero.w = { commute: 0, school: 0, community: 0, prek: 0 };
const rz = E.run(D, zero);
ok(rz.rows.every(x => isFinite(x.pBest) && isFinite(x.pTop3)) && Math.abs(sum(rz) - 1) < 1e-9, 'all-zero importance falls back to equal commute/school weights without NaN');
const s = E.sensitivity(D, P0, base);
ok(s.every(x => x[0].current || typeof x[0].flip === 'boolean'), 'sensitivity rows carry a flip flag');
ok(s.length === 4 && s.every(x => x[0] && x[10] && isFinite(x[0].pLeader)), 'sensitivity returns 4 criteria x 2 levels');

// 11. Monte Carlo precision: N=4000 vs N=40000 agree within 3pp for every district
const big = E.run(D, P0, { n: 40000, seed: 7 });
const maxDiff = Math.max(...base.rows.map(x => Math.abs(x.pBest - big.rows.find(y => y.id === x.id).pBest)));
ok(maxDiff < 0.03, 'N=4000 within 3pp of N=40000 with a different seed (max diff ' + (100 * maxDiff).toFixed(1) + 'pp)');

// 12. ties: order of the data must not decide the winner (reviewer H1)
const tieP = clone(P0); tieP.w = { commute: 0, school: 10, community: 0, prek: 0 }; tieP.good = 85;
const fwd = E.run(D, tieP), rev = E.run(D.slice().reverse(), tieP);
const tieDiff = Math.max(...fwd.rows.map(x => Math.abs(x.pBest - rev.rows.find(y => y.id === x.id).pBest)));
ok(tieDiff < 0.04, 'saturated school-only scenario: reversing the district order changes no P(best) by >4pp (max ' + (100 * tieDiff).toFixed(1) + 'pp)');
const cP = clone(P0); cP.w = { commute: 10, school: 0, community: 0, prek: 0 }; cP.ideal = 60; cP.queens = false;
const cf = E.run(D, cP), cr = E.run(D.slice().reverse(), cP);
ok(Math.max(...cf.rows.map(x => Math.abs(x.pBest - cr.rows.find(y => y.id === x.id).pBest))) < 0.04, 'saturated commute-only scenario is order-invariant');

// 13. hostile / malformed settings are cleaned
const bad = E.clean({ conf: 'x"]', move: 'zzz', metric: 1, w: { commute: 'abc', school: Infinity, prek: -3 }, good: NaN, z26: ' ', z28: '88.5', max: 'x' });
ok(bad.conf === 'mid' && bad.move === 'summer' && bad.metric === 'avg' && bad.w.commute === 8 && bad.w.school === 8 && bad.w.prek === 0 && bad.good === 85 && bad.z26 === null && bad.z28 === 88.5 && bad.max === 80, 'clean() whitelists enums and repairs bad numbers');
const inv = clone(P0); inv.ideal = 90; inv.max = 60;
ok(E.clean(inv).ideal === 55, 'ideal above the cap is clamped to cap minus 5');

// 14. sensitivity reproduces a direct run exactly (same N, common random numbers) and skips the current level
const s10 = E.sensitivity(D, P0, base);
const Qc = clone(P0); Qc.w.commute = 0;
ok(Math.abs(s10[0][0].pLeader - E.run(D, Qc).rows[0].pBest) < 1e-12, 'sensitivity scenario equals a direct run of the same settings');
const atTen = clone(P0); atTen.w.prek = 10;
ok(E.sensitivity(D, atTen, E.run(D, atTen))[3][10].current === true, 'a level equal to the current setting is skipped, not reported as a flip');

// 15. pre-K timing: a summer move lowers the chance of a lottery seat
const early = clone(P0); early.move = 'early'; const summer = clone(P0); summer.move = 'summer';
const gcE = E.run(D, early).rows.find(x => x.id === 'gardencity').value.prek, gcS = E.run(D, summer).rows.find(x => x.id === 'gardencity').value.prek;
ok(gcS < 0.15 && gcE > 0.4, 'Garden City (lottery) pre-K value: early ' + gcE.toFixed(2) + ' vs summer ' + gcS.toFixed(2));

// 16. NYC zoned-school override equal to the district mean changes nothing material (reviewer M1)
const same = clone(P0); same.z26 = (D.find(d => d.id === 'bayside').ela + D.find(d => d.id === 'bayside').math) / 2;
ok(Math.abs(E.run(D, same).rows.find(x => x.id === 'bayside').pBest - base.rows.find(x => x.id === 'bayside').pBest) < 0.03, 'entering the district mean as the zoned score leaves Bayside within 3pp');

// 17. data files in sync, seed 0 honoured
global.window = {}; const DJ = require('./data.js');
ok(JSON.stringify(DJ) === JSON.stringify(D), 'data.js and districts.json hold the same data');
ok(JSON.stringify(E.run(D, P0, { seed: 0 }).rows) !== JSON.stringify(base.rows), 'seed 0 is used, not replaced by the default');

console.log('\nDefault scenario:');
base.rows.slice(0, 8).forEach(x => console.log(x.name.padEnd(30), (100 * x.pBest).toFixed(1).padStart(5) + '%', 'top3 ' + (100 * x.pTop3).toFixed(0) + '%', 'door ' + x.door.toFixed(0)));
console.log('none feasible', base.pNone);
s.forEach(x => console.log(x.k, '0→', x[0].leader, (100 * x[0].pLeader).toFixed(0), '| 10→', x[10].leader, (100 * x[10].pLeader).toFixed(0)));
console.log(fails ? `\n${fails} FAILED` : '\nALL PASS');
process.exit(fails ? 1 : 0);
