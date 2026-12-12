# Comprehensive Codebase & Product Audit Report — ReliabilityTools.co.in

**Audit Date:** December 12, 2026  
**Scope:** Full-Stack Architecture, Performance & Core Web Vitals, UI/UX & Motion Craft, Technical SEO, GEO/AEO (AI Search), Industrial Engineering Rigor, Educator/Engineer Growth Loops, Security, Accessibility & Production Readiness.  
**Repository:** `reliabilitytools` (122 registered routes, 47 calculators, 21 learning articles, 12 industry hubs, 5 games, 15 Failure Museum cases).

---

## 1. Executive Scorecard

| # | Audit Pillar | Score | 1-Line Justification |
|---|---|---|---|
| 1 | **Performance, Cross-Device Loading & Reliability** | **64 / 100** | Good route-level lazy loading, but a **1.12 MB** main JS chunk (`index-Bg0c_J7O.js`), duplicate charting/flow libraries (`echarts` + `recharts`, `@xyflow/react` + `reactflow`), and uncleaned `setTimeout`s hurt mid-range mobile performance. |
| 2 | **UI/UX, Visual Polish, Animations & Craft** | **72 / 100** | Clean Tailwind/dark-mode aesthetic, yet undermined by zero `prefers-reduced-motion` support, native `window.alert()` dialogs, hover-only tooltips (`HelpTooltip`), and a jarring white `.landing-shell-container` flash before React mounts. |
| 3 | **Technical SEO & Search Visibility** | **82 / 100** | Strong `routes-registry.ts` single source of truth, `301!` Netlify redirects, and 118-URL sitemap, but undermined by stale non-canonical links in `index.html` `<noscript>`, `manifest.json` `/#/` shortcuts, and `/api/*` header collisions with `/api/docs/`. |
| 4 | **GEO & AEO (LLM & AI Search Discovery)** | **76 / 100** | `llms.txt` and rich JSON-LD (`WebApplication`, `HowTo`, `FAQPage`) exist, but `llms.txt` cites 5 redirecting non-canonical URLs, lacks `/llms-full.txt` and `OAI-SearchBot` in `robots.txt`, and `prerender.js` only enriches 11 of 47 tools. |
| 5 | **Content Quality & Engineering Rigor** | **84 / 100** | Strong mathematical core (`reliabilityMath.ts`) with KaTeX rendering, but only 7/47 tools expose the Glass-Box `CalculationProofDrawer`, SI/Imperial unit switching is inconsistent, and several tools lack boundary/regime warnings. |
| 6 | **Growth Features (Engineers & Professors)** | **78 / 100** | `ShareAndExport`, `ProfessorsToolkit`, and `EmbedView` are strong foundations, but **LMS iframe embedding is actively blocked** by `X-Frame-Options: SAMEORIGIN`, only 16/47 tools support `useShareableState`, and there is no Projector/Classroom mode. |
| 7 | **Production Blind Spots (A11y, Security, Telemetry)** | **58 / 100** | **31 npm vulnerabilities (1 Critical, 19 High)** including `dompurify` XSS advisories, TypeScript type-check errors (`tsc_error_log.txt`), missing CSP header, and `100vh` mobile Safari viewport quirks. |

**Overall Platform Score: 73 / 100** — *Strong domain foundation and SEO architecture, held back by bundle bloat, a few critical production header/security misconfigurations, and uneven adoption of your best engineering UX components across all 47 tools.*

---

## 2. Top 10 Highest-Impact Quick Wins

| Rank | Finding | Severity | Effort | Location | Impact |
|---|---|---|---|---|---|
| 1 | **LMS `<iframe>` Embeds Blocked by `X-Frame-Options: SAMEORIGIN`** | **Critical** | **Quick Win** | `netlify.toml:83` | Unblocks Canvas, Blackboard, Moodle, and blog embeds promoted in `ProfessorsToolkit.tsx` & `WidgetBuilder.tsx`. |
| 2 | **Fix 5 Redirecting URLs in `public/llms.txt`** | **High** | **Quick Win** | `public/llms.txt:51,86,119,137,144` | Stops ChatGPT/Claude/Perplexity from citing 301-redirected URLs instead of canonical `/tools/*/` URLs. |
| 3 | **Add `OAI-SearchBot` to `public/robots.txt`** | **High** | **Quick Win** | `public/robots.txt:60-115` | Explicitly permits OpenAI's live SearchGPT crawler alongside `GPTBot` and `ChatGPT-User`. |
| 4 | **Remove Duplicate `<link rel="manifest">` & Legacy GitHub Pages Script** | **High** | **Quick Win** | `index.html:9-22, 42, 149` | Eliminates PWA manifest ambiguity and removes dead SPA routing JS from `<head>`. |
| 5 | **Fix `/#/` Hash URLs in `public/manifest.json` Shortcuts & `<noscript>`** | **High** | **Quick Win** | `public/manifest.json:41,48,55,62`, `index.html:284-328` | Fixes installed PWA shortcuts and ensures fallback links point to canonical `/tools/*/` routes. |
| 6 | **Add `prefers-reduced-motion` Global Rule & Framer Motion `MotionConfig`** | **High** | **Quick Win** | `index.css:1-15`, `App.tsx:112-115` | Prevents vestibular discomfort and ensures WCAG 2.1 AA motion compliance across all animations. |
| 7 | **Fix `/api/*` Header Collision with `/api/docs/`** | **High** | **Quick Win** | `netlify.toml:71-76`, `public/_headers:17-20` | Prevents Netlify from serving `/api/docs/` HTML with `Content-Type: application/json` and `X-Robots-Tag: noindex`. |
| 8 | **Remove Unused `reactflow` & `react-snap` Dependencies** | **Medium** | **Quick Win** | `package.json:33, 46, 62-115` | Cleans up `node_modules`, reduces install/audit surface, and eliminates dead config. |
| 9 | **Update Stale "46 tools" Copy to "47 tools"** | **Low** | **Quick Win** | `index.html:25,107,116,278`, `public/manifest.json:4` | Aligns homepage metadata and PWA description with the actual 47 tools in `routes-registry.ts`. |
| 10 | **Guard `window.location.href` in Tools for Prerender/SSR Safety** | **Medium** | **Quick Win** | `SilVerification.tsx:20`, `FaultTreeAnalysis.tsx:26` | Prevents `ReferenceError: window is not defined` if evaluated outside browser context. |

---

## 3. Deep-Dive Findings by Pillar

### Pillar 1: Performance, Cross-Device Loading & Reliability (Laptop + Mobile)

#### [P1-1] Monolithic 1.12 MB Main Bundle (`index-Bg0c_J7O.js`) + Unsplit Heavy Libraries
- **Severity:** Critical | **Effort:** Moderate
- **Location:** `vite.config.ts:21-30`, `dist/assets/index-Bg0c_J7O.js` (1,118 KB raw / 385 KB gzip), `dist/assets/index-CG_kfg9u.js` (425.8 KB).
- **Problem:** Even though `App.tsx:15-105` lazy-loads pages, `vite.config.ts:23-28` only splits `vendor-react`, `vendor-icons`, `vendor-katex`, and `vendor-recharts`. Heavy libraries like `echarts` (`~1 MB+` uncompressed), `framer-motion`, `@xyflow/react`, `papaparse`, and shared data files (`data/articles.ts`, `routes-registry.ts`) leak into the primary entry/shared bundles. On a mid-range Android phone over plant-floor 4G, parsing 1.1 MB+ of JS delays Time to Interactive (TTI) and degrades INP.
- **Fix:** Add explicit `manualChunks` in `vite.config.ts` for `echarts`, `framer-motion`, `jspdf`+`html2canvas`, and `@xyflow/react`, and dynamically `import()` `constants.tsx`/`data/articles.ts` where only needed on article/search routes.
```ts
// vite.config.ts
manualChunks: {
  'vendor-react': ['react', 'react-dom', 'react-router-dom'],
  'vendor-icons': ['lucide-react'],
  'vendor-katex': ['katex', 'react-katex'],
  'vendor-recharts': ['recharts'],
  'vendor-echarts': ['echarts', 'echarts-for-react'],
  'vendor-motion': ['framer-motion'],
  'vendor-pdf': ['jspdf', 'html2canvas'],
}
```

#### [P1-2] Duplicate Charting & Diagramming Libraries (`echarts` + `recharts`, `@xyflow/react` + `reactflow`)
- **Severity:** High | **Effort:** Moderate
- **Location:** `package.json:18-20, 33-34`, `pages/Tools/LccCalculator.tsx:35`, `pages/Tools/MtbfCalculator.tsx:35`, `pages/Tools/AvailabilityCalculator.tsx:2`, `pages/Tools/RbdTool.tsx:15`.
- **Problem:** The app ships **both** `echarts` (`^6.0.0`, 600+ KB) and `recharts` (`^2.12.0`, 408 KB chunk) across different calculators (`MtbfCalculator` and `LccCalculator` use Recharts; `AvailabilityCalculator`, `SilVerification`, `ConfidenceInterval`, etc. use ECharts). Additionally, legacy `reactflow` (`^11.11.4`) is listed in `package.json:33` alongside `@xyflow/react` (`^12.10.1`) despite 0 imports of `reactflow`.
- **Fix:** Remove `reactflow` immediately. Standardize on a single charting engine (ECharts with tree-shaken `echarts/core` imports, or Recharts) to cut ~400 KB of redundant JS and unify chart theming/export behavior.

#### [P1-3] Pre-rendered `.landing-shell-container` Causes CLS & Dark-Mode Flash on Load
- **Severity:** High | **Effort:** Moderate
- **Location:** `scripts/prerender.js:601-623`, `index.tsx:20-26`.
- **Problem:** `prerender.js` injects a hardcoded light-mode `<div class="landing-shell-container" style="background: #ffffff; ...">` inside `#root` alongside a hidden `.initial-loader`. Because `index.tsx:20` checks `!rootElement.querySelector('.initial-loader')`, React intentionally bypasses `hydrateRoot` and runs `createRoot`, wiping and replacing the entire `#root` DOM on mount. Users on slow connections see an unstyled white static box flash (even in dark mode), followed by a full layout shift (CLS) when React mounts.
- **Fix:** Style `.landing-shell-container` using CSS classes that respect `html.dark` (from `localStorage.theme` via an inline `<head>` script before paint), or align `prerender.js` shell layout padding/colors with `Layout.tsx` so the transition is visually seamless.

#### [P1-4] Viewport Height (`100vh`) Bugs on iOS/Android & Eager `gtag.js` Blocking
- **Severity:** Medium | **Effort:** Quick Win
- **Location:** `pages/SkillTest/Landing.tsx:26`, `pages/SkillTest/Quiz.tsx:163`, `index.html:71`.
- **Problem:** `min-h-[calc(100vh-80px)]` and `min-h-[calc(100vh-100px)]` use `100vh`, which clips bottom buttons behind mobile Safari/Chrome address bars on phones. Additionally, `index.html:71` loads `gtag.js` eagerly in `<head>`, whereas AdSense (`index.html:83-100`) is properly deferred via `requestIdleCallback`.
- **Fix:** Replace `100vh` with `100dvh` (`min-h-[calc(100dvh-80px)]` with `100vh` fallback) and defer `gtag.js` initialization until `DOMContentLoaded` / `requestIdleCallback` or first interaction.

#### [P1-5] Service Worker (`public/sw.js`) Cache Staleness & Hardcoded Version
- **Severity:** Medium | **Effort:** Moderate
- **Location:** `public/sw.js:2-17, 100-123`.
- **Problem:** `sw.js` uses a static `CACHE_VERSION = 'rt-cache-v2'` and caches `/index.css` (which doesn't exist in production `dist/` since Vite hashes CSS to `/assets/index-*.css`!). Furthermore, `PRECACHE_URLS` lists `/manifest.json` while `index.html:42` links `/favicons/site.webmanifest`. If `PRECACHE_URLS` contains a 404 path (`/index.css` in `dist/`), `cache.addAll(PRECACHE_URLS)` in `install` can fail and abort Service Worker installation!
- **Fix:** Verify every URL in `PRECACHE_URLS` exists in `dist/` (remove `/index.css`), or use Vite's `vite-plugin-pwa` (Workbox) to automatically precache hashed `dist/assets/*` for true offline plant-floor reliability.

#### [P1-6] Uncleaned `setTimeout` Timers & Missing Input Boundary Guards
- **Severity:** Medium | **Effort:** Quick Win
- **Location:** `pages/Tools/SilVerification.tsx:37-40`, `components/ShareAndExport.tsx:96, 193, 275`, `components/CommandPalette.tsx:20`, `services/reliabilityMath.ts:18, 56-65`.
- **Problem:** Multiple `setTimeout` calls lack cleanup on unmount, which can trigger state updates on unmounted components during fast route navigation. In `services/reliabilityMath.ts:56-60`, if all failure times are identical (`count * sumXX - sumX * sumX === 0`), `beta` becomes `NaN`/`Infinity` and `Math.exp(-intercept / beta)` propagates `NaN` to the UI.
- **Fix:** Guard `denominator === 0` in `calculateWeibull()` (returning a clean error/fallback state when all failure times are identical) and wrap `setTimeout`s in `useEffect` cleanup refs.

---

### Pillar 2: UI/UX, Visual Polish, Animations & "Premium" Craft

#### [P2-1] Zero `prefers-reduced-motion` Support Across CSS & Framer Motion
- **Severity:** High | **Effort:** Quick Win
- **Location:** `index.css:1-387`, `components/AnimatedContainer.tsx:14-90`, `App.tsx:112-115`.
- **Problem:** `AnimatedContainer.tsx` uses spring physics and `y: 20` slide-ups on every `TheoryBlock`, calculator card, and modal (`CommandPalette.tsx:67`). Nowhere in `index.css` or `App.tsx` is `prefers-reduced-motion: reduce` respected.
- **Fix:** Wrap `App.tsx` in `<MotionConfig reducedMotion="user">` from `framer-motion` and add `@media (prefers-reduced-motion: reduce)` in `index.css` to disable `scroll-behavior: smooth` and keyframe animations.

#### [P2-2] Native Browser `window.alert()` Dialogs Break Premium Feel
- **Severity:** High | **Effort:** Quick Win
- **Location:** `components/Layout.tsx:250`, `components/ToolContentLayout.tsx:87`, `components/ShareAndExport.tsx:215, 235, 277, 302, 323`, `pages/Tools/WeibullAnalysis.tsx:306, 370, 529`, `pages/Tools/AvailabilityCalculator.tsx:140`, `pages/Tools/MarkovChainTool.tsx:120`.
- **Problem:** Clicking "Copy Link" in the footer or hitting validation errors in Weibull/Markov/Availability pops up an ugly OS-level `alert()` dialog, blocking the main thread and feeling dated compared to the rest of the UI.
- **Fix:** Introduce a lightweight global `ToastContext` (or inline non-blocking toast banner) with ARIA `role="status"` / `aria-live="polite"`.

#### [P2-3] Hover-Only `HelpTooltip` Fails on Mobile Touchscreens & Keyboard Navigation
- **Severity:** High | **Effort:** Quick Win
- **Location:** `components/HelpTooltip.tsx:10-44`.
- **Problem:** `HelpTooltip` renders a `<HelpCircle>` SVG inside a `<div className="group">` using `group-hover:visible`. It is **not** a `<button>`, has no `tabIndex`, no `aria-label`, and cannot be reliably opened/closed by tapping on iOS/Android or tabbing on a keyboard.
- **Fix:** Convert the trigger to a `<button type="button" aria-label="More information" aria-expanded={open} onClick={() => setOpen(!open)}>` with click-outside and `Escape` dismissal, plus a minimum 24–44px hit area.

#### [P2-4] Non-Composited Accordion Animations (`max-h` Transitions) & Missing ErrorBoundary on Embeds
- **Severity:** Medium | **Effort:** Quick Win
- **Location:** `components/ToolContentLayout.tsx:144`, `pages/Home.tsx:82`, `App.tsx:226`.
- **Problem:** FAQ accordions animate `max-h-0` to `max-h-[500px]`, which triggers browser layout recalculation on every frame (and clips answers longer than `500px`!). Also, `<Route path="/embed/:toolId" element={<EmbedView />} />` in `App.tsx:226` sits *outside* `<Layout>`'s `<ErrorBoundary>` (`Layout.tsx:216`), so an error in an embedded widget shows a blank white screen.
- **Fix:** Use CSS Grid `grid-template-rows: 0fr -> 1fr` for smooth, unclipped accordion transitions, and wrap `EmbedView` in `<ErrorBoundary>`.

#### [P2-5] Mobile Navigation Menu Renders All 47 Tools Inline Without Grouping
- **Severity:** Medium | **Effort:** Moderate
- **Location:** `components/Layout.tsx:181-186`.
- **Problem:** Opening the mobile hamburger menu dumps all 47 `TOOLS` in one flat list before "Engineering Solutions", "Knowledge Hub", and "Play Hub", forcing mobile users to scroll past 47 items to reach other sections.
- **Fix:** Make "Tools" a collapsible accordion in the mobile menu (showing top 6 popular tools + "View All 47 Tools ->"), keeping the mobile drawer scannable in one screen.

---

### Pillar 3: Technical SEO & Search Visibility

#### [P3-1] Legacy Non-Canonical Links in `index.html` `<noscript>` & `manifest.json`
- **Severity:** High | **Effort:** Quick Win
- **Location:** `index.html:284-328`, `public/manifest.json:41, 48, 55, 62`.
- **Problem:** `index.html`'s `<noscript>` block links to `/tools/mtbf-calculator`, `/tools/weibull-calculator`, `/fmea-tool`, `/oee-calculator`, `/tools/pm-optimization`, `/tools/sample-size`, `/tools/system-reliability`, and `/tools/failure-rate-calculator` — all of which are 301-redirected aliases, wasting crawl budget and passing link equity through redirects. Similarly, `manifest.json` shortcuts use `/#/mtbf-calculator` hash URLs.
- **Fix:** Update all `<noscript>` links and `manifest.json` shortcuts to exact canonical trailing-slash URLs (`/tools/mtbf/`, `/tools/weibull/`, `/tools/fmea/`, `/tools/oee/`, etc.).

#### [P3-2] `/api/*` Header Rule Collides with `/api/docs/` Documentation Page
- **Severity:** High | **Effort:** Quick Win
- **Location:** `netlify.toml:71-76`, `public/_headers:17-20`, `routes-registry.ts:1876`.
- **Problem:** Both `netlify.toml` and `public/_headers` apply `X-Robots-Tag: noindex` and `Content-Type: application/json; charset=utf-8` to `/api/*`. Because `/api/docs/` matches `/api/*`, Netlify can serve the `/api/docs/` HTML page with `Content-Type: application/json` and `noindex`!
- **Fix:** Scope JSON/noindex headers to `/api/*.json` or add an explicit override block for `/api/docs/*` with `Content-Type: text/html; charset=utf-8` and `X-Robots-Tag: index, follow`.

#### [P3-3] Duplicate Canonical/Breadcrumb Schema & `RedirectHandler` Client-Side Redirects
- **Severity:** Medium | **Effort:** Quick Win
- **Location:** `components/Layout.tsx:45-46`, `components/ToolContentLayout.tsx:60`, `components/JsonLd.tsx:31-43`, `components/RedirectHandler.tsx:5-19`.
- **Problem:** `Layout.tsx` renders `<SEO />` and `<JsonLd />` (which emits `BreadcrumbList` from `routes-registry.ts`), and then `ToolContentLayout.tsx:60` renders a **second** `<SEO />` with a **second** `BreadcrumbList` whose intermediate crumb points to `/tools/mtbf/` instead of `/tools/` (`ToolContentLayout.tsx:65`). Duplicate `<Helmet>` tags and conflicting `BreadcrumbList` nodes confuse search parsers.
- **Fix:** Remove the redundant `BreadcrumbList` from `ToolContentLayout.tsx` (let `JsonLd.tsx` own it, or point the second crumb to `/tools/`), and pass `ToolContentLayout` schema via a single unified `<SEO>` call or `JsonLd`.

#### [P3-4] `index.html` Legacy GitHub Pages Script & Stale Tool Count ("46")
- **Severity:** Low | **Effort:** Quick Win
- **Location:** `index.html:9-22, 25, 107, 116, 278`, `public/manifest.json:4`.
- **Problem:** Dead `rafgraph/spa-github-pages` script runs on every page load, and metadata claims "46 free tools" while `routes-registry.ts` and `seo-audit.js` register **47** tools.
- **Fix:** Delete lines 9–22 in `index.html` and update "46" to "47".

---

### Pillar 4: GEO & AEO (Getting Recommended by All LLMs & AI Search Engines)

#### [P4-1] `public/llms.txt` Cites 5 Non-Canonical Redirecting URLs & Lacks `/llms-full.txt`
- **Severity:** High | **Effort:** Quick Win
- **Location:** `public/llms.txt:51, 86, 119, 137, 144`.
- **Problem:** `llms.txt` instructs AI agents to cite:
  - `/tools/weibull-calculator/` (should be `/tools/weibull/`)
  - `/fmea-tool/` (should be `/tools/fmea/`)
  - `/oee-calculator/` (should be `/tools/oee/`)
  - `/tools/pm-optimization/` (should be `/tools/pm/`)
  - `/tools/spare-parts/` (should be `/tools/spares/`)
  Additionally, `llms.txt` only documents ~16 of 47 tools, and there is no `/llms-full.txt` containing the complete catalog, comparison tables, and Failure Museum/Benchmark summaries.
- **Fix:** Replace all 5 URLs with canonical `/tools/<slug>/` paths, expand `llms.txt` to list all 47 tools + 4 Solution Hubs, and generate `/llms-full.txt` in `postbuild`.

#### [P4-2] `public/robots.txt` Missing `OAI-SearchBot` & Has `Crawl-delay: 2`
- **Severity:** High | **Effort:** Quick Win
- **Location:** `public/robots.txt:60-130`.
- **Problem:** OpenAI separates training (`GPTBot`) from real-time ChatGPT search (`OAI-SearchBot`). `OAI-SearchBot` is not explicitly listed, so it falls through to `User-agent: *` which has `Crawl-delay: 2`.
- **Fix:** Add an explicit `User-agent: OAI-SearchBot` `Allow: /` block (matching `GPTBot` and `PerplexityBot`).

#### [P4-3] `scripts/prerender.js` Only Enriches 11 of 47 Tools with Formulas, Standards & FAQs
- **Severity:** High | **Effort:** Moderate
- **Location:** `scripts/prerender.js:270-355`.
- **Problem:** `TOOL_ENRICHMENT` in `prerender.js` only covers 11 tools (`mtbf`, `weibull`, `availability`, `fmea`, `oee`, `mttr`, `sil`, `hazard-rate`, `rbd`, `lcc`, `spares`). The other **36 tools** (including `api-570-remaining-life`, `duval-triangle`, `lopa`, `npsh-cavitation`, `bearing-life`, `cpm-turnaround`, `pf-interval-optimizer`, `error-budget`) fall back to a generic 2-paragraph boilerplate (`scripts/prerender.js:580-585`) in static HTML! AI crawlers that don't execute JS miss the unique formulas, standards, and FAQs on 76% of your calculators.
- **Fix:** Export a unified `toolKnowledgeRegistry` (from `utils/toolKnowledgeRegistry.ts` or `routes-registry.ts`) and read all 47 tools' formulas, governing standards, and FAQs inside `prerender.js`.

#### [P4-4] Missing `TechArticle` / `LearningResource` & "Last Updated" E-E-A-T Dates on Tools
- **Severity:** Medium | **Effort:** Quick Win
- **Location:** `utils/schemaGenerator.ts:33-139`, `components/ToolContentLayout.tsx:62-68`.
- **Problem:** Tool pages emit `WebApplication`/`SoftwareApplication`, `HowTo`, and `FAQPage`, but lack `dateModified` ("Last Reviewed / Standards Verified: Nov 2026") visibly on-page and in JSON-LD, and `ProfessorsToolkit.tsx` / `SolutionView.tsx` can be further enriched with `LearningResource` properties (`competencyRequired`, `teaches`).
- **Fix:** Add `dateModified` to `createToolSchema()` and display a compact `"Standards Verified • Last Updated"` badge with author credentials below the `<h1>` in `ToolContentLayout.tsx`.

---

### Pillar 5: Content Quality, Engineering Rigor & Real-World Applicability

#### [P5-1] Glass-Box `CalculationProofDrawer` Only Integrated in 7 of 47 Tools
- **Severity:** High | **Effort:** Moderate
- **Location:** `components/CalculationProofDrawer.tsx`, present in only `AvailabilityCalculator.tsx`, `LccCalculator.tsx`, `MtbfCalculator.tsx`, `OeeCalculator.tsx`, `PfOptimizer.tsx`, `SparePartEstimator.tsx`, `WeibullAnalysis.tsx`.
- **Problem:** `CalculationProofDrawer` (with KaTeX formula, exact user-number substitution, dimensional analysis, and "Copy Audit Memo") is a killer differentiator against black-box calculators, yet **40 out of 47 tools** (`SilVerification`, `Api570Calculator`, `BearingLifeCalculator`, `LopaCalculator`, `NpshCalculator`, `MinersRule`, etc.) do not render it.
- **Fix:** Roll out `<CalculationProofDrawer>` to the remaining quantitative calculators, starting with Safety & Mechanical tools (`SilVerification`, `Api570Calculator`, `BearingLifeCalculator`, `LopaCalculator`, `NpshCalculator`).

#### [P5-2] Inconsistent SI / Imperial Unit Switching Across Mechanical & Process Tools
- **Severity:** Medium | **Effort:** Moderate
- **Location:** `pages/Tools/Api570Calculator.tsx`, `pages/Tools/NpshCalculator.tsx`, `pages/Tools/BearingLifeCalculator.tsx`, `pages/Tools/GearboxReliability.tsx`.
- **Problem:** `ProfessorsToolkit.tsx:155` and `Api570Calculator` use US Customary units (`in`, `psig`, `mpy`), whereas `llms.txt:159` uses SI (`mm`, `mm/year`), and several calculators hardcode single unit systems without a one-click `SI (Metric) <-> US Customary (Imperial)` toggle. Plant engineers globally (India/EU in SI, US refineries in Imperial) have to manually convert before entering values.
- **Fix:** Add a shared `UnitSystemToggle` (`SI` / `Imperial`) hook/component for physical engineering calculators (`Api570Calculator`, `NpshCalculator`, `BearingLifeCalculator`, `GearboxReliability`, `LubricantLifeOptimizer`).

#### [P5-3] Missing Regime / Boundary Warnings on Edge Inputs
- **Severity:** Medium | **Effort:** Quick Win
- **Location:** `pages/Tools/WeibullAnalysis.tsx`, `pages/Tools/SilVerification.tsx`, `pages/Tools/FaultTreeAnalysis.tsx`.
- **Problem:** `AvailabilityCalculator.tsx:306` nicely warns when `MTTR > 25% of MTBF`, but `FaultTreeAnalysis.tsx` allows event probabilities `> 1` or `< 0` depending on input, and `WeibullAnalysis.tsx` does not warn when sample size `< 5` failures (where median rank regression variance becomes very wide) or when $\beta > 10$ (likely data entry/units error).
- **Fix:** Add non-blocking amber engineering sanity banners for small sample sizes ($n < 5$), invalid probabilities ($p < 0$ or $p > 1$), and extreme Weibull $\beta$ values.

---

### Pillar 6: "Super Hit" Growth Features for Industrial Engineers & College Teachers

#### [P6-1] `X-Frame-Options: SAMEORIGIN` Actively Breaks LMS & Blog Embeds
- **Severity:** Critical | **Effort:** Quick Win
- **Location:** `netlify.toml:83`, `components/EmbedView.tsx`, `pages/WidgetBuilder.tsx:36`, `pages/ProfessorsToolkit.tsx:107`.
- **Problem:** `netlify.toml:83` sends `X-Frame-Options = "SAMEORIGIN"` on `/*`. Every `<iframe>` embed generated by `WidgetBuilder.tsx` and `ProfessorsToolkit.tsx` for Canvas, Blackboard, Moodle, and WordPress is **blocked by the browser** (`Refused to display in a frame because it set 'X-Frame-Options' to 'sameorigin'`).
- **Fix:** Add a header rule in `netlify.toml` / `public/_headers` specifically for `/embed/*` that omits `X-Frame-Options` and sets `Content-Security-Policy: frame-ancestors *` (while keeping `frame-ancestors 'self'` or `SAMEORIGIN` on non-embed pages if desired).

#### [P6-2] `useShareableState` Only Adopted in 16 of 47 Tools
- **Severity:** High | **Effort:** Moderate
- **Location:** `hooks/useShareableState.ts`, used in 16 tools; missing in 31 tools including `WeibullAnalysis.tsx:68-70` (uses legacy `#/weibull-analysis?data=...` hash!), `SilVerification.tsx:20` (uses static `window.location.href`), `FaultTreeAnalysis.tsx:26`, `BearingLifeCalculator.tsx`, `AvailabilityCalculator.tsx`, `FmeaCalculator.tsx`.
- **Problem:** Engineers cannot send a colleague a pre-filled SIL calculation, Fault Tree, or Bearing Life check via WhatsApp/Teams unless `useShareableState` is wired in. Worse, `WeibullAnalysis.tsx:69` constructs a `#/` hash URL which `SEO.tsx` and `ToolContentLayout.tsx` strip!
- **Fix:** Standardize all 47 calculators on `useShareableState` (using `URLSearchParams` + UTF-8 safe `encodeURIComponent` / `TextEncoder` base64 so Unicode symbols like `μ`/`β` don't throw `DOMException` in `btoa()`!).

#### [P6-3] UTF-8 Crash Risk in `useShareableState` (`btoa` on Unicode)
- **Severity:** High | **Effort:** Quick Win
- **Location:** `hooks/useShareableState.ts:18, 41`.
- **Problem:** `btoa(JSON.stringify(state))` throws `InvalidCharacterError` if any user-entered asset name, FMEA failure mode, or note contains non-Latin1 characters (e.g., `°C`, `μm`, `₹`, `€`, or Indian/European/CJK characters).
- **Fix:** Replace `btoa`/`atob` with UTF-8 safe base64 encoding (`btoa(unescape(encodeURIComponent(str)))` or `TextEncoder` + `Uint8Array`).

#### [P6-4] Print Stylesheet Strips Background Colors Needed for Status Badges & Charts
- **Severity:** Medium | **Effort:** Quick Win
- **Location:** `index.css:337-341`.
- **Problem:** `@media print` sets `*[class*="bg-"], *[class*="text-"] { background-color: transparent !important; color: black !important; }`, which strips color coding from SIL badges, FMEA RPN risk levels (High/Medium/Low), and Duval Triangle fault zones when engineers print to PDF (`Ctrl+P`).
- **Fix:** Add `print-color-adjust: exact; -webkit-print-color-adjust: exact;` and scope transparent resets away from `.print-preserve-color` / risk-badge classes.

#### [P6-5] Missing "Projector / Classroom Mode" for Professors
- **Severity:** Medium | **Effort:** Moderate
- **Location:** `components/ToolContentLayout.tsx`, `pages/ProfessorsToolkit.tsx`.
- **Problem:** In lecture halls, professors zoom to 150%+, where sticky headers, sidebars (`ContextGlossaryPanel`), and `ToolToArticleBanner` crowd the calculator.
- **Fix:** Add a one-click **"Classroom / Projector Mode"** toggle in `ToolContentLayout` that hides navigation/sidebars, scales input/output typography up (`text-lg`), and maximizes chart visibility.

---

### Pillar 7: Production Blind Spots (Accessibility, Security, Cross-Browser & Telemetry)

#### [P7-1] 31 `npm audit` Vulnerabilities (1 Critical, 19 High) Including `dompurify` XSS
- **Severity:** Critical | **Effort:** Moderate
- **Location:** `package.json`, `package-lock.json`, `pages/FailureMuseum/FailureCaseDetail.tsx:14, 287`.
- **Problem:** `npm audit` reports **31 vulnerabilities** (1 Critical, 19 High, 9 Moderate, 2 Low). In production dependencies (`--omit=dev`), `dompurify <=3.4.18` has 7 high-severity XSS bypass advisories (`GHSA-55q2-fjhq-7xh7`, etc.), `nanoid <3.3.18` (High), `fflate` (Moderate), and `katex <=0.18.1` (prototype pollution bypass).
- **Fix:** Run `npm audit fix` to patch `dompurify`, `nanoid`, `fflate`, and `postcss` immediately, and evaluate upgrading `katex` to `0.19.x` (testing `react-katex` compatibility).

#### [P7-2] TypeScript Type-Checking (`tsc --noEmit`) Fails with Live Errors
- **Severity:** High | **Effort:** Moderate
- **Location:** `pages/Tools/AvailabilityCalculator.tsx:603`, `pages/Tools/SparePartEstimator.tsx:692`, `tsc_error_log.txt:1-64`, `tsconfig.json:1-37`, `package.json:9`.
- **Problem:** `npm run build` runs `node scripts/seo-audit.js && vite build` without `tsc --noEmit`, masking live TypeScript errors (`Cannot find name 'Target'` at `AvailabilityCalculator.tsx:603`, `Cannot find name 'LT'` at `SparePartEstimator.tsx:692`, plus missing `vitest` devDependency despite `"test": "vitest"` in `package.json:13`).
- **Fix:** Fix the missing `Target` icon import and `LT` reference, resolve remaining type mismatches, install `vitest` (or remove unused `@types/jest`), and add `"typecheck": "tsc --noEmit"` to CI/build checks.

#### [P7-3] Missing Content-Security-Policy (CSP) & HSTS Headers
- **Severity:** High | **Effort:** Quick Win
- **Location:** `netlify.toml:78-86`.
- **Problem:** `netlify.toml` sets `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`, but omits `Strict-Transport-Security` (HSTS) and `Content-Security-Policy` (CSP).
- **Fix:** Add `Strict-Transport-Security = "max-age=31536000; includeSubDomains; preload"` and a practical CSP (`default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://pagead2.googlesyndication.com ...; frame-ancestors 'self'`).

#### [P7-4] Accessibility Gaps (Contrast, Chart Palettes, `aria-label` on Theme Toggle & Buttons)
- **Severity:** Medium | **Effort:** Quick Win
- **Location:** `components/Layout.tsx:157-162`, `pages/Tools/FaultTreeAnalysis.tsx:93`, `components/CommandPalette.tsx:82-87`, `components/TheoryBlock.tsx:34`.
- **Problem:**
  - Mobile theme toggle button (`Layout.tsx:157-162`) is missing `aria-label="Toggle Dark Mode"` (present on desktop at line 142, missing on mobile!).
  - `CommandPalette.tsx:82` close button and `FaultTreeAnalysis.tsx:93` delete button are icon-only without `aria-label`.
  - `TheoryBlock.tsx:34` uses `dark:text-slate-350` (not a standard Tailwind shade, falling back to inherited color).
- **Fix:** Add explicit `aria-label`s to all icon-only buttons, replace `text-slate-350` with `text-slate-300`, and audit chart series colors against deuteranopia/protanopia palettes.

---

## 4. High-Leverage Product Ideas (To Dominate Engineers & Syllabi)

1. **Interactive "Classroom / Projector Mode" + Live Quiz QR Code:** A single toggle on every calculator that hides ads/sidebars, enlarges KaTeX formulas and charts for 1080p projectors, and generates a QR code so students in a lecture hall can scan and open the exact pre-filled example on their phones.
2. **CSV / Excel Bulk Asset Fleet Mode (MTBF & Weibull):** Let plant engineers paste or upload a CMMS export (SAP PM / Maximo / Fiix CSV with Asset ID, Failure Date, Repair Hours) and auto-compute fleet-wide MTBF, MTTR, Availability, and Weibull $\beta/\eta$ per equipment class in one view.
3. **Printable "PE / Audit Verification Stamp" on PDF Reports:** Include a deterministic SHA-256 input-state hash, timestamp, governing standard clause (e.g., *IEC 61508-6 Annex B*, *API 570 §6.3*), and "Prepared By / Reviewed By" signature block on `PDFService.ts` outputs so plant engineers can attach them directly to MOC (Management of Change) packages.
4. **Universal `/llms-full.txt` + JSON Formula API (`/api/v1/formulas.json`):** Give AI agents and engineering scripts a clean, structured JSON/Markdown index of all 47 formulas, constants, and worked examples so LLMs cite `reliabilitytools.co.in` with 100% accuracy.
5. **Interactive "Standards Cross-Reference Matrix" Page (`/standards/`):** Map ISO 14224, ISO 55000, IEC 61508/61511, API 570/580, SAE JA1011, and AIAG-VDA directly to the exact calculators, Failure Museum cases, and templates on your site.
6. **Student Assignment Verification Codes:** In `ProfessorsToolkit.tsx` labs, allow students to generate a tamper-evident summary code (or URL) of their calculation inputs + answers for fast TA grading in Canvas/Moodle.

---

## 5. Phased Implementation Roadmap

### Phase 1: Foundation, Security & Quick Wins (1–2 Days)
- [ ] **Fix LMS Embeds:** Allow `frame-ancestors *` and remove `X-Frame-Options: SAMEORIGIN` on `/embed/*` in `netlify.toml`.
- [ ] **Fix `/api/docs/` Headers:** Prevent `/api/*` `noindex` + `application/json` headers from matching `/api/docs/`.
- [ ] **Security Patch:** Run `npm audit fix` (`dompurify`, `nanoid`, `fflate`, `postcss`) and add HSTS header.
- [ ] **SEO & GEO Hygiene:** Fix the 5 redirecting URLs in `public/llms.txt`, add `OAI-SearchBot` to `public/robots.txt`, fix `public/manifest.json` `/#/` shortcuts, clean `index.html` `<noscript>` links, remove duplicate manifest link & GitHub Pages script, and update "46" -> "47".
- [ ] **Safety & A11y Quick Fixes:** Fix `btoa` UTF-8 crash in `useShareableState.ts`, guard `window.location.href` in `SilVerification.tsx` / `FaultTreeAnalysis.tsx`, add `MotionConfig reducedMotion="user"` + CSS `prefers-reduced-motion`, and add missing `aria-label`s.

### Phase 2: Performance, Polish & Engineering Trust (3–5 Days)
- [ ] **Bundle Splitting:** Split `echarts`, `framer-motion`, `jspdf`+`html2canvas`, and `@xyflow/react` in `vite.config.ts`; remove unused `reactflow` and `react-snap`; consolidate `recharts` -> `echarts`.
- [ ] **Prerender & SW Upgrade:** Fix `public/sw.js` precache list (remove missing `/index.css`), sync `prerender.js` dark-mode-aware shell, and expand `prerender.js` `TOOL_ENRICHMENT` to all 47 tools via `toolKnowledgeRegistry`.
- [ ] **UX Elevation:** Replace all `window.alert()` calls with a global Toast system, convert `HelpTooltip` to a keyboard/touch-accessible button, fix `100vh` -> `100dvh`, and fix `@media print` color preservation.
- [ ] **TypeScript Cleanup:** Resolve `tsc --noEmit` errors and add `typecheck` to build scripts.

### Phase 3: Viral Adoption, Educator Workflows & GEO Moat (1–2 Weeks)
- [ ] **Universal Glass-Box & Shareable State:** Roll out `CalculationProofDrawer` and `useShareableState` across all 47 calculators.
- [ ] **SI / Imperial Unit Switcher:** Add unified metric/imperial toggling to mechanical, piping, and fluid tools.
- [ ] **Classroom / Projector Mode & `/llms-full.txt`:** Launch presentation mode for professors, generate `/llms-full.txt` in `postbuild`, and add signature/MOC blocks to `PDFService.ts`.
