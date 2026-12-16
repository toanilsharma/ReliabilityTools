/**
 * Centralized Single Source of Truth Route Registry for Reliability Tools
 * EVERY route declares:
 *  - path, type, indexable, sitemapPriority, changefreq, schemaTypes[], titleTemplate, descriptionTemplate, breadcrumbs[]
 */

export type RouteType = 
  | 'tool' 
  | 'game' 
  | 'article' 
  | 'industry' 
  | 'ugc' 
  | 'event' 
  | 'utility' 
  | 'legal';

export type ChangeFreq = 
  | 'always' 
  | 'hourly' 
  | 'daily' 
  | 'weekly' 
  | 'monthly' 
  | 'yearly' 
  | 'never';

export interface RouteBreadcrumb {
  name: string;
  path: string;
}

export interface RouteRegistryEntry {
  path: string;
  type: RouteType;
  indexable: boolean;
  sitemapPriority: number;
  changefreq: ChangeFreq;
  schemaTypes: string[];
  titleTemplate: string;
  descriptionTemplate: string;
  breadcrumbs: RouteBreadcrumb[];
}

export const BASE_URL: string = 'https://reliabilitytools.co.in';

export const ROUTES_REGISTRY: RouteRegistryEntry[] = [
  // ==========================================
  // 1. CORE & HUB PAGES (type: utility)
  // ==========================================
  {
    path: '/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 1.0,
    changefreq: 'weekly',
    schemaTypes: ['WebSite', 'Organization'],
    titleTemplate: 'Industrial Reliability Engineering Tools | Reliability Tools',
    descriptionTemplate: 'Free industrial reliability engineering calculators for MTBF, Weibull analysis, FMEA, OEE, Availability, RBD, and PM optimization.',
    breadcrumbs: [
      { name: 'Home', path: '/' }
    ]
  },
  {
    path: '/about/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 0.5,
    changefreq: 'monthly',
    schemaTypes: ['AboutPage', 'BreadcrumbList'],
    titleTemplate: 'About Anil Sharma & Reliability Tools | ReliabilityTools',
    descriptionTemplate: 'Learn about Reliability Tools, built by industrial reliability experts to provide accessible, high-precision engineering calculators.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About Us', path: '/about/' }
    ]
  },
  {
    path: '/contact/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 0.5,
    changefreq: 'monthly',
    schemaTypes: ['ContactPage', 'BreadcrumbList'],
    titleTemplate: 'Contact Us & Engineering Support | Reliability Tools',
    descriptionTemplate: 'Get in touch with the Reliability Tools engineering team for technical inquiries, calculation feedback, feature requests, or support.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact Us', path: '/contact/' }
    ]
  },
  {
    path: '/downloads/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 0.7,
    changefreq: 'monthly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Free Reliability Templates (Excel/CSV) | ReliabilityTools',
    descriptionTemplate: 'Download free reliability engineering templates, Excel spreadsheets, whitepapers, and asset maintenance planning files.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Downloads', path: '/downloads/' }
    ]
  },
  {
    path: '/faq/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 0.5,
    changefreq: 'monthly',
    schemaTypes: ['FAQPage', 'BreadcrumbList'],
    titleTemplate: 'Frequently Asked Questions & Standards | Reliability Tools',
    descriptionTemplate: 'Frequently asked questions regarding reliability engineering formulas, international standards (ISO, IEC, IEEE), and tool validation.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'FAQ', path: '/faq/' }
    ]
  },
  {
    path: '/reliability-engineering-glossary/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 0.7,
    changefreq: 'monthly',
    schemaTypes: ['DefinedTermSet', 'BreadcrumbList'],
    titleTemplate: 'Reliability Engineering Glossary & Terms | ReliabilityTools',
    descriptionTemplate: 'Searchable glossary of 50+ industrial reliability engineering terms, formulas, failure distributions, and maintenance definitions.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Glossary', path: '/reliability-engineering-glossary/' }
    ]
  },
  {
    path: '/methodology/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 0.5,
    changefreq: 'monthly',
    schemaTypes: ['WebPage', 'BreadcrumbList'],
    titleTemplate: 'Calculation Methodology & Validation | Reliability Tools',
    descriptionTemplate: 'Explore the mathematical algorithms, statistical models, and scientific literature underpinning our reliability calculators.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Methodology', path: '/methodology/' }
    ]
  },
  {
    path: '/professors/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['EducationalWebPage', 'BreadcrumbList'],
    titleTemplate: 'University Reliability Teaching Kit | ReliabilityTools',
    descriptionTemplate: 'Free university syllabus integration guide, downloadable formula cheat sheets, and LMS Canvas/Blackboard embed snippets for engineering educators.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Professors', path: '/professors/' }
    ]
  },
  {
    path: '/press/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 0.7,
    changefreq: 'monthly',
    schemaTypes: ['AboutPage', 'BreadcrumbList'],
    titleTemplate: 'Media & Press Kit - Reliability Tools | Reliability Tools',
    descriptionTemplate: 'Official media assets, press backgrounder, platform statistics, brand guidelines, and press contact form for Reliability Tools.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Press Kit', path: '/press/' }
    ]
  },
  {
    path: '/embed/',
    type: 'utility',
    indexable: false,
    sitemapPriority: 0.0,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'BreadcrumbList'],
    titleTemplate: 'Interactive Calculator Embed Builder | Reliability Tools',
    descriptionTemplate: 'Customize and generate responsive iframe code snippets to embed free reliability calculators into your intranet or website.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Embed Builder', path: '/embed/' }
    ]
  },

  // ==========================================
  // 2. TOOLS & CALCULATORS (type: tool)
  // ==========================================
  {
    path: '/tools/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'monthly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'All Reliability Engineering Calculators | Reliability Tools',
    descriptionTemplate: 'Explore our complete library of free online reliability engineering tools, calculators, and risk assessment utilities.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' }
    ]
  },
  {
    path: '/tools/mtbf/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'MTBF & MTTF Calculator Online | Reliability Tools',
    descriptionTemplate: 'Free online MTBF / MTTF calculator. Calculate Mean Time Between Failures, failure rate (λ), and operational reliability over time.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'MTBF Calculator', path: '/tools/mtbf/' }
    ]
  },
  {
    path: '/tools/weibull/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Weibull Analysis Calculator (IEC 61649) | ReliabilityTools',
    descriptionTemplate: 'Free 2-parameter Weibull distribution analysis tool. Estimate shape (β) and scale (η) parameters with median rank regression.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Weibull Analysis', path: '/tools/weibull/' }
    ]
  },
  {
    path: '/tools/rbd/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Reliability Block Diagram (RBD) Tool | Reliability Tools',
    descriptionTemplate: 'Model series, parallel, and standby system reliability configurations. Calculate equivalent MTBF and system failure rates online.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'RBD Tool', path: '/tools/rbd/' }
    ]
  },
  {
    path: '/tools/availability/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Equipment Availability Calculator | Reliability Tools',
    descriptionTemplate: 'Calculate Inherent, Achieved, and Operational equipment availability using MTBF, MTTR, and preventive maintenance downtime.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Availability Calculator', path: '/tools/availability/' }
    ]
  },
  {
    path: '/tools/mttr/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'MTTR & Maintainability (IEC 60706) | ReliabilityTools',
    descriptionTemplate: 'Calculate Mean Time to Repair (MTTR), repair rate (μ), and maintainability probability M(t) with international benchmarks.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'MTTR Calculator', path: '/tools/mttr/' }
    ]
  },
  {
    path: '/tools/pm/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Preventive Maintenance Optimization Tool | Reliability Tools',
    descriptionTemplate: 'Determine optimal preventive maintenance overhaul intervals to minimize total lifecycle cost and avoid premature failures.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'PM Scheduler', path: '/tools/pm/' }
    ]
  },
  {
    path: '/tools/spares/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Poisson Spares Calculator (ISO 14224) | ReliabilityTools',
    descriptionTemplate: 'Optimize critical spare parts stock levels using Poisson demand modeling, lead time, and targeted service levels.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Spares Provisioning', path: '/tools/spares/' }
    ]
  },
  {
    path: '/tools/lcc/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Life Cycle Cost (LCC) Analysis Tool | Reliability Tools',
    descriptionTemplate: 'Evaluate total cost of asset ownership: acquisition, operation, maintenance, and disposal with Net Present Value discounting.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'LCC Calculator', path: '/tools/lcc/' }
    ]
  },
  {
    path: '/tools/oee/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'OEE Calculator & Six Big Losses (SEMI E10)',
    descriptionTemplate: 'Calculate OEE, Availability, Performance, and Quality rates with Six Big Losses breakdown and world-class manufacturing targets.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'OEE Calculator', path: '/tools/oee/' }
    ]
  },
  {
    path: '/tools/test-planner/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Reliability Test Planner (IEC 61124) | ReliabilityTools',
    descriptionTemplate: 'Plan zero-failure and failure-terminated reliability demonstration tests using binomial and Chi-Square distribution statistics.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Test Planner', path: '/tools/test-planner/' }
    ]
  },
  {
    path: '/tools/assessment/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Reliability Maturity Assessment Matrix | Reliability Tools',
    descriptionTemplate: 'Benchmark your maintenance organization across 5 maturity levels: Reactive, Planned, Proactive, Predictive, and World-Class.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Maturity Assessment', path: '/tools/assessment/' }
    ]
  },
  {
    path: '/tools/converter/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'MTBF & FITs Unit Converter | ReliabilityTools',
    descriptionTemplate: 'Convert between FIT (Failures in Time), failure rate (λ), MTBF (hours, years), and probability of failure instantaneously.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Unit Converter', path: '/tools/converter/' }
    ]
  },
  {
    path: '/tools/optimal-replacement/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Optimal Component Replacement Age Calculator',
    descriptionTemplate: 'Calculate the exact economic replacement age that balances preventive overhaul costs against emergency failure downtime.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Optimal Replacement', path: '/tools/optimal-replacement/' }
    ]
  },
  {
    path: '/tools/eoq/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'EOQ Spare Parts Calculator | ReliabilityTools',
    descriptionTemplate: 'Determine optimal order size and reorder point (ROP) for spare parts to minimize total ordering and inventory holding costs.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'EOQ Calculator', path: '/tools/eoq/' }
    ]
  },
  {
    path: '/tools/sil/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'SIL Verification PFDavg Calculator (IEC 61508)',
    descriptionTemplate: 'IEC 61508 / 61511 compliance: calculate Average Probability of Failure on Demand (PFDavg) and verify SIL 1 through SIL 4 targets.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'SIL Verification', path: '/tools/sil/' }
    ]
  },
  {
    path: '/tools/fmea/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'FMEA RPN Calculator & Risk Matrix | Reliability Tools',
    descriptionTemplate: 'Calculate Risk Priority Numbers (Severity × Occurrence × Detection) and prioritize failure modes per AIAG-VDA FMEA standards.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'FMEA Calculator', path: '/tools/fmea/' }
    ]
  },
  {
    path: '/tools/confidence-interval/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'MTBF Confidence Bounds (Chi-Square / IEC 60605)',
    descriptionTemplate: 'Calculate two-sided and one-sided statistical lower and upper confidence bounds for MTBF using Chi-Square distribution tables.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Confidence Interval', path: '/tools/confidence-interval/' }
    ]
  },
  {
    path: '/tools/k-out-of-n/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'K-out-of-N System Redundancy Calculator | Reliability Tools',
    descriptionTemplate: 'Model parallel and voted redundant architectures where k out of n identical components must survive for system mission success.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'K-out-of-N Calculator', path: '/tools/k-out-of-n/' }
    ]
  },
  {
    path: '/tools/hazard-rate/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Hazard Rate & Bathtub Curve Calculator | Reliability Tools',
    descriptionTemplate: 'Analyze instantaneous failure rates h(t), cumulative hazard H(t), and model infant mortality, useful life, and wear-out phases.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Hazard Rate', path: '/tools/hazard-rate/' }
    ]
  },
  {
    path: '/tools/validator/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'System Reliability Validator & Model Checker',
    descriptionTemplate: 'Verify mathematical consistency of complex reliability models, failure rates, repair times, and availability predictions.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'System Validator', path: '/tools/validator/' }
    ]
  },
  {
    path: '/tools/fishbone/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Ishikawa Fishbone Diagram Generator | Reliability Tools',
    descriptionTemplate: 'Interactive cause-and-effect fishbone diagram builder with standard 6M manufacturing categories for root cause investigations.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Fishbone Diagram', path: '/tools/fishbone/' }
    ]
  },
  {
    path: '/tools/fta/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Fault Tree Analysis (FTA) Tool Online | Reliability Tools',
    descriptionTemplate: 'Construct deductive fault trees with AND/OR logic gates. Compute top event probability and identify minimal cut sets online.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Fault Tree Analysis', path: '/tools/fta/' }
    ]
  },
  {
    path: '/tools/markov/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Markov Chain Reliability Calculator (IEC 61165)',
    descriptionTemplate: 'Model multi-state degradable systems with constant transition rates. Compute steady-state availability and state probabilities.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Markov Chain', path: '/tools/markov/' }
    ]
  },
  {
    path: '/tools/growth/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Crow-AMSAA Reliability Growth (IEC 61164)',
    descriptionTemplate: 'Track reliability improvements during testing phases. Fit Duane and Crow-AMSAA non-homogeneous Poisson process (NHPP) models.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Reliability Growth', path: '/tools/growth/' }
    ]
  },
  {
    path: '/tools/warranty/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Warranty Claims & Return Prediction Tool | Reliability Tools',
    descriptionTemplate: 'Predict warranty claims volume and reserve fund requirements using Weibull time-to-failure distribution forecasts.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Warranty Prediction', path: '/tools/warranty/' }
    ]
  },
  {
    path: '/tools/cost-risk/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Cost-Risk Maintenance Optimization Tool | Reliability Tools',
    descriptionTemplate: 'Balance inspection frequencies against catastrophic failure risks to determine minimum total business cost operating points.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Cost-Risk Optimization', path: '/tools/cost-risk/' }
    ]
  },
  {
    path: '/tools/gearbox/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Gearbox Reliability Calculator (AGMA 6013)',
    descriptionTemplate: 'AGMA safety factor verification: calculate contact stress, bending endurance limits, and predicted gear set service life.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Gearbox Reliability', path: '/tools/gearbox/' }
    ]
  },
  {
    path: '/tools/lubricant-life/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Lubricant Remaining Life Calculator | ReliabilityTools',
    descriptionTemplate: 'Estimate remaining useful lubricant life using Arrhenius temperature scaling, ISO 4406 cleanliness codes, and moisture levels.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Lubricant Optimizer', path: '/tools/lubricant-life/' }
    ]
  },
  {
    path: '/tools/downtime-cost/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Unplanned Downtime Cost Calculator | Reliability Tools',
    descriptionTemplate: 'Quantify true cost of downtime: unabsorbed overhead, lost production revenue, idle labor, and scrap product expenses.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Downtime Cost Calculator', path: '/tools/downtime-cost/' }
    ]
  },
  {
    path: '/tools/bearing-life/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Bearing L10 Life Calculator (ISO 281) | ReliabilityTools',
    descriptionTemplate: 'Calculate L10 bearing fatigue life in hours and revolutions with ISO 281 lubrication viscosity and contamination adjustment factors.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Bearing Life Calculator', path: '/tools/bearing-life/' }
    ]
  },
  {
    path: '/tools/vibration-severity/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Vibration Severity Checker (ISO 20816) | ReliabilityTools',
    descriptionTemplate: 'Assess machine vibration velocity against ISO 10816 / 20816 vibration severity zones A (Good), B (Acceptable), C (Alert), and D (Danger).',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Vibration Severity', path: '/tools/vibration-severity/' }
    ]
  },
  {
    path: '/tools/5-why/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: '5-Why Root Cause Analysis (RCA) Tool | Reliability Tools',
    descriptionTemplate: 'Interactive 5-Why problem solving worksheet. Drill down through root causal chains to prevent problem recurrence in industrial plants.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: '5-Why RCA Tool', path: '/tools/5-why/' }
    ]
  },
  {
    path: '/tools/pareto/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Pareto Chart 80/20 Maintenance Analysis | Reliability Tools',
    descriptionTemplate: 'Generate interactive 80/20 Pareto breakdown charts to identify the vital few failure modes driving 80% of maintenance downtime.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Pareto Chart Tool', path: '/tools/pareto/' }
    ]
  },
  {
    path: '/tools/reliability-allocation/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'Reliability Allocation (AGREE / ARINC / MIL-HDBK)',
    descriptionTemplate: 'Allocate overall system reliability targets down to sub-systems using AGREE, ARINC, and equal allocation engineering methods.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Reliability Allocation', path: '/tools/reliability-allocation/' }
    ]
  },
  {
    path: '/tools/spc/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'SPC X-bar R Chart & Cpk Calculator (ISO 22514)',
    descriptionTemplate: 'Generate X-bar and R control charts with Nelson run rules and Cp/Cpk capability index calculations for quality control.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'SPC Calculator', path: '/tools/spc/' }
    ]
  },
  {
    path: '/tools/rcm-decision/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList'],
    titleTemplate: 'RCM Decision Tree Wizard (SAE JA1011 / JA1012)',
    descriptionTemplate: 'Navigate the JA1011 RCM logic decision diagram to assign failure modes to predictive, preventive, or run-to-failure strategies.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'RCM Decision Wizard', path: '/tools/rcm-decision/' }
    ]
  },
  {
    path: '/tools/duval-triangle/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Duval Triangle Calculator – Free Online | Reliability Tools',
    descriptionTemplate: 'Diagnose transformer DGA oil faults using the IEC 60599 and IEEE C57.104 Duval Triangle 1 method. Accurately classify thermal, arcing, and discharge faults.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Duval Triangle Calculator', path: '/tools/duval-triangle/' }
    ]
  },
  {
    path: '/tools/lopa/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'LOPA Calculator – Free Online | Reliability Tools',
    descriptionTemplate: 'Perform Layer of Protection Analysis per IEC 61511 and CCPS guidelines. Quantify independent protection layers (IPLs) and determine target SIL requirements.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'LOPA Calculator', path: '/tools/lopa/' }
    ]
  },
  {
    path: '/tools/miners-rule/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: "Miner's Rule Fatigue Calculator | ReliabilityTools",
    descriptionTemplate: 'Calculate cumulative fatigue damage and consumed structural life per ISO 12107 and ASTM E1049 using Palmgren-Miner linear damage accumulation cycle sums.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: "Miner's Rule Fatigue Calculator", path: '/tools/miners-rule/' }
    ]
  },
  {
    path: '/tools/error-budget/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Error Budget & SLO Calculator | ReliabilityTools',
    descriptionTemplate: 'Calculate software reliability error budgets, burn rates, and allowable downtime per ISO 25010 and IEEE 730 site reliability engineering SLO benchmarks.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Error Budget SLO Calculator', path: '/tools/error-budget/' }
    ]
  },
  {
    path: '/tools/api-570-remaining-life/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'API 570 Piping Remaining Life Calculator (ASME)',
    descriptionTemplate: 'Calculate process piping corrosion rates, remaining life, and inspection intervals per API 570 and API 510 ultrasonic wall thickness UT inspection data.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'API 570 UT Remaining Life Calculator', path: '/tools/api-570-remaining-life/' }
    ]
  },
  {
    path: '/tools/npsh-cavitation/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'NPSH Cavitation Calculator – Free Online | Reliability Tools',
    descriptionTemplate: 'Calculate Net Positive Suction Head available (NPSHa) and cavitation safety margins for centrifugal pumps per ANSI/HI 9.6.1, ISO 9906, and API 610 standards.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'NPSH Cavitation Calculator', path: '/tools/npsh-cavitation/' }
    ]
  },
  {
    path: '/tools/parts-count-mtbf/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Parts-Count MTBF Calculator (MIL-HDBK-217F)',
    descriptionTemplate: 'Predict electronic assembly reliability and failure rates using the MIL-HDBK-217F and Telcordia SR-332 parts-count method for early hardware system design.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Parts-Count MTBF Calculator', path: '/tools/parts-count-mtbf/' }
    ]
  },
  {
    path: '/tools/eafor/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'EAF EFOR Calculator – Free Online | Reliability Tools',
    descriptionTemplate: 'Calculate Equivalent Availability Factor (EAF) and Equivalent Forced Outage Rate (EFOR) for power generation units per IEEE 762 and NERC GADS standards.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'EAF EFOR Calculator', path: '/tools/eafor/' }
    ]
  },
  {
    path: '/tools/pf-interval-optimizer/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'P-F Interval Optimizer (SAE JA1011 / ISO 13374)',
    descriptionTemplate: 'Determine optimal condition monitoring inspection frequencies along the P-F interval curve per SAE JA1011, SAE JA1012, and ISO 55000 asset management rules.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'P-F Interval Optimizer Calculator', path: '/tools/pf-interval-optimizer/' }
    ]
  },
  {
    path: '/tools/cpm-turnaround/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'CPM Turnaround Calculator – Free Online | Reliability Tools',
    descriptionTemplate: 'Calculate the critical path, total float, and plant shutdown schedule duration for industrial maintenance turnarounds per ISO 21500 and PMI methodologies.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'CPM Turnaround Calculator', path: '/tools/cpm-turnaround/' }
    ]
  },
  {
    path: '/tools/jackknife-diagram/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Jackknife Bad-Actor Scatter Plot (ISO 14224)',
    descriptionTemplate: 'Classify chronic vs. acute plant bad actors on a log-log Jackknife diagram with iso-availability contours from pasted CMMS failure logs.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Jackknife Diagram', path: '/tools/jackknife-diagram/' }
    ]
  },
  {
    path: '/tools/bearing-fault-frequencies/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Bearing Fault Frequency (BPFO/BPFI/BSF/FTF)',
    descriptionTemplate: 'Calculate rolling-element bearing defect frequencies in Hz, CPM, and orders with an interactive FFT harmonic spectrum per ISO 13373.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Bearing Fault Frequencies', path: '/tools/bearing-fault-frequencies/' }
    ]
  },
  {
    path: '/tools/api-510-remaining-life/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'API 510 Pressure Vessel Remaining Life (ASME)',
    descriptionTemplate: 'Calculate ASME Section VIII Div 1 minimum shell thickness t_min, MAWP, corrosion rate, remaining life, and API 510 half-life intervals.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'API 510 Remaining Life', path: '/tools/api-510-remaining-life/' }
    ]
  },
  {
    path: '/tools/mcf-repairable-systems/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Mean Cumulative Function (MCF) Fleet Calculator',
    descriptionTemplate: 'Non-parametric Nelson-Aalen Mean Cumulative Function M(t) for repairable fleets with staggered censoring and ECharts recurrence curves.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Mean Cumulative Function (MCF)', path: '/tools/mcf-repairable-systems/' }
    ]
  },
  {
    path: '/tools/pump-affinity-laws/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Centrifugal Pump Affinity Laws & BEP (HI 9.6.3)',
    descriptionTemplate: 'Calculate centrifugal pump flow, head, and cubic power changes across VFD speed or impeller trims with HI 9.6.3 BEP check.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Pump Affinity Laws', path: '/tools/pump-affinity-laws/' }
    ]
  },
  {
    path: '/tools/iec-61508-hft-sff/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'IEC 61508 HFT & SFF Architectural SIL Checker',
    descriptionTemplate: 'Calculate Safe Failure Fraction (SFF) and verify maximum allowable SIL under IEC 61508-2 Route 1H Hardware Fault Tolerance tables.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'IEC 61508 HFT & SFF Checker', path: '/tools/iec-61508-hft-sff/' }
    ]
  },
  {
    path: '/tools/control-valve-cv/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Control Valve Cv Sizing & Cavitation (ISA-75.01)',
    descriptionTemplate: 'Calculate liquid control valve Cv and Kv flow coefficients with ISA-75.01 choked flow and cavitation index screening.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Control Valve Cv Sizing', path: '/tools/control-valve-cv/' }
    ]
  },
  {
    path: '/tools/heat-exchanger-fouling/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Heat Exchanger Fouling Factor & LMTD (TEMA)',
    descriptionTemplate: 'Calculate TEMA fouling resistance Rf, LMTD, dirty U-value, and thermal cleanliness factor to optimize cleaning cycles.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Heat Exchanger Fouling', path: '/tools/heat-exchanger-fouling/' }
    ]
  },
  {
    path: '/tools/multi-echelon-spares/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Multi-Echelon Spare Parts (METRIC) Calculator',
    descriptionTemplate: 'Optimize two-echelon repairable rotable spare pools across Central Depot and Site Stores using Sherbrooke METRIC and Palm Theorem.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Multi-Echelon Spares (METRIC)', path: '/tools/multi-echelon-spares/' }
    ]
  },
  {
    path: '/tools/weibull-bayesian/',
    type: 'tool',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebApplication', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Weibull-Bayesian Reliability Updating Calculator',
    descriptionTemplate: 'Combine prior fleet reliability data with zero-failure or small-sample field tests using Bayesian updating for posterior MTBF.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools/' },
      { name: 'Weibull-Bayesian Updating', path: '/tools/weibull-bayesian/' }
    ]
  },

  // ==========================================
  // ==========================================
  // 3. GAMES & PUZZLES (type: game)
  // ==========================================
  {
    path: '/play/',
    type: 'game',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'weekly',
    schemaTypes: ['ItemList', 'CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Play Hub: Reliability Engineering Games | ReliabilityTools',
    descriptionTemplate: 'Master reliability physics, failure distributions, and terminology through daily puzzles, Weibull histogram estimation, and spaced repetition flashcards.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Play', path: '/play/' }
    ]
  },
  {
    path: '/play/uptime-tycoon/',
    type: 'game',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'weekly',
    schemaTypes: ['Game', 'VideoGame', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Uptime Tycoon: Plant Reliability Game | ReliabilityTools',
    descriptionTemplate: 'Command a 10-asset manufacturing plant across 24 simulated months. Master Weibull failure physics, solve P-F warnings, and maximize cumulative profit.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Play', path: '/play/' },
      { name: 'Uptime Tycoon', path: '/play/uptime-tycoon/' }
    ]
  },
  {
    path: '/play/termle/',
    type: 'game',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'daily',
    schemaTypes: ['Game', 'VideoGame', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Termle: Daily Reliability Word Game | ReliabilityTools',
    descriptionTemplate: 'Test your reliability engineering vocabulary daily. Guess the 4-to-7 letter reliability engineering term in 6 attempts with glossary clues.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Play', path: '/play/' },
      { name: 'Termle', path: '/play/termle/' }
    ]
  },
  {
    path: '/play/guess-the-beta/',
    type: 'game',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Game', 'VideoGame', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Guess the Beta: Weibull Distribution Game',
    descriptionTemplate: 'Estimate Weibull shape (β) and scale (η) parameters across 5 rounds of simulated equipment failure histograms with failure physics explanations.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Play', path: '/play/' },
      { name: 'Guess the Beta', path: '/play/guess-the-beta/' }
    ]
  },
  {
    path: '/play/rca-detective/',
    type: 'game',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Game', 'VideoGame', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'RCA Detective: Failure Investigation Game',
    descriptionTemplate: 'Solve industrial equipment breakdown mysteries. Inspect SCADA trends, oil lab reports, and fractography to deduce physical and latent root causes.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Play', path: '/play/' },
      { name: 'RCA Detective', path: '/play/rca-detective/' }
    ]
  },
  {
    path: '/play/flashcards/',
    type: 'game',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Game', 'VideoGame', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Reliability Glossary Flashcards (SM-2) | ReliabilityTools',
    descriptionTemplate: 'Master 50+ industrial reliability engineering terms with SuperMemo SM-2 spaced repetition flashcards and daily study streaks.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Play', path: '/play/' },
      { name: 'Glossary Flashcards', path: '/play/flashcards/' }
    ]
  },
  {
    path: '/play/leaderboard/',
    type: 'game',
    indexable: false,
    sitemapPriority: 0.0,
    changefreq: 'weekly',
    schemaTypes: ['WebPage', 'BreadcrumbList'],
    titleTemplate: 'Play Hub Leaderboard & High Scores | ReliabilityTools',
    descriptionTemplate: 'Personal best scores, streaks, and achievements across Termle, Guess the Beta, RCA Detective, and Flashcards.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Play', path: '/play/' },
      { name: 'Leaderboard', path: '/play/leaderboard/' }
    ]
  },

  // ==========================================
  // 4. LEARNING & ARTICLES (type: article)
  // ==========================================
  {
    path: '/learning/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Reliability Engineering Guides & Tutorials',
    descriptionTemplate: 'Comprehensive reliability engineering guides, tutorials, and case studies on Weibull analysis, MTBF, FMEA, and spare parts.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' }
    ]
  },
  {
    path: '/knowledge-hub/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.7,
    changefreq: 'weekly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Industrial Knowledge Hub & Standards | Reliability Tools',
    descriptionTemplate: 'Curated technical reference repository for maintenance engineers, including international reliability standards and calculation workflows.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Knowledge Hub', path: '/knowledge-hub/' }
    ]
  },
  {
    path: '/interactive-hub/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.7,
    changefreq: 'monthly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Interactive Hub & System Architectures | Reliability Tools',
    descriptionTemplate: 'Interactive visual architectures for industrial maintenance, condition monitoring sensor networks, and asset reliability engineering.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Interactive Hub', path: '/interactive-hub/' }
    ]
  },
  {
    path: '/learning/mtbf-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'What is MTBF? Formula & Examples (ISO 14224)',
    descriptionTemplate: 'Master Mean Time Between Failures calculation, its impact on maintenance scheduling, and how it differs from MTTF with practical industrial examples.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'MTBF Guide', path: '/learning/mtbf-guide/' }
    ]
  },
  {
    path: '/learning/weibull-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'Weibull Analysis Guide: Beta & Eta (IEC 61649)',
    descriptionTemplate: 'Learn how to interpret the Weibull shape parameter (β) to distinguish infant mortality, random failures, and wear-out degradation modes.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'Weibull Analysis Guide', path: '/learning/weibull-guide/' }
    ]
  },
  {
    path: '/learning/fmea-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'FMEA Guide: AIAG-VDA AP & RPN Scoring Tables',
    descriptionTemplate: 'Execute a thorough Failure Mode and Effects Analysis. Learn how to score Severity, Occurrence, and Detection with AIAG-VDA risk priority tables.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'FMEA Guide', path: '/learning/fmea-guide/' }
    ]
  },
  {
    path: '/learning/oee-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'OEE Guide: Formulas & Six Big Losses (SEMI E10)',
    descriptionTemplate: 'Comprehensive guide to calculating Overall Equipment Effectiveness (OEE) and eliminating the Six Big Losses in industrial manufacturing plants.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'OEE Guide', path: '/learning/oee-guide/' }
    ]
  },
  {
    path: '/learning/spare-parts-optimization-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'Spare Parts Inventory Optimization Guide | Reliability Tools',
    descriptionTemplate: 'Master Poisson stock calculations, lead-time variance buffers, and safety stock formulas for critical industrial maintenance spares.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'Spare Parts Guide', path: '/learning/spare-parts-optimization-guide/' }
    ]
  },
  {
    path: '/learning/mtbf-vs-mttf-vs-mttr-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'MTBF vs MTTF vs MTTR: Formulas & Differences',
    descriptionTemplate: 'Clear comparison of MTBF, MTTF, and MTTR. Understand repairable vs non-repairable asset distinctions with practical engineering formulas.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'MTBF vs MTTF vs MTTR', path: '/learning/mtbf-vs-mttf-vs-mttr-guide/' }
    ]
  },
  {
    path: '/learning/weibull-analysis-spinning-machines-case-study/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'Weibull Case Study: Spinning Machines | ReliabilityTools',
    descriptionTemplate: 'Real-world case study applying 2-parameter Weibull distribution analysis to textile spinning machines to prevent bearing race fatigue failures.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'Spinning Machines Case Study', path: '/learning/weibull-analysis-spinning-machines-case-study/' }
    ]
  },
  {
    path: '/learning/duval-triangle-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'Duval Triangle DGA Guide (IEC 60599 / IEEE C57.104)',
    descriptionTemplate: 'Master IEC 60599 and IEEE C57.104 Duval Triangle 1 dissolved gas analysis (DGA) to classify transformer thermal, arcing, and discharge faults.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'Duval Triangle DGA Guide', path: '/learning/duval-triangle-guide/' }
    ]
  },
  {
    path: '/learning/lopa-sil-determination-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'LOPA & SIL Determination Guide (IEC 61511)',
    descriptionTemplate: 'Learn how to perform semi-quantitative LOPA risk assessments and allocate target SIL levels per IEC 61511 and CCPS functional safety rules.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'LOPA & SIL Determination Guide', path: '/learning/lopa-sil-determination-guide/' }
    ]
  },
  {
    path: '/learning/miners-rule-fatigue-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: "Palmgren-Miner's Rule Fatigue Guide | ReliabilityTools",
    descriptionTemplate: 'A complete guide to cumulative fatigue damage, S-N curve cycle summation, and remaining structural life calculations per ISO 12107 and ASTM E1049.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: "Miner's Rule Fatigue Guide", path: '/learning/miners-rule-fatigue-guide/' }
    ]
  },
  {
    path: '/learning/error-budget-slo-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'Error Budgets and SLOs: SRE Guide | Reliability Tools',
    descriptionTemplate: 'Master SRE error budgets, multi-window burn rate alerts, and allowable downtime limits per ISO 25010 and IEEE 730 software reliability standards.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'Error Budget & SLO Guide', path: '/learning/error-budget-slo-guide/' }
    ]
  },
  {
    path: '/learning/api-570-pipe-inspection-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'API 570 Piping Inspection & UT Guide (ASME B31.3)',
    descriptionTemplate: 'Learn how to calculate process piping corrosion rates, remaining life, and half-life inspection intervals using ultrasonic thickness data per API 570.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'API 570 Piping Inspection Guide', path: '/learning/api-570-pipe-inspection-guide/' }
    ]
  },
  {
    path: '/learning/npsh-pump-cavitation-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'NPSH & Pump Cavitation Prevention Guide | Reliability Tools',
    descriptionTemplate: 'Comprehensive guide to calculating Net Positive Suction Head available (NPSHa) and maintaining ANSI/HI 9.6.1 and API 610 cavitation margins.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'NPSH & Cavitation Guide', path: '/learning/npsh-pump-cavitation-guide/' }
    ]
  },
  {
    path: '/learning/mil-hdbk-217-parts-count-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'MIL-HDBK-217F Parts-Count Guide | ReliabilityTools',
    descriptionTemplate: 'Predict electronic hardware failure rates, FITs, and MTBF using MIL-HDBK-217F and Telcordia SR-332 parts-count reliability models.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'Parts-Count Reliability Guide', path: '/learning/mil-hdbk-217-parts-count-guide/' }
    ]
  },
  {
    path: '/learning/ieee-762-eaf-efor-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'IEEE 762 & NERC GADS EAF and EFOR Guide | Reliability Tools',
    descriptionTemplate: 'Master power plant availability metrics: Equivalent Availability Factor (EAF), Equivalent Forced Outage Rate (EFOR), and derated hours per IEEE 762.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'IEEE 762 Power Metrics Guide', path: '/learning/ieee-762-eaf-efor-guide/' }
    ]
  },
  {
    path: '/learning/pf-interval-optimization-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'P-F Interval Optimization & PdM Guide | Reliability Tools',
    descriptionTemplate: 'Learn how to determine optimal predictive maintenance inspection intervals along the P-F curve per SAE JA1011, SAE JA1012, and ISO 55000.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'P-F Interval Optimization Guide', path: '/learning/pf-interval-optimization-guide/' }
    ]
  },
  {
    path: '/learning/cpm-turnaround-scheduling-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'BreadcrumbList'],
    titleTemplate: 'CPM Plant Turnaround Guide (ISO 21500) | ReliabilityTools',
    descriptionTemplate: 'Optimize shutdown schedule logic, calculate total float, and identify critical path bottlenecks for plant turnarounds per ISO 21500 and PMI PMBOK.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'CPM Turnaround Scheduling Guide', path: '/learning/cpm-turnaround-scheduling-guide/' }
    ]
  },
  {
    path: '/learning/what-is-reliability-engineering-guide/',
    type: 'article',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'weekly',
    schemaTypes: ['Article', 'FAQPage', 'BreadcrumbList'],
    titleTemplate: 'What is Reliability Engineering? Standards & Formulas',
    descriptionTemplate: 'Master reliability engineering: definition under IEC 60050-192 and ISO 14224, exponential & Weibull formulas, and 5-step equipment reliability calculation.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Learning Center', path: '/learning/' },
      { name: 'What is Reliability Guide', path: '/learning/what-is-reliability-engineering-guide/' }
    ]
  },

  // ==========================================
  // 5. INDUSTRY LANDING PAGES (type: industry)
  // ==========================================
  {
    path: '/industries/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Industry Reliability Suites | ReliabilityTools',
    descriptionTemplate: 'Explore targeted maintenance calculators and reliability tools tailored for Cement, Steel, Automotive, Pharma, FMCG, and Power Generation.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Industries', path: '/industries/' }
    ]
  },
  {
    path: '/industries/cement/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Cement & Kiln Reliability Tools | ReliabilityTools',
    descriptionTemplate: 'Calculators and maintenance tools for cement plants: L10 bearing life, clinker dust abrasion, kiln downtime cost, and gearbox reliability.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Industries', path: '/industries/' },
      { name: 'Cement & Building Materials', path: '/industries/cement/' }
    ]
  },
  {
    path: '/industries/steel/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Steel & Primary Metals Reliability | ReliabilityTools',
    descriptionTemplate: 'Calculators for steel plants: continuous caster bearing fatigue, hot strip mill downtime cost, hydraulic contamination, and OEE.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Industries', path: '/industries/' },
      { name: 'Steel & Primary Metals', path: '/industries/steel/' }
    ]
  },
  {
    path: '/industries/automotive/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Automotive OEM Reliability & FMEA | ReliabilityTools',
    descriptionTemplate: 'Automotive manufacturing tools: IATF 16949 FMEA worksheets, body shop line OEE, robotic cell MTTR, and downtime cost optimization.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Industries', path: '/industries/' },
      { name: 'Automotive OEMs', path: '/industries/automotive/' }
    ]
  },
  {
    path: '/industries/pharmaceuticals/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Pharma & Life Sciences Reliability | ReliabilityTools',
    descriptionTemplate: 'Pharma manufacturing tools: 21 CFR compliance, SIL verification, cleanroom HVAC uptime, lyophilizer PM scheduling, and FMEA.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Industries', path: '/industries/' },
      { name: 'Pharmaceuticals & Life Sciences', path: '/industries/pharmaceuticals/' }
    ]
  },
  {
    path: '/industries/fmcg/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'FMCG Packaging OEE & Reliability | ReliabilityTools',
    descriptionTemplate: 'FMCG packaging line tools: micro-stoppage OEE, MRO spares EOQ, changeover setup downtime, and optimal component replacement.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Industries', path: '/industries/' },
      { name: 'FMCG Packaging', path: '/industries/fmcg/' }
    ]
  },
  {
    path: '/industries/power-generation/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Power Generation Reliability (IEEE 762) | ReliabilityTools',
    descriptionTemplate: 'Power generation tools: base-load grid availability, IEC 61511 SIL verification, turbine bearing L10 life, and K-out-of-N redundancy.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Industries', path: '/industries/' },
      { name: 'Power Generation & Utilities', path: '/industries/power-generation/' }
    ]
  },

  // ==========================================
  // 5B. TOPIC CLUSTERS & SOLUTIONS (type: industry)
  // ==========================================
  {
    path: '/solutions/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'weekly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList'],
    titleTemplate: 'Industrial Reliability Solutions | ReliabilityTools',
    descriptionTemplate: 'Explore comprehensive reliability solution workflows: Maintenance Optimization, Functional Safety (SIL), Manufacturing OEE, and Statistical Life Data Modeling.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Solutions', path: '/solutions/' }
    ]
  },
  {
    path: '/solutions/maintenance-optimization/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'weekly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList', 'ItemList'],
    titleTemplate: 'Plant Maintenance & Availability Suite | ReliabilityTools',
    descriptionTemplate: 'Master industrial maintenance scheduling, MTBF, MTTR, availability modeling, and spare part optimization per ISO 14224 and SMRP standards.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Solutions', path: '/solutions/' },
      { name: 'Maintenance & Availability', path: '/solutions/maintenance-optimization/' }
    ]
  },
  {
    path: '/solutions/process-safety-sil/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'weekly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList', 'ItemList'],
    titleTemplate: 'Functional Safety & SIL Suite (IEC 61508 / 61511)',
    descriptionTemplate: 'Verify Safety Integrity Levels (SIL), calculate PFDavg, perform LOPA and Fault Tree Analysis compliant with IEC 61508, IEC 61511, and API 570.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Solutions', path: '/solutions/' },
      { name: 'Functional Safety & SIL', path: '/solutions/process-safety-sil/' }
    ]
  },
  {
    path: '/solutions/manufacturing-oee/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'weekly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList', 'ItemList'],
    titleTemplate: 'Manufacturing OEE & Downtime Suite | ReliabilityTools',
    descriptionTemplate: 'Eliminate production bottlenecks, quantify breakdown financial costs, and optimize Overall Equipment Effectiveness (OEE) per JIPM and ISO 22400.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Solutions', path: '/solutions/' },
      { name: 'Manufacturing OEE', path: '/solutions/manufacturing-oee/' }
    ]
  },
  {
    path: '/solutions/statistical-life-data/',
    type: 'industry',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'weekly',
    schemaTypes: ['CollectionPage', 'BreadcrumbList', 'ItemList'],
    titleTemplate: 'Life Data & Weibull Analysis Suite (IEC 61649)',
    descriptionTemplate: 'Perform Weibull 2P/3P regression, calculate MTBF confidence intervals, and model complex system reliability block diagrams per IEC 61649.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Solutions', path: '/solutions/' },
      { name: 'Life Data & Weibull', path: '/solutions/statistical-life-data/' }
    ]
  },

  // ==========================================
  // 6. SKILL TEST & CERTIFICATION (type: utility)
  // ==========================================
  {
    path: '/skill-test/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 0.5,
    changefreq: 'monthly',
    schemaTypes: ['Quiz', 'BreadcrumbList', 'FAQPage'],
    titleTemplate: 'Reliability Skill Test: CRE & CMRP Mock Exam',
    descriptionTemplate: 'Test your reliability engineering knowledge across Weibull analysis, MTBF calculations, FMEA, RBD, and maintenance strategy.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Mock Exam', path: '/skill-test/' }
    ]
  },
  {
    path: '/skill-test/quiz/',
    type: 'utility',
    indexable: false,
    sitemapPriority: 0.0,
    changefreq: 'monthly',
    schemaTypes: ['Quiz', 'BreadcrumbList'],
    titleTemplate: 'Reliability Engineering Skill Test in Progress',
    descriptionTemplate: 'Take the interactive 20-question reliability engineering certification quiz and evaluate your diagnostic competence.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Mock Exam', path: '/skill-test/' },
      { name: 'Quiz', path: '/skill-test/quiz/' }
    ]
  },
  {
    path: '/skill-test/results/',
    type: 'utility',
    indexable: false,
    sitemapPriority: 0.0,
    changefreq: 'monthly',
    schemaTypes: ['Quiz', 'BreadcrumbList'],
    titleTemplate: 'Reliability Skill Test Scorecard | ReliabilityTools',
    descriptionTemplate: 'View your reliability engineering quiz score, detailed answers breakdown, and personalized learning recommendations.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Mock Exam', path: '/skill-test/' },
      { name: 'Results', path: '/skill-test/results/' }
    ]
  },

  // ==========================================
  // 7. LEGAL & COMPLIANCE (type: legal)
  // ==========================================
  {
    path: '/legal/privacy/',
    type: 'legal',
    indexable: true,
    sitemapPriority: 0.3,
    changefreq: 'monthly',
    schemaTypes: ['WebPage', 'BreadcrumbList'],
    titleTemplate: 'Privacy Policy & Data Security | Reliability Tools',
    descriptionTemplate: 'Read our privacy policy. Learn how Reliability Tools handles local browser storage, analytics data, and respects user privacy.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Legal', path: '/legal/privacy/' },
      { name: 'Privacy Policy', path: '/legal/privacy/' }
    ]
  },
  {
    path: '/legal/terms/',
    type: 'legal',
    indexable: true,
    sitemapPriority: 0.3,
    changefreq: 'monthly',
    schemaTypes: ['WebPage', 'BreadcrumbList'],
    titleTemplate: 'Terms of Service & Usage Agreement | Reliability Tools',
    descriptionTemplate: 'Terms of service, engineering calculation disclaimers, intellectual property rights, and fair usage guidelines for Reliability Tools.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Legal', path: '/legal/terms/' },
      { name: 'Terms of Service', path: '/legal/terms/' }
    ]
  },
  {
    path: '/legal/cookies/',
    type: 'legal',
    indexable: true,
    sitemapPriority: 0.3,
    changefreq: 'monthly',
    schemaTypes: ['WebPage', 'BreadcrumbList'],
    titleTemplate: 'Cookie Policy & Local Storage Notice | Reliability Tools',
    descriptionTemplate: 'Learn about our cookie usage, local client-side calculation caching, and Google Analytics tracking policies.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Legal', path: '/legal/cookies/' },
      { name: 'Cookie Policy', path: '/legal/cookies/' }
    ]
  },

  // ==========================================
  // 7. COMMUNITY & DATA SURFACES
  // ==========================================
  {
    path: '/failure-museum/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['ItemList', 'CollectionPage'],
    titleTemplate: 'Industrial Failure Museum | ReliabilityTools',
    descriptionTemplate: 'Explore forensic engineering case studies of historic industrial catastrophes, root causes, standards violated, and reliability lessons learned.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' }
    ]
  },
  {
    path: '/failure-museum/space-shuttle-challenger-o-ring/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Space Shuttle Challenger STS-51-L Case Study',
    descriptionTemplate: 'Forensic analysis of the 1986 Challenger SRB O-ring blow-by failure, low-temperature elastomer glass transition, and NASA safety culture.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Challenger STS-51-L', path: '/failure-museum/space-shuttle-challenger-o-ring/' }
    ]
  },
  {
    path: '/failure-museum/chernobyl-reactor-4-runaway/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Chernobyl Unit 4 Nuclear Case Study | ReliabilityTools',
    descriptionTemplate: 'Technical analysis of the 1986 Chernobyl Unit 4 disaster, positive void coefficient, RBMK control rod graphite displacer defects, and thermal steam explosion.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Chernobyl Unit 4', path: '/failure-museum/chernobyl-reactor-4-runaway/' }
    ]
  },
  {
    path: '/failure-museum/deepwater-horizon-macondo-blowout/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Deepwater Horizon Blowout Case Study | ReliabilityTools',
    descriptionTemplate: 'Forensic review of the 2010 Deepwater Horizon blowout, blind shear ram buckling, primary cement seal failure, and API 53 barrier integrity.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Deepwater Horizon', path: '/failure-museum/deepwater-horizon-macondo-blowout/' }
    ]
  },
  {
    path: '/failure-museum/texas-city-refinery-isom-explosion/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'BP Texas City Refinery Case Study | ReliabilityTools',
    descriptionTemplate: 'Root cause analysis of the 2005 BP Texas City raffinate splitter overfill, false level readings, blowdown stack design, and API 521.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'BP Texas City', path: '/failure-museum/texas-city-refinery-isom-explosion/' }
    ]
  },
  {
    path: '/failure-museum/hyatt-regency-walkway-collapse/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Hyatt Regency Walkway Collapse Case Study',
    descriptionTemplate: 'Forensic structural analysis of the 1981 Hyatt Regency walkway collapse, box-beam hanger redesign doubling shear load, and AISC codes.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Hyatt Regency Walkway', path: '/failure-museum/hyatt-regency-walkway-collapse/' }
    ]
  },
  {
    path: '/failure-museum/bhopal-gas-tragedy-mic-release/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Bhopal Gas Tragedy Process Safety Case Study',
    descriptionTemplate: 'Process safety analysis of the 1984 Bhopal MIC release, runaway trimerization, decommissioned chillers, and CCPS inherently safer design.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Bhopal Gas Tragedy', path: '/failure-museum/bhopal-gas-tragedy-mic-release/' }
    ]
  },
  {
    path: '/failure-museum/aloha-airlines-flight-243-decompression/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Aloha Airlines Flight 243 Fatigue Case Study',
    descriptionTemplate: 'Investigation of Aloha Airlines Flight 243 explosive decompression, multi-site fatigue cracking (MSD), lap joint epoxy disbonding, and FAA damage tolerance.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Aloha Airlines 243', path: '/failure-museum/aloha-airlines-flight-243-decompression/' }
    ]
  },
  {
    path: '/failure-museum/piper-alpha-platform-disaster/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Piper Alpha Offshore Disaster Case Study',
    descriptionTemplate: 'Safety investigation of the 1988 North Sea Piper Alpha platform disaster, condensate pump safety valve removal, permit-to-work failures, and firewall collapse.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Piper Alpha Platform', path: '/failure-museum/piper-alpha-platform-disaster/' }
    ]
  },
  {
    path: '/failure-museum/fukushima-daiichi-station-blackout/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Fukushima Daiichi Station Blackout Case Study',
    descriptionTemplate: 'Nuclear safety analysis of the 2011 Fukushima Daiichi station blackout (SBO), seawall overtopping, diesel flooding, and hydrogen explosions.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Fukushima Daiichi', path: '/failure-museum/fukushima-daiichi-station-blackout/' }
    ]
  },
  {
    path: '/failure-museum/flixborough-chemical-explosion/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Flixborough Chemical Explosion Case Study',
    descriptionTemplate: 'Forensic investigation of the 1974 Flixborough Nypro disaster, temporary 20-inch bellows bypass pipe installation without calculations, squirm shear, and MOC.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Flixborough Explosion', path: '/failure-museum/flixborough-chemical-explosion/' }
    ]
  },
  {
    path: '/failure-museum/point-pleasant-silver-bridge-collapse/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Silver Bridge Fracture Collapse Case Study',
    descriptionTemplate: 'Metallurgical failure analysis of the 1967 Point Pleasant Silver Bridge collapse, non-redundant eyebar stress-corrosion cracking, cleavage fracture, and NBIS.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Silver Bridge Collapse', path: '/failure-museum/point-pleasant-silver-bridge-collapse/' }
    ]
  },
  {
    path: '/failure-museum/ariane-5-flight-501-overflow/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Ariane 5 Flight 501 Overflow Case Study',
    descriptionTemplate: 'Software reliability review of the 1996 Ariane 501 launch failure, 64-bit to 16-bit integer conversion overflow in inertial reference system (SRI), and DO-178B.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Ariane 5 Flight 501', path: '/failure-museum/ariane-5-flight-501-overflow/' }
    ]
  },
  {
    path: '/failure-museum/northeast-blackout-2003-alarm-stall/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: '2003 Northeast Blackout Grid Case Study',
    descriptionTemplate: 'Grid reliability analysis of the 2003 Northeast blackout, EMS alarm race-condition freeze, transmission line sag, and NERC standards.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: '2003 Northeast Blackout', path: '/failure-museum/northeast-blackout-2003-alarm-stall/' }
    ]
  },
  {
    path: '/failure-museum/buncefield-oil-depot-explosion/',
    type: 'ugc',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Article'],
    titleTemplate: 'Buncefield Oil Terminal Explosion Case Study',
    descriptionTemplate: 'Forensic analysis of the 2005 Buncefield oil storage tank overfill, jammed servo gauge, high-level switch test pin defeat, vapor cloud explosion, and API 2350.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Failure Museum', path: '/failure-museum/' },
      { name: 'Buncefield Depot Fire', path: '/failure-museum/buncefield-oil-depot-explosion/' }
    ]
  },
  {
    path: '/events/',
    type: 'event',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'weekly',
    schemaTypes: ['Event', 'CollectionPage'],
    titleTemplate: 'Reliability Engineering Events & Conferences',
    descriptionTemplate: 'Global industrial reliability conferences, RAMS symposiums, SMRP expos, and free condition monitoring webinars with complimentary virtual access.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Events', path: '/events/' }
    ]
  },
  {
    path: '/events/jobs-digest/',
    type: 'event',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['CollectionPage'],
    titleTemplate: 'Reliability Engineering Jobs Digest | Reliability Tools',
    descriptionTemplate: 'Curated monthly industrial reliability, asset integrity, and maintenance engineering career opportunities from top energy and manufacturing companies.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Events', path: '/events/' },
      { name: 'Jobs Digest', path: '/events/jobs-digest/' }
    ]
  },
  {
    path: '/benchmarks/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['Dataset'],
    titleTemplate: 'Industrial Reliability Benchmarks & Quartiles',
    descriptionTemplate: 'Empirical maintenance and equipment reliability quartile benchmarks across 7 manufacturing sectors covering availability, MTBF, MTTR, and cost as % RAV.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Benchmarks', path: '/benchmarks/' }
    ]
  },
  {
    path: '/api/docs/',
    type: 'utility',
    indexable: true,
    sitemapPriority: 0.8,
    changefreq: 'monthly',
    schemaTypes: ['WebAPI', 'APIReference'],
    titleTemplate: 'Developer Calculation REST API Reference | Reliability Tools',
    descriptionTemplate: 'Programmatic REST API reference for industrial reliability calculations, Weibull probability distributions, MTBF computations, and quartile benchmarks.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Developer API', path: '/api/docs/' }
    ]
  },
  {
    path: '/challenge/',
    type: 'event',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'monthly',
    schemaTypes: ['Quiz'],
    titleTemplate: 'Monthly Reliability Engineering Exam | ReliabilityTools',
    descriptionTemplate: 'Take the proctored December 2026 Monthly Reliability Engineering Examination (20 questions, 25 min). Earn Distinction and Hall of Fame ranking.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Monthly Challenge', path: '/challenge/' }
    ]
  },
  {
    path: '/hall-of-fame/',
    type: 'event',
    indexable: true,
    sitemapPriority: 0.9,
    changefreq: 'monthly',
    schemaTypes: ['CollectionPage'],
    titleTemplate: 'Reliability Engineering Hall of Fame | ReliabilityTools',
    descriptionTemplate: 'Check your sealed Monthly Reliability Exam scorecard, answer key, and verified Distinction certificates on the official Hall of Fame portal.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Hall of Fame', path: '/hall-of-fame/' }
    ]
  }
];
/**
 * Normalizes any route string: ensures lowercase and trailing slash (except root)
 */
export function normalizeRoutePath(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  const clean = rawPath.toLowerCase().trim().replace(/\/+$/, '');
  return `${clean}/`;
}

/**
 * Look up a route entry by path, handling aliases (e.g. /articles/ or /blog/)
 */
export function getRouteByPath(inputPath: string): RouteRegistryEntry | undefined {
  if (!inputPath) return undefined;
  let normalized = normalizeRoutePath(inputPath);

  // Direct match
  const exact = ROUTES_REGISTRY.find(r => r.path === normalized);
  if (exact) return exact;

  // Handle article aliases: /articles/... or /blog/... -> /learning/...
  if (normalized.startsWith('/articles/') || normalized.startsWith('/blog/')) {
    const slug = normalized.split('/').filter(Boolean)[1];
    if (slug) {
      const learningPath = `/learning/${slug}/`;
      const articleMatch = ROUTES_REGISTRY.find(r => r.path === learningPath);
      if (articleMatch) return articleMatch;
    }
  }

  // Handle dynamic article route fallback if not statically registered
  if (normalized.startsWith('/learning/')) {
    const segments = normalized.split('/').filter(Boolean);
    const slug = segments[segments.length - 1];
    const formattedTitle = slug
      .split('-')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

    return {
      path: normalized,
      type: 'article',
      indexable: true,
      sitemapPriority: 0.8,
      changefreq: 'weekly',
      schemaTypes: ['Article', 'BreadcrumbList'],
      titleTemplate: `${formattedTitle} | Reliability Tools`,
      descriptionTemplate: `Read our comprehensive guide on ${formattedTitle} for reliability engineers, maintenance managers, and statistical analysts.`,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Learning Center', path: '/learning/' },
        { name: formattedTitle, path: normalized }
      ]
    };
  }

  return undefined;
}

export function getIndexableRoutes(): RouteRegistryEntry[] {
  return ROUTES_REGISTRY.filter(r => r.indexable);
}

export function getCanonicalUrl(path: string): string {
  const norm = normalizeRoutePath(path);
  return `${BASE_URL}${norm}`;
}
