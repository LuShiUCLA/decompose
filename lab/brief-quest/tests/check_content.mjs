// Content audit: node tests/check_content.mjs
// 1. Structure: 5 stages x 8 slides x 30 s = 4 min each; 4 questions x 4 options.
// 2. Every number in narration, slide visuals, questions, options and explanations
//    must appear in that stage's evidence quotes (ev) or worked calculation (calc).
// 3. Narration length must fit a 30-second slide (<= 75 words).
import { STAGES, SLIDE_SECONDS, QUESTION_SECONDS } from "../content.js";

let fail = 0;
const bad = (m) => { fail++; console.log("FAIL", m); };
const ALWAYS = new Set(["1", "2", "3", "4", "5", "95", "0"]); // ordinals, "95% CI", "1 = no difference"

const nums = (s) => (String(s).match(/\d{1,3}(?:,\d{3})+(?!\d)|\d+(?:\.\d+)?/g) || []).map((n) => n.replace(/,/g, ""));
const norm = (s) => String(s).replace(/(\d)[, ](?=\d{3}\b)/g, "$1").replace(/\u2212/g, "-").replace(/\s+/g, " ");

if (STAGES.length !== 5) bad("need 5 stages");
if (SLIDE_SECONDS * 8 !== 240) bad("slides must total 240 s");
if (QUESTION_SECONDS !== 30) bad("questions must be 30 s");

for (const st of STAGES) {
  const evidence = norm(st.slides.flatMap((s) => [...s.ev, s.calc || ""]).join(" | ") + " | " + st.cite);
  const has = (n) => ALWAYS.has(n) || evidence.includes(n) ||
    // allow rounding of a decimal that appears in evidence (e.g. 40.84 -> 41, -56.40 -> 56)
    nums(evidence).some((e) => e.includes(".") && Math.round(parseFloat(e)) === parseFloat(n) && !n.includes("."));
  if (st.slides.length !== 8) bad(`${st.id}: ${st.slides.length} slides`);
  st.slides.forEach((s, i) => {
    const words = s.say.split(/\s+/).length;
    if (words > 75) bad(`${st.id} slide ${i + 1}: ${words} words`);
    if (!s.ev.length) bad(`${st.id} slide ${i + 1}: no evidence`);
    for (const n of nums(s.say + " " + JSON.stringify(s.vis) + " " + s.h)) if (!has(n)) bad(`${st.id} slide ${i + 1}: number ${n} not in evidence`);
  });
  if (st.questions.length !== 4) bad(`${st.id}: ${st.questions.length} questions`);
  st.questions.forEach((q, i) => {
    if (q.a.length !== 4) bad(`${st.id} Q${i + 1}: needs 4 options`);
    if (!(q.c >= 0 && q.c < 4)) bad(`${st.id} Q${i + 1}: bad answer index`);
    if (new Set(q.a).size !== 4) bad(`${st.id} Q${i + 1}: duplicate options`);
    // numbers in distractors may be deliberately wrong; check question, correct option and explanation
    for (const n of nums(q.q + " " + q.a[q.c] + " " + q.why)) if (!has(n)) bad(`${st.id} Q${i + 1}: number ${n} not in evidence`);
  });
  const pos = st.questions.map((q) => q.c);
  if (new Set(pos).size < 3) bad(`${st.id}: answer positions too predictable ${pos}`);
}
console.log(fail ? `${fail} problem(s)` : "content OK: 5 briefings x 8 slides x 30 s; 20 questions; all numbers traced to evidence");
process.exit(fail ? 1 : 0);
