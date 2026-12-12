# Independent QA Verification Proof — ReliabilityTools.co.in

**Audit Date:** December 12, 2026  
**Target Live Origin:** `https://reliabilitytools.co.in`  
**Local Build:** `dist/` (post-fix verified locally via `npm run typecheck`, `npm run build`, `qa_math_check.mjs`, and `dist/` HTML hygiene inspection; **pending `git push origin main`** due to local Schannel `SEC_E_UNTRUSTED_ROOT`, so live production still reflects the prior deployment until pushed).

---

## Executive PASS / FAIL Summary (Post-Fix)

| Check | Local / Code Status | Live Origin Status | Key Evidence |
| :--- | :---: | :---: | :--- |
| **1A. Live `robots.txt`** | **PASS** | **PASS** | `HTTP 200`; `Googlebot`, `Google-Extended`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot` all explicitly `Allow: /`. |
| **1B. Live `sitemap.xml`** | **PASS** | **PASS** | `HTTP 200`; valid XML `<urlset>` with `lastmod: 2026-12-12`. |
| **1C. Live `llms.txt` & `llms-full.txt`** | **PASS** | **PASS** | Both `HTTP 200`; `llms-full.txt` lists 118 indexable canonical URLs. |
| **1D. Live HTTP Security & Embed Headers** | **PASS** | **PASS** | `/` has `HSTS`, `CSP: frame-ancestors 'self'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`. `/embed/weibull` has `CSP: frame-ancestors *` (LMS embeds unblocked). `/api/docs/` has `X-Robots-Tag: index, follow` & `text/html`. |
| **2A. JSON-LD Syntax** | **PASS** | **PASS** | 6/6 JSON-LD blocks valid on tool pages; 5/5 valid on `/skill-test/` (`invalid=0`). |
| **2B. Prerendered HTML `<h1>` & FAQ Counts** | **PASS (Local `dist/`)** | *Pending Push* | `scripts/prerender.js` now keeps `fullLandingHtml` inside `<div id="root">` and replaces `<noscript>` with a single minimal `<p>` note. Local `dist/` check confirms `h1: 1`, `faq: 1` on all 6 tested routes. |
| **2C. Standards Hygiene (`IEC 61508` on unrelated tools)** | **PASS (Local `dist/`)** | *Pending Push* | `scripts/prerender.js` and `utils/schemaGenerator.ts` no longer hardcode `"ISO 14224, IEC 61508, API 570"` in `HowTo` step 2; `prerender.js` injects `toolEnrichment.standards` dynamically (fallback `"applicable reliability engineering standards"`). Local `dist/` check confirms `iec61508: 0` on `/tools/assessment/`, `/tools/mtbf/`, `/tools/weibull/`, `/tools/fmea/`, and `/skill-test/` (and `7` on `/tools/sil/`). |
| **2D. `Termle Daily` & `What is MTBF` on Safety/Unrelated Pages** | **PASS** | **PASS** | `TermleDaily=0` (`termle: 0`) and `WhatIsMTBF=0` (`whatIsMtbf: 0`) across all 6 tested pages. |
| **3A. Math: Zero-Failure MTBF (`T=8760, r=0`)** | **PASS** | *Pending Push* | `calculateMTBF(8760, 0) === Infinity` (`PASS`) and `calculateZeroFailureLowerMTBF(8760, 90) = 3804.42h` (`3804.4196614724856`, `PASS`). Call sites in `pages/Tools/MtbfCalculator.tsx` guarded to display `∞ (0 failures — use Lower Confidence Bound)` without `NaN` or crashes. |
| **3B. Math: Right-Censored Weibull & Identical Times** | **PASS** | **PASS** | Censored fit produces valid `beta`, `eta`, `R^2`; identical times guarded against `NaN`. |
| **3C. Math: SIL (CCF, PTC, `>0.1` Warning, SIL 4 `<1e-5`)** | **PASS** | **PASS** | `1oo2` (`CCF=5%, PTC=90%`) yields SIL 2 (`pfd=1.04e-3`); `lambdaDU * TI > 0.1` triggers `approximationWarning=true`; `PFD < 1e-5` classified as SIL 4. |
| **3D. Math: Low-Demand Poisson Spares & FMEA AIAG-VDA AP** | **PASS** | **PASS** | Exact Poisson ROP for `mu=0.493` at 95% SL = `2`; FMEA `S=9, O=2, D=2 (RPN=36)` flags `AP=High` (`H`). |
| **4A. Inter-Tool URL Chaining (`CalculationPipeline.tsx`)** | **PASS (Local Build)** | *Pending Push* | `components/CalculationPipeline.tsx` accepts `params?: Record<string, string \| number \| null \| undefined>`, filters via `Number.isFinite`, and appends query params to target links. Wired via `components/ToolContentLayout.tsx` from `MtbfCalculator`, `AvailabilityCalculator`, `WeibullAnalysis`, `LopaCalculator`, and `SilVerification`, and parsed on mount by `AvailabilityCalculator`, `SparePartEstimator`, `OptimalReplacement`, and `HazardRateCalculator`. |
| **4B. Typecheck & Production Build (`npm run build`)** | **PASS** | *Pending Push* | `npm run typecheck` (`tsc --noEmit`) exited with code `0` (`0` errors). `npm run build` exited with code `0` (`122` routes audited with `0` errors, `118` sitemap & `llms-full.txt` URLs, `122` static HTML routes generated in `dist/`). |

---

## 1. Live AI/SEO Endpoints & Security Headers (Raw Evidence)

### Endpoints (`Invoke-WebRequest` against `https://reliabilitytools.co.in`)
- `GET https://reliabilitytools.co.in/robots.txt` $\to$ `STATUS: 200`  
  Verified `User-agent:` blocks with `Allow: /`: `Googlebot`, `Google-Extended`, `Bingbot`, `Applebot`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `anthropic-ai`, `ClaudeBot`, `PerplexityBot`, `YouBot`, `CCBot`.
- `GET https://reliabilitytools.co.in/sitemap.xml` $\to$ `STATUS: 200` (`lastmod: 2026-12-12`).
- `GET https://reliabilitytools.co.in/llms.txt` $\to$ `STATUS: 200`.
- `GET https://reliabilitytools.co.in/llms-full.txt` $\to$ `STATUS: 200` (`Total Indexable Resources: 118`, `Last Generated: 2026-12-12`).

### Live HTTP Headers (`HEAD`)
- **`https://reliabilitytools.co.in/` (`200 OK`):**
  - `Content-Security-Policy: frame-ancestors 'self'`
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `X-Content-Type-Options: nosniff`
- **`https://reliabilitytools.co.in/embed/weibull` (`200 OK`):**
  - `Content-Security-Policy: frame-ancestors *` (no `X-Frame-Options` blocking embeds)
- **`https://reliabilitytools.co.in/api/docs/` (`200 OK`):**
  - `X-Robots-Tag: index, follow`
  - `Content-Type: text/html; charset=utf-8`

---

## 2. Post-Fix Local Prerendered HTML Hygiene (`dist/`)

Executed local `dist/` HTML inspection across the 6 target routes after `npm run build` (`exit code 0`):

```text
dist/tools/sil/index.html        { h1: 1, faq: 1, iec61508: 7, termle: 0, whatIsMtbf: 0 }
dist/tools/assessment/index.html { h1: 1, faq: 1, iec61508: 0, termle: 0, whatIsMtbf: 0 }
dist/tools/mtbf/index.html       { h1: 1, faq: 1, iec61508: 0, termle: 0, whatIsMtbf: 0 }
dist/tools/weibull/index.html    { h1: 1, faq: 1, iec61508: 0, termle: 0, whatIsMtbf: 0 }
dist/tools/fmea/index.html       { h1: 1, faq: 1, iec61508: 0, termle: 0, whatIsMtbf: 0 }
dist/skill-test/index.html       { h1: 1, faq: 1, iec61508: 0, termle: 0, whatIsMtbf: 0 }
```

*(Before the fix, live production HTML showed `h1=2 | FAQ=2` on all 6 routes and `IEC61508=1` on `/tools/assessment/`, `/tools/mtbf/`, `/tools/weibull/`, and `/tools/fmea/`. Once pushed to GitHub and deployed, live production will match the local `dist/` output above.)*

---

## 3. Post-Fix Math & Edge-Case Verification (`qa_math_check.mjs`)

Bundled `services/reliabilityMath.ts` directly via `esbuild` and executed `qa_math_check.mjs` (`exit code 0`, all assertions passed):

```text
MTBF(8760, 0): { zeroMtbf: Infinity, zeroConf: null, zeroLower90: 3804.4196614724856 }
PASS: Zero-failure 90% lower bound ~3804.4h (got 3804.42)
PASS: calculateMTBF(8760, 0) === Infinity (got Infinity)
PASS: MTBF confidence bounds valid for r=4, df=8
PASS: Weibull right-censored fit produces valid beta, eta, R^2
PASS: Weibull identical times guarded against NaN
PASS: 1oo2 with CCF=5% & PTC=90% yields SIL 2 (got SIL 2, pfd=1.04e-3)
PASS: lambdaDU * TI > 0.1 triggers approximationWarning=true
PASS: PFD < 1e-5 properly classified as SIL 4 (got SIL 4)
PASS: Exact Poisson ROP for mu=0.493 at 95% SL is 2 (got 2)
PASS: S=9, O=2, D=2 (RPN=36) flags AP=High (got H)
```

---

## 4. Inter-Tool URL Chaining & Build Output

- `components/CalculationPipeline.tsx`: Added optional `params?: Record<string, string | number | null | undefined>`, `ACCEPTED_PARAMS_BY_SLUG`, and `buildPipelineLink()` filtering to valid finite params (`Number.isFinite`), applied to both progress bar and next-step links.
- `components/ToolContentLayout.tsx`: Added `pipelineParams` prop and passed `<CalculationPipeline params={pipelineParams} />`.
- **Source calculators wired:** `MtbfCalculator.tsx`, `AvailabilityCalculator.tsx`, `WeibullAnalysis.tsx`, `LopaCalculator.tsx`, `SilVerification.tsx`.
- **Target calculators parsing URL query params on mount:** `AvailabilityCalculator.tsx`, `SparePartEstimator.tsx` (`?mtbf=`), `OptimalReplacement.tsx` (`?beta=&eta=`), `HazardRateCalculator.tsx` (`?beta=&eta=`).
- **Build & Typecheck:** `npm run typecheck` (`tsc --noEmit`) exited with code `0`; `npm run build` (`seo-audit.js && vite build && generate-sitemap.js && generate-llms-full.js && prerender.js`) exited with code `0` (`122` routes audited with `0` errors, `118` sitemap & `llms-full.txt` URLs, `122` static HTML routes generated in `dist/`).
