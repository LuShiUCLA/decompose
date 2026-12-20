// node tests/build_sources.mjs  -> writes sources.html (the quote audit shown to players)
import { writeFileSync } from "node:fs";
import { STAGES } from "../content.js";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const lab = (q) => q.startsWith("MANUSCRIPT: ") ? ["Study manuscript (R4.1)", q.slice(12)] : q.startsWith("MATH: ") ? ["Arithmetic", q.slice(6)] : q.startsWith("PUBMED: ") ? ["PubMed record", q.slice(8)] : q.startsWith("AUTHORS: ") ? ["PubMed author list", q.slice(9)] : q.startsWith("DSM-IV ") ? ["General reference", q] : ["Paper (PubMed abstract or PMC full text)", q];
let h = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sources and quote audit · The Daily Brief</title><link rel="stylesheet" href="style.css"><style>html,body{overflow:auto;height:auto}main{max-width:960px;margin:0 auto;padding:24px}.slide{background:#fff;border-radius:16px;padding:12px 16px;margin:10px 0}.q{font-size:14px;color:#5a5078;border-left:4px solid #eadff5;padding-left:10px;margin:6px 0}.tag{font-weight:800;font-size:12px;color:#c2456c}</style></head><body><main><p><a href="./">← Back to the game</a></p><h1>Sources and quote audit<span>The Daily Brief: Evidence Edition</span></h1>
<p>Each briefing slide below shows what Pip says and the passages it rests on. Passages marked "Paper" are quoted from the paper's PubMed abstract or, where noted, its PubMed Central full text. Passages marked "Study manuscript" come from the R4.1 manuscript on household language and new ADHD diagnoses. An automated check confirms that every number spoken or asked in the game appears in these passages.</p>`;
for (const s of STAGES) {
  h += `<section><h2>Briefing ${STAGES.indexOf(s) + 1}: ${esc(s.short)}</h2><p>${esc(s.cite)} <a href="https://doi.org/${esc(s.doi)}">doi.org/${esc(s.doi)}</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/${esc(s.pmid)}/">PMID ${esc(s.pmid)}</a>${s.pmcid ? ` · <a href="https://pmc.ncbi.nlm.nih.gov/articles/${esc(s.pmcid)}/">${esc(s.pmcid)} (full text)</a>` : ""}</p><p><b>Where the manuscript cites it:</b> ${esc(s.usedIn)}. <b>Why it was chosen:</b> ${esc(s.why)}</p>${s.note ? `<p><b>Note:</b> ${esc(s.note)}</p>` : ""}`;
  s.slides.forEach((sl, i) => {
    h += `<div class="slide"><b>Slide ${i + 1}. ${esc(sl.h)}</b><p>${esc(sl.say)}</p>${sl.ev.map((q) => { const [t, x] = lab(q); return `<div class="q"><span class="tag">${esc(t)}</span><br>"${esc(x)}"</div>`; }).join("")}${sl.calc ? `<div class="q"><span class="tag">Worked arithmetic</span><br>${esc(sl.calc)}</div>` : ""}</div>`;
  });
  h += `<h3>Questions</h3><ol>${s.questions.map((q) => `<li>${esc(q.q)}<br><b>Answer:</b> ${esc(q.a[q.c])}<br><span class="small">${esc(q.why)}</span></li>`).join("")}</ol></section>`;
}
h += `<p class="small">Game code and art: original. 3D engine: three.js (MIT). Font: Nunito (SIL Open Font License).</p></main></body></html>`;
writeFileSync(new URL("../sources.html", import.meta.url), h);
console.log("sources.html written");
