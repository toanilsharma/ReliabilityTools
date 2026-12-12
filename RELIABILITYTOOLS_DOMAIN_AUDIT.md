# Deep Domain, Mathematical, Workflow & Content Architecture Audit — ReliabilityTools.co.in

**Audit Date:** December 12, 2026  
**Scope:** All 47 Calculators, Calculation Solvers (`services/reliabilityMath.ts`), Route Templates (`ToolContentLayout.tsx`, `prerender.js`), Content & Standards Mappings (`contentMapping.ts`, `toolKnowledgeRegistry.ts`), Export/Embed/Share Engine, `/skill-test/`, Play Hub, Templates, Professor Adoption, and GEO Moat.

---

## 1. Domain Readiness Scorecard

| # | Domain Audit Pillar | Score | 1-Line Justification |
| :-: | :--- | :---: | :--- |
| 1 | **Mathematical, Statistical & Engineering Rigor** | **68 / 100** | Solid core formulas, but critical discrepancies exist in `calculateMTBF(r=0)`, simplified `calculateSIL` (no CCF/DC/PTC, `PFD < 1e-5` returns SIL 0), Normal-approx `calculateSpareParts`, and a Duval Triangle 1 `D2`/`DT` boundary bug. |
| 2 | **Site-Wide Template & Content Hygiene** | **62 / 100** | `getArticleForTool()` falls back to the MTBF guide for ~13 unrelated tools, `prerender.js` injects generic `ISO 14224 / IEC 61508 / FMEA` boilerplate on 36/47 tools, and `LearnByPlayingCard` puts **Termle Daily** on SIL/API 570 safety pages. |
| 3 | **Real-World Engineer Workflows (CMMS, Chaining, Export)** | **71 / 100** | Branded PDFs (now with Audit Stamp) and 16-tool `useShareableState` are strong, but `CalculationPipeline` links are static (zero parameter handoff between tools), and 31 tools lack shareable URL state or bulk Excel paste. |
| 4 | **Skill Assessment (`/skill-test/`), Play Hub & Templates** | **74 / 100** | Rich 5-file question bank and clean PDF certificate, but `>=90%` awards `"Master Certified Reliability Engineer (CRE)"` (trademark risk) with no Credential ID, and `Quiz.tsx` blocks `Ctrl+C`/`F12` while losing state on refresh. |
| 5 | **College Professor & University Syllabus Adoption** | **76 / 100** | `ProfessorsToolkit.tsx` labs, BibTeX/IEEE/APA citations, and Classroom Mode are strong differentiators, but only 9/47 tools expose `CalculationProofDrawer` ("show your work"), and famous textbook presets (Abernethy, OREDA) are sparse. |
| 6 | **LLM Citation Moat & Ecosystem Authority (GEO)** | **79 / 100** | `llms.txt`, `llms-full.txt` (118 URLs), Wikidata entity graphs, and `HowTo`/`FAQPage` schemas are strong, but 36/47 prerendered HTML pages still lack tool-specific formulas/FAQs, and there is no `"Free Alternative to ReliaSoft/exSILentia"` comparison hub. |

- **Plant Engineer Trust Score:** **70 / 100** *(Held back by SIL simplification gaps, Duval D2/DT boundary bug, zero-failure MTBF bug, and static inter-tool pipelines.)*
- **Professor Adoption Score:** **77 / 100** *(Strong syllabus labs, citations, and Classroom Mode; needs universal `CalculationProofDrawer` and textbook datasets.)*

---

## 2. Mathematical & Standards Discrepancy Log

| Tool | File : Line | Severity & Blast Radius | Issue | Standard / Benchmark | Exact Fix |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **Weibull 2P** | `services/reliabilityMath.ts:56-60` | **High** *(Single Tool)* | Uses Rank Regression on Y (`RRY`) only; no `RRX` (default in ReliaSoft Weibull++ for time-to-failure) or `MLE`. Identical failure times (`count*sumXX - sumX^2 === 0`) produce `NaN`/`Infinity`. | **IEC 61649**, ReliaSoft Weibull++ | Guard `denom === 0` (return clean error); add `RRX` / `RRX vs RRY` toggle (`beta_RRX = sxx / sxy` or swap axes) and optional MLE solver. |
| **Weibull 3P** | `services/reliabilityMath.ts:106-137` | **Medium** *(Single Tool)* | Coarse 100-step grid search `[0, minT]` with `Math.max(0.0001, d.time - t0)` distorts small-time datasets (`t < 0.1 hr`) and clamps suspensions before `t0`. | **IEC 61649** | Use golden-section / Brent search over `(0, minFailedTime)` and exclude/flag suspensions `< t0` instead of clamping to `0.0001`. |
| **MTBF (Zero Failures)** | `services/reliabilityMath.ts:193-196` | **Critical** *(Site-Wide Math)* | `if (failures === 0) return totalTime;` — Mathematically false! Zero failures in $T$ hours does **not** mean $\text{MTBF} = T$; MTBF point estimate is undefined ($\infty$) and must be expressed as a Chi-Square lower bound. | **IEC 60605-4**, **MIL-HDBK-338B** | Return `Infinity` / `null` for point MTBF when `r = 0` and display the 1-sided lower confidence bound $\theta_L = \frac{2T}{\chi^2_{2, 1-\alpha}}$. |
| **MTBF Confidence Bounds** | `services/reliabilityMath.ts:550-589` | **High** *(Single + Shared)* | (1) `chi2Inv()` uses Wilson-Hilferty even for `df = 2` or `df = 4` (where comment at line 547 admits it's only accurate for `df > 10`); (2) `if (failures === 0) return null;` blocks 0-failure lower bounds; (3) Hardcodes failure-terminated `2r` without offering time-terminated `2r+2` for $\theta_L$. | **IEC 60605-4**, **MIL-HDBK-338B** | Add exact closed-form `if (df === 2) return -2 * Math.log(1 - p)` (already in `MtbfCalculator.tsx:62`!), support `r = 0` 1-sided $\theta_L$, and add a Time-Terminated (`2r+2`) vs Failure-Terminated (`2r`) selector. |
| **SIL Verification** | `services/reliabilityMath.ts:404-438` | **Critical** *(Single Tool)* | (1) **Bug:** `if (pfd >= 1e-5 && pfd < 1e-4) silLevel = 4;` — Any `PFDavg < 1e-5` (e.g. `2e-6`) silently returns **`SIL 0` ("Unrated")** instead of **SIL 4**! (2) **Oversimplification:** Ignores Common Cause Factor ($\beta$), Diagnostic Coverage ($\lambda_{DD}$, $\text{MTTR}$), Proof Test Coverage ($PTC < 100\%$), Mission Time ($T_M$), HFT/SFF architectural constraints, and has no warning when $\lambda_{DU} \cdot T_I > 0.1$ (where `2oo2` / `1oo1` linear approximations exceed `1.0`). | **IEC 61508-6 Annex B**, **IEC 61511**, exSILentia | Fix SIL 4 check to `if (pfd > 0 && pfd < 1e-4) silLevel = 4`; cap `pfd <= 1.0`; add $\beta$-factor CCF, $PTC$, $\lambda_{DD}$/$\text{MTTR}$ inputs, and a red warning banner when $\lambda_{DU} \cdot T_I > 0.1$. |
| **Duval Triangle 1** | `pages/Tools/DuvalTriangle.tsx:67` | **Critical** *(Single Tool)* | Polygon boundary bug: `if (pctC2H2 >= 29 \|\| (pctC2H2 >= 13 && pctC2H4 >= 23 && pctCH4 < 40))` uses **`pctCH4 < 40`** instead of **`pctC2H4 < 40`**! Samples like `CH4=55%, C2H4=30%, C2H2=15%` misclassify as **T3** instead of **D2**, and `CH4=30%, C2H4=55%, C2H2=15%` misclassify as **D2** instead of **DT**. | **IEC 60599**, **IEEE C57.104-2019** | Replace line 67 with exact IEC 60599 D2 polygon: `if (pctC2H2 >= 29 \|\| (pctC2H2 >= 13 && pctC2H4 >= 23 && pctC2H4 < 40))` and DT polygon: `if ((pctC2H2 >= 4 && pctC2H2 < 13 && pctC2H4 >= 50) \|\| (pctC2H2 >= 13 && pctC2H2 < 29 && pctC2H4 >= 40))`. |
| **Spare Parts Estimator** | `services/reliabilityMath.ts:268-293` | **High** *(Single Tool)* | Uses Normal approximation `SS = Z * Math.sqrt(leadTimeDemand)` for all demand levels. When $\mu_{LT} < 5$ (e.g., `SparePartEstimator.tsx:692` has $\mu_{LT} = 0.493$), Normal approximation **underestimates** required spares vs. exact Poisson CDF (contradicting `llms.txt:146`). | **ISO 14224**, **API 689**, Exact Poisson | Compute exact cumulative Poisson $\sum_{k=0}^s \frac{\mu^k e^{-\mu}}{k!} \ge SL$ to find minimum integer $s$ (reorder point), then `SS = s - leadTimeDemand`. |
| **Monte Carlo RBD** | `services/reliabilityMath.ts:220-266` | **Medium** *(Single Tool)* | CCF adjusts reliability (`r + (1 - r) * ccfBeta`) rather than decomposing failure probability / hazard rate, and uses unseeded `Math.random()` causing jitter on re-renders. | **IEC 61078**, **IEC 61508** | Use analytical $\beta$-factor decomposition $Q_{\text{sys}} = Q_{\text{CCF}} + (1 - Q_{\text{CCF}}) \prod (1 - (1-\beta)Q_i)$ or seeded PRNG (Mulberry32) for reproducible Monte Carlo runs. |
| **K-out-of-N** | `services/reliabilityMath.ts:603-627` | **Medium** *(Single Tool)* | `factorial(n)` overflows `Infinity` for $n > 170$ and loses integer precision for $n > 21$. | **IEC 61078** | Compute $\binom{n}{i}$ iteratively or via log-gamma (`lgamma`) and guard $n \le 500$ cleanly. |
| **FMEA Calculator** | `pages/Tools/FmeaCalculator.tsx:97-102` | **High** *(Single Tool)* | Computes legacy **RPN ($S \times O \times D$)** only; does not calculate **AIAG & VDA (2019) Action Priority (AP: High / Medium / Low)** despite citing AIAG & VDA 2019 in FAQs & `toolKnowledgeRegistry.ts`. | **AIAG & VDA FMEA Handbook (2019)** | Add a `getActionPriority(s, o, d)` lookup table returning `AP: High / Medium / Low` alongside RPN in both the quick calculator and worksheet grid. |
| **API 570 Remaining Life** | `pages/Tools/Api570Calculator.tsx:85-96` | **Medium** *(Single Tool)* | Hardcodes a `0.001 mm/yr` floor on `governingRate` (producing `4,760 yrs` remaining life when $t_{\text{actual}} = t_{\text{prev}}$) and lacks an **Imperial (`in` / `mpy`)** toggle despite `ProfessorsToolkit.tsx:155` using `in` & `mpy`. | **API 570 §6 & §7**, **ASME B31.3** | Display `"Zero Measurable Corrosion"` when $\text{CR} = 0$, cap displayed RL at `> 50 yrs`, and add an `mm ↔ inches (mpy)` unit toggle. |
| **OEE Calculator** | `services/reliabilityMath.ts:306-341` | **Low** *(Single Tool)* | Allows `rejectCount > totalCount` without clamping `goodCount >= 0` before computing `quality`, and clamps `performance` silently at `1.5` (`150%`) without warning the user of an unrealistic Ideal Cycle Time. | **ISO 22400**, **SEMI E10** | Clamp `rejectCount <= totalCount` with validation feedback and surface a warning when Performance `> 100%`. |

---

## 3. Site-Wide Template & Content Hygiene Table

| Category | Location | Severity & Blast Radius | Exact Issue | Exact Fix |
| :--- | :--- | :---: | :--- | :--- |
| **Wrong "Read Our Guide" Fallback** | `data/contentMapping.ts:301-304` | **Critical** *(Site-Wide — 13+ Tools)* | `getArticleForTool()` ends with `\|\| CONTENT_MAPPINGS[0]`! Any tool missing from `CONTENT_MAPPINGS` (`assessment`, `eoq`, `fta`, `markov`, `k-out-of-n`, `confidence-interval`, `validator`, `growth`, `warranty`, `cost-risk`, `gearbox`, `lubricant-life`, `converter`, `test-planner`) displays **"Read our guide: What is MTBF?"**. | Return `null` when no match exists (or map all 47 tools explicitly to relevant guides such as `rcm-complete-guide`, `preventive-vs-predictive-maintenance`, or new dedicated guides). |
| **Duplicate / Mismatched Prerender Shell** | `scripts/prerender.js:270-355, 559-586` | **High** *(Site-Wide — 36/47 Tools)* | `TOOL_ENRICHMENT` only covers 11 tools. The remaining **36 tools** receive generic boilerplate citing **ISO 14224, IEC 61508, and AIAG & VDA FMEA** (even on `/tools/assessment/`, `/tools/eoq/`, `/tools/converter/`), and `SilVerification` / other tools render `<h2>Frequently Asked Questions</h2>` inside `prerender.js` and `ToolContentLayout.tsx`. | Source `prerender.js` enrichment from a shared JSON/JS export of `TOOL_KNOWLEDGE_REGISTRY` so all 47 tools emit accurate formulas & standards. |
| **Playful Game Card on Safety-Critical Pages** | `components/LearnByPlayingCard.tsx:114-120` | **High** *(Site-Wide — Safety Tools)* | `getGameForRoute()` defaults to **"Termle Daily — Daily Diagnostic Challenge 🎮"** on `/tools/sil/`, `/tools/lopa/`, `/tools/api-570-remaining-life/`, `/tools/npsh-cavitation/`, `/tools/duval-triangle/`, and `/tools/assessment/`. | Suppress `LearnByPlayingCard` on safety/compliance tools (`sil`, `lopa`, `api-570`, `duval-triangle`, `npsh-cavitation`) or route them to a serious forensic case in `/failure-museum/`. |
| **Duplicate `BreadcrumbList` Schema** | `components/JsonLd.tsx:31-43` & `components/ToolContentLayout.tsx:66-70` | **Medium** *(Site-Wide — 47 Tools)* | `Layout.tsx` renders `<JsonLd />` (emitting `BreadcrumbList` from `routes-registry.ts`), and `ToolContentLayout.tsx` emits a **second** `BreadcrumbList` whose intermediate crumb points to `/tools/mtbf/` instead of `/tools/`. | Remove `breadcrumbSchema` from `ToolContentLayout.tsx` so `JsonLd.tsx` is the single canonical source of `BreadcrumbList`. |
| **KaTeX Crawl & Copy-Paste Pollution** | `pages/Tools/*.tsx`, `components/TheoryBlock.tsx` | **Medium** *(Site-Wide)* | `react-katex` outputs both hidden `.katex-html` and `.katex-mathml` containing raw TeX `<annotation encoding="application/x-tex">`, causing Google snippets & naive scrapers to concatenate MathML + raw LaTeX (`PFDavg = λDU⋅TI/2 P F D a v g = \frac{\lambda_{DU}...`). | Add `.katex-mathml { speak: literal-punctuation; }` / clean `aria-label` summaries on formula containers, and ensure `prerender.js` & `llms.txt` expose clean Unicode/plain-text formulas alongside LaTeX. |
| **Skill Test Credential Title & Anti-Cheat** | `pages/SkillTest/Results.tsx:22`, `pages/SkillTest/Quiz.tsx:33-56` | **High** *(Skill Test)* | (1) `>= 90%` awards **`Master Certified Reliability Engineer (CRE)`** — risks trademark/credential confusion with ASQ's official **CRE** certification; (2) Certificate PDF has **no unique Credential ID**; (3) `Quiz.tsx` blocks `F12` & `Ctrl+C` (hurting screen readers) and loses progress on refresh (`location.state`). | Rename title to **`Master Reliability Engineering Specialist (Assessment Distinction)`**, generate a deterministic Credential ID (`RT-SKILL-YYYY-XXXX`), and persist active quiz state in `sessionStorage`. |
| **FMEA / Assessment Unguarded `window`** | `pages/Tools/FmeaCalculator.tsx:46`, `pages/Tools/MaturityAssessment.tsx:35` | **Medium** *(2 Tools)* | `const shareUrl = window.location.href;` without `typeof window !== 'undefined'` guard. | Guard with `typeof window !== 'undefined' ? window.location.href : ...` or migrate to `useShareableState`. |

---

## 4. Top 10 "Category-Defining" Upgrades (Impact vs. Effort)

| Rank | Upgrade | Impact | Effort | Why It Wins Engineers, Professors & LLMs |
| :-: | :--- | :---: | :---: | :--- |
| 1 | **Fix SIL Verification (`SIL 4 < 1e-5`, CCF $\beta$, PTC, $\lambda_{DD}$)** | **Critical** | **Moderate** | Makes `/tools/sil/` genuinely IEC 61508-6 compliant and trustworthy for process safety engineers. |
| 2 | **Fix Duval Triangle 1 `D2`/`DT` Boundary (`%C2H4 < 40`)** | **Critical** | **Quick Win** | Eliminates a silent transformer fault misclassification bug against IEC 60599 / IEEE C57.104. |
| 3 | **Fix `contentMapping.ts` MTBF Fallback & `LearnByPlayingCard` on Safety Pages** | **High** | **Quick Win** | Stops 13+ tools from linking to the wrong guide and preserves enterprise credibility on SIL/API 570 pages. |
| 4 | **Exact Poisson Spares + `r = 0` Chi-Square Lower Bound (`IEC 60605-4`)** | **High** | **Quick Win** | Aligns `SparePartEstimator` and `ConfidenceInterval`/`MTBF` with real-world reliability math and `llms.txt`. |
| 5 | **Inter-Tool Parameter Chaining in `CalculationPipeline.tsx`** | **High** | **Moderate** | Passing `?mtbf=...&mttr=...` from MTBF $\to$ Availability $\to$ Spares turns isolated calculators into an integrated RAMS workbench. |
| 6 | **Excel / SAP / Maximo Direct Paste & CSV Censoring Parser (Weibull, Pareto, MTBF)** | **High** | **Moderate** | Engineers paste 2-column Excel data (`Time`, `F/S`) directly without reformatting; huge daily workflow time-saver. |
| 7 | **AIAG & VDA (2019) Action Priority (AP: High/Med/Low) in FMEA** | **High** | **Quick Win** | Modernizes `FmeaCalculator` beyond legacy RPN, matching automotive & industrial OEM audit requirements. |
| 8 | **Verified Textbook Presets (Abernethy Weibull, OREDA Pumps, IEEE 493)** | **High** | **Quick Win** | Lets professors load canonical textbook datasets in 1 click during lectures. |
| 9 | **Sync All 47 Tools into `scripts/prerender.js` + Remove Duplicate `BreadcrumbList`** | **High** | **Moderate** | Gives all 47 pre-rendered HTML pages accurate formulas, standards, and FAQs for Googlebot & AI crawlers. |
| 10 | **Skill Test Credential Renaming + Deterministic Credential ID + `sessionStorage` Recovery** | **Medium** | **Quick Win** | Protects brand integrity (no ASQ CRE confusion), prevents lost quiz sessions on refresh, and makes certificates LinkedIn-credible. |

---

## 5. Implementation Blueprint (Batched PR Plan)

### Batch 1 — Mathematical & Safety-Critical Fixes (Zero UI Disruption)
- Fix `calculateSIL` (`pfd < 1e-4` -> SIL 4, cap `pfd <= 1`, add $\lambda_{DU} \cdot T_I > 0.1$ warning, optional CCF $\beta$ & $PTC$).
- Fix `classifyDuvalTriangle1` in `DuvalTriangle.tsx:67` (`pctC2H4 < 40` for D2, `pctC2H4 >= 40` for DT).
- Fix `calculateMTBF(r=0)` & `chi2Inv(df=2)` + 0-failure lower bound in `services/reliabilityMath.ts`.
- Fix `calculateSpareParts` to use exact cumulative Poisson CDF alongside Normal approximation for large $\mu$.

### Batch 2 — Site-Wide Content Hygiene & Schema Cleanup
- Fix `data/contentMapping.ts:303` fallback (`null` instead of `CONTENT_MAPPINGS[0]`) and add mappings for missing tools.
- Suppress `LearnByPlayingCard` on safety-critical routes (`sil`, `lopa`, `api-570`, `duval-triangle`, `npsh-cavitation`).
- Remove duplicate `BreadcrumbList` from `ToolContentLayout.tsx` and guard `window.location.href` in `FmeaCalculator.tsx` / `MaturityAssessment.tsx`.
- Sync `scripts/prerender.js` enrichment to cover all 47 tools accurately.

### Batch 3 — High-ROI Engineering & Educator Upgrades
- Add **AIAG & VDA Action Priority (AP)** to `FmeaCalculator.tsx`.
- Add **Abernethy / OREDA / IEEE 493** 1-click textbook presets to `WeibullAnalysis.tsx` and `MtbfCalculator.tsx`.
- Update `/skill-test/` Results rank title (remove `CRE`), add Credential ID, and persist active quiz state in `sessionStorage`.
- Enable URL parameter chaining in `CalculationPipeline.tsx` (MTBF $\to$ Availability $\to$ Spares $\to$ LCC).
