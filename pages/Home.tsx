
import React, { useState, Suspense } from 'react';
import { Link } from 'react-router-dom';
import {
  Gamepad2,
  ArrowRight,
  BarChart2,
  Clock,
  Settings,
  Activity,
  Calculator,
  Shield,
  CheckCircle,
  FileSpreadsheet,
  ExternalLink,
  Users,
  Zap,
  Wrench,
  Factory,
  GraduationCap,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Award,
  Target,
  BookOpen,
  Briefcase,
  Star,
  Trophy,
  Rocket,
  Briefcase as BriefcaseIcon,
  BadgeCheck,
  TrendingUp as TrendingUpIcon,
  Layers,
  ShieldCheck,
  Package,
  ArrowRightLeft,
  Banknote,
  Gauge,
  Network,
  Box,
  Calendar,
  ClipboardList,
  Droplets,
  Sparkles,
  Search
} from 'lucide-react';
import { TOOLS, ARTICLES } from '../constants';
import { calculateMTBF } from '../services/reliabilityMath';
import { IconMap, getThemeClasses } from '../utils/themeHelper';
import SEO from '../components/SEO';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import { useCounterAnimation } from '../hooks/useCounterAnimation';
import RecentTools from '../components/RecentTools';
import QuickStartWizard from '../components/QuickStartWizard';
import ReliabilityFundamentals from '../components/ReliabilityFundamentals';

// Lazy load widgets to avoid loading Recharts library on initial page load
const AvailabilityChartWidget = React.lazy(() => import('../components/widgets/AvailabilityChart'));
const FailureModeIdentifier = React.lazy(() => import('../components/widgets/FailureModeIdentifier'));
const SparesForecastWidget = React.lazy(() => import('../components/widgets/SparesForecastWidget'));

const AccordionItem: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-slate-200 dark:border-slate-700 last:border-0">
      <button
        className="w-full flex justify-between items-center py-4 text-left focus:outline-none group"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span className="text-base font-bold text-slate-800 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors pr-4">
          {title}
        </span>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors shrink-0" />
        )}
      </button>
      <div
        className={`accordion-grid ${isOpen ? 'is-open' : ''}`}
      >
        <div>
          <div className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm pb-4">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

const HOME_FAQS = [
  {
    question: "What are Industrial Reliability Engineering Tools?",
    answer: "This platform provides a comprehensive suite of calculators for maximizing asset uptime, minimizing costs, and ensuring safety in manufacturing, aviation, automotive, and heavy industry sectors. Our tools help engineers, technicians, and students quantify equipment performance without expensive software."
  },
  {
    question: "Why use online reliability calculators?",
    answer: "Calculating key performance indicators (KPIs) like Mean Time Between Failures (MTBF) and Availability manually can be error-prone. This platform provides standardized, instant computations based on IEEE and IEC standard formulas. It offers efficiency (answers in seconds), accuracy (verified algorithms), and accessibility (no installation required)."
  },
  {
    question: "What is MTBF (Mean Time Between Failures)?",
    answer: "MTBF is the predicted elapsed time between inherent failures of a mechanical or electronic system during normal system operation. It is a critical metric for determining asset reliability and planning maintenance schedules."
  },
  {
    question: "What is MTTR (Mean Time To Repair)?",
    answer: "MTTR represents the average time required to troubleshoot and repair a failed system. Maintaining a low MTTR is crucial for achieving high system availability and operational efficiency."
  },
  {
    question: "How does Weibull Analysis work?",
    answer: "Weibull Analysis is a powerful statistical method used to analyze life data. Unlike simple averages, it allows you to predict failure trends (Infant Mortality, Random, or Wear Out) even with small datasets, helping to determine the optimal time for preventive maintenance."
  }
];

const Home: React.FC = () => {
  const [demoHours, setDemoHours] = useState('8760');
  const [demoFailures, setDemoFailures] = useState('4');
  const [demoResult, setDemoResult] = useState<number>(2190);
  const [heroBeta, setHeroBeta] = useState<number>(2.1);
  const [activeDiscipline, setActiveDiscipline] = useState<'flagship' | 'lifedata' | 'maintenance' | 'safety' | 'quality'>('flagship');

  const DISCIPLINE_TOOL_IDS: Record<'flagship' | 'lifedata' | 'maintenance' | 'safety' | 'quality', string[]> = {
    flagship: ['weibull', 'mtbf', 'availability', 'sil-verification', 'fmea-calculator', 'oee', 'spares', 'api-570-remaining-life'],
    lifedata: ['weibull', 'confidence-interval', 'hazard-rate', 'rbd', 'markov', 'growth', 'test-planner', 'k-out-of-n', 'reliability-allocation'],
    maintenance: ['mtbf', 'availability', 'mttr', 'spares', 'optimal-replacement', 'pm', 'lcc', 'rcm-decision', 'pf-interval-optimizer', 'eoq'],
    safety: ['sil-verification', 'lopa', 'fta', 'api-570-remaining-life', 'duval-triangle', 'npsh-cavitation', 'bearing-life', 'vibration-severity', 'gearbox-agma'],
    quality: ['fmea-calculator', 'oee', 'pareto', 'spc', '5-why', 'fishbone', 'downtime-cost', 'assessment', 'converter'],
  };

  const displayedTools = React.useMemo(() => {
    const ids = DISCIPLINE_TOOL_IDS[activeDiscipline];
    return TOOLS.filter((t) => ids.includes(t.id));
  }, [activeDiscipline]);
  const heroEta = 10000;

  const heroCurvePoints = React.useMemo(() => {
    const pts: string[] = [];
    const maxT = 18000;
    for (let i = 0; i <= 36; i++) {
      const t = (i / 36) * maxT;
      const r = Math.exp(-Math.pow(t / heroEta, heroBeta));
      const x = 24 + (i / 36) * 332;
      const y = 16 + (1 - r) * 124;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [heroBeta]);

  const heroB10 = Math.round(heroEta * Math.pow(-Math.log(0.9), 1 / heroBeta));
  const heroR5000 = (Math.exp(-Math.pow(5000 / heroEta, heroBeta)) * 100).toFixed(1);
  const heroRegime =
    heroBeta < 0.95
      ? { label: 'Infant Mortality (DFR)', badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30' }
      : heroBeta <= 1.1
        ? { label: 'Random Failures (CFR)', badge: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30' }
        : { label: 'Wear-Out Regime (IFR)', badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' };

  const handleDemoCalc = () => {
    const h = parseFloat(demoHours);
    const f = parseFloat(demoFailures);
    if (!isNaN(h) && !isNaN(f)) {
      setDemoResult(calculateMTBF(h, f));
    }
  };

  const observeElt = useIntersectionObserver();
  const { count: trustScore, countRef: trustRef } = useCounterAnimation(100, 1500);

  const WidgetSkeleton = () => (
    <div className="h-full w-full bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse min-h-[300px]"></div>
  );

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Reliability Tools - Free Reliability Engineering Calculators",
    "url": "https://reliabilitytools.co.in",
    "description": `Access ${TOOLS.length} free tools for engineers and students with no signup. Perform MTBF calculator runs, Weibull analysis, FMEA, OEE, and system reliability modeling.`,
    "applicationCategory": "Engineering",
    "operatingSystem": "Any",
    "browserRequirements": "Requires JavaScript. Requires HTML5.",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "ratingCount": "1250",
      "bestRating": "5",
      "worstRating": "1"
    },
    "author": {
      "@type": "Person",
      "name": "Anil Sharma"
    }
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": HOME_FAQS.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <div className="space-y-24 pb-12">
      <SEO
        title="Free Reliability Engineering Tools | MTBF Calculator & Weibull Analysis"
        description={`Access ${TOOLS.length} free tools for engineers and students with no signup. Perform MTBF calculator runs, Weibull analysis, FMEA, OEE, and system reliability modeling.`}
        keywords="free MTBF calculator, Weibull analysis tool India, reliability engineering tools, FMEA calculator, OEE calculator, availability calculator, predictive maintenance, engineering interview preparation, reliability exam preparation"
        canonicalUrl="https://reliabilitytools.co.in/"
        schema={[webAppSchema, faqSchema]}
      />

      {/* Hero Section — Precision Split Workbench */}
      <section className="relative pt-5 pb-12 lg:pt-7 lg:pb-14 overflow-hidden border-b border-slate-200 dark:border-slate-800">
        {/* Subtle Engineering Blueprint Grid */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808010_1px,transparent_1px),linear-gradient(to_bottom,#80808010_1px,transparent_1px)] bg-[size:28px_28px]"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-50/40 to-slate-50 dark:via-slate-900/40 dark:to-slate-900"></div>
        </div>

        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Authoritative Value Prop + Command Search */}
            <div className="lg:col-span-7 text-left">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-900/5 dark:bg-white/5 text-slate-700 dark:text-slate-300 text-xs font-semibold mb-5 border border-slate-300/70 dark:border-slate-700">
                <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <span className="font-mono tracking-tight">{TOOLS.length} Verified Solvers &middot; IEC 61508 &middot; ISO 14224 &middot; AIAG-VDA</span>
              </div>

              <h1 className="font-extrabold text-slate-900 dark:text-white tracking-tight mb-5 leading-[1.12]" style={{ fontSize: 'clamp(2.15rem, 3.6vw + 0.75rem, 3.45rem)' }}>
                Analyze Failures, Quantify Risk, and Engineer Uptime{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600 dark:from-cyan-400 dark:to-blue-500">
                  with Precision
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mb-6 leading-relaxed">
                A browser-native reliability engineering workbench built for plant audits, safety integrity verification, and university coursework. Master MTBF, Weibull, SIL, FMEA, and OEE with transparent formulas and zero black boxes.
              </p>

              {/* Inline Command Palette Trigger */}
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-command-palette'))}
                className="w-full max-w-xl mb-6 flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 hover:border-cyan-500/70 shadow-sm hover:shadow-md transition-all text-left group"
              >
                <span className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                  <Search className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  <span>Search MTBF, Weibull, SIL 1oo2, API 570, FMEA...</span>
                </span>
                <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded">
                  Ctrl+K
                </kbd>
              </button>

              {/* Clean Dual Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 mb-7">
                <button
                  onClick={() => {
                    document.getElementById('quick-start-wizard')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold shadow-lg shadow-cyan-900/20 transition-all flex items-center justify-center gap-2 text-sm whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Quick Start Wizard</span>
                </button>
                <Link
                  to="/tools/"
                  id="show-all-tools-btn"
                  className="px-5 py-3 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold border border-slate-800 dark:border-slate-200 transition-all flex items-center justify-center gap-2 text-sm whitespace-nowrap group"
                >
                  <Calculator className="w-4 h-4 shrink-0" />
                  <span>Browse All {TOOLS.length} Tools</span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/skill-test/"
                  className="px-5 py-3 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 font-semibold border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-center gap-2 text-sm whitespace-nowrap"
                >
                  <Award className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Skill Assessment</span>
                </Link>
              </div>

              {/* Compact Precision Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-6 border-t border-slate-200 dark:border-slate-800" ref={observeElt}>
                <div>
                  <div className="font-mono font-bold text-xl text-slate-900 dark:text-white tabular-nums">{TOOLS.length}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Verified Solvers</div>
                </div>
                <div>
                  <div className="font-mono font-bold text-xl text-slate-900 dark:text-white">IEC / ISO</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Standards Aligned</div>
                </div>
                <div>
                  <div className="font-mono font-bold text-xl text-slate-900 dark:text-white">100%</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Client-Side Privacy</div>
                </div>
                <div>
                  <div className="font-mono font-bold text-xl text-slate-900 dark:text-white">₹0</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">No Signup Required</div>
                </div>
              </div>
            </div>

            {/* Right Column: Live Interactive Weibull Reliability Preview */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Live Weibull R(t) Explorer
                    </span>
                  </div>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${heroRegime.badge}`}>
                    {heroRegime.label}
                  </span>
                </div>

                <div className="p-5">
                  <svg viewBox="0 0 380 165" className="w-full h-44 overflow-visible" role="img" aria-label="Interactive Weibull Reliability Curve">
                    {/* Gridlines */}
                    <line x1="24" y1="16" x2="356" y2="16" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                    <line x1="24" y1="78" x2="356" y2="78" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" />
                    <line x1="24" y1="140" x2="356" y2="140" stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
                    <line x1="24" y1="16" x2="24" y2="140" stroke="currentColor" className="text-slate-300 dark:text-slate-700" />
                    <text x="4" y="20" className="fill-slate-400 text-[9px] font-mono">1.0</text>
                    <text x="4" y="81" className="fill-slate-400 text-[9px] font-mono">0.5</text>
                    <text x="4" y="143" className="fill-slate-400 text-[9px] font-mono">0.0</text>
                    <text x="24" y="156" className="fill-slate-400 text-[9px] font-mono">0h</text>
                    <text x="190" y="156" className="fill-slate-400 text-[9px] font-mono">η = 10,000h</text>
                    <text x="328" y="156" className="fill-slate-400 text-[9px] font-mono">18,000h</text>

                    {/* Live Reliability Curve */}
                    <polyline
                      fill="none"
                      stroke="#0891b2"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={heroCurvePoints}
                    />
                  </svg>

                  {/* Interactive Shape Parameter Slider */}
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <label htmlFor="hero-beta-slider" className="font-semibold text-slate-700 dark:text-slate-300">
                        Shape Parameter (&beta;)
                      </label>
                      <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400 tabular-nums">
                        &beta; = {heroBeta.toFixed(1)}
                      </span>
                    </div>
                    <input
                      id="hero-beta-slider"
                      type="range"
                      min="0.5"
                      max="3.5"
                      step="0.1"
                      value={heroBeta}
                      onChange={(e) => setHeroBeta(parseFloat(e.target.value))}
                      className="w-full accent-cyan-600 cursor-pointer"
                    />
                    <div className="flex gap-1.5 mt-2">
                      {[
                        { label: 'β=0.6 Infant', val: 0.6 },
                        { label: 'β=1.0 Random', val: 1.0 },
                        { label: 'β=2.5 Wear-Out', val: 2.5 },
                      ].map((preset) => (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() => setHeroBeta(preset.val)}
                          className={`flex-1 py-1 px-2 rounded text-[11px] font-mono font-semibold border transition-colors ${
                            Math.abs(heroBeta - preset.val) < 0.05
                              ? 'bg-cyan-600 text-white border-cyan-600'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-cyan-500/50'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Live Readouts */}
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">B10 Life (90% Rel.)</div>
                      <div className="font-mono font-bold text-base text-slate-900 dark:text-white tabular-nums">{heroB10.toLocaleString()} h</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">R(5,000h)</div>
                      <div className="font-mono font-bold text-base text-cyan-600 dark:text-cyan-400 tabular-nums">{heroR5000}%</div>
                    </div>
                  </div>

                  <Link
                    to="/tools/weibull/"
                    className="mt-4 w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors group"
                  >
                    <span>Open Full Weibull Workbench (MLE / Censored)</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Standards & Methodology Trust Strip */}
          <div className="mt-12 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Aligned with International Standards:
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {['IEC 61508', 'IEC 61649', 'ISO 14224', 'ISO 55000', 'API 570', 'AIAG & VDA', 'IEEE C57.104', 'SAE JA1011'].map((std) => (
                <span
                  key={std}
                  className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300"
                >
                  {std}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Start Wizard Component */}
      <QuickStartWizard />

      {/* What You'll Achieve - Persona-Specific Value Propositions */}
      <section className="bg-slate-50 dark:bg-slate-900/50 py-20 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-4">
              <Target className="w-3 h-3" /> What You'll Achieve
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-3">Engineered for <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">Plant Teams &amp; University Labs</span></h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Whether auditing plant safety, optimizing maintenance budgets, or teaching reliability theory—get verified answers in seconds.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

            {/* Maintenance Engineers */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-blue-500/50 hover:shadow-lg transition-all group">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-2 text-lg">Maintenance Engineers</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" /> Reduce unplanned downtime by 30-50%</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" /> Set data-driven PM intervals (not vendor guesses)</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" /> Present reliability KPIs to management with confidence</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" /> Ace reliability engineering interviews</li>
              </ul>
              <Link to="/tools/mtbf/" className="mt-4 text-blue-600 dark:text-blue-400 text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all">Start with MTBF <ArrowRight className="w-3 h-3" /></Link>
            </div>

            {/* Reliability Engineers */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-cyan-500/50 hover:shadow-lg transition-all group">
              <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-2 text-lg">Reliability Engineers</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-cyan-500 mt-0.5 shrink-0" /> Perform Weibull, FMEA & RBD analysis instantly</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-cyan-500 mt-0.5 shrink-0" /> Build compelling MTBF/availability reports</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-cyan-500 mt-0.5 shrink-0" /> Win data-driven arguments for CapEx requests</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-cyan-500 mt-0.5 shrink-0" /> Stand out in CRE / SRE certifications</li>
              </ul>
              <Link to="/tools/weibull/" className="mt-4 text-cyan-600 dark:text-cyan-400 text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all">Start with Weibull <ArrowRight className="w-3 h-3" /></Link>
            </div>

            {/* Plant Managers */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-purple-500/50 hover:shadow-lg transition-all group">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Factory className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-2 text-lg">Plant Managers</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" /> Benchmark OEE against world-class (85%+)</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" /> Quantify downtime cost in ₹ for leadership</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" /> Optimize spare parts inventory & reduce capital lock-in</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" /> Lead TPM/RCM transformation with hard data</li>
              </ul>
              <Link to="/tools/oee/" className="mt-4 text-purple-600 dark:text-purple-400 text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all">Start with OEE <ArrowRight className="w-3 h-3" /></Link>
            </div>

            {/* Engineering Students */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-emerald-500/50 hover:shadow-lg transition-all group">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-2 text-lg">Engineering Students</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" /> Crack GATE, ESE & reliability exam problems</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" /> Build real-world project portfolios that impress</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" /> Learn formulas interactively (not from textbooks)</li>
                <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" /> Stand out in campus placement interviews</li>
              </ul>
              <Link to="/learning/" className="mt-4 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all">Start Learning <ArrowRight className="w-3 h-3" /></Link>
            </div>

          </div>
        </div>
      </section>

      {/* Why Engineers Choose This Platform */}
      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs font-bold uppercase tracking-wider mb-4">
            <Star className="w-3 h-3" /> Why Engineers Choose Us
          </span>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">Transparent Equations. Zero Black Box.</h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Verify every intermediate step, standard reference, and boundary condition—built for engineering audits and classroom instruction.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <div className="flex items-start gap-4 p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500/30 transition-colors">
            <div className="p-2.5 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg shrink-0">
              <Briefcase className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Interview-Ready Knowledge</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Every tool teaches you the formula, the theory, and the real-world application. Walk into interviews with hands-on experience, not just textbook definitions.</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500/30 transition-colors">
            <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg shrink-0">
              <Trophy className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Competition Edge</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Present professionally-analyzed reliability data in competitions, hackathons, and design challenges. Export charts in SVG/EPS for publication-quality reports.</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500/30 transition-colors">
            <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 rounded-lg shrink-0">
              <BadgeCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Certification Prep</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Practice CRE (Certified Reliability Engineer), Six Sigma, and TPM concepts with real calculators - not just MCQs. Understand why the formulas work.</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500/30 transition-colors">
            <div className="p-2.5 bg-purple-100 dark:bg-purple-900/30 rounded-lg shrink-0">
              <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Instant Plant Visibility</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Generate MTBF reports, OEE dashboards, and FMEA worksheets that make management take notice. Turn your analysis into action and your career into leadership.</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500/30 transition-colors">
            <div className="p-2.5 bg-rose-100 dark:bg-rose-900/30 rounded-lg shrink-0">
              <Award className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">No Expensive Software Needed</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Enterprise reliability software costs thousands of dollars per year. This platform gives you 80% of those capabilities - for free. Perfect for startups, SMEs, and individual engineers.</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500/30 transition-colors">
            <div className="p-2.5 bg-amber-100 dark:bg-amber-900/30 rounded-lg shrink-0">
              <Briefcase className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1">Portfolio Builder</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Share your Weibull analysis or RBD model via unique URLs. Add them to your LinkedIn, resume, or portfolio to showcase applied reliability skills to recruiters.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Engineering Micro-Tools & Widgets */}
      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider mb-4">
            <Zap className="w-3 h-3" /> Live Interactive Previews
          </span>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Engineering Micro-Tools</h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Test drive our calculators right here. These are <strong>mini-versions</strong> designed for quick checks. Launch the full tools for professional analysis and reporting.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Availability Widget Card */}
          <div ref={observeElt} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden flex flex-col relative group hover:border-cyan-500/50 transition-all duration-300 hover:shadow-2xl">
            <div className="absolute top-0 right-0 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 text-[10px] font-bold px-3 py-1 rounded-bl-xl z-10 uppercase tracking-wide border-b border-l border-slate-200 dark:border-slate-600">
              Mini Version
            </div>
            <div className="p-6 flex-grow">
              <Suspense fallback={<WidgetSkeleton />}>
                <AvailabilityChartWidget />
              </Suspense>
            </div>
            <Link to="/tools/availability/" className="bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700 p-4 flex items-center justify-between group/link hover:bg-cyan-50 dark:hover:bg-cyan-900/10 transition-colors">
              <span className="font-bold text-slate-700 dark:text-slate-200 text-sm group-hover/link:text-cyan-700 dark:group-hover/link:text-cyan-400">Launch Full Availability Tool</span>
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm text-slate-400 group-hover/link:text-cyan-600 dark:group-hover/link:text-cyan-400 group-hover/link:scale-110 transition-all">
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          </div>

          {/* Failure Mode Widget Card */}
          <div ref={observeElt} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden flex flex-col relative group hover:border-cyan-500/50 transition-all duration-300 hover:shadow-2xl">
            <div className="absolute top-0 right-0 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 text-[10px] font-bold px-3 py-1 rounded-bl-xl z-10 uppercase tracking-wide border-b border-l border-slate-200 dark:border-slate-600">
              Mini Version
            </div>
            <div className="p-6 flex-grow">
              <Suspense fallback={<WidgetSkeleton />}>
                <FailureModeIdentifier />
              </Suspense>
            </div>
            <Link to="/learning/" className="bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700 p-4 flex items-center justify-between group/link hover:bg-cyan-50 dark:hover:bg-cyan-900/10 transition-colors">
              <span className="font-bold text-slate-700 dark:text-slate-200 text-sm group-hover/link:text-cyan-700 dark:group-hover/link:text-cyan-400">Open Knowledge Base</span>
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm text-slate-400 group-hover/link:text-cyan-600 dark:group-hover/link:text-cyan-400 group-hover/link:scale-110 transition-all">
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          </div>

          {/* Spares Widget Card */}
          <div ref={observeElt} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden flex flex-col relative group hover:border-cyan-500/50 transition-all duration-300 hover:shadow-2xl">
            <div className="absolute top-0 right-0 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 text-[10px] font-bold px-3 py-1 rounded-bl-xl z-10 uppercase tracking-wide border-b border-l border-slate-200 dark:border-slate-600">
              Mini Version
            </div>
            <div className="p-6 flex-grow">
              <Suspense fallback={<WidgetSkeleton />}>
                <SparesForecastWidget />
              </Suspense>
            </div>
            <Link to="/tools/spares/" className="bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700 p-4 flex items-center justify-between group/link hover:bg-cyan-50 dark:hover:bg-cyan-900/10 transition-colors">
              <span className="font-bold text-slate-700 dark:text-slate-200 text-sm group-hover/link:text-cyan-700 dark:group-hover/link:text-cyan-400">Complete Spares Estimator</span>
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm text-slate-400 group-hover/link:text-cyan-600 dark:group-hover/link:text-cyan-400 group-hover/link:scale-110 transition-all">
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Mini Demo */}
      <section className="max-w-4xl mx-auto px-4 mt-16">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-1 border border-slate-200 dark:border-slate-700 shadow-2xl">
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg">
                <Calculator className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Quick MTBF Estimate</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">See how instantly our calculators work.</p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6 items-end">
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">Operational Hours</label>
                <input
                  type="number"
                  value={demoHours}
                  onChange={(e) => setDemoHours(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-shadow"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">Total Failures</label>
                <input
                  type="number"
                  value={demoFailures}
                  onChange={(e) => setDemoFailures(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-shadow"
                />
              </div>
              <button
                onClick={handleDemoCalc}
                className="h-[50px] bg-slate-900 dark:bg-white hover:bg-cyan-600 dark:hover:bg-cyan-400 text-white dark:text-slate-900 font-bold rounded-lg transition-colors"
              >
                Calculate Result
              </button>
            </div>

            <div className="mt-6 flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
              <span className="text-slate-600 dark:text-slate-300 font-medium">Calculated MTBF:</span>
              <span className="text-2xl font-extrabold text-cyan-600 dark:text-cyan-400">{demoResult.toLocaleString()} <span className="text-sm font-normal text-slate-500">Hours</span></span>
            </div>
          </div>
        </div>
      </section>

      {/* Comprehensive Reliability Engineering Fundamentals & Standards */}
      <ReliabilityFundamentals />

      {/* SEO Content: What is MTBF & Weibull Analysis */}
      <section className="relative py-24 overflow-hidden bg-white dark:bg-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#0ea5e90a,transparent_70%)] dark:bg-[radial-gradient(circle_at_top_right,#0ea5e905,transparent_70%)]"></div>
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid md:grid-cols-2 gap-8">
            {/* MTBF Insight Card */}
            <div className="group relative p-px rounded-3xl bg-gradient-to-br from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-950 overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500">
              <div className="bg-white dark:bg-slate-900 rounded-[23px] p-8 md:p-10 h-full flex flex-col relative overflow-hidden">
                {/* Subtle Background Glow */}
                <div className="absolute -right-20 -top-20 w-40 h-40 bg-cyan-500/10 dark:bg-cyan-500/5 rounded-full blur-3xl group-hover:bg-cyan-500/20 transition-colors"></div>
                
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-cyan-100 dark:bg-cyan-900/30 rounded-2xl text-cyan-600 dark:text-cyan-400 group-hover:scale-110 transition-transform duration-500">
                    <Activity className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                    What is <span className="text-cyan-600 dark:text-cyan-400">MTBF</span>?
                  </h2>
                </div>
                
                <div className="space-y-6 flex-grow">
                  <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                    <strong>Mean Time Between Failures (MTBF)</strong> is the vital heartbeat of reliability engineering. It predicts the average operational time between inherent system failures.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 py-6 border-y border-slate-100 dark:border-slate-800/50">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-widest">Core Purpose</span>
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Maximize Uptime</span>
                    </div>
                    <div className="flex flex-col gap-1 text-right">
                      <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Industry Standard</span>
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">ISO/IEC Aligned</span>
                    </div>
                  </div>

                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    By accurately measuring MTBF, plant managers can optimize preventive maintenance schedules, minimize unexpected downtime, and forecast spare parts inventory. World-class organizations seeking maximum <Link to="/tools/availability/" className="text-cyan-600 dark:text-cyan-400 hover:underline font-bold">system availability</Link> focus on increasing MTBF while lowering MTTR.
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Expert Knowledge Block</span>
                  <Link to="/learning/mtbf-guide/" className="text-sm font-bold text-cyan-600 dark:text-cyan-400 flex items-center gap-1 hover:gap-2 transition-all">
                    Deep Dive <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Weibull Insight Card */}
            <div className="group relative p-px rounded-3xl bg-gradient-to-br from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-950 overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500">
              <div className="bg-white dark:bg-slate-900 rounded-[23px] p-8 md:p-10 h-full flex flex-col relative overflow-hidden">
                {/* Subtle Background Glow */}
                <div className="absolute -right-20 -top-20 w-40 h-40 bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-colors"></div>

                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-2xl text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform duration-500">
                    <TrendingUpIcon className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                    What is <span className="text-blue-600 dark:text-blue-400">Weibull</span>?
                  </h2>
                </div>
                
                <div className="space-y-6 flex-grow">
                  <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                    <strong>Weibull Analysis</strong> is the elite statistical weapon for life data analysis, capable of modeling anything from infant mortality to wear-out.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 py-6 border-y border-slate-100 dark:border-slate-800/50">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Key Metric</span>
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Shape (&beta;) Analysis</span>
                    </div>
                    <div className="flex flex-col gap-1 text-right">
                      <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-widest">Physics of Life</span>
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Bathtub Curve</span>
                    </div>
                  </div>

                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    Using a Weibull probability plot, engineers determine exactly where a component is on the <Link to="/learning/" className="text-cyan-600 dark:text-cyan-400 hover:underline font-bold">Bathtub Curve</Link>. It reveals whether a product is experiencing infant mortality, random mid-life failures, or end-of-life wear-out.
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Statistical Insight</span>
                  <Link to="/learning/weibull-analysis-explained/" className="text-sm font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:gap-2 transition-all">
                    Master Weibull <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Templates & Downloads Teaser */}
      <section className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 py-16">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Free Engineering Templates</h2>
              <p className="text-lg text-slate-300 dark:text-slate-600 mb-8">
                Save hours of work with our pre-formatted Excel/CSV templates.
                Download industry-standard forms for FMEA, Root Cause Analysis, and Maintenance Planning instantly.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                <div className="bg-slate-800 dark:bg-slate-800/80 border border-slate-700 p-4 rounded-xl flex flex-col justify-center hover:border-cyan-500/50 transition-colors">
                  <div className="flex items-center gap-3 mb-2">
                    <CheckCircle className="w-5 h-5 text-cyan-400" />
                    <span className="font-bold text-sm">FMEA & RCA Logs</span>
                  </div>
                  <p className="text-xs text-slate-400">Standardized root cause isolation</p>
                </div>
                <div className="bg-slate-800 dark:bg-slate-800/80 border border-slate-700 p-4 rounded-xl flex flex-col justify-center hover:border-emerald-500/50 transition-colors">
                  <div className="flex items-center gap-3 mb-2">
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                    <span className="font-bold text-sm">Criticality Matrix</span>
                  </div>
                  <p className="text-xs text-slate-400">Rank assets by risk severity</p>
                </div>
                <div className="bg-slate-800 dark:bg-slate-800/80 border border-slate-700 p-4 rounded-xl flex flex-col justify-center hover:border-purple-500/50 transition-colors">
                  <div className="flex items-center gap-3 mb-2">
                    <CheckCircle className="w-5 h-5 text-purple-400" />
                    <span className="font-bold text-sm">Spares Calculator</span>
                  </div>
                  <p className="text-xs text-slate-400">Optimize inventory levels</p>
                </div>
              </div>
              <Link to="/downloads/" className="inline-flex items-center px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-cyan-500/30">
                Browse Templates <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </div>
            <div className="bg-white/10 dark:bg-black/5 p-8 rounded-2xl border border-white/10 dark:border-black/10 backdrop-blur-sm">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-white p-4 rounded-xl shadow-sm opacity-90 hover:opacity-100 transition-opacity">
                  <FileSpreadsheet className="w-8 h-8 text-green-600 mb-2" />
                  <div className="text-slate-900 font-bold text-sm">FMEA_Template.csv</div>
                </div>
                <div className="bg-white dark:bg-white p-4 rounded-xl shadow-sm opacity-90 hover:opacity-100 transition-opacity">
                  <FileSpreadsheet className="w-8 h-8 text-green-600 mb-2" />
                  <div className="text-slate-900 font-bold text-sm">RCA_5_Whys.csv</div>
                </div>
                <div className="bg-white dark:bg-white p-4 rounded-xl shadow-sm opacity-90 hover:opacity-100 transition-opacity">
                  <FileSpreadsheet className="w-8 h-8 text-green-600 mb-2" />
                  <div className="text-slate-900 font-bold text-sm">PM_Schedule.csv</div>
                </div>
                <div className="bg-white dark:bg-white p-4 rounded-xl shadow-sm opacity-90 hover:opacity-100 transition-opacity">
                  <FileSpreadsheet className="w-8 h-8 text-green-600 mb-2" />
                  <div className="text-slate-900 font-bold text-sm">MTBF_Log.csv</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tools Grid */}
      <section id="all-tools" className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-24 scroll-mt-20">
        <RecentTools />
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 mt-12">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Engineering Calculators by Discipline</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{TOOLS.length} client-side solvers aligned with IEC, ISO, API, and AIAG-VDA standards.</p>
          </div>
          <Link
            to="/tools/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 font-bold text-sm shadow-sm transition-colors group"
          >
            <Calculator className="w-4 h-4" />
            <span>Full Directory ({TOOLS.length})</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Discipline Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8 pb-4 border-b border-slate-200 dark:border-slate-800" role="tablist" aria-label="Calculator disciplines">
          {[
            { id: 'flagship', label: 'Flagship Suite (8)' },
            { id: 'lifedata', label: 'Life Data & Weibull' },
            { id: 'maintenance', label: 'Maintenance & Spares' },
            { id: 'safety', label: 'Safety & Integrity (SIL)' },
            { id: 'quality', label: 'Manufacturing & Quality' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeDiscipline === tab.id}
              onClick={() => setActiveDiscipline(tab.id as typeof activeDiscipline)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors border ${
                activeDiscipline === tab.id
                  ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm'
                  : 'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-cyan-500/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {displayedTools.map((tool) => {
            // Check if tool.iconName exists in the IconMap
            let IconComponent = tool.iconName && IconMap[tool.iconName] ? IconMap[tool.iconName] : null;
            
            // If no icon found, use the fallback
            if (!IconComponent) {
              IconComponent = tool.category === 'Analysis' ? Activity :
                              tool.category === 'Planning' ? BriefcaseIcon : Calculator;
            }
            
            const theme = getThemeClasses(tool.colorTheme, tool.category);
            
            return (
              <Link
                key={tool.id}
                to={tool.path}
                ref={observeElt}
                className={`group flex flex-col justify-between p-5 bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/50 transition-all duration-300 shadow-sm hover:shadow-md hover:bg-slate-50 dark:hover:bg-slate-800 ${theme.border}`}
              >
                <div className="flex items-center gap-4 mb-3">
                  <div className={`p-3 rounded-xl shrink-0 transition-colors ${theme.icon}`}>
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className={`text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-tight transition-colors ${theme.text}`}>
                      {tool.name}
                    </h3>
                  </div>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed line-clamp-2">
                  {tool.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Learning Hub Preview */}
      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Latest from Learning Hub</h2>
          <Link to="/learning/" className="text-cyan-600 dark:text-cyan-400 hover:underline text-sm font-semibold">View all articles</Link>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {ARTICLES.slice(0, 3).map((article) => (
            <Link key={article.id} to="/learning/" className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
              <div className="text-xs text-slate-500 dark:text-slate-500 mb-2">{article.date}</div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-2">{article.title}</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-3 mb-4">
                {article.summary}
              </p>
              <span className="text-cyan-600 dark:text-cyan-400 text-sm font-medium flex items-center">
                Read More <ArrowRight className="w-3 h-3 ml-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Use Cases (Replaced Testimonials) */}
      <section className="bg-slate-900 dark:bg-slate-950 py-20">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white text-center mb-4">Real-World Use Cases</h2>
          <p className="text-slate-400 text-center mb-12 max-w-2xl mx-auto">See how reliability engineering principles apply to actual industrial challenges.</p>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Case 1 */}
            <div ref={observeElt} className="bg-slate-800 p-8 rounded-2xl border border-slate-700 hover:border-cyan-500/50 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-cyan-900/30 rounded-lg text-cyan-400">
                  <Activity className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">Textile Plant</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Challenge</span>
                  <p className="text-slate-300 text-sm mt-1">Unpredictable bearing failures on high-speed spinning machines causing line stops.</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Solution</span>
                  <p className="text-slate-300 text-sm mt-1">Used <Link to="/tools/weibull/" className="text-cyan-400 hover:underline">Weibull Analysis</Link> to determine failure mode was 'wear-out' (Beta {'>'} 2.5), not random.</p>
                </div>
                <div className="pt-4 border-t border-slate-700">
                  <div className="flex items-center gap-2 text-green-400 font-bold">
                    <TrendingUp className="w-4 h-4" />
                    <span>Reduced Downtime by 15%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Case 2 */}
            <div ref={observeElt} className="bg-slate-800 p-8 rounded-2xl border border-slate-700 hover:border-blue-500/50 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-900/30 rounded-lg text-blue-400">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">Chemical Processing</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Challenge</span>
                  <p className="text-slate-300 text-sm mt-1">Excessive capital tied up in spare mechanical seal inventory.</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Solution</span>
                  <p className="text-slate-300 text-sm mt-1">Applied the <Link to="/tools/spares/" className="text-blue-400 hover:underline">Spare Part Estimator</Link> to calculate optimal stock for 95% service level.</p>
                </div>
                <div className="pt-4 border-t border-slate-700">
                  <div className="flex items-center gap-2 text-green-400 font-bold">
                    <TrendingUp className="w-4 h-4" />
                    <span>$12k Annual Savings</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Case 3 */}
            <div ref={observeElt} className="bg-slate-800 p-8 rounded-2xl border border-slate-700 hover:border-purple-500/50 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-900/30 rounded-lg text-purple-400">
                  <Settings className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">Auto Assembly</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Challenge</span>
                  <p className="text-slate-300 text-sm mt-1">Single robotic arm failure costing $5,000/hr in lost production.</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Solution</span>
                  <p className="text-slate-300 text-sm mt-1">Modeled redundancy options in the <Link to="/tools/rbd/" className="text-purple-400 hover:underline">RBD Builder</Link> to justify a standby unit.</p>
                </div>
                <div className="pt-4 border-t border-slate-700">
                  <div className="flex items-center gap-2 text-green-400 font-bold">
                    <TrendingUp className="w-4 h-4" />
                    <span>99.5% System Availability</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Community & Industrial Data Surfaces Showcase */}
      <section className="py-20 bg-slate-800/40 dark:bg-slate-900/60 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-4 border border-cyan-500/30">
              <Sparkles className="w-4 h-4" /> Open Engineering Ecosystem
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Community &amp; Industrial Data Surfaces
            </h2>
            <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
              Explore our curated forensic disaster case studies, empirical sector benchmarks, 
              global engineering events, and programmatic REST calculation APIs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: Failure Museum */}
            <Link
              to="/failure-museum/"
              className="group flex flex-col justify-between p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-md hover:shadow-2xl hover:border-rose-500/50 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  🏛️
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-rose-500 transition-colors">
                  Failure Museum
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  14+ deep forensic case studies of historic industrial disasters detailing root causes, standards breached, and reliability lessons.
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs font-semibold text-rose-500">
                <span>Explore Dossiers</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Card 2: Industry Benchmarks */}
            <Link
              to="/benchmarks/"
              className="group flex flex-col justify-between p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-md hover:shadow-2xl hover:border-emerald-500/50 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  📊
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors">
                  Industry Benchmarks
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Verified ISO 14224 quartile metrics across 7 sectors for availability, downtime, MTBF, MTTR, and maintenance cost % of RAV.
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs font-semibold text-emerald-500">
                <span>Compare Quartiles</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Card 3: Events & Jobs Digest */}
            <Link
              to="/events/"
              className="group flex flex-col justify-between p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-md hover:shadow-2xl hover:border-cyan-500/50 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  📅
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-cyan-500 transition-colors">
                  Events &amp; Jobs Hub
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Major global reliability conferences (RAMS, SMRP, EuroMaintenance), free webinar passes, and curated monthly engineering vacancies.
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs font-semibold text-cyan-500">
                <span>View Gatherings</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Card 4: Developer REST API */}
            <Link
              to="/api/docs/"
              className="group flex flex-col justify-between p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-md hover:shadow-2xl hover:border-indigo-500/50 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  ⚡
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-400 transition-colors">
                  Developer REST API
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Programmatic endpoints for MTBF, Weibull probability modeling, OEE metrics, and benchmarks with interactive test consoles.
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs font-semibold text-indigo-400">
                <span>API Reference</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ / SEO Accordion Section */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Frequently Asked Questions</h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {HOME_FAQS.map((faq, idx) => (
              <AccordionItem key={idx} title={faq.question}>
                <p>{faq.answer}</p>
              </AccordionItem>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
