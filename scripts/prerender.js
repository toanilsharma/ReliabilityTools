const fs = require('fs');
const path = require('path');
const http = require('http');

const { ROUTES_REGISTRY, BASE_URL, getRouteByPath } = require('../routes-registry.js');
const DIST_DIR = path.resolve(__dirname, '../dist');

// Derive all routes directly from single source of truth
const ROUTES = ROUTES_REGISTRY.map(r => r.path);

// Load per-route lastmod dates from public/sitemap.xml for exact schema dateModified parity
const SITEMAP_LASTMOD_MAP = (() => {
  const map = new Map();
  try {
    const smPath = path.resolve(__dirname, '../public/sitemap.xml');
    if (fs.existsSync(smPath)) {
      const xml = fs.readFileSync(smPath, 'utf8');
      for (const m of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) {
        map.set(m[1].trim(), m[2].trim());
      }
    }
  } catch {
    // Fallback handled below
  }
  return map;
})();

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getSeoForRoute(route) {
  const regEntry = getRouteByPath(route);
  if (regEntry) {
    return {
      title: regEntry.titleTemplate,
      description: regEntry.descriptionTemplate,
      canonical: `${BASE_URL}${regEntry.path}`,
      indexable: regEntry.indexable,
      schemaTypes: regEntry.schemaTypes,
      breadcrumbs: regEntry.breadcrumbs,
      type: regEntry.type,
      path: regEntry.path
    };
  }

  const normalized = route.endsWith('/') ? route : `${route}/`;
  return {
    title: 'Industrial Reliability Engineering Tools | Reliability Tools',
    description: 'Free industrial reliability engineering calculators for MTBF, Weibull analysis, FMEA, OEE, Availability, RBD, and PM optimization.',
    canonical: `${BASE_URL}${normalized}`,
    indexable: true,
    breadcrumbs: [{ name: 'Home', path: '/' }],
    type: 'utility',
    path: normalized
  };
}

/**
 * Generates rich semantic HTML with metadata for crawlers without needing headless browser
 */
function generateStaticHtml(route, templateHtml) {
  const seo = getSeoForRoute(route);
  const normalizedRoute = route.endsWith('/') ? route : `${route}/`;
  const segments = route.split('/').filter(Boolean);
  const pageName = segments[segments.length - 1] || 'Home';
  const readableName = pageName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  let html = templateHtml;

  // 1. Replace <title>
  html = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);

  // 2. Replace or update <meta name="description">
  if (html.includes('<meta name="description"')) {
    html = html.replace(/<meta\s+name="description"\s+content=".*?"\s*\/?>/i, `<meta name="description" content="${escapeHtml(seo.description)}" data-rh="true" />`);
  } else {
    html = html.replace('</head>', `  <meta name="description" content="${escapeHtml(seo.description)}" data-rh="true" />\n</head>`);
  }

  // 3. Inject Canonical Tag and hreflang alternates
  html = html.replace(/<link\s+rel="alternate"\s+href=".*?"\s+hreflang=".*?"\s*\/?>/gi, '');
  const canonicalAndHreflang = `<link rel="canonical" href="${seo.canonical}" data-rh="true" />
  <link rel="alternate" href="${seo.canonical}" hreflang="en" data-rh="true" />
  <link rel="alternate" href="${seo.canonical}" hreflang="x-default" data-rh="true" />`;
  if (html.includes('<link rel="canonical"')) {
    html = html.replace(/<link\s+rel="canonical"\s+href=".*?"\s*\/?>/i, canonicalAndHreflang);
  } else {
    html = html.replace('</head>', `  ${canonicalAndHreflang}\n</head>`);
  }

  // 4. Remove default OG and Twitter meta tags from template to avoid duplicates
  html = html.replace(/<meta\s+property=["']og:[^"']*["'][^>]*>/gi, '');
  html = html.replace(/<meta\s+property=["']twitter:[^"']*["'][^>]*>/gi, '');
  html = html.replace(/<meta\s+name=["']twitter:[^"']*["'][^>]*>/gi, '');

  const isGameRoute = seo.type === 'game' || (normalizedRoute.startsWith('/play/') && normalizedRoute !== '/play/');

  const DYNAMIC_OG_PATHS = {
    '/play/': `${BASE_URL}/og/play-hub.png`,
    '/play/uptime-tycoon/': `${BASE_URL}/og/uptime-tycoon.png`,
    '/play/termle/': `${BASE_URL}/og/termle.png`,
    '/play/guess-the-beta/': `${BASE_URL}/og/guess-the-beta.png`,
    '/play/rca-detective/': `${BASE_URL}/og/rca-detective.png`,
    '/play/flashcards/': `${BASE_URL}/og/flashcards.png`,
    '/skill-test/': `${BASE_URL}/og/skill-test.png`,
    '/tools/duval-triangle/': `${BASE_URL}/og/duval-triangle.png`,
    '/tools/lopa/': `${BASE_URL}/og/lopa.png`,
    '/tools/miners-rule/': `${BASE_URL}/og/miners-rule.png`,
    '/tools/error-budget/': `${BASE_URL}/og/error-budget.png`,
    '/tools/api-570/': `${BASE_URL}/og/api-570.png`,
    '/tools/npsh/': `${BASE_URL}/og/npsh.png`,
    '/tools/parts-count-mtbf/': `${BASE_URL}/og/parts-count-mtbf.png`,
    '/tools/eafor/': `${BASE_URL}/og/eafor.png`,
    '/tools/pf-optimizer/': `${BASE_URL}/og/pf-optimizer.png`,
    '/tools/cpm-turnaround/': `${BASE_URL}/og/cpm-turnaround.png`,
    '/failure-museum/': `${BASE_URL}/og/failure-museum.png`,
    '/events/': `${BASE_URL}/og/events.png`,
    '/benchmarks/': `${BASE_URL}/og/benchmarks.png`,
    '/api/': `${BASE_URL}/og/api-docs.png`
  };

  const BRANDED_FALLBACKS = {
    tool: `${BASE_URL}/og/tool-fallback.png`,
    article: `${BASE_URL}/og/article-fallback.png`,
    industry: `${BASE_URL}/og/industry-fallback.png`,
    ugc: `${BASE_URL}/og/failure-museum.png`,
    event: `${BASE_URL}/og/events.png`,
    game: `${BASE_URL}/og/play-hub.png`,
    utility: `${BASE_URL}/og/default-fallback.png`,
    legal: `${BASE_URL}/og/default-fallback.png`
  };

  const ogImageUrl = DYNAMIC_OG_PATHS[normalizedRoute] || BRANDED_FALLBACKS[seo.type] || `${BASE_URL}/og/default-fallback.png`;
  const ogType = (seo.type === 'article' || seo.type === 'ugc') ? 'article'
    : (seo.type === 'game' || normalizedRoute.startsWith('/play/')) ? 'game'
    : 'website';

  const socialMeta = `
  <!-- SEO & Social Sharing (Pre-rendered) -->
  <meta property="og:title" content="${escapeHtml(seo.title)}" data-rh="true" />
  <meta property="og:description" content="${escapeHtml(seo.description)}" data-rh="true" />
  <meta property="og:url" content="${seo.canonical}" data-rh="true" />
  <meta property="og:type" content="${ogType}" data-rh="true" />
  <meta property="og:site_name" content="Reliability Tools" data-rh="true" />
  <meta property="og:image" content="${ogImageUrl}" data-rh="true" />
  <meta name="twitter:card" content="summary_large_image" data-rh="true" />
  <meta name="twitter:title" content="${escapeHtml(seo.title)}" data-rh="true" />
  <meta name="twitter:description" content="${escapeHtml(seo.description)}" data-rh="true" />
  <meta name="twitter:image" content="${ogImageUrl}" data-rh="true" />
  <meta name="robots" content="${seo.indexable === false ? 'noindex, follow' : 'index, follow'}" data-rh="true" />`;

  html = html.replace('</head>', `${socialMeta}\n</head>`);

  // 5. Inject Structured Data JSON-LD Schemas from route registry
  const breadcrumbItems = (seo.breadcrumbs && seo.breadcrumbs.length > 0)
    ? seo.breadcrumbs
    : [{ name: 'Home', path: '/' }];

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbItems.map((c, idx) => ({
      "@type": "ListItem",
      "position": idx + 1,
      "name": c.name,
      "item": `${BASE_URL}${c.path === '/' ? '' : c.path}`
    }))
  };

  let schemas = [breadcrumbSchema];

  // Per-game enrichment data for unique pre-rendered landing shells & FAQPage schemas
  const GAME_ENRICHMENT = {
    '/play/': {
      category: 'Interactive Suite',
      howToPlay: [
        'Select from 5 interactive educational games: plant management simulation, daily vocabulary guessing, Weibull estimation, failure forensics, or spaced repetition flashcards.',
        'Play directly in your browser with zero registration or downloads. All scores, streaks, and simulation states save automatically in local storage.',
        'Track your high scores, extend daily study streaks, and benchmark your engineering competence.'
      ],
      whatYouLearn: 'Asset degradation physics, Weibull parameter intuition, Root Cause Analysis (RCA), maintenance optimization trade-offs, and standard ISO 14224 terminology.',
      faqs: [
        { q: 'Is it free to play?', a: 'Yes, the Reliability Engineering Play Hub and all included games are 100% free with no sign-up, subscriptions, or paywalls.' },
        { q: 'Do I need to create an account?', a: 'No account required. All scores, streaks, and saved states are preserved privately in your browser local storage.' },
        { q: 'What will I learn from the Play Hub?', a: 'You will master asset failure dynamics, Weibull distribution physics, Root Cause Analysis (RCA), preventive maintenance trade-offs, and ISO 14224 terminology.' }
      ]
    },
    '/play/uptime-tycoon/': {
      category: 'Plant Reliability Simulation Game',
      howToPlay: [
        'Take command as Plant Reliability Director over a 10-asset manufacturing fleet (Crushers, Pumps, Kilns, Compressors, etc.) across 24 simulated operating months.',
        'Assign maintenance strategies per asset: Run-to-Failure (RTF), Time-Based PM, Condition-Based PdM (IoT sensor monitoring), or Capital Redesign.',
        'Respond to P-F curve degradation warnings before catastrophic secondary damage occurs.',
        'Maximize cumulative plant profit, maintain high availability and OEE, and receive an end-of-game strategy debrief certificate.'
      ],
      whatYouLearn: 'Asset degradation curves, Weibull shape (beta) and scale (eta) dynamics, economic trade-offs of preventive vs corrective repairs, sensor ROI, and overall plant availability modeling.',
      faqs: [
        { q: 'Is it free to play?', a: 'Yes, Uptime Tycoon is 100% free with no subscription or hidden charges. Built for maintenance professionals and engineering students.' },
        { q: 'Do I need to create an account?', a: 'No account or login is required. All plant states, monthly turns, and certificate cards save locally in your browser.' },
        { q: 'What will I learn from Uptime Tycoon?', a: 'You will learn asset degradation dynamics, Weibull distribution physics (beta and eta), P-F curve detection intervals, preventive maintenance scheduling, predictive sensor ROI, and balance sheet plant profit optimization across 24 operating months.' }
      ]
    },
    '/play/termle/': {
      category: 'Daily Word Guesser',
      howToPlay: [
        'Guess the hidden 4-to-7 letter reliability engineering term in 6 attempts.',
        'Colored tile feedback guides your next guess: Green (correct letter & position), Yellow (letter in word, wrong position), Gray (letter not in word).',
        'Unlock progressive category clues and glossary definitions if you get stuck.',
        'Extend your daily streak flame 🔥 and generate an emoji result grid to share with colleagues.'
      ],
      whatYouLearn: 'Standard reliability engineering taxonomy, ISO 14224 definitions, statistical failure metrics (MTBF, MTTF, MTTR), functional safety terminology, and RCM concepts.',
      faqs: [
        { q: 'Is it free to play?', a: 'Yes, Termle is completely free with a new puzzle released every day at midnight.' },
        { q: 'Do I need to create an account?', a: 'No account or login is required. Your streak, guess distribution, and win percentage save locally in your browser.' },
        { q: 'What will I learn from Termle?', a: 'You will master standard ISO 14224 and IEEE reliability engineering terminology, MTBF definitions, failure rate metrics, and maintenance concepts through daily word puzzles.' }
      ]
    },
    '/play/guess-the-beta/': {
      category: 'Weibull Histogram Challenge',
      howToPlay: [
        'Analyze 70 simulated time-to-failure data points plotted on an equipment failure frequency histogram.',
        'Estimate the Weibull Shape Parameter (β): choose whether the asset exhibits infant mortality (β < 1), random failures (β ≈ 1), or wear-out (β > 1).',
        'Estimate the Characteristic Scale Life (η): predict the 63.2% cumulative failure time.',
        'Score up to 1,000 points per round (5,000 max) and read the physics explanation of the failure mode.'
      ],
      whatYouLearn: 'Visual and mathematical intuition for Weibull distribution shapes, the bathtub curve phases, characteristic life determination, and real-world failure mode identification.',
      faqs: [
        { q: 'Is it free to play?', a: 'Yes, Guess the Beta is completely free with unlimited replays.' },
        { q: 'Do I need to create an account?', a: 'No account required. Your personal best scores and accuracy ratings are preserved in local browser storage.' },
        { q: 'What will I learn from Guess the Beta?', a: 'You will train your visual and statistical intuition for estimating Weibull shape parameters (infant mortality beta < 1, random failure beta = 1, wear-out beta > 1) and characteristic scale life from equipment breakdown histograms.' }
      ]
    },
    '/play/rca-detective/': {
      category: 'Forensic Failure Mystery Game',
      howToPlay: [
        'Review the breakdown case dossier, equipment nameplate, and failure chronology.',
        'Inspect forensic evidence files: vibration FFT spectra, lubricating oil spectrometry, operator interviews, and SEM fractography micrographs.',
        'Construct the 5-Why deduction cascade connecting symptoms to physical mechanism, human action, and latent organizational root causes.',
        'Submit your findings to receive an investigative competency grade and corrective action summary.'
      ],
      whatYouLearn: 'Root Cause Analysis (RCA) methodology, distinguishing physical vs human vs latent systemic causes, oil analysis interpretation, vibration signature analysis, and the 5-Why problem solving framework.',
      faqs: [
        { q: 'Is it free to play?', a: 'Yes, RCA Detective is 100% free with full forensic case files accessible.' },
        { q: 'Do I need to create an account?', a: 'No registration required. Case completion badges, detective grades, and scores save in your browser.' },
        { q: 'What will I learn from RCA Detective?', a: 'You will master Root Cause Analysis (RCA) methodology, distinguishing physical failure causes, human actions, and latent organizational root causes through interactive 5-Why analysis and real-world failure dossiers.' }
      ]
    },
    '/play/flashcards/': {
      category: 'Spaced Repetition Retention Engine',
      howToPlay: [
        'Read the prompt card face and actively recall the reliability formula or definition.',
        'Flip the 3D card (Spacebar or click) to check the verified answer and mathematical formula.',
        'Rate your recall ease (Again, Hard, Good, Easy) to schedule optimal future review intervals via the SuperMemo SM-2 algorithm.',
        'Study daily to keep your study streak flame 🔥 alive and transfer knowledge to permanent long-term memory.'
      ],
      whatYouLearn: 'Formulas and definitions for MTBF, MTTF, MTTR, Availability, PFDavg, SIL, RPN, Weibull parameters, RCM decision logic, and ISO standards.',
      faqs: [
        { q: 'Is it free to play?', a: 'Yes, 100% free with full access to all 50+ reliability flashcards.' },
        { q: 'Do I need to create an account?', a: 'No login required. SM-2 review intervals, ease factors, and study streaks are stored locally.' },
        { q: 'What will I learn from Flashcards?', a: 'You will retain 50+ critical reliability formulas and definitions through the SuperMemo SM-2 spaced repetition memory algorithm with active recall.' }
      ]
    },
    '/skill-test/': {
      category: 'Certification Mock Exam & Quiz',
      howToPlay: [
        'Click Start Mock Exam to launch the 20-question timed practice assessment.',
        'Answer questions covering Weibull modeling, MTBF calculations, FMEA RPN, RBD redundancy, and maintenance strategies.',
        'Receive immediate answer rationales, reference formulas, and a personalized competency score report.'
      ],
      whatYouLearn: 'Benchmark readiness for CRE, CMRP, and industrial maintenance certifications with rigorous quantitative and conceptual questions.',
      faqs: [
        { q: 'Is it free to play?', a: 'Yes, the mock exam and certification assessment is 100% free.' },
        { q: 'Do I need to create an account?', a: 'No account required. Quiz results and printable certificates are generated directly in your browser.' },
        { q: 'What will I learn from this mock exam?', a: 'You will benchmark your professional reliability engineering competency across Weibull modeling, FMEA, RBD redundancy, and maintenance strategies against global engineering standards.' }
      ]
    }
  };

  // Per-tool enrichment data for unique pre-rendered content
  const TOOL_ENRICHMENT = {
    'mtbf': {
      formula: 'MTBF = Total Operating Time / Number of Failures',
      standards: ['ISO 14224 (Petroleum & gas — Reliability data)', 'MIL-HDBK-217F (Reliability Prediction)'],
      faqs: [
        { q: 'How is MTBF calculated?', a: 'MTBF = Total Operating Time ÷ Number of Failures. For a pump running 8,760 hours with 4 failures, MTBF = 2,190 hours.' },
        { q: 'What is the difference between MTBF and MTTF?', a: 'MTBF applies to repairable systems (e.g., pumps, motors). MTTF applies to non-repairable items (e.g., light bulbs, bearings). Both use the same formula.' },
        { q: 'Can MTBF be higher than equipment design life?', a: 'Yes. MTBF is a statistical average, not a lifespan. An asset with MTBF of 50,000 hours may have a design life of 20,000 hours but fails rarely during that period.' },
      ]
    },
    'weibull': {
      formula: 'R(t) = e^(-(t/η)^β) where β = shape, η = scale',
      standards: ['IEEE 493 (Recommended Practice for Design of Reliable Systems)', 'IEC 61649 (Weibull Analysis)'],
      faqs: [
        { q: 'What does the Weibull shape parameter (Beta) tell you?', a: 'β < 1 indicates infant mortality (early-life failures), β = 1 indicates random failures (exponential), β > 1 indicates wear-out failures. Most industrial equipment has β between 1.5 and 3.5.' },
        { q: 'How many data points do I need for Weibull analysis?', a: 'A minimum of 6–10 failure data points is recommended for reliable Weibull parameter estimation. More data points give more accurate β and η values.' },
      ]
    },
    'availability': {
      formula: 'Availability = MTBF / (MTBF + MTTR) × 100%',
      standards: ['ISO 14224 (Reliability data)', 'IEC 60050 (International Electrotechnical Vocabulary)'],
      faqs: [
        { q: 'What is the difference between inherent and operational availability?', a: 'Inherent availability (Ai) considers only corrective maintenance time. Operational availability (Ao) includes preventive maintenance, logistics, and administrative delays.' },
        { q: 'What is considered good availability?', a: 'World-class manufacturing targets >95% availability. Critical infrastructure (power plants, refineries) often targets >98–99%.' },
      ]
    },
    'fmea': {
      formula: 'RPN = Severity × Occurrence × Detection (1-10 each, max 1000)',
      standards: ['AIAG & VDA FMEA Handbook (2019)', 'SAE J1739', 'IEC 60812 (FMEA Techniques)'],
      faqs: [
        { q: 'What is an acceptable RPN score?', a: 'There is no universal threshold; however, RPNs above 100–125 typically warrant corrective action. The AIAG/VDA 2019 approach uses Action Priority (AP) levels instead of RPN thresholds.' },
        { q: 'What is the difference between Design FMEA and Process FMEA?', a: 'DFMEA analyzes product design failure modes. PFMEA analyzes manufacturing/assembly process failure modes. Both use the same Severity × Occurrence × Detection rating framework.' },
      ]
    },
    'oee': {
      formula: 'OEE = Availability × Performance × Quality',
      standards: ['SEMI E10-0304 (Equipment Reliability)', 'ISO 22400 (Manufacturing Operations Management KPIs)'],
      faqs: [
        { q: 'What is a good OEE score?', a: 'World-class OEE is 85% or higher (Availability ~90%, Performance ~95%, Quality ~99.9%). The global average is around 60%.' },
        { q: 'What is the Hidden Factory concept in OEE?', a: 'The Hidden Factory represents the gap between current OEE and 100% — the unrealized production capacity lost to downtime, slow cycles, and defects.' },
      ]
    },
    'mttr': {
      formula: 'MTTR = Total Repair Time / Number of Repairs',
      standards: ['ISO 14224 (Maintenance data)', 'EN 13306 (Maintenance Terminology)'],
      faqs: [
        { q: 'What affects MTTR?', a: 'Key factors include technician skill level, spare parts availability, equipment accessibility, diagnostic procedures, and administrative/logistics delays.' },
        { q: 'How is MTTR different from MDT?', a: 'MTTR (Mean Time To Repair) covers only active repair time. MDT (Mean Down Time) includes logistics, waiting for spares, and administrative time.' },
      ]
    },
    'sil': {
      formula: 'PFDavg = 1 - e^(-λDU × TI/2) ≈ λDU × TI / 2',
      standards: ['IEC 61508 (Functional Safety of E/E/PE Systems)', 'IEC 61511 (Safety Instrumented Systems for Process Industry)'],
      faqs: [
        { q: 'What are the SIL levels?', a: 'SIL 1: PFD 0.1–0.01, SIL 2: PFD 0.01–0.001, SIL 3: PFD 0.001–0.0001, SIL 4: PFD 0.0001–0.00001. Higher SIL = lower probability of failure on demand.' },
      ]
    },
    'hazard-rate': {
      formula: 'λ(t) = f(t) / R(t) — Instantaneous failure rate',
      standards: ['MIL-HDBK-217F', 'IEC 62380 (Reliability Data Handbook)'],
      faqs: [
        { q: 'What is the Bathtub Curve?', a: 'The hazard rate follows a bathtub shape: high early (infant mortality), low constant middle (useful life), and increasing late (wear-out). This guides maintenance strategies.' },
      ]
    },
    'rbd': {
      formula: 'Series: Rs = R1 × R2 × ... × Rn | Parallel: Rp = 1 - (1-R1)(1-R2)...(1-Rn)',
      standards: ['IEC 61078 (Reliability Block Diagrams)', 'IEEE 493'],
      faqs: [
        { q: 'When should I use RBD vs Fault Tree?', a: 'RBD models success paths (what must work). Fault Trees model failure paths (what can go wrong). Use RBD for system design optimization; use FTA for safety and risk analysis.' },
      ]
    },
    'lcc': {
      formula: 'LCC = Acquisition Cost + Operating Cost + Maintenance Cost + Disposal Cost',
      standards: ['ISO 15663 (Life Cycle Costing in Petroleum & Gas)', 'IEC 60300-3-3 (Dependability Management: LCC)'],
      faqs: [
        { q: 'Why is LCC important?', a: 'Acquisition cost is typically only 10-20% of total life cycle cost. Maintenance, energy, and downtime costs dominate. LCC analysis reveals the true economic impact of asset decisions.' },
      ]
    },
    'spares': {
      formula: 'Poisson: P(X≤s) = Σ (λL)^k e^(-λL) / k! ≥ Service Level',
      standards: ['ISO 14224 (Spare parts taxonomy)', 'API 689 (Collection of reliability data in refineries)'],
      faqs: [
        { q: 'How do I determine the right spare parts stock level?', a: 'Use a Poisson distribution model: calculate expected demand (failures/year × lead time), then determine stock level to achieve target service level (e.g., 95% availability).' },
      ]
    },
    'api-570-remaining-life': {
      formula: 'Remaining Life = (t_actual - t_min) / Governing Corrosion Rate',
      standards: ['API 570 (Piping Inspection Code)', 'ASME B31.3 (Process Piping)'],
      faqs: [
        { q: 'How does the API 570 half-life inspection interval work?', a: 'Per API 570 Section 6, the maximum UT thickness inspection interval is the lesser of half the calculated remaining life or the piping class maximum (5 years for Class 1, 10 years for Class 2/3).' }
      ]
    },
    'duval-triangle': {
      formula: '%CH4 = CH4 / Total, %C2H4 = C2H4 / Total, %C2H2 = C2H2 / Total',
      standards: ['IEC 60599 (Mineral oil-filled electrical equipment)', 'IEEE C57.104 (Guide for Interpretation of Gases in Oil-Immersed Transformers)'],
      faqs: [
        { q: 'What faults does Duval Triangle 1 detect?', a: 'Duval Triangle 1 classifies Partial Discharge (PD), Low/High Energy Arcing (D1/D2), Thermal Faults (T1 <300°C, T2 300-700°C, T3 >700°C), and mixed Thermal-Electrical faults (DT).' }
      ]
    },
    'lopa': {
      formula: 'TMEL ≥ IEF × Π PFD_IPL',
      standards: ['IEC 61511 (Functional Safety - Process Sector)', 'CCPS Guidelines for Layer of Protection Analysis'],
      faqs: [
        { q: 'When is a Safety Instrumented Function (SIF) required in LOPA?', a: 'When the Mitigated Event Frequency (MEF) after non-SIS Independent Protection Layers still exceeds the Target Mitigated Event Likelihood (TMEL), the gap determines the required SIL.' }
      ]
    },
    'npsh-cavitation': {
      formula: 'NPSHa = (P_surface - P_vapor)/(ρg) + Z_fluid - h_friction',
      standards: ['ANSI/HI 9.6.1 (Rotodynamic Pumps NPSH Margin)', 'API 610 (Centrifugal Pumps for Petroleum)'],
      faqs: [
        { q: 'What is a safe NPSHa to NPSHr margin?', a: 'ANSI/HI 9.6.1 recommends an NPSHa/NPSHr margin ratio of 1.1 to 1.3 or greater depending on pump energy and fluid type to prevent impeller cavitation.' }
      ]
    },
    'bearing-life': {
      formula: 'L10 = (C / P)^p × 10^6 rev | L10h = (10^6 / 60n) × L10',
      standards: ['ISO 281:2007 (Rolling bearings — Dynamic load ratings and rating life)'],
      faqs: [
        { q: 'What is the difference between p=3 and p=10/3 in ISO 281?', a: 'Ball bearings (point contact) use exponent p = 3, whereas roller bearings (line contact) use p = 10/3 (3.33).' }
      ]
    },
    'confidence-interval': {
      formula: 'θ_L = 2T / χ²(α/2, 2r+2) ≤ MTBF ≤ 2T / χ²(1-α/2, 2r) = θ_U',
      standards: ['IEC 60605-4 (Equipment reliability testing)', 'MIL-HDBK-338B'],
      faqs: [
        { q: 'Can you compute an MTBF confidence bound with zero failures?', a: 'Yes. With 0 failures, the two-sided upper bound is infinite, and IEC 60605-4 defines a 1-sided lower confidence bound θ_L = 2T / χ²(1-α, 2).' }
      ]
    },
    'k-out-of-n': {
      formula: 'R_k/n = Σ (i=k to n) C(n, i) × R^i × (1 - R)^(n - i)',
      standards: ['IEC 61078 (Reliability Block Diagrams)', 'IEEE 352'],
      faqs: [
        { q: 'Why is 2oo3 voting used in safety systems?', a: '2oo3 voting tolerates one spurious sensor trip without shutting down production while still guaranteeing a trip if one sensor fails dangerously.' }
      ]
    },
    'fta': {
      formula: 'P(AND) = Π P_i | P(OR) = 1 - Π (1 - P_i)',
      standards: ['IEC 61025 (Fault Tree Analysis)', 'NUREG-0492'],
      faqs: [
        { q: 'What is a Minimal Cut Set in Fault Tree Analysis?', a: 'A minimal cut set is the smallest combination of basic component failures that, if they all occur simultaneously, will cause the top hazardous event.' }
      ]
    },
    'error-budget': {
      formula: 'Error Budget = (1 - SLO) × Window Minutes',
      standards: ['ISO/IEC 25010 (System Quality)', 'Google SRE Workbook'],
      faqs: [
        { q: 'What is a 99.9% monthly error budget?', a: 'Over a 30-day month (43,200 minutes), 99.9% availability allows 43.2 minutes of total unscheduled downtime.' }
      ]
    },
    'cpm-turnaround': {
      formula: 'Total Float = LS - ES = LF - EF (Critical Path: Float = 0)',
      standards: ['ISO 21500 (Project Management)', 'PMI PMBOK Critical Path Method'],
      faqs: [
        { q: 'What defines the Critical Path in a plant turnaround?', a: 'The sequence of dependent maintenance activities with zero total float; any delay on these tasks directly delays plant startup.' }
      ]
    },
    'pf-interval-optimizer': {
      formula: 'Inspection Interval ≤ (P-F Interval) / 2',
      standards: ['SAE JA1011 / JA1012 (RCM)', 'ISO 13374 (Condition Monitoring)'],
      faqs: [
        { q: 'Why should inspection frequency be at most half the P-F interval?', a: 'Inspecting at ≤ 1/2 of the P-F interval ensures at least two opportunities to detect an incipient failure before functional breakdown.' }
      ]
    },
    'jackknife-diagram': {
      summary: 'The Jackknife Diagram plots failure frequency against Mean Time To Repair (MTTR) on log-log axes to classify Chronic, Acute, and Critical Bad Actors against iso-availability contours.',
      formula: 'D_total = N_failures × MTTR; log(MTTR) = log(D_total) - log(N_failures)',
      standards: ['Knights (2001) Jackknife Method', 'ISO 14224'],
      faqs: [
        { q: 'What is a Critical Bad Actor in a Jackknife diagram?', a: 'Assets exceeding both the fleet average failure frequency (Chronic) and average MTTR (Acute) sit in the top-right quadrant and dominate plant downtime.' }
      ]
    },
    'bearing-fault-frequencies': {
      summary: 'Calculates rolling-element bearing kinematic defect frequencies (BPFO, BPFI, BSF, and FTF) in Hz, CPM, and shaft orders from RPM, ball count, pitch diameter, and contact angle.',
      formula: 'BPFO = (Nb/2)·fr·(1 - (Bd/Pd)·cos α); BPFI = (Nb/2)·fr·(1 + (Bd/Pd)·cos α)',
      standards: ['ISO 13373-1', 'ISO 18436-2 Vibration Diagnostics'],
      faqs: [
        { q: 'What is the difference between BPFO and BPFI?', a: 'BPFO is the outer race ball pass frequency (fixed load zone), while BPFI is the inner race ball pass frequency which often shows 1X shaft speed sidebands.' }
      ]
    },
    'api-510-remaining-life': {
      summary: 'Calculates ASME Section VIII Div. 1 minimum required shell thickness (t_min), MAWP at actual thickness, governing corrosion rate, and API 510 half-life inspection intervals for pressure vessels.',
      formula: 't_min = (P·R) / (S·E - 0.6·P); RL = (t_actual - t_min) / CR_gov',
      standards: ['API 510', 'ASME BPVC Section VIII Div. 1 UG-27'],
      faqs: [
        { q: 'What is the API 510 maximum internal inspection interval?', a: 'Half of the remaining corrosion life or 10 years, whichever is less.' }
      ]
    },
    'mcf-repairable-systems': {
      summary: 'Computes the non-parametric Nelson-Aalen Mean Cumulative Function M(t) for repairable asset fleets with staggered censoring to reveal whether recurrence rates are improving or wearing out.',
      formula: 'M(t) = Σ (d_i / n(t_i)) for t_i ≤ t',
      standards: ['Nelson (2003) Recurrent Events', 'IEC 60300-3-5'],
      faqs: [
        { q: 'When should MCF be used instead of Weibull?', a: 'Use MCF for repairable systems experiencing multiple sequential failures over time where the as-good-as-new renewal assumption does not hold.' }
      ]
    },
    'pump-affinity-laws': {
      summary: 'Calculates centrifugal pump flow (Q), head (H), and cubic brake power (P) changes across VFD speed or impeller trim adjustments with HI 9.6.3 BEP Preferred Operating Region screening.',
      formula: 'Q2/Q1 = N2·D2/(N1·D1); H2/H1 = (N2·D2/(N1·D1))^2; P2/P1 = (N2·D2/(N1·D1))^3',
      standards: ['HI 9.6.3', 'ISO 9906'],
      faqs: [
        { q: 'What is the Preferred Operating Region (POR)?', a: 'HI 9.6.3 defines 70% to 120% of Best Efficiency Point (BEP) flow as the Preferred Operating Region.' }
      ]
    },
    'iec-61508-hft-sff': {
      summary: 'Computes Safe Failure Fraction (SFF) from safe and dangerous failure rates and checks maximum achievable SIL under IEC 61508-2 Route 1H Hardware Fault Tolerance (HFT) tables.',
      formula: 'SFF = (λS + λDD) / (λS + λDD + λDU)',
      standards: ['IEC 61508-2 Table 2 & Table 3', 'IEC 61511'],
      faqs: [
        { q: 'What is HFT in IEC 61508?', a: 'Hardware Fault Tolerance (HFT) is the ability of a functional unit to continue performing a required function in the presence of faults.' }
      ]
    },
    'control-valve-cv': {
      summary: 'Sizes liquid control valve Cv and Kv flow coefficients per ANSI/ISA-75.01.01 and screens for choked flow and cavitation using liquid pressure recovery factor FL.',
      formula: 'Cv = Q_gpm · sqrt(Gf / min(ΔP, FL^2 · (P1 - FF · Pv)))',
      standards: ['ANSI/ISA-75.01.01', 'IEC 60534-2-1'],
      faqs: [
        { q: 'How do Cv and Kv relate?', a: 'Kv (m³/h at 1 bar ΔP) = 0.865 × Cv (US GPM at 1 psi ΔP).' }
      ]
    },
    'heat-exchanger-fouling': {
      summary: 'Calculates Log Mean Temperature Difference (LMTD), dirty overall heat transfer coefficient (U_dirty), TEMA fouling factor (Rf), and thermal cleanliness percentage.',
      formula: 'Rf = 1/U_dirty - 1/U_clean; U_dirty = Q / (A · LMTD)',
      standards: ['TEMA Standards', 'ASME PTC 12.5'],
      faqs: [
        { q: 'When should a heat exchanger be cleaned?', a: 'Cleaning is typically economical when measured Rf exceeds 2x the TEMA design fouling allowance or cleanliness falls below 75-80%.' }
      ]
    },
    'multi-echelon-spares': {
      summary: 'Models two-echelon repairable rotable spare parts pools across a Central Depot and Site Stores using Sherbrooke METRIC and Palm Theorem.',
      formula: 'μ_site = λ · T_transit + EBO_depot(s0)',
      standards: ['Sherbrooke METRIC', 'ISO 14224'],
      faqs: [
        { q: 'What is Palm Theorem?', a: 'Steady-state number of units in repair under Poisson demand follows a Poisson distribution with mean equal to demand rate times repair turnaround time.' }
      ]
    },
    'weibull-bayesian': {
      summary: 'Combines prior fleet reliability knowledge with zero-failure or small-sample field test hours using conjugate Bayesian updating to derive posterior MTBF and credible bounds.',
      formula: 'θ_post = (α0 · θ0 + T) / (α0 + r)',
      standards: ['IEC 61649', 'NASA Bayesian Reliability Guide'],
      faqs: [
        { q: 'Why use Bayesian updating?', a: 'It formally blends engineering prior history with limited or zero-failure field tests when classical bounds are overly conservative.' }
      ]
    },
    'assessment': {
      summary: 'The Maintenance Maturity Assessment benchmarks plant reliability practices across Strategy, CMMS Data, RCA/Analysis, Execution, and Culture against ISO 55000 and SMRP best practices.',
      formula: 'Maturity Score (%) = Σ Category Scores / Max Possible Score × 100',
      standards: ['ISO 55000 (Asset Management)', 'EN 16646 (Maintenance within Physical Asset Management)', 'SMRP Best Practices'],
      faqs: [
        { q: 'What defines World-Class maintenance maturity?', a: 'Organizations scoring ≥ 90% across Strategy, CMMS Data, RCA/Analysis, Execution, and Reliability Culture per ISO 55000 & SMRP benchmarks.' }
      ]
    },
    'pm': {
      summary: 'The Preventive Maintenance (PM) Scheduler builds proactive maintenance calendars and optimizes task intervals based on asset criticality and failure behavior per ISO 55000 and SAE JA1011.',
      formula: 'PM Compliance (%) = (Completed PM Tasks on Schedule / Total Scheduled PM Tasks) × 100 | Interval Optimization: Cp × R(T) + Cf × [1 - R(T)]',
      standards: ['ISO 55000 (Asset Management)', 'SAE JA1011 (RCM Criteria)', 'SMRP Best Practices'],
      faqs: [
        { q: 'How often should preventive maintenance tasks be scheduled?', a: 'PM intervals should be set below the wear-out onset age (or ≤ 1/2 of the P-F interval for condition monitoring) based on asset criticality and failure history.' },
        { q: 'What is a target PM compliance rate for industrial plants?', a: 'World-class maintenance organizations target ≥ 90% PM schedule compliance within the ±10% scheduling window.' }
      ]
    },
    'test-planner': {
      summary: 'The Reliability Demonstration Test (RDT) Planner calculates required sample sizes, total test hours, or test duration to verify an MTBF or reliability target at a specified confidence level per IEC 61124.',
      formula: 'Zero-Failure Test Time: T = -MTBF_target × ln(1 - CL) | Binomial Sample Size: n = ln(1 - CL) / ln(R_target)',
      standards: ['IEC 61124 (Reliability Testing — Compliance Tests)', 'MIL-HDBK-781A (Reliability Test Methods)'],
      faqs: [
        { q: 'How many test hours are needed to demonstrate MTBF with zero failures?', a: 'For a 90% confidence level with r = 0 allowed failures, total accumulated test time T = 2.303 × MTBF_target (e.g., 2,303 hours to demonstrate 1,000h MTBF).' },
        { q: 'Can I trade off sample size against test duration?', a: 'Yes. Under exponential life assumptions (β = 1), total unit-hours T = n × t, so doubling the number of test units halves the required calendar test duration.' }
      ]
    },
    'converter': {
      summary: 'The Reliability Engineering Unit Converter translates between MTBF, failure rate (λ), FITs (Failures In Time per 10^9 hours), and industrial units for vibration (IPS vs mm/s per ISO 10816), pressure, flow, and power.',
      formula: 'λ (failures/hr) = 1 / MTBF (hr) | FITs = λ × 10^9 | Failures/Year = λ × 8,760',
      standards: ['ISO 10816 / ISO 20816 (Mechanical Vibration)', 'IEC 61709 (Failure Rate Reference Conditions)'],
      faqs: [
        { q: 'How do you convert FITs to MTBF in hours?', a: 'Divide 1,000,000,000 (10^9) by the FIT value. For example, 1,000 FITs equals an MTBF of 1,000,000 hours.' },
        { q: 'How do you convert vibration IPS (in/s) to mm/s?', a: 'Multiply inches per second (IPS) by 25.4 to obtain millimeters per second (mm/s).' }
      ]
    },
    'optimal-replacement': {
      summary: 'The Optimal Component Replacement Age Calculator finds the exact preventive replacement interval (tp) that minimizes total expected maintenance cost per operating hour by balancing planned (Cp) vs unplanned failure (Cf) costs.',
      formula: 'C(tp) = [Cp × R(tp) + Cf × (1 - R(tp))] / ∫[0 to tp] R(t) dt',
      standards: ['ISO 55000 / ISO 55001 (Asset Management)', 'SAE JA1011 / JA1012 (RCM)'],
      faqs: [
        { q: 'When is scheduled age replacement economically justified?', a: 'Scheduled replacement is only justified when the asset exhibits wear-out behavior (Weibull β > 1) AND unplanned failure cost Cf is significantly higher than planned replacement cost Cp.' },
        { q: 'What happens if β ≤ 1 (random or infant mortality)?', a: 'Replacing an item with constant or decreasing failure rate does not reduce failure probability; condition monitoring or run-to-failure is preferred.' }
      ]
    },
    'eoq': {
      summary: 'The Economic Order Quantity (EOQ) Calculator determines the optimal MRO spare parts replenishment batch size that minimizes combined annual ordering and warehouse holding costs.',
      formula: 'EOQ = √(2 × D × S / H), where D = Annual Demand, S = Order Setup Cost, H = Annual Holding Cost per Unit',
      standards: ['ISO 55000 (Asset Management)', 'ISO 22301 (Supply Chain Resilience)'],
      faqs: [
        { q: 'When should EOQ be used instead of Poisson spare parts modeling?', a: 'Use EOQ for fast-moving consumables with steady demand (filters, belts, seals). Use Poisson modeling for slow-moving critical insurance spares.' },
        { q: 'What is included in holding cost (H)?', a: 'Holding cost typically represents 15–25% of unit value per year, covering capital cost, warehouse space, insurance, and obsolescence.' }
      ]
    },
    'validator': {
      summary: 'The System Reliability Validator audits engineering designs across Design for Reliability (DfR), environmental stress derating, FMEA/FTA completeness, and verification test readiness.',
      formula: 'Validation Readiness (%) = (Verified Design Controls / Total Applicable Reliability Gates) × 100',
      standards: ['IEC 60300-1 (Dependability Management)', 'MIL-HDBK-338B (Electronic Reliability Design)'],
      faqs: [
        { q: 'What are the core Design for Reliability (DfR) gates?', a: 'Environmental profiling, thermal/electrical derating, FMEA/FTA risk mitigation, redundancy verification, and accelerated life testing (HALT/ALT).' },
        { q: 'Why validate reliability requirements before prototyping?', a: 'Addressing single-point failures and thermal stress early in design costs 10–100× less than field retrofits after commissioning.' }
      ]
    },
    'fishbone': {
      summary: 'The Interactive Fishbone (Ishikawa) Diagram Generator structures Root Cause Analysis (RCA) brainstorming across the standardized 6M categories: Man, Machine, Material, Method, Measurement, and Mother Nature (Environment).',
      formula: '6M Causal Taxonomy: Top Effect ← {Man, Machine, Material, Method, Measurement, Environment}',
      standards: ['ISO 9001 (Corrective Action & RCA)', 'IEC 62740 (Root Cause Analysis)'],
      faqs: [
        { q: 'When should I use a Fishbone diagram vs 5-Why analysis?', a: 'Use a Fishbone diagram to brainstorm all possible contributing causes across 6M categories; use 5-Why to drill down linearly into each specific branch.' },
        { q: 'What are the 6M categories in manufacturing RCA?', a: 'Man (People), Machine (Equipment), Material, Method (Process/SOP), Measurement (Metrology/Sensors), and Mother Nature (Environment).' }
      ]
    },
    'markov': {
      summary: 'The Markov Chain Reliability Analyzer models repairable systems with dependent states, partial degradation, and shared repair crews using continuous-time transition rate matrices (λ and μ).',
      formula: 'dP(t)/dt = P(t) × Q | Steady State: P × Q = 0, Σ P_i = 1 | Availability = Σ P_operational',
      standards: ['IEC 61165 (Application of Markov Techniques)', 'IEC 61508-6 (Safety Systems Modeling)'],
      faqs: [
        { q: 'When should I use Markov modeling instead of RBD or Fault Trees?', a: 'Use Markov chains when component failures are state-dependent, repair teams are shared, or standby units have non-zero switchover failure rates.' },
        { q: 'What does the steady-state probability vector represent?', a: 'It gives the long-run fraction of time the system spends in full operation, degraded states, and failed states.' }
      ]
    },
    'growth': {
      summary: 'The Reliability Growth Modeling tool tracks Test-Analyze-And-Fix (TAAF) engineering progress using Duane and Crow-AMSAA log-log regression to estimate instantaneous MTBF and growth rate (β).',
      formula: 'N(T) = λ × T^β | Instantaneous MTBF(T) = 1 / (λ × β × T^(β-1))',
      standards: ['IEC 61164 (Reliability Growth — Statistical Test & Estimation)', 'MIL-HDBK-189C (Reliability Growth Management)'],
      faqs: [
        { q: 'What does β < 1 mean in Crow-AMSAA reliability growth?', a: 'In Crow-AMSAA, β < 1 indicates positive reliability growth (failure intensity is decreasing as design fixes are implemented). β > 1 indicates deteriorating reliability.' },
        { q: 'What is a typical industrial TAAF growth slope?', a: 'Well-managed Test-Analyze-And-Fix programs typically achieve a Duane growth slope α = 0.3 to 0.5 (Crow-AMSAA β = 0.5 to 0.7).' }
      ]
    },
    'warranty': {
      summary: 'The Warranty Cost & Return Predictor forecasts expected field warranty claims and financial reserves over a coverage window using Weibull failure parameters (β, η) and production shipment volume.',
      formula: 'Expected Claims(t) = N_units × F(t) = N_units × [1 - exp(-(t/η)^β)] | Reserve = Claims × Avg Cost/Claim',
      standards: ['IEC 61649 (Weibull Analysis)', 'ISO 15663 (Life Cycle Costing)'],
      faqs: [
        { q: 'Why use Weibull rather than constant failure rate for warranty forecasting?', a: 'Early warranty returns are often driven by infant mortality (β < 1) or early wear-out (β > 1); constant-rate models misprice warranty reserves.' },
        { q: 'How do monthly production cohorts affect warranty claims?', a: 'Each monthly shipment cohort ages along the cumulative failure curve F(t) independently, producing a layered S-curve of total field returns.' }
      ]
    },
    'cost-risk': {
      summary: 'The Cost-Risk Optimization calculator finds the maintenance interval that minimizes total annualized risk exposure by combining preventive cost rate (Cpm/T) with expected corrective failure risk.',
      formula: 'Total Cost Rate(T) = [C_pm + C_cm × H(T)] / T, where H(T) is expected failures in interval T',
      standards: ['ISO 31000 (Risk Management)', 'ISO 55000 (Asset Management)'],
      faqs: [
        { q: 'What is the maintenance cost-risk sweet spot?', a: 'It is the interval T where the decreasing curve of preventive cost per hour intersects the rising curve of expected failure risk cost per hour.' },
        { q: 'What inputs are required for cost-risk optimization?', a: 'Planned PM cost (Cpm), unplanned failure + downtime cost (Ccm), and asset failure distribution parameters (β, η).' }
      ]
    },
    'gearbox': {
      summary: 'The Industrial Gearbox Reliability Calculator evaluates gear tooth pitting and bending failure probability and determines required Reliability Factors (KR) per ANSI/AGMA 2001-D04.',
      formula: 'R = 1 - P_f | ANSI/AGMA 2001-D04 KR Factor maps target survival (90% to 99.99%) to allowable contact/bending stress',
      standards: ['ANSI/AGMA 2001-D04 (Fundamental Rating Factors for Spur & Helical Gears)', 'ISO 6336 (Calculation of Load Capacity of Gears)'],
      faqs: [
        { q: 'What is the default reliability level in AGMA 2001-D04 ratings?', a: 'Standard AGMA 2001-D04 stresses correspond to KR = 1.0, which represents 99% reliability (fewer than 1 failure in 100 gear sets at rated cycles).' },
        { q: 'How does increasing required reliability from 99% to 99.9% affect KR?', a: 'Per AGMA 2001-D04, KR increases from 1.00 (99%) to 1.25 (99.9%) or 1.50 (99.99%), requiring larger gears or higher material hardness.' }
      ]
    },
    'lubricant-life': {
      summary: 'The Lubricant Remaining Useful Life (RUL) Optimizer estimates industrial oil degradation and change intervals based on operating temperature (Arrhenius 10°C rule), water ppm, and ISO 4406 particulate contamination.',
      formula: 'RUL = Base_Life × 2^((T_ref - T_op)/10) × f(Water_ppm) × f(ISO_4406)',
      standards: ['ISO 4406 (Hydraulic Fluid Cleanliness Code)', 'ASTM D4378 (In-Service Turbine & Industrial Oils)'],
      faqs: [
        { q: 'How does the Arrhenius 10°C rule affect lubricant life?', a: 'Every 10°C (18°F) rise in bulk oil temperature above 60°C roughly doubles the oxidation rate and halves lubricant remaining useful life.' },
        { q: 'Why does water contamination drastically shorten bearing and oil life?', a: 'Free or dissolved water accelerates additive depletion, promotes rust, and causes hydrogen embrittlement in rolling-element bearings.' }
      ]
    },
    'downtime-cost': {
      summary: 'The Downtime Cost Calculator quantifies the true financial impact of unplanned equipment stoppages, combining lost gross production margin, idle labor overhead, scrap/restart losses, and capex payback.',
      formula: 'Total Loss = (Downtime Hours × Units/Hr × Margin/Unit) + (Downtime Hours × Labor Rate/Hr) + Scrap/Restart Cost',
      standards: ['SMRP Best Practice Metrics (5.1.1 Cost of Unreliability)', 'ISO 55000 (Financial Asset Alignment)'],
      faqs: [
        { q: 'Why is lost gross margin usually larger than maintenance repair cost?', a: 'In continuous process plants, lost production throughput during an outage often exceeds direct parts and labor costs by 5× to 20×.' },
        { q: 'How is this used to justify reliability investments?', a: 'Dividing capital upgrade cost by annual avoided downtime loss yields the exact simple payback period for management approval.' }
      ]
    },
    'vibration-severity': {
      summary: 'The Vibration Severity Checker evaluates RMS velocity (mm/s or IPS) against ISO 20816-1 / ISO 10816-3 machine classes and classifies asset health into Zones A, B, C, or D with maintenance actions.',
      formula: 'RMS Velocity (mm/s) evaluated against Machine Class I–IV / Group 1–4 Zone A/B/C/D limits',
      standards: ['ISO 20816-1 / ISO 20816-3 (Mechanical Vibration Evaluation)', 'ISO 10816 (Legacy Machinery Vibration)'],
      faqs: [
        { q: 'What do ISO 20816 Zones A, B, C, and D mean?', a: 'Zone A: Newly commissioned; Zone B: Acceptable for unrestricted long-term operation; Zone C: Unsatisfactory for continuous operation (schedule repair); Zone D: Severe damage imminent (shut down).' },
        { q: 'When should RMS velocity be measured vs acceleration?', a: 'RMS velocity (10–1,000 Hz) best detects unbalance, misalignment, and looseness; high-frequency acceleration/enveloping detects early bearing defects.' }
      ]
    },
    '5-why': {
      summary: 'The 5-Why Root Cause Analysis Builder creates structured, auditable causal chains from symptom to systemic root cause with assigned countermeasures and owners per IEC 62740 and SAE JA1011.',
      formula: 'Symptom → Why 1 (Direct Cause) → Why 2 → Why 3 → Why 4 → Why 5 (Systemic Root Cause + Countermeasure)',
      standards: ['IEC 62740 (Root Cause Analysis)', 'ISO 9001 (Nonconformity & Corrective Action)'],
      faqs: [
        { q: 'Does a 5-Why analysis always need exactly five whys?', a: 'No. Five is a rule of thumb; stop when you reach a controllable systemic or process root cause rather than blaming human error.' },
        { q: 'How do you verify a 5-Why chain is logically sound?', a: 'Read the chain backward using "therefore": each lower cause must directly and necessarily produce the level above it.' }
      ]
    },
    'pareto': {
      summary: 'The Pareto 80/20 Bad-Actor Analyzer ranks equipment failures, downtime hours, or maintenance costs in descending order with cumulative percentage curves to isolate the vital ~20% causing ~80% of plant losses.',
      formula: 'Cumulative %_k = (Σ[i=1 to k] Loss_i / Σ[all] Loss) × 100',
      standards: ['ISO 14224 (Bad-Actor Identification)', 'SMRP Best Practices (Reliability Analysis)'],
      faqs: [
        { q: 'What is a "Bad Actor" in industrial reliability?', a: 'A Bad Actor is one of the top ~20% of assets or failure modes responsible for ~80% of unplanned downtime or corrective maintenance spend.' },
        { q: 'Should I rank Pareto charts by failure count or downtime cost?', a: 'Always rank by total business impact (downtime hours or total cost) rather than frequency alone, so high-consequence outages are prioritized.' }
      ]
    },
    'reliability-allocation': {
      summary: 'The Reliability Allocation Calculator apportions a top-level system reliability goal (R_sys) or failure rate budget (λ_sys) down to subsystems using Equal Apportionment and AGREE complexity-weighted methods.',
      formula: 'Equal: R_i = R_sys^(1/n) | AGREE: λ_i = (n_i / N) × (-ln R_sys) / (w_i × t_i)',
      standards: ['MIL-HDBK-338B (Electronic Reliability Design — Allocation)', 'IEC 60300-3-1'],
      faqs: [
        { q: 'When should AGREE allocation be used instead of Equal apportionment?', a: 'Use AGREE when subsystems differ significantly in module count (complexity), operating duty cycle, or criticality (importance factor w_i).' },
        { q: 'What is the prerequisite for series reliability allocation?', a: 'The product of all allocated subsystem reliabilities (Π R_i) must equal or exceed the top-level system reliability target.' }
      ]
    },
    'spc': {
      summary: 'The Statistical Process Control (SPC) & Process Capability Calculator computes X-bar control limits (UCL, CL, LCL) and process capability indices (Cp, Cpk) against specification tolerances per ISO 22514.',
      formula: 'UCL/LCL = X̿ ± A2 × R̄ | Cp = (USL - LSL) / (6σ) | Cpk = min[(USL - μ)/(3σ), (μ - LSL)/(3σ)]',
      standards: ['ISO 22514 (Statistical Methods in Process Management — Capability)', 'AIAG SPC Reference Manual'],
      faqs: [
        { q: 'What is the difference between Cp and Cpk?', a: 'Cp measures potential capability (spread vs tolerance width), while Cpk accounts for process centering; Cpk ≤ Cp always, and Cpk = Cp only when perfectly centered.' },
        { q: 'What Cpk value indicates a capable industrial process?', a: 'Cpk ≥ 1.33 (4σ) is the standard industrial minimum for existing processes, and Cpk ≥ 1.67 for critical safety characteristics.' }
      ]
    },
    'rcm-decision': {
      summary: 'The RCM Decision Wizard guides engineers through the 7-question SAE JA1011 / JA1012 logic tree to select the optimal maintenance strategy (Condition-Based, Scheduled Restoration, Failure-Finding, or Run-to-Failure).',
      formula: 'SAE JA1011 Logic: Hidden vs Evident → Safety/Env vs Operational/Economic → Technically Feasible & Worth Doing Task',
      standards: ['SAE JA1011 (Evaluation Criteria for RCM Processes)', 'SAE JA1012 (Guide to the RCM Standard)'],
      faqs: [
        { q: 'What are the 7 questions of SAE JA1011 RCM?', a: '1) Functions & standards, 2) Functional failures, 3) Failure modes, 4) Failure effects, 5) Failure consequences, 6) Proactive tasks, 7) Default actions (failure-finding, redesign, or RTF).' },
        { q: 'When is a Failure-Finding (FFI) task required?', a: 'When a failure mode is hidden from the operating crew during normal duty (e.g., standby safety valves or backup trips) and no proactive PM is effective.' }
      ]
    },
    'miners-rule': {
      summary: 'The Palmgren-Miner’s Rule Cumulative Fatigue Calculator computes consumed structural fatigue life and remaining cycles under variable-amplitude stress blocks per ISO 12107 and ASTM E1049.',
      formula: 'Damage Sum D = Σ (n_i / N_i), failure predicted when D ≥ D_crit (typically 1.0, or 0.1–0.5 for safety-critical joints)',
      standards: ['ISO 12107 (Metallic Materials — Fatigue Testing)', 'ASTM E1049 (Cycle Counting in Fatigue Analysis)'],
      faqs: [
        { q: 'What does Damage Sum D = 1.0 mean in Miner’s Rule?', a: 'Under linear damage accumulation, D = 1.0 indicates 100% of theoretical fatigue life is consumed. Offshore and aerospace codes often limit D ≤ 0.1 to 0.3 for safety margin.' },
        { q: 'How is cycle count n_i extracted from irregular load histories?', a: 'Rainflow cycle counting per ASTM E1049 decomposes variable time-series stress histories into discrete constant-amplitude cycles.' }
      ]
    },
    'parts-count-mtbf': {
      summary: 'The Parts-Count MTBF Predictor estimates baseline electronic assembly failure rate (λ_eq) and system MTBF during early hardware design by summing component counts, base failure rates, and quality/environment factors per MIL-HDBK-217F.',
      formula: 'λ_eq = Σ N_i × (λ_g,i × π_Q,i) | MTBF = 10^6 / λ_eq (when λ_g is in failures/10^6 hr)',
      standards: ['MIL-HDBK-217F (Reliability Prediction of Electronic Equipment)', 'Telcordia SR-332', 'IEC 62380'],
      faqs: [
        { q: 'When should Parts-Count vs Parts-Stress prediction be used?', a: 'Use Parts-Count during early conceptual design before detailed electrical/thermal stress levels are known; use Parts-Stress once BOM operating temperatures and voltages are finalized.' },
        { q: 'How does ambient environment (π_E) impact electronic MTBF?', a: 'Moving from Ground Benign (GB) to Airborne or Mobile environments increases π_E multipliers by 3× to 20× due to vibration and thermal cycling.' }
      ]
    },
    'eafor': {
      summary: 'The EAF & EFOR Power Plant Availability Calculator computes Equivalent Availability Factor (EAF), Equivalent Forced Outage Rate (EFOR), and Equivalent Forced Derated Hours (EFDH) per IEEE 762 and NERC GADS.',
      formula: 'EFDH = Σ (ΔMW × Hours) / NMC | EAF = [AH - (EFDH + EPDH + EUDH)] / PH × 100% | EFOR = (FOH + EFDH) / (FOH + SH + EFDHRS) × 100%',
      standards: ['IEEE Std 762 (Definitions for Use in Reporting Electric Generating Unit Reliability)', 'NERC GADS (Generating Availability Data System)'],
      faqs: [
        { q: 'How is Equivalent Forced Derated Hours (EFDH) calculated?', a: 'EFDH converts partial capacity reductions into full-outage equivalent hours: EFDH = (MW Derated × Duration Hours) / Net Maximum Capacity (NMC).' },
        { q: 'Why does IEEE 762 distinguish EAF from simple Time Availability?', a: 'Simple availability ignores partial load deratings (e.g., running at 70% MW due to a boiler feed pump outage), whereas EAF accurately weights lost megawatt-hour capability.' }
      ]
    },
  };

  const toolSlug = route.startsWith('/tools/') && route !== '/tools/' ? route.split('/').filter(Boolean)[1] : null;
  const toolEnrichment = toolSlug ? TOOL_ENRICHMENT[toolSlug] : null;
  const gameEnrichment = GAME_ENRICHMENT[normalizedRoute] || null;

  // WebApplication & HowTo Schema for Tools
  if (route.startsWith('/tools/') && route !== '/tools/') {
    const cleanToolName = seo.title.split('|')[0].trim();
    schemas.push({
      "@context": "https://schema.org",
      "@type": ["WebApplication", "SoftwareApplication"],
      "name": cleanToolName,
      "headline": seo.title,
      "url": seo.canonical,
      "description": seo.description,
      "applicationCategory": "BusinessApplication",
      "applicationSubCategory": "Engineering & Reliability Analysis",
      "operatingSystem": "Web Browser",
      "isAccessibleForFree": true,
      "inLanguage": "en-US",
      "softwareVersion": "2.0.0",
      "dateModified": SITEMAP_LASTMOD_MAP.get(seo.canonical) || new Date().toISOString().split('T')[0],
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
      "author": { 
        "@type": "Person", 
        "name": "Anil Sharma",
        "url": "https://www.linkedin.com/in/toanilsharma/",
        "sameAs": ["https://www.linkedin.com/in/toanilsharma/"],
        "jobTitle": "Reliability & Asset Management Engineer"
      },
      "publisher": { "@type": "Organization", "name": "Reliability Tools", "url": BASE_URL, "logo": `${BASE_URL}/social-preview.png` }
    });

    const howToStandardsText = (toolEnrichment && toolEnrichment.standards && toolEnrichment.standards.length > 0)
      ? toolEnrichment.standards.join(', ')
      : 'applicable reliability engineering standards';

    schemas.push({
      "@context": "https://schema.org",
      "@type": "HowTo",
      "name": `How to Calculate and Verify Reliability Metrics with ${cleanToolName}`,
      "description": `Step-by-step engineering guide to performing reliability calculations and compliance verification using ${cleanToolName}.`,
      "step": [
        {
          "@type": "HowToStep",
          "position": 1,
          "name": "Input Asset Reliability & Operating Parameters",
          "itemListElement": [{ "@type": "HowToDirection", "text": `Input operational run times, failure timestamps, or maintenance parameters into the ${cleanToolName} fields.` }]
        },
        {
          "@type": "HowToStep",
          "position": 2,
          "name": "Configure Statistical Distribution or Compliance Standards",
          "itemListElement": [{ "@type": "HowToDirection", "text": `Select confidence bounds, ${howToStandardsText}, or regression methods.` }]
        },
        {
          "@type": "HowToStep",
          "position": 3,
          "name": "Execute Verification & Mathematical Estimation",
          "itemListElement": [{ "@type": "HowToDirection", "text": "Analyze the computed parameters, probability density plots, and verified engineering failure metrics." }]
        },
        {
          "@type": "HowToStep",
          "position": 4,
          "name": "Export Technical Verification Report",
          "itemListElement": [{ "@type": "HowToDirection", "text": "Generate and download the branded PDF compliance report with step-by-step mathematical proofs and recommendations." }]
        }
      ]
    });

    if (toolEnrichment && toolEnrichment.faqs && toolEnrichment.faqs.length > 0) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": toolEnrichment.faqs.map(faq => ({
          "@type": "Question",
          "name": faq.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.a
          }
        }))
      });
    }
  }

  // Flagship ItemList Schema for Homepage (/)
  if (normalizedRoute === '/') {
    const flagshipPaths = [
      '/tools/mtbf/',
      '/tools/weibull/',
      '/tools/sil/',
      '/tools/fmea/',
      '/tools/availability/',
      '/tools/oee/',
      '/tools/spares/',
      '/tools/api-570-remaining-life/'
    ];
    const flagshipEntries = flagshipPaths
      .map(p => ROUTES_REGISTRY.find(r => r.path === p))
      .filter(Boolean);
    schemas.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Flagship Reliability Engineering Calculators",
      "description": "Core browser-based reliability, functional safety, and maintenance optimization calculators.",
      "numberOfItems": flagshipEntries.length,
      "itemListElement": flagshipEntries.map((entry, idx) => ({
        "@type": "ListItem",
        "position": idx + 1,
        "name": entry.titleTemplate.split('|')[0].trim(),
        "url": `${BASE_URL}${entry.path}`,
        "description": entry.descriptionTemplate
      }))
    });
  }

  // CollectionPage + ItemList Schema for Tools Directory (/tools/)
  if (normalizedRoute === '/tools/') {
    const allToolEntries = ROUTES_REGISTRY.filter(r => r.type === 'tool' && r.path !== '/tools/');
    schemas.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Reliability Engineering Calculators Directory",
      "url": `${BASE_URL}/tools/`,
      "description": seo.description,
      "isPartOf": { "@type": "WebSite", "name": "Reliability Tools", "url": BASE_URL }
    });
    schemas.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "All Reliability Engineering Calculators",
      "numberOfItems": allToolEntries.length,
      "itemListElement": allToolEntries.map((entry, idx) => ({
        "@type": "ListItem",
        "position": idx + 1,
        "name": entry.titleTemplate.split('|')[0].trim(),
        "url": `${BASE_URL}${entry.path}`
      }))
    });
  }

  // ItemList Schema for /play/ Hub
  if (normalizedRoute === '/play/') {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Reliability Engineering Games & Simulation Suite",
      "description": "Interactive educational games and diagnostic simulation puzzles for maintenance and reliability engineers.",
      "numberOfItems": 5,
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Uptime Tycoon", "url": `${BASE_URL}/play/uptime-tycoon/`, "description": "24-month plant reliability and maintenance strategy simulator." },
        { "@type": "ListItem", "position": 2, "name": "Termle", "url": `${BASE_URL}/play/termle/`, "description": "Daily 6-attempt reliability terminology word challenge." },
        { "@type": "ListItem", "position": 3, "name": "Guess the Beta", "url": `${BASE_URL}/play/guess-the-beta/`, "description": "Weibull failure distribution histogram parameter estimation game." },
        { "@type": "ListItem", "position": 4, "name": "RCA Detective", "url": `${BASE_URL}/play/rca-detective/`, "description": "Root cause failure mystery investigation with forensic evidence dossiers." },
        { "@type": "ListItem", "position": 5, "name": "Glossary Flashcards", "url": `${BASE_URL}/play/flashcards/`, "description": "SuperMemo SM-2 spaced-repetition glossary review system." }
      ]
    });
  }

  // Game & VideoGame Schema for Game Pages
  if (seo.schemaTypes && (seo.schemaTypes.includes('Game') || seo.schemaTypes.includes('VideoGame'))) {
    const cleanGameName = seo.title.split('–')[0].split('|')[0].trim();
    schemas.push({
      "@context": "https://schema.org",
      "@type": ["Game", "VideoGame", "SoftwareApplication"],
      "name": cleanGameName,
      "headline": seo.title.replace(/\s*\|\s*Reliability Tools$/, ''),
      "description": seo.description,
      "url": seo.canonical,
      "genre": ["Simulation", "Educational", "Engineering Strategy"],
      "gamePlatform": ["Web Browser", "Desktop", "Mobile"],
      "applicationCategory": "Game",
      "operatingSystem": "Web Browser",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
      "publisher": { "@type": "Organization", "name": "Reliability Tools", "url": BASE_URL, "logo": `${BASE_URL}/social-preview.png` }
    });
  }

  // Quiz Schema for Mock Exam
  if (seo.schemaTypes && seo.schemaTypes.includes('Quiz')) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "Quiz",
      "name": seo.title.replace(/\s*\|\s*Reliability Tools$/, ''),
      "description": seo.description,
      "url": seo.canonical,
      "educationalLevel": "Professional / Engineering",
      "about": { "@type": "Thing", "name": "Industrial Reliability Engineering Certification" },
      "provider": { "@type": "Organization", "name": "Reliability Tools", "url": BASE_URL }
    });
  }

  // FAQPage Schema for Games and Mock Exams
  if (gameEnrichment && gameEnrichment.faqs && gameEnrichment.faqs.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": gameEnrichment.faqs.map(faq => ({
        "@type": "Question",
        "name": faq.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.a
        }
      }))
    });
  }

  const schemaTags = schemas.map(s => `  <script type="application/ld+json" data-rh="true">${JSON.stringify(s)}</script>`).join('\n');
  html = html.replace('</head>', `${schemaTags}\n</head>`);

  // Extractable HTML Reference Tables for High-Signal GEO Pages
  const REFERENCE_TABLES = {
    '/': `
      <section style="margin-top:1.5rem;margin-bottom:2rem;">
        <h2 style="font-size:1.25rem;font-weight:700;color:#0f172a;margin-bottom:0.75rem;">Flagship Reliability Engineering Calculators &amp; Standards</h2>
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;border:1px solid #cbd5e1;">
          <thead>
            <tr style="background:#f1f5f9;text-align:left;">
              <th style="padding:0.6rem;border:1px solid #cbd5e1;">Calculator</th>
              <th style="padding:0.6rem;border:1px solid #cbd5e1;">Core Formula / Output</th>
              <th style="padding:0.6rem;border:1px solid #cbd5e1;">Governing Standard</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="padding:0.6rem;border:1px solid #cbd5e1;"><a href="/tools/mtbf/">MTBF &amp; MTTF</a></td><td style="padding:0.6rem;border:1px solid #cbd5e1;">MTBF = T / r, R(t) = e^(-λt)</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">ISO 14224, MIL-HDBK-338B</td></tr>
            <tr><td style="padding:0.6rem;border:1px solid #cbd5e1;"><a href="/tools/weibull/">Weibull Analysis</a></td><td style="padding:0.6rem;border:1px solid #cbd5e1;">Shape β, Scale η, B10 Life (Censored MLE/RR)</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">IEC 61649</td></tr>
            <tr><td style="padding:0.6rem;border:1px solid #cbd5e1;"><a href="/tools/sil/">SIL Verification</a></td><td style="padding:0.6rem;border:1px solid #cbd5e1;">PFDavg, RRF (1oo1, 1oo2, 2oo3 + CCF β)</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">IEC 61508 / IEC 61511</td></tr>
            <tr><td style="padding:0.6rem;border:1px solid #cbd5e1;"><a href="/tools/fmea/">FMEA Calculator</a></td><td style="padding:0.6rem;border:1px solid #cbd5e1;">Action Priority (AP) &amp; RPN = S × O × D</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">AIAG &amp; VDA, IEC 60812</td></tr>
            <tr><td style="padding:0.6rem;border:1px solid #cbd5e1;"><a href="/tools/availability/">Availability</a></td><td style="padding:0.6rem;border:1px solid #cbd5e1;">Inherent (Ai), Achieved (Aa), Operational (Ao)</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">ISO 14224, IEEE 762</td></tr>
            <tr><td style="padding:0.6rem;border:1px solid #cbd5e1;"><a href="/tools/api-570-remaining-life/">API 570 Piping Life</a></td><td style="padding:0.6rem;border:1px solid #cbd5e1;">t_min, Remaining Life, Half-Life Interval</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">API 570, ASME B31.3</td></tr>
          </tbody>
        </table>
      </section>`,
    '/tools/': `
      <section style="margin-bottom:2rem;">
        <h2 style="font-size:1.25rem;font-weight:700;color:#0f172a;margin-bottom:0.75rem;">Engineering Disciplines Directory (45 Solvers)</h2>
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;border:1px solid #cbd5e1;">
          <thead>
            <tr style="background:#f1f5f9;text-align:left;">
              <th style="padding:0.6rem;border:1px solid #cbd5e1;">Discipline</th>
              <th style="padding:0.6rem;border:1px solid #cbd5e1;">Included Calculators</th>
              <th style="padding:0.6rem;border:1px solid #cbd5e1;">Primary Standards</th>
            </tr>
          </thead>
          <tbody>
            <tr><td style="padding:0.6rem;border:1px solid #cbd5e1;">Life Data &amp; Statistics</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">Weibull, MTBF Confidence, Hazard Rate, RBD, Markov, Crow-AMSAA, Test Planner, K-out-of-N, Allocation</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">IEC 61649, IEC 60605-4, IEC 61078</td></tr>
            <tr><td style="padding:0.6rem;border:1px solid #cbd5e1;">Maintenance &amp; Spares</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">MTBF, Availability, MTTR, Poisson Spares, Optimal Replacement, PM Scheduler, LCC, RCM, P-F Interval, EAF/EFOR</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">ISO 14224, ISO 55000, SAE JA1011, IEEE 762</td></tr>
            <tr><td style="padding:0.6rem;border:1px solid #cbd5e1;">Safety &amp; Integrity</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">SIL Verification, LOPA, Fault Tree (FTA), API 570, Duval Triangle, NPSHa, Bearing L10, Vibration, Gearbox</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">IEC 61508, API 570, IEEE C57.104, ISO 281</td></tr>
            <tr><td style="padding:0.6rem;border:1px solid #cbd5e1;">Manufacturing &amp; Quality</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">FMEA (AIAG-VDA), OEE, Pareto 80/20, SPC/Cpk, 5-Why, Fishbone, Downtime Cost, Maturity Assessment</td><td style="padding:0.6rem;border:1px solid #cbd5e1;">AIAG &amp; VDA, SEMI E10, ISO 22514</td></tr>
          </tbody>
        </table>
      </section>`,
    '/tools/sil/': `
      <div style="margin-bottom:2rem;">
        <h2 style="font-size:1.15rem;font-weight:700;color:#0f172a;margin-bottom:0.75rem;">IEC 61508 Low-Demand SIL Classification Table</h2>
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;border:1px solid #cbd5e1;">
          <thead><tr style="background:#f1f5f9;text-align:left;"><th style="padding:0.5rem;border:1px solid #cbd5e1;">SIL Level</th><th style="padding:0.5rem;border:1px solid #cbd5e1;">PFDavg Range</th><th style="padding:0.5rem;border:1px solid #cbd5e1;">Risk Reduction Factor (RRF)</th></tr></thead>
          <tbody>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">SIL 1</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">10^-2 to &lt; 10^-1</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">10 to 100</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">SIL 2</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">10^-3 to &lt; 10^-2</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">100 to 1,000</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">SIL 3</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">10^-4 to &lt; 10^-3</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">1,000 to 10,000</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">SIL 4</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">10^-5 to &lt; 10^-4</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">10,000 to 100,000</td></tr>
          </tbody>
        </table>
      </div>`,
    '/tools/availability/': `
      <div style="margin-bottom:2rem;">
        <h2 style="font-size:1.15rem;font-weight:700;color:#0f172a;margin-bottom:0.75rem;">Inherent (Ai) vs Achieved (Aa) vs Operational (Ao) Availability</h2>
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;border:1px solid #cbd5e1;">
          <thead><tr style="background:#f1f5f9;text-align:left;"><th style="padding:0.5rem;border:1px solid #cbd5e1;">Metric</th><th style="padding:0.5rem;border:1px solid #cbd5e1;">Formula</th><th style="padding:0.5rem;border:1px solid #cbd5e1;">Downtime Scope Included</th></tr></thead>
          <tbody>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">Inherent (Ai)</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">MTBF / (MTBF + MTTR)</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Active corrective repair time only (design baseline)</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">Achieved (Aa)</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">MTBM / (MTBM + M_bar)</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Active corrective + preventive maintenance (excludes logistics)</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">Operational (Ao)</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">MTBM / (MTBM + MDT)</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">All active maintenance + spare parts &amp; administrative delays</td></tr>
          </tbody>
        </table>
      </div>`,
    '/tools/duval-triangle/': `
      <div style="margin-bottom:2rem;">
        <h2 style="font-size:1.15rem;font-weight:700;color:#0f172a;margin-bottom:0.75rem;">Duval Triangle 1 Fault Zone Classification (IEC 60599 / IEEE C57.104)</h2>
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;border:1px solid #cbd5e1;">
          <thead><tr style="background:#f1f5f9;text-align:left;"><th style="padding:0.5rem;border:1px solid #cbd5e1;">Zone</th><th style="padding:0.5rem;border:1px solid #cbd5e1;">Fault Type</th><th style="padding:0.5rem;border:1px solid #cbd5e1;">Typical Transformer Mechanism</th></tr></thead>
          <tbody>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">PD</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Partial Discharge</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Corona in gas voids or moisture-weakened insulation</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">D1</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Low-Energy Discharges</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Sparking, tracking, or tap-changer arcing</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">D2</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">High-Energy Discharges</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Flashover, short circuits, high-current arcing</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">T1 / T2 / T3</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Thermal Faults (&lt;300°C / 300–700°C / &gt;700°C)</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Overheated winding, core circulating currents, poor contacts</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">DT</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Mixed Thermal &amp; Electrical</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Simultaneous overheating and electrical arcing</td></tr>
          </tbody>
        </table>
      </div>`,
    '/tools/vibration-severity/': `
      <div style="margin-bottom:2rem;">
        <h2 style="font-size:1.15rem;font-weight:700;color:#0f172a;margin-bottom:0.75rem;">ISO 20816 / ISO 10816 Vibration Severity Zones</h2>
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;border:1px solid #cbd5e1;">
          <thead><tr style="background:#f1f5f9;text-align:left;"><th style="padding:0.5rem;border:1px solid #cbd5e1;">Zone</th><th style="padding:0.5rem;border:1px solid #cbd5e1;">Condition</th><th style="padding:0.5rem;border:1px solid #cbd5e1;">Recommended Action</th></tr></thead>
          <tbody>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">Zone A</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Good / Newly Commissioned</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Normal routine monitoring</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">Zone B</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Satisfactory</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Acceptable for unrestricted long-term operation</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">Zone C</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Unsatisfactory</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Restricted operation; schedule corrective balancing/alignment</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">Zone D</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Unacceptable / Damage Risk</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Immediate shutdown / inspection to prevent catastrophic failure</td></tr>
          </tbody>
        </table>
      </div>`,
    '/skill-test/': `
      <section style="margin-bottom:2rem;">
        <h2 style="font-size:1.25rem;font-weight:700;color:#0f172a;margin-bottom:0.75rem;">Certification Exam Domain Coverage</h2>
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;border:1px solid #cbd5e1;">
          <thead><tr style="background:#f1f5f9;text-align:left;"><th style="padding:0.5rem;border:1px solid #cbd5e1;">Exam / Body of Knowledge</th><th style="padding:0.5rem;border:1px solid #cbd5e1;">Core Domains Tested</th></tr></thead>
          <tbody>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">ASQ CRE (Certified Reliability Engineer)</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Weibull life data, Chi-square MTBF bounds, RBD/FTA, DfR, maintainability</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">SMRP CMRP (Maintenance &amp; Reliability)</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">Business &amp; management, manufacturing process reliability, equipment reliability, work management</td></tr>
            <tr><td style="padding:0.5rem;border:1px solid #cbd5e1;">IEC 61508 / ISO 55000</td><td style="padding:0.5rem;border:1px solid #cbd5e1;">SIL PFDavg voting, LOPA risk reduction, RCM (SAE JA1011), asset lifecycle strategy</td></tr>
          </tbody>
        </table>
      </section>`
  };

  // 6. Generate Semantic Body Content inside Landing Shell
  let landingShellHtml = '';
  if (gameEnrichment) {
    const howToPlayList = gameEnrichment.howToPlay.map((step, idx) => `
      <li style="margin-bottom: 0.75rem; line-height: 1.6; display: flex; align-items: flex-start; gap: 0.75rem;">
        <span style="background: #0284c7; color: white; width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: bold; flex-shrink: 0; margin-top: 2px;">${idx + 1}</span>
        <span>${escapeHtml(step)}</span>
      </li>
    `).join('\n');

    const faqAccordion = gameEnrichment.faqs.map(faq => `
      <details style="border: 1px solid #e2e8f0; border-radius: 0.5rem; margin-bottom: 0.5rem; background: #ffffff;">
        <summary style="padding: 0.85rem 1rem; cursor: pointer; font-weight: 700; color: #0f172a; font-size: 0.95rem;">${escapeHtml(faq.q)}</summary>
        <div style="padding: 0 1rem 0.85rem 1rem; color: #475569; line-height: 1.6; font-size: 0.9rem;">${escapeHtml(faq.a)}</div>
      </details>
    `).join('\n');

    landingShellHtml = `
      <section style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 1rem; padding: 2rem; margin-bottom: 2rem;">
        <div style="display: inline-block; padding: 4px 12px; background: #e0f2fe; color: #0369a1; border-radius: 9999px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 1rem;">
          ${escapeHtml(gameEnrichment.category)}
        </div>
        <h2 style="font-size: 1.4rem; font-weight: 800; color: #0f172a; margin-bottom: 1rem;">How to Play</h2>
        <ol style="list-style: none; padding: 0; margin: 0 0 1.5rem 0;">
          ${howToPlayList}
        </ol>
        <h3 style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin-bottom: 0.5rem;">What You Will Learn</h3>
        <p style="color: #334155; line-height: 1.6; font-size: 0.95rem; margin: 0;">
          ${escapeHtml(gameEnrichment.whatYouLearn)}
        </p>
      </section>

      ${REFERENCE_TABLES[normalizedRoute] || ''}

      <section style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.4rem; font-weight: 800; color: #0f172a; margin-bottom: 1rem;">Frequently Asked Questions</h2>
        ${faqAccordion}
      </section>
    `;
  } else if (toolEnrichment) {
    const standardsList = toolEnrichment.standards.map(s => `<li style="margin-bottom: 0.25rem;"><strong>${escapeHtml(s.split('(')[0].trim())}</strong>${s.includes('(') ? ' — ' + escapeHtml(s.split('(')[1].replace(')', '')) : ''}</li>`).join('\n          ');
    const faqHtml = toolEnrichment.faqs.map(faq => `
        <details style="border: 1px solid #e2e8f0; border-radius: 0.5rem; margin-bottom: 0.5rem; background: #ffffff;">
          <summary style="padding: 0.75rem 1rem; cursor: pointer; font-weight: 700; color: #0f172a; font-size: 0.95rem;">${escapeHtml(faq.q)}</summary>
          <div style="padding: 0 1rem 0.75rem 1rem; color: #475569; line-height: 1.6; font-size: 0.9rem;">${escapeHtml(faq.a)}</div>
        </details>`).join('\n');

    const summaryHtml = toolEnrichment.summary ? `
      <div style="background: #f8fafc; border-left: 4px solid #0891b2; padding: 1rem 1.25rem; margin-bottom: 1.5rem; border-radius: 0.5rem;">
        <h2 style="font-size: 1.05rem; font-weight: 700; color: #0f172a; margin-bottom: 0.4rem;">Engineering Overview</h2>
        <p style="color: #334155; line-height: 1.6; margin: 0;">${escapeHtml(toolEnrichment.summary)}</p>
      </div>` : '';

    landingShellHtml = `
      ${summaryHtml}
      <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 0.75rem; padding: 1.5rem; margin-bottom: 2rem;">
        <h2 style="font-size: 1.15rem; font-weight: 700; color: #0c4a6e; margin-bottom: 0.75rem;">Core Formula</h2>
        <p style="font-family: 'Courier New', monospace; font-size: 1rem; font-weight: 600; color: #0369a1; background: #fff; padding: 0.75rem 1rem; border-radius: 0.5rem; border: 1px solid #bae6fd;">${escapeHtml(toolEnrichment.formula)}</p>
      </div>
      <div style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin-bottom: 0.75rem;">Governing Standards</h2>
        <ul style="list-style: none; padding: 0; color: #334155; font-size: 0.9rem;">
          ${standardsList}
        </ul>
      </div>
      ${REFERENCE_TABLES[normalizedRoute] || ''}
      <div style="margin-bottom: 2rem;">
        <h2 style="font-size: 1.15rem; font-weight: 700; color: #0f172a; margin-bottom: 0.75rem;">Frequently Asked Questions</h2>
        ${faqHtml}
      </div>`;
  } else {
    landingShellHtml = `
      ${REFERENCE_TABLES[normalizedRoute] || ''}
      <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 1rem; padding: 2rem; margin-bottom: 2rem;">
        <h2 style="font-size: 1.25rem; font-weight: 700; color: #0f172a; margin-bottom: 0.75rem;">
          Engineering Tool Overview & Calculation Engine
        </h2>
        <p style="color: #334155; line-height: 1.6; margin-bottom: 1rem;">
          This industrial reliability resource enables reliability engineers, maintenance managers, and plant analysts to model component lifespan, calculate failure probability, and optimize maintenance decisions.
        </p>
        <p style="color: #64748b; font-size: 0.875rem; margin: 0;">
          Part of the <strong>ReliabilityTools.co.in</strong> open-access industrial engineering &amp; asset management suite.
        </p>
      </div>`;
  }

  // 7. Inject Semantic Content into <noscript> and #root
  if (route === '/') {
    const rootLandingHtml = `
      <div class="landing-shell-container" style="max-width:1100px;margin:1.5rem auto;padding:2rem;font-family:'Inter',system-ui,-apple-system,sans-serif;">
        <h1>Analyze Failures, Quantify Risk, and Engineer Uptime with Precision</h1>
        <p>${escapeHtml(seo.description)}</p>
        ${REFERENCE_TABLES['/'] || ''}
      </div>
    `;
    const rootShell = `
  <div id="root">
    <div class="initial-loader" aria-label="Loading application">
      <div class="initial-spinner"></div>
      <p style="margin-top:12px;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#0891b2;font-family:Inter,system-ui,sans-serif;">ReliabilityTools</p>
    </div>
    ${rootLandingHtml}
  </div>\n\n  `;
    html = html.replace(/<div id="root">[\s\S]*?(?=\s*<noscript>)/i, rootShell);
    const semanticNoscript = `<noscript><p style="max-width:1100px;margin:1rem auto;padding:1rem;font-family:system-ui,sans-serif;color:#475569;">JavaScript is required for interactive calculations; summary information is displayed above.</p></noscript>`;
    html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, semanticNoscript);
  } else {
    const breadcrumbHtml = `
      <nav aria-label="Breadcrumb" style="font-size: 0.875rem; color: #64748b; margin-bottom: 1.5rem;">
        ${breadcrumbItems.map((c, idx) => {
          const isLast = idx === breadcrumbItems.length - 1;
          if (isLast) return `<span>${escapeHtml(c.name)}</span>`;
          return `<a href="${c.path === '/' ? '/' : c.path}" style="color: #0284c7; text-decoration: none;">${escapeHtml(c.name)}</a> &gt; `;
        }).join('')}
      </nav>
    `;

    const fullLandingHtml = `
      <style>
        .landing-shell-container { max-width: 1100px; margin: 1.5rem auto; padding: 2rem; font-family: 'Inter', system-ui, -apple-system, sans-serif; background: #ffffff; color: #0f172a; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); }
        .landing-shell-container h1 { font-size: 2.25rem; font-weight: 800; line-height: 1.2; color: #0f172a; margin-bottom: 1rem; }
        .landing-shell-container > p { font-size: 1.15rem; line-height: 1.6; color: #475569; margin-bottom: 2rem; }
        @media (prefers-color-scheme: dark) {
          .landing-shell-container { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; }
          .landing-shell-container h1 { color: #f8fafc; }
          .landing-shell-container > p { color: #94a3b8; }
        }
      </style>
      <div class="landing-shell-container">
        ${breadcrumbHtml}
        <h1>
          ${escapeHtml(seo.title.split('|')[0].trim())}
        </h1>
        <p>
          ${escapeHtml(seo.description)}
        </p>
        ${landingShellHtml}
      </div>
    `;

    // 1. Inject the landing shell inside #root alongside hidden loader for all non-root routes
    // This allows search engine crawlers and LLM grounding bots reading the initial DOM to index
    // full H1, descriptions, formulas, standards, and FAQs immediately without executing JS.
    // React replaces #root cleanly via createRoot upon client mount with zero hydration mismatch.
    const rootShell = `
  <div id="root">
    <div class="initial-loader" aria-label="Loading application">
      <div class="initial-spinner"></div>
      <p style="margin-top:12px;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#0891b2;font-family:Inter,system-ui,sans-serif;">ReliabilityTools</p>
    </div>
    ${fullLandingHtml}
  </div>\n\n  `;
    html = html.replace(/<div id="root">[\s\S]*?(?=\s*<noscript>)/i, rootShell);

    // 2. Replace noscript with minimal non-duplicating note (no <h1>, no duplicate FAQs)
    const semanticNoscript = `<noscript><p style="max-width:1100px;margin:1rem auto;padding:1rem;font-family:system-ui,sans-serif;color:#475569;">JavaScript is required for interactive calculations; full reference documentation is displayed above.</p></noscript>`;
    html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, semanticNoscript);
  }

  return html;
}

/**
 * Pure Node.js static generator that runs on all environments (Local and CI/Netlify)
 */
function runStaticGenerator() {
  console.log('Running Universal Static HTML Pre-renderer...');
  let templateHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  // Strip any existing pre-rendered SEO & Schema blocks so multiple runs don't stack
  templateHtml = templateHtml.replace(/<!-- SEO & Social Sharing \(Pre-rendered\) -->[\s\S]*?(?=<script|<link|<\/head>)/gi, '');
  templateHtml = templateHtml.replace(/<script type="application\/ld\+json" data-rh="true">[\s\S]*?<\/script>/gi, '');

  let generatedCount = 0;
  for (const route of ROUTES) {
    try {
      const renderedHtml = generateStaticHtml(route, templateHtml);
      let outDir;
      let outFile;

      if (route === '/') {
        outDir = DIST_DIR;
        outFile = path.join(DIST_DIR, 'index.html');
      } else {
        const routeSegments = route.split('/').filter(Boolean);
        outDir = path.join(DIST_DIR, ...routeSegments);
        outFile = path.join(outDir, 'index.html');
      }

      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(outFile, renderedHtml, 'utf8');
      generatedCount++;
    } catch (err) {
      console.error(`Failed to pre-render ${route}:`, err.message);
    }
  }

  console.log(`Successfully generated static pre-rendered HTML for ${generatedCount} routes in dist/!`);
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.html': return 'text/html; charset=utf-8';
    case '.js': return 'application/javascript; charset=utf-8';
    case '.css': return 'text/css; charset=utf-8';
    case '.json': return 'application/json; charset=utf-8';
    case '.png': return 'image/png';
    case '.jpg': case '.jpeg': return 'image/jpeg';
    case '.svg': return 'image/svg+xml';
    case '.ico': return 'image/x-icon';
    case '.woff2': return 'font/woff2';
    default: return 'application/octet-stream';
  }
}

function startServer() {
  const templateHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let reqPath = req.url.split('?')[0];
      let filePath = path.join(DIST_DIR, reqPath);

      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        res.writeHead(200, { 'Content-Type': getContentType(filePath) });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(templateHtml);
      }
    });

    server.listen(0, () => {
      const port = server.address().port;
      resolve({ server, port });
    });
  });
}

async function runPuppeteerPrerender() {
  let puppeteer;
  try {
    puppeteer = require('puppeteer');
  } catch {
    console.log('Puppeteer not installed, using universal static generator.');
    runStaticGenerator();
    return;
  }

  const chromePath = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
  ].find(p => fs.existsSync(p));

  if (!chromePath) {
    console.log('No local Chrome/Edge binary found; using universal static generator.');
    runStaticGenerator();
    return;
  }

  console.log(`Starting Puppeteer pre-render using engine at: ${chromePath}`);
  const { server, port } = await startServer();

  try {
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: chromePath,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    for (const route of ROUTES) {
      const targetUrl = `http://localhost:${port}${route}`;
      try {
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 25000 });
        await page.waitForFunction(() => !document.querySelector('.initial-loader'), { timeout: 20000 });
        await new Promise(r => setTimeout(r, 400));

        let html = await page.content();
        let outDir;
        let outFile;

        if (route === '/') {
          outDir = DIST_DIR;
          outFile = path.join(DIST_DIR, 'index.html');
        } else {
          const routeSegments = route.split('/').filter(Boolean);
          outDir = path.join(DIST_DIR, ...routeSegments);
          outFile = path.join(outDir, 'index.html');
        }

        fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(outFile, html, 'utf8');
        console.log(` [Puppeteer] Saved ${route} -> ${path.relative(DIST_DIR, outFile)}`);
      } catch (err) {
        console.warn(` [Puppeteer Fallback] Could not load ${route} via browser: ${err.message}. Using static template.`);
        const templateHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
        const fallbackHtml = generateStaticHtml(route, templateHtml);
        const routeSegments = route.split('/').filter(Boolean);
        const outDir = path.join(DIST_DIR, ...routeSegments);
        const outFile = path.join(outDir, 'index.html');
        fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(outFile, fallbackHtml, 'utf8');
      }
    }

    await browser.close();
    server.close();
    console.log('Puppeteer pre-rendering completed successfully!');
  } catch (err) {
    console.error('Puppeteer encountered an error, falling back to static generator:', err.message);
    server.close();
    runStaticGenerator();
  }
}

async function main() {
  // Always run static generator first to ensure 100% of routes have valid, rich HTML files
  runStaticGenerator();

  // If in CI or Netlify, static generation is complete and perfectly optimized
  if (process.env.CI || process.env.NETLIFY) {
    console.log('CI/Netlify build complete. Static HTML files ready for deployment.');
    return;
  }

  // If local and puppeteer flag is explicitly passed, run client-rendered snapshots
  if (process.argv.includes('--puppeteer')) {
    await runPuppeteerPrerender();
  }
}

main().catch(err => {
  console.error('Pre-render script error:', err);
  process.exit(1);
});
