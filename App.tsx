
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Loading from './components/Loading';

import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Downloads from './pages/Downloads';
import AllTools from './pages/AllTools';

// Tools (Lazy Loaded for Core Web Vitals & Code Splitting)
const MtbfCalculator = lazy(() => import('./pages/Tools/MtbfCalculator'));
const WeibullAnalysis = lazy(() => import('./pages/Tools/WeibullAnalysis'));
const RbdTool = lazy(() => import('./pages/Tools/RbdTool'));
const AvailabilityCalculator = lazy(() => import('./pages/Tools/AvailabilityCalculator'));
const MttrCalculator = lazy(() => import('./pages/Tools/MttrCalculator'));
const SparePartEstimator = lazy(() => import('./pages/Tools/SparePartEstimator'));
const PmScheduler = lazy(() => import('./pages/Tools/PmScheduler'));
const LccCalculator = lazy(() => import('./pages/Tools/LccCalculator'));
const OeeCalculator = lazy(() => import('./pages/Tools/OeeCalculator'));
const TestPlanner = lazy(() => import('./pages/Tools/TestPlanner'));
const MaturityAssessment = lazy(() => import('./pages/Tools/MaturityAssessment'));
const UnitConverter = lazy(() => import('./pages/Tools/UnitConverter'));
// New Tools
const OptimalReplacement = lazy(() => import('./pages/Tools/OptimalReplacement'));
const EoqCalculator = lazy(() => import('./pages/Tools/EoqCalculator'));
const SilVerification = lazy(() => import('./pages/Tools/SilVerification'));
const FmeaCalculator = lazy(() => import('./pages/Tools/FmeaCalculator'));
const ConfidenceInterval = lazy(() => import('./pages/Tools/ConfidenceInterval'));
const KOutOfN = lazy(() => import('./pages/Tools/KOutOfN'));
const HazardRateCalculator = lazy(() => import('./pages/Tools/HazardRateCalculator'));
const SystemReliabilityValidator = lazy(() => import('./pages/Tools/SystemReliabilityValidator'));
const FishboneDiagramGenerator = lazy(() => import('./pages/Tools/FishboneDiagramGenerator'));
const FaultTreeAnalysis = lazy(() => import('./pages/Tools/FaultTreeAnalysis'));
const MarkovChainTool = lazy(() => import('./pages/Tools/MarkovChainTool'));
const ReliabilityGrowth = lazy(() => import('./pages/Tools/ReliabilityGrowth'));
const WarrantyPrediction = lazy(() => import('./pages/Tools/WarrantyPrediction'));
const CostRiskOptimization = lazy(() => import('./pages/Tools/CostRiskOptimization'));
const GearboxReliability = lazy(() => import('./pages/Tools/GearboxReliability'));
const LubricantLifeOptimizer = lazy(() => import('./pages/Tools/LubricantLifeOptimizer'));
const DowntimeCostCalculator = lazy(() => import('./pages/Tools/DowntimeCostCalculator'));
const BearingLifeCalculator = lazy(() => import('./pages/Tools/BearingLifeCalculator'));
const VibrationSeverityChecker = lazy(() => import('./pages/Tools/VibrationSeverityChecker'));
const FiveWhyTool = lazy(() => import('./pages/Tools/FiveWhyTool'));
const ParetoChartTool = lazy(() => import('./pages/Tools/ParetoChartTool'));
const ReliabilityAllocationCalculator = lazy(() => import('./pages/Tools/ReliabilityAllocationCalculator'));
const SpcCalculator = lazy(() => import('./pages/Tools/SpcCalculator'));
const RcmDecisionWizard = lazy(() => import('./pages/Tools/RcmDecisionWizard'));
// 10 Discipline Tools
const DuvalTriangle = lazy(() => import('./pages/Tools/DuvalTriangle'));
const LopaCalculator = lazy(() => import('./pages/Tools/LopaCalculator'));
const MinersRule = lazy(() => import('./pages/Tools/MinersRule'));
const ErrorBudgetCalculator = lazy(() => import('./pages/Tools/ErrorBudgetCalculator'));
const Api570Calculator = lazy(() => import('./pages/Tools/Api570Calculator'));
const NpshCalculator = lazy(() => import('./pages/Tools/NpshCalculator'));
const PartsCountMtbf = lazy(() => import('./pages/Tools/PartsCountMtbf'));
const EaforCalculator = lazy(() => import('./pages/Tools/EaforCalculator'));
const PfOptimizer = lazy(() => import('./pages/Tools/PfOptimizer'));
const CpmTurnaround = lazy(() => import('./pages/Tools/CpmTurnaround'));
const JackknifeDiagram = lazy(() => import('./pages/Tools/JackknifeDiagram'));
const BearingFaultFrequency = lazy(() => import('./pages/Tools/BearingFaultFrequency'));
const Api510Calculator = lazy(() => import('./pages/Tools/Api510Calculator'));
const McfRepairableSystems = lazy(() => import('./pages/Tools/McfRepairableSystems'));
const PumpAffinityCalculator = lazy(() => import('./pages/Tools/PumpAffinityCalculator'));
const HftSffChecker = lazy(() => import('./pages/Tools/HftSffChecker'));
const ControlValveCv = lazy(() => import('./pages/Tools/ControlValveCv'));
const HeatExchangerFouling = lazy(() => import('./pages/Tools/HeatExchangerFouling'));
const MultiEchelonSpares = lazy(() => import('./pages/Tools/MultiEchelonSpares'));
const WeibullBayesian = lazy(() => import('./pages/Tools/WeibullBayesian'));

// Content & Legal
const LearningCenter = lazy(() => import('./pages/LearningCenter'));
const KnowledgeHub = lazy(() => import('./pages/KnowledgeHub'));
const InteractiveHub = lazy(() => import('./pages/InteractiveHub'));
const ArticleView = lazy(() => import('./pages/ArticleView'));
const IndustriesHub = lazy(() => import('./pages/IndustriesHub'));
const IndustryView = lazy(() => import('./pages/IndustryView'));
const SolutionsHub = lazy(() => import('./pages/Solutions/SolutionsHub'));
const SolutionView = lazy(() => import('./pages/Solutions/SolutionView'));
const ProfessorsToolkit = lazy(() => import('./pages/ProfessorsToolkit'));
const PressKit = lazy(() => import('./pages/PressKit'));
const WidgetBuilder = lazy(() => import('./pages/WidgetBuilder'));
const Faq = lazy(() => import('./pages/Faq'));
const Glossary = lazy(() => import('./pages/Glossary'));
const Methodology = lazy(() => import('./pages/Methodology'));
const PrivacyPolicy = lazy(() => import('./pages/Legal').then(module => ({ default: module.PrivacyPolicy })));
const TermsOfService = lazy(() => import('./pages/Legal').then(module => ({ default: module.TermsOfService })));
const CookiePolicy = lazy(() => import('./pages/Legal').then(module => ({ default: module.CookiePolicy })));

const EmbedView = lazy(() => import('./components/EmbedView'));

// Skill Test
const SkillTestLanding = lazy(() => import('./pages/SkillTest/Landing'));
const SkillTestQuiz = lazy(() => import('./pages/SkillTest/Quiz'));
const SkillTestResults = lazy(() => import('./pages/SkillTest/Results'));

// Monthly Challenge & Hall of Fame
const MonthlyChallenge = lazy(() => import('./pages/Challenge/MonthlyChallenge'));
const HallOfFame = lazy(() => import('./pages/Challenge/HallOfFame'));

// Play Hub & Games
const PlayHub = lazy(() => import('./pages/Play/PlayHub'));
const Termle = lazy(() => import('./pages/Play/Termle'));
const GuessTheBeta = lazy(() => import('./pages/Play/GuessTheBeta'));
const Flashcards = lazy(() => import('./pages/Play/Flashcards'));
const Leaderboard = lazy(() => import('./pages/Play/Leaderboard'));
const UptimeTycoon = lazy(() => import('./pages/Play/UptimeTycoon'));
const RcaDetective = lazy(() => import('./pages/Play/RcaDetective'));

// Community & Data Surfaces
const FailureMuseumHub = lazy(() => import('./pages/FailureMuseum/FailureMuseumHub'));
const FailureCaseDetail = lazy(() => import('./pages/FailureMuseum/FailureCaseDetail'));
const EventsHub = lazy(() => import('./pages/Events/EventsHub'));
const BenchmarksHub = lazy(() => import('./pages/Benchmarks/BenchmarksHub'));
const ApiDocs = lazy(() => import('./pages/Api/ApiDocs'));
const ApiEndpointHandler = lazy(() => import('./pages/Api/ApiEndpointHandler'));

import GoogleAnalyticsTracker from './components/GoogleAnalyticsTracker';
import ContextGlossary from './components/ContextGlossary';
import RedirectHandler from './components/RedirectHandler';

const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <Router>
        <RedirectHandler />
        <GoogleAnalyticsTracker />
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="downloads" element={<Downloads />} />

              {/* Canonical Tools Routing (/tools/[slug]/) */}
              <Route path="tools" element={<AllTools />} />
              <Route path="tools/mtbf" element={<MtbfCalculator />} />
              <Route path="tools/weibull" element={<WeibullAnalysis />} />
              <Route path="tools/rbd" element={<RbdTool />} />
              <Route path="tools/availability" element={<AvailabilityCalculator />} />
              <Route path="tools/mttr" element={<MttrCalculator />} />
              <Route path="tools/pm" element={<PmScheduler />} />
              <Route path="tools/spares" element={<SparePartEstimator />} />
              <Route path="tools/lcc" element={<LccCalculator />} />
              <Route path="tools/oee" element={<OeeCalculator />} />
              <Route path="tools/test-planner" element={<TestPlanner />} />
              <Route path="tools/assessment" element={<MaturityAssessment />} />
              <Route path="tools/converter" element={<UnitConverter />} />
              <Route path="tools/optimal-replacement" element={<OptimalReplacement />} />
              <Route path="tools/eoq" element={<EoqCalculator />} />
              <Route path="tools/sil" element={<SilVerification />} />
              <Route path="tools/fmea" element={<FmeaCalculator />} />
              <Route path="tools/confidence-interval" element={<ConfidenceInterval />} />
              <Route path="tools/k-out-of-n" element={<KOutOfN />} />
              <Route path="tools/hazard-rate" element={<HazardRateCalculator />} />
              <Route path="tools/validator" element={<SystemReliabilityValidator />} />
              <Route path="tools/fishbone" element={<FishboneDiagramGenerator />} />
              <Route path="tools/fta" element={<FaultTreeAnalysis />} />
              <Route path="tools/markov" element={<MarkovChainTool />} />
              <Route path="tools/growth" element={<ReliabilityGrowth />} />
              <Route path="tools/warranty" element={<WarrantyPrediction />} />
              <Route path="tools/cost-risk" element={<CostRiskOptimization />} />
              <Route path="tools/gearbox" element={<GearboxReliability />} />
              <Route path="tools/lubricant-life" element={<LubricantLifeOptimizer />} />
              <Route path="tools/downtime-cost" element={<DowntimeCostCalculator />} />
              <Route path="tools/bearing-life" element={<BearingLifeCalculator />} />
              <Route path="tools/vibration-severity" element={<VibrationSeverityChecker />} />
              <Route path="tools/5-why" element={<FiveWhyTool />} />
              <Route path="tools/pareto" element={<ParetoChartTool />} />
              <Route path="tools/reliability-allocation" element={<ReliabilityAllocationCalculator />} />
              <Route path="tools/spc" element={<SpcCalculator />} />
              <Route path="tools/rcm-decision" element={<RcmDecisionWizard />} />
              <Route path="tools/duval-triangle" element={<DuvalTriangle />} />
              <Route path="tools/lopa" element={<LopaCalculator />} />
              <Route path="tools/miners-rule" element={<MinersRule />} />
              <Route path="tools/error-budget" element={<ErrorBudgetCalculator />} />
              <Route path="tools/api-570-remaining-life" element={<Api570Calculator />} />
              <Route path="tools/npsh-cavitation" element={<NpshCalculator />} />
              <Route path="tools/parts-count-mtbf" element={<PartsCountMtbf />} />
              <Route path="tools/eafor" element={<EaforCalculator />} />
              <Route path="tools/pf-interval-optimizer" element={<PfOptimizer />} />
              <Route path="tools/cpm-turnaround" element={<CpmTurnaround />} />
              <Route path="tools/jackknife-diagram" element={<JackknifeDiagram />} />
              <Route path="tools/bearing-fault-frequencies" element={<BearingFaultFrequency />} />
              <Route path="tools/api-510-remaining-life" element={<Api510Calculator />} />
              <Route path="tools/mcf-repairable-systems" element={<McfRepairableSystems />} />
              <Route path="tools/pump-affinity-laws" element={<PumpAffinityCalculator />} />
              <Route path="tools/iec-61508-hft-sff" element={<HftSffChecker />} />
              <Route path="tools/control-valve-cv" element={<ControlValveCv />} />
              <Route path="tools/heat-exchanger-fouling" element={<HeatExchangerFouling />} />
              <Route path="tools/multi-echelon-spares" element={<MultiEchelonSpares />} />
              <Route path="tools/weibull-bayesian" element={<WeibullBayesian />} />

              {/* Content & Articles */}
              <Route path="learning" element={<LearningCenter />} />
              <Route path="articles" element={<LearningCenter />} />
              <Route path="blog" element={<LearningCenter />} />
              <Route path="knowledge-hub" element={<KnowledgeHub />} />
              <Route path="interactive-hub" element={<InteractiveHub />} />
              
              {/* Play Hub & Games */}
              <Route path="play" element={<PlayHub />} />
              <Route path="play/uptime-tycoon" element={<UptimeTycoon />} />
              <Route path="play/termle" element={<Termle />} />
              <Route path="play/guess-the-beta" element={<GuessTheBeta />} />
              <Route path="play/rca-detective" element={<RcaDetective />} />
              <Route path="play/flashcards" element={<Flashcards />} />
              <Route path="play/leaderboard" element={<Leaderboard />} />

              <Route path="industries" element={<IndustriesHub />} />
              <Route path="industries/:industrySlug" element={<IndustryView />} />
              <Route path="solutions" element={<SolutionsHub />} />
              <Route path="solutions/:solutionSlug" element={<SolutionView />} />
              <Route path="professors" element={<ProfessorsToolkit />} />
              <Route path="press" element={<PressKit />} />
              <Route path="embed" element={<WidgetBuilder />} />
              <Route path="learning/:articleId" element={<ArticleView />} />
              <Route path="articles/:articleId" element={<ArticleView />} />
              <Route path="blog/:articleId" element={<ArticleView />} />
              <Route path="faq" element={<Faq />} />
              <Route path="reliability-engineering-glossary" element={<Glossary />} />
              <Route path="methodology" element={<Methodology />} />

              {/* Legal */}
              <Route path="legal/privacy" element={<PrivacyPolicy />} />
              <Route path="legal/terms" element={<TermsOfService />} />
              <Route path="legal/cookies" element={<CookiePolicy />} />

              {/* Skill Test */}
              <Route path="skill-test" element={<SkillTestLanding />} />
              <Route path="skill-test/quiz" element={<SkillTestQuiz />} />
              <Route path="skill-test/results" element={<SkillTestResults />} />

              {/* Monthly Challenge & Hall of Fame */}
              <Route path="challenge" element={<MonthlyChallenge />} />
              <Route path="hall-of-fame" element={<HallOfFame />} />

              {/* Community & Data Surfaces */}
              <Route path="failure-museum" element={<FailureMuseumHub />} />
              <Route path="failure-museum/:slug" element={<FailureCaseDetail />} />
              <Route path="events" element={<EventsHub />} />
              <Route path="events/jobs-digest" element={<EventsHub />} />
              <Route path="benchmarks" element={<BenchmarksHub />} />
              <Route path="api/docs" element={<ApiDocs />} />
              <Route path="api" element={<ApiDocs />} />
              <Route path="api/*" element={<ApiEndpointHandler />} />
            </Route>

            {/* Standalone Route for Embeds */}
            <Route path="/embed/:toolId" element={<ErrorBoundary><EmbedView /></ErrorBoundary>} />
          </Routes>
        </Suspense>
        <ContextGlossary />
      </Router>
      </ToastProvider>
    </ThemeProvider>
    </MotionConfig>
  );
};

export default App;
