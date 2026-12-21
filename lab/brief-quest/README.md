# The Daily Brief: Evidence Edition

A first-person 3D study game that runs in any modern browser and in WebXR headsets. The player is the President. Pip, a kawaii briefing bot, gives five 4-minute "Presidential Daily Brief" presentations, one per research paper. After each briefing the player answers 4 multiple-choice questions, 30 seconds each, by pulling a slingshot back and launching a glowing slingdot at the answer target. Each debrief shows the score, the running total across all five briefings, and an explanation for every missed question; the final report repeats every miss with its explanation and lists the five papers.

## The five papers

These are five of the eight references added when the AJPM brief report (R3.1) was expanded into the research article (R4.1). They were chosen for direct relevance to the study question and for the strength of the source.

| # | Paper | Where the manuscript cites it |
|---|---|---|
| 1 | Morgan & Hu, Psychiatry Res 2023 (PMID 37595343) | Introduction ¶1, Discussion ¶1 |
| 2 | Flores & Tomany-Korman, Pediatrics 2008 (PMID 18519474) | Introduction ¶2 |
| 3 | Blumberg et al., Pediatrics 2010 (PMID 21123474) | Discussion ¶3 |
| 4 | Gordon et al., J Atten Disord 2006 (PMID 16481663) | Discussion ¶4 |
| 5 | Jangmo et al., JAACAP 2019 (PMID 30768391) | Discussion ¶4 |

Not used: Eiraldi et al. 2006, Morgan et al. 2015, and Loe & Feldman 2007. They support narrower points, and Eiraldi and Loe & Feldman are conceptual or review papers whose full text was not available here.

## Accuracy

Every slide in `content.js` lists the passages it rests on (`ev`). [`sources.html`](sources.html) shows them next to the narration.

- `node tests/check_content.mjs` checks the structure (5 × 8 slides × 30 s; 4 questions × 4 options) and that every number spoken, shown or asked appears in that briefing's passages.
- All 79 paper passages were matched word for word against the live PubMed abstract or PubMed Central full text on December 20, 2026. All 10 manuscript passages were matched against the R4.1 manuscript.
- PubMed links an erratum for Flores & Tomany-Korman 2008 (Pediatrics 2009;124(4):1265). Its publisher page is behind a bot check and has not been read. That briefing therefore teaches only the overall non-English vs English comparison and leaves out the abstract's racial and ethnic subgroup findings; its percentages are labeled as 2003–2004, before adjustment.
- The number check confirms each number appears in a quoted passage. Comparison groups, denominators and adjustment status were checked by reading (revised Dec 21, 2026 after an outside inspection).

## Play options

- Relaxed mode (checkbox on the title card) removes the 30-second question timer; each correct answer scores 100.
- Progress is saved in the browser's localStorage after each finished briefing; the title card then offers "Continue from briefing N". Nothing is sent to any server.
- Phones must be held sideways; in portrait the game pauses and asks the player to rotate.
- Without WebGL, the title card links to the text version (sources.html).

## Files

`index.html`, `style.css`, `game.js` (scene, slingshot, VR, scoring), `slides.js` (slide and board drawing), `content.js` (briefings and questions), `vendor/` (three.js r170 and its VRButton, MIT), `fonts/` (Nunito, SIL OFL), `assets/` (key art and its design notes).

## Tests

```
python3 -m http.server 8765 --bind 127.0.0.1      # from this folder
node tests/check_content.mjs
NODE_PATH=$(npm root -g) node tests/e2e.mjs        # Playwright; plays all 5 stages
node tests/build_sources.mjs                       # regenerates sources.html
```

`?speed=N` (QA only) runs the briefing clock N times faster; quiz timers stay real-time.
