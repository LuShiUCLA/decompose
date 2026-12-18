# 长岛学区决策助手 / Long Island school-district decision helper

A static, client-side tool (Simplified Chinese UI) for families who work in Manhattan and are comparing public elementary-school districts on Long Island and in Queens. Visitors set their commute limits and how much they care about commute time, grade 3–5 test scores, Asian student share and district pre-K access. A seeded Monte Carlo model (stochastic multicriteria acceptability analysis, SMAA; Lahdelma, Hokkanen & Salminen 1998) shows each district's probability of ranking first and of ranking in the top three. The page also shows what would change the answer, a mind map of next questions per candidate, the full data table, its assumptions and sources.

All computation runs in the visitor's browser. Nothing is sent anywhere. Settings are kept in `localStorage` and can be shared as a `#s=` link.

## Files

| File | What it is |
|---|---|
| `index.html` | The page: inputs, result chart, sensitivity, mind map, table, method, sources |
| `engine.js` | Decision engine (Dirichlet weights, triangular train times, normal score noise, Pre-K seat probability ranges) |
| `data.js` | 16 districts: NYSED 2025–26 grade 3–5 ELA/math proficiency and tested share, NYSED 2025–26 enrollment (Asian %), LIRR timetable commute (eff. 2026-11-09), pre-K status with source |
| `test_engine.js` | 28 behavioural tests of the engine (`node test_engine.js`) |
| `districts.json` | Same data as `data.js`, read by the tests (a test checks the two match) |

## Deployment

GitHub Pages serves this tool from the `gh-pages` branch, folder `li-schools/`. After a change here, copy `index.html`, `engine.js`, `data.js` and `README.md` to that folder.

## Updating the data

Edit `data.js` (one object per district). Every value has a source listed at the bottom of `index.html`; keep those in step. After any change, run `node test_engine.js`.

Data compiled December 2026. Not advice: eligibility, attendance boundaries and pre-K arrangements must be confirmed with each district and with NYC Public Schools.
