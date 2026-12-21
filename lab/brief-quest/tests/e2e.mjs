// End-to-end test: node tests/e2e.mjs [url]  (default http://127.0.0.1:8765/)
// Plays all five stages at 60x clock speed, mixing slingshot drags and keyboard auto-aim.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // global install: run with NODE_PATH=$(npm root -g)
const url = process.argv[2] || "http://127.0.0.1:8765/";
const shots = process.env.SHOTS || "/tmp/bq-shots";
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
page.on("requestfailed", (r) => errors.push("requestfailed: " + r.url()));
await page.goto(url + "?speed=60");
await page.waitForFunction(() => window.__bq);
await page.screenshot({ path: `${shots}/00-title.png` });
await page.fill("#player-name", "Test");
await page.click("#btn-start");
const phase = () => page.evaluate(() => window.__bq.phase);
let fail = 0; const check = (c, m) => { if (!c) { fail++; console.log("FAIL", m); } else console.log("ok  ", m); };
check(await phase() === "brief", "briefing starts after Start");
await page.waitForTimeout(800);
await page.screenshot({ path: `${shots}/01-brief.png` });
for (let st = 0; st < 5; st++) {
  await page.waitForFunction(() => window.__bq.phase === "quiz", null, { timeout: 15000 });
  if (st === 0) await page.screenshot({ path: `${shots}/02-quiz.png` });
  for (let q = 0; q < 4; q++) {
    await page.waitForFunction((q) => window.__bq.G.q === q && !window.__bq.G.locked, q, { timeout: 15000 });
    const c = await page.evaluate(() => { const G = window.__bq.G; return window.__bq.STAGES[G.stage].questions[G.q].c; });
    if (st === 0 && q === 0) { // real slingshot drag: pull down-and-back, release
      const aim = await page.evaluate((c) => window.__bq.findAim(c), c);
      check(!!aim, "a slingshot drag exists that reaches the correct target");
      await page.mouse.move(640, 300); await page.mouse.down(); await page.mouse.move(640 + aim.dx, 300 + aim.dy, { steps: 8 });
      await page.screenshot({ path: `${shots}/03-aiming.png` }); await page.mouse.up();
      const launched = await page.evaluate(() => window.__bq.shot.live || window.__bq.G.locked);
      check(launched, "drag-and-release launches a slingdot");
      await page.waitForFunction(() => !window.__bq.shot.live, null, { timeout: 8000 });
      const hit = await page.evaluate(() => window.__bq.G.locked);
      check(hit && (await page.evaluate(() => window.__bq.G.stageRes[0].answers[0])) === c, "a real mouse drag hits the correct target");
      if (!hit) await page.keyboard.press("abcd"[c]);
    } else if (q === 3 && st % 2 === 0) await page.keyboard.press("abcd"[(c + 1) % 4]); // deliberate miss
    else if (q === 2 && st === 4) { /* let the 30 s run out */ }
    else await page.keyboard.press("abcd"[c]);
    try { await page.waitForFunction(() => window.__bq.G.locked, null, { timeout: 40000 }); }
    catch (e) { console.log("state", await page.evaluate(() => JSON.stringify({ G: window.__bq.G, shot: window.__bq.shot }))); throw e; }
    if (st === 0 && q === 1) await page.screenshot({ path: `${shots}/04-feedback.png` });
  }
  await page.waitForFunction(() => ["results", "final"].includes(window.__bq.phase), null, { timeout: 15000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${shots}/05-results-${st + 1}.png` });
  const card = await page.textContent("#result-card");
  if (st < 4) { check(/of 4 correct/.test(card) && /Running total/.test(card), `stage ${st + 1} debrief shows score and running total`); await page.click("#btn-continue"); }
  else check(/of 20 correct/.test(card) && /Every question you missed/.test(card), "final report shows overall score and missed explanations");
}
const G = await page.evaluate(() => ({ asked: window.__bq.G.asked, correct: window.__bq.G.correct, missed: window.__bq.G.stageRes.flatMap((x) => x.missed).length }));
check(G.asked === 20, `20 questions asked (${G.asked})`);
check(G.correct + G.missed === 20, `correct ${G.correct} + missed ${G.missed} = 20`);
const card = await page.textContent("#result-card");
check(card.includes("time ran out"), "timeout recorded as a miss with explanation");
await page.evaluate(() => document.getElementById("panel").scrollTo(0, 0));
await page.screenshot({ path: `${shots}/06-final.png` });
check(errors.length === 0, "no console errors or failed requests" + (errors.length ? ": " + errors.join(" | ") : ""));
await browser.close();
console.log(fail ? `${fail} FAILED` : "E2E PASS");
process.exit(fail ? 1 : 0);
