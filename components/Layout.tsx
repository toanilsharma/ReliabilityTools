import React, { useState } from 'react';
import { Link, Outlet, useLocation, useParams } from 'react-router-dom';
import { Menu, X, ShieldCheck, ChevronDown, Sun, Moon, AlertTriangle, ExternalLink, Calculator, Zap, Activity, Linkedin, Instagram, Facebook, Twitter, Mail, Search } from 'lucide-react';
import { TOOLS, AUTHOR_NAME, AUTHOR_LINKEDIN, ARTICLES } from '../constants';
import CookieConsent from './CookieConsent';
import CommandPalette from './CommandPalette';
import { useTheme } from '../context/ThemeContext';
import SEO from './SEO';
import JsonLd from './JsonLd';
import Breadcrumbs from './Breadcrumbs';
import BackToTop from './BackToTop';
import ErrorBoundary from './ErrorBoundary';
import { useToast } from '../context/ToastContext';


const Layout: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const location = useLocation();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);
  const [shareUrl, setShareUrl] = useState('');

  React.useEffect(() => {
    // Rule 3: Always share canonical URL without query parameters
    const cleanCanonical = window.location.href.split('?')[0].split('#')[0];
    setShareUrl(cleanCanonical);
  }, [location]);

  // Global keyboard shortcut for Search (Ctrl+K or Cmd+K) & custom trigger event
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    const handleOpenSearch = () => setIsSearchOpen(true);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-command-palette', handleOpenSearch);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-command-palette', handleOpenSearch);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-200 font-sans transition-colors duration-300">
      <SEO />
      <JsonLd />

      {/* Navigation */}
      <header role="banner" className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link to="/" className="flex items-center gap-2 group" onClick={closeMenu}>
                <div className="p-2 bg-cyan-500/10 dark:bg-cyan-900/30 rounded-lg border border-cyan-500/30 group-hover:border-cyan-500/60 transition-colors">
                  <ShieldCheck className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
                </div>
                <span className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Reliability<span className="text-cyan-600 dark:text-cyan-400">Tools</span></span>
              </Link>
            </div>

            {/* Desktop Nav */}
            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-2 lg:gap-3">
              <div className="ml-2 lg:ml-6 flex items-center space-x-0.5 lg:space-x-1.5 whitespace-nowrap">
                <Link to="/" className="hover:text-cyan-600 dark:hover:text-cyan-400 px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap">Home</Link>

                {/* Tools 4-Column Discipline Mega-Menu */}
                <div className="relative group">
                  <button className="flex items-center hover:text-cyan-600 dark:hover:text-cyan-400 px-2.5 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none whitespace-nowrap">
                    Tools <ChevronDown className="ml-1 h-3 w-3" />
                  </button>
                  <div className="absolute left-0 mt-2 w-[720px] max-w-[90vw] rounded-xl shadow-2xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-700 border border-slate-200 dark:border-slate-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-left z-50 overflow-hidden">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-5">
                      <div>
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 mb-2.5 pb-1 border-b border-slate-100 dark:border-slate-800">
                          Life Data &amp; Statistics
                        </div>
                        <div className="space-y-1">
                          {[
                            { name: 'Weibull Analysis', path: '/tools/weibull/' },
                            { name: 'MTBF Confidence', path: '/tools/confidence-interval/' },
                            { name: 'Hazard Rate', path: '/tools/hazard-rate/' },
                            { name: 'RBD Builder', path: '/tools/rbd/' },
                            { name: 'Markov Chain', path: '/tools/markov/' },
                            { name: 'Reliability Growth', path: '/tools/growth/' },
                            { name: 'Test Planner', path: '/tools/test-planner/' },
                            { name: 'K-out-of-N', path: '/tools/k-out-of-n/' },
                            { name: 'Allocation', path: '/tools/reliability-allocation/' },
                            { name: 'MCF Fleet Recurrence', path: '/tools/mcf-repairable-systems/' },
                            { name: 'Weibull-Bayesian', path: '/tools/weibull-bayesian/' },
                          ].map((item) => (
                            <Link key={item.path} to={item.path} className="block px-2 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                              {item.name}
                            </Link>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400 mb-2.5 pb-1 border-b border-slate-100 dark:border-slate-800">
                          Maintenance &amp; Assets
                        </div>
                        <div className="space-y-1">
                          {[
                            { name: 'MTBF / MTTF', path: '/tools/mtbf/' },
                            { name: 'Availability', path: '/tools/availability/' },
                            { name: 'MTTR Calculator', path: '/tools/mttr/' },
                            { name: 'Spare Parts (Poisson)', path: '/tools/spares/' },
                            { name: 'Optimal Replacement', path: '/tools/optimal-replacement/' },
                            { name: 'PM Scheduler', path: '/tools/pm/' },
                            { name: 'Life Cycle Cost', path: '/tools/lcc/' },
                            { name: 'RCM Decision (JA1011)', path: '/tools/rcm-decision/' },
                            { name: 'P-F Interval', path: '/tools/pf-interval-optimizer/' },
                            { name: 'Jackknife Bad-Actor', path: '/tools/jackknife-diagram/' },
                            { name: 'Multi-Echelon Spares', path: '/tools/multi-echelon-spares/' },
                          ].map((item) => (
                            <Link key={item.path} to={item.path} className="block px-2 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                              {item.name}
                            </Link>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2.5 pb-1 border-b border-slate-100 dark:border-slate-800">
                          Safety &amp; Integrity
                        </div>
                        <div className="space-y-1">
                          {[
                            { name: 'SIL Verification (IEC)', path: '/tools/sil/' },
                            { name: 'IEC 61508 HFT & SFF', path: '/tools/iec-61508-hft-sff/' },
                            { name: 'LOPA & SIL', path: '/tools/lopa/' },
                            { name: 'Fault Tree (FTA)', path: '/tools/fta/' },
                            { name: 'API 570 Piping Life', path: '/tools/api-570-remaining-life/' },
                            { name: 'API 510 Vessel Life', path: '/tools/api-510-remaining-life/' },
                            { name: 'Duval Triangle (DGA)', path: '/tools/duval-triangle/' },
                            { name: 'NPSH Cavitation', path: '/tools/npsh-cavitation/' },
                            { name: 'Pump Affinity & BEP', path: '/tools/pump-affinity-laws/' },
                            { name: 'Bearing L10 (ISO 281)', path: '/tools/bearing-life/' },
                            { name: 'Bearing Fault Freqs', path: '/tools/bearing-fault-frequencies/' },
                            { name: 'Vibration (ISO 20816)', path: '/tools/vibration-severity/' },
                            { name: 'Gearbox (AGMA)', path: '/tools/gearbox/' },
                          ].map((item) => (
                            <Link key={item.path} to={item.path} className="block px-2 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                              {item.name}
                            </Link>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-2.5 pb-1 border-b border-slate-100 dark:border-slate-800">
                          Manufacturing &amp; Quality
                        </div>
                        <div className="space-y-1">
                          {[
                            { name: 'FMEA (AIAG-VDA)', path: '/tools/fmea/' },
                            { name: 'OEE Calculator', path: '/tools/oee/' },
                            { name: 'Pareto 80/20', path: '/tools/pareto/' },
                            { name: 'SPC & Cpk', path: '/tools/spc/' },
                            { name: '5-Why RCA', path: '/tools/5-why/' },
                            { name: 'Fishbone (RCA)', path: '/tools/fishbone/' },
                            { name: 'Downtime Cost', path: '/tools/downtime-cost/' },
                            { name: 'Maturity Assessment', path: '/tools/assessment/' },
                            { name: 'Unit Converter', path: '/tools/converter/' },
                            { name: 'Control Valve Cv', path: '/tools/control-valve-cv/' },
                            { name: 'Heat Exchanger Rf', path: '/tools/heat-exchanger-fouling/' },
                          ].map((item) => (
                            <Link key={item.path} to={item.path} className="block px-2 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                              {item.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 px-5 py-3 flex items-center justify-between">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        All {TOOLS.length} calculators run 100% client-side with zero signup.
                      </span>
                      <Link to="/tools/" className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1">
                        Browse Full Directory ({TOOLS.length}) &rarr;
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Solutions Dropdown (Topic Clusters) */}
                <div className="relative group">
                  <button className="flex items-center hover:text-cyan-600 dark:hover:text-cyan-400 px-2.5 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none whitespace-nowrap">
                    Solutions <ChevronDown className="ml-1 h-3 w-3" />
                  </button>
                  <div className="absolute left-0 mt-2 w-72 rounded-md shadow-lg bg-white dark:bg-slate-800 ring-1 ring-black ring-opacity-5 border border-slate-200 dark:border-slate-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right z-50 overflow-hidden">
                    <div className="py-1">
                      <Link to="/solutions/maintenance-optimization/" className="block px-4 py-2.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 group">
                        <div className="font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400">Maintenance &amp; Availability</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">MTBF, MTTR, PM &amp; Spares Optimization</div>
                      </Link>
                      <Link to="/solutions/process-safety-sil/" className="block px-4 py-2.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 group">
                        <div className="font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400">Functional Safety &amp; SIL</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">IEC 61508, LOPA, API 570 &amp; Fault Tree</div>
                      </Link>
                      <Link to="/solutions/manufacturing-oee/" className="block px-4 py-2.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 group">
                        <div className="font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400">Manufacturing OEE</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">Downtime Cost, 5-Why &amp; Pareto Losses</div>
                      </Link>
                      <Link to="/solutions/statistical-life-data/" className="block px-4 py-2.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 group">
                        <div className="font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400">Life Data &amp; Weibull</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">Weibull 2P/3P, Confidence Bounds &amp; RBD</div>
                      </Link>
                      <div className="border-t border-slate-200 dark:border-slate-700 mt-1 pt-1">
                        <Link to="/solutions/" className="block px-4 py-2 text-sm text-cyan-600 dark:text-cyan-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-700">All Engineering Solutions &rarr;</Link>
                      </div>
                    </div>
                  </div>
                </div>

                <Link to="/knowledge-hub/" className="hover:text-cyan-600 dark:hover:text-cyan-400 px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap">Knowledge Hub</Link>
                <Link to="/downloads/" className="hover:text-cyan-600 dark:hover:text-cyan-400 px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap">Templates</Link>
                <Link to="/play/" className="hover:text-cyan-600 dark:hover:text-cyan-400 px-2.5 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1 whitespace-nowrap"><span className="text-xs">🎮</span> Play Hub</Link>
                <Link to="/interactive-hub/" className="hover:text-cyan-600 dark:hover:text-cyan-400 px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap">Simulators</Link>
                <Link to="/learning/" className="hover:text-cyan-600 dark:hover:text-cyan-400 px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap">Articles</Link>
                <Link to="/about/" className="hover:text-cyan-600 dark:hover:text-cyan-400 px-2.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap">About</Link>
              </div>

              {/* Monthly Challenge CTA */}
              <Link
                to="/challenge/"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-sm transition-all whitespace-nowrap shrink-0"
              >
                <span>Monthly Challenge</span>
                <span className="inline-flex items-center gap-1 bg-slate-900/35 text-white text-[11px] font-semibold px-1.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Dec &apos;26</span>
                </span>
              </Link>

              {/* Search Toggle */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-cyan-500/50 text-slate-600 dark:text-slate-300 transition-colors focus:outline-none flex items-center gap-2 text-xs font-medium whitespace-nowrap shrink-0"
                aria-label="Open Search"
              >
                <Search className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <span className="hidden xl:inline">Search Tools</span>
                <kbd className="hidden lg:inline-block text-[10px] font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400">Ctrl+K</kbd>
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors focus:outline-none"
                aria-label="Toggle Dark Mode"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </nav>

            {/* Mobile Menu Button */}
            <div className="-mr-2 flex md:hidden items-center gap-1">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors focus:outline-none"
                aria-label="Open Search"
              >
                <Search className="w-5 h-5" />
              </button>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors focus:outline-none"
                aria-label="Toggle Dark Mode"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <button
                onClick={toggleMenu}
                className="inline-flex items-center justify-center p-2 rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none"
                aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <nav aria-label="Mobile navigation" className="md:hidden bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 shadow-lg max-h-[80vh] overflow-y-auto custom-scrollbar">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link to="/" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">Home</Link>
              <Link
                to="/challenge/"
                onClick={closeMenu}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-bold shadow-sm my-1"
              >
                <span>Monthly Challenge</span>
                <span className="inline-flex items-center gap-1 bg-slate-900/35 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Dec &apos;26</span>
                </span>
              </Link>
              <Link to="/hall-of-fame/" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-cyan-700 dark:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-700">Hall of Fame &amp; Results</Link>

              <div className="px-3 py-2 font-medium text-slate-500 dark:text-slate-400">Tools</div>
              {TOOLS.map((tool) => (
                <Link key={tool.id} to={tool.path} onClick={closeMenu} className="block pl-6 pr-3 py-2 rounded-md text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">
                  {tool.name}
                </Link>
              ))}

              <div className="px-3 py-2 font-medium text-slate-500 dark:text-slate-400">Engineering Solutions</div>
              <Link to="/solutions/maintenance-optimization/" onClick={closeMenu} className="block pl-6 pr-3 py-2 rounded-md text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">Maintenance &amp; Availability</Link>
              <Link to="/solutions/process-safety-sil/" onClick={closeMenu} className="block pl-6 pr-3 py-2 rounded-md text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">Functional Safety &amp; SIL</Link>
              <Link to="/solutions/manufacturing-oee/" onClick={closeMenu} className="block pl-6 pr-3 py-2 rounded-md text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">Manufacturing OEE</Link>
              <Link to="/solutions/statistical-life-data/" onClick={closeMenu} className="block pl-6 pr-3 py-2 rounded-md text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">Life Data &amp; Weibull</Link>
              <Link to="/solutions/" onClick={closeMenu} className="block pl-6 pr-3 py-2 rounded-md text-sm text-cyan-600 dark:text-cyan-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-700">All Solutions &rarr;</Link>

              <Link to="/knowledge-hub/" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">Knowledge Hub</Link>
              <Link to="/downloads/" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">Templates</Link>
              <Link to="/play/" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">🎮 Play Hub (Games & Streaks)</Link>
              <Link to="/interactive-hub/" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">Simulators</Link>
              <Link to="/learning/" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">Articles</Link>
              <Link to="/reliability-engineering-glossary/" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">Glossary</Link>
              <Link to="/about/" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">About</Link>
              <Link to="/contact/" onClick={closeMenu} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-cyan-600 dark:hover:text-white">Contact</Link>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" role="main" className="flex-grow transition-colors duration-300">
        {location.pathname !== '/' && location.pathname !== '/interactive-hub' && (
          <div className="max-w-[1480px] mx-auto px-4 md:px-6 lg:px-8 pt-2">
            <Breadcrumbs />
          </div>
        )}
        <div className={location.pathname === '/' ? 'w-full' : 'max-w-[1480px] mx-auto px-3 md:px-6 lg:px-8 py-3 md:py-5'}>
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>

      {/* Global Search Palette */}
      <CommandPalette isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Cookie Consent Banner */}
      <CookieConsent />

      {/* Footer */}
      <footer role="contentinfo" className="bg-slate-900 dark:bg-slate-950 border-t border-slate-800 dark:border-slate-900 pt-16 pb-12 transition-colors duration-300">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 md:gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <ShieldCheck className="h-6 w-6 text-cyan-400" />
                <span className="text-lg font-bold text-white tracking-tight">Reliability<span className="text-cyan-400">Tools</span></span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                Open-source grade tools for maintenance reliability professionals.
                Calculate MTBF, perform Weibull analysis, and plan maintenance schedules free of charge.
              </p>

              <div className="mt-6">
                <p className="text-xs font-semibold text-slate-500 text-slate-400 uppercase tracking-wider mb-3">
                  Share this page
                </p>
                <div className="flex gap-4">
                  <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-cyan-400 transition-colors" aria-label="Share on LinkedIn">
                    <Linkedin className="h-5 w-5" />
                  </a>
                  <button onClick={() => { navigator.clipboard.writeText(shareUrl); showToast('Link copied to clipboard!', 'success'); }} className="text-slate-400 hover:text-cyan-400 transition-colors" aria-label="Copy Link (Instagram)">
                    <Instagram className="h-5 w-5" />
                  </button>
                  <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-cyan-400 transition-colors" aria-label="Share on Facebook">
                    <Facebook className="h-5 w-5" />
                  </a>
                  <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=Check%20out%20these%20${TOOLS.length}%20free%20industrial%20reliability%20engineering%20tools!%20%23ReliabilityEngineering`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-cyan-400 transition-colors" aria-label="Share on Twitter">
                    <Twitter className="h-5 w-5" />
                  </a>
                  <a href={`mailto:?subject=Free%20Reliability%20Engineering%20Tools&body=I%20found%20this%20awesome%20suite%20of%20free%20reliability%20engineering%20calculators%20(MTBF,%20Weibull,%20OEE).%20Check%20it%20out:%20${encodeURIComponent(shareUrl)}`} className="text-slate-400 hover:text-cyan-400 transition-colors" aria-label="Share via Email">
                    <Mail className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-wider mb-6">Quick Links</h3>
              <ul className="space-y-3 text-sm text-slate-400">
                <li><Link to="/tools/" className="hover:text-cyan-400 transition-colors">All Tools</Link></li>
                <li><Link to="/solutions/" className="hover:text-cyan-400 transition-colors font-semibold text-cyan-400">Engineering Solutions</Link></li>
                <li><Link to="/downloads/" className="hover:text-cyan-400 transition-colors">Templates & Downloads</Link></li>
                <li><Link to="/interactive-hub/" className="hover:text-cyan-400 transition-colors">Simulators & Games</Link></li>
                <li><Link to="/knowledge-hub/" className="hover:text-cyan-400 transition-colors">Knowledge Hub</Link></li>
                <li><Link to="/reliability-engineering-glossary/" className="hover:text-cyan-400 transition-colors">Glossary</Link></li>
                <li><Link to="/contact/" className="hover:text-cyan-400 transition-colors">Contact Us</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-1.5">
                <span className="text-amber-400">🎮</span> Play & Learn
              </h3>
              <ul className="space-y-3 text-sm text-slate-400">
                <li><Link to="/play/" className="hover:text-cyan-400 transition-colors font-semibold text-slate-300">Play Hub Overview</Link></li>
                <li><Link to="/play/uptime-tycoon/" className="hover:text-cyan-400 transition-colors">Uptime Tycoon</Link></li>
                <li><Link to="/play/termle/" className="hover:text-cyan-400 transition-colors">Termle Daily</Link></li>
                <li><Link to="/play/guess-the-beta/" className="hover:text-cyan-400 transition-colors">Guess the Beta</Link></li>
                <li><Link to="/play/rca-detective/" className="hover:text-cyan-400 transition-colors">RCA Detective</Link></li>
                <li><Link to="/play/flashcards/" className="hover:text-cyan-400 transition-colors">Glossary Flashcards</Link></li>
                <li><Link to="/skill-test/" className="hover:text-cyan-400 transition-colors">Mock Certification Exam</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-1.5">
                <span className="text-rose-400">🏛️</span> Community &amp; Data
              </h3>
              <ul className="space-y-3 text-sm text-slate-400">
                <li><Link to="/failure-museum/" className="hover:text-cyan-400 transition-colors font-semibold text-slate-300">Failure Museum</Link></li>
                <li><Link to="/benchmarks/" className="hover:text-cyan-400 transition-colors">Industry Benchmarks</Link></li>
                <li><Link to="/events/" className="hover:text-cyan-400 transition-colors">Events &amp; Webinars</Link></li>
                <li><Link to="/events/jobs-digest/" className="hover:text-cyan-400 transition-colors">Jobs Digest</Link></li>
                <li><Link to="/api/docs/" className="hover:text-cyan-400 transition-colors font-mono text-xs">Developer API Docs</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-wider mb-6">Legal</h3>
              <ul className="space-y-3 text-sm text-slate-400">
                <li><Link to="/legal/privacy/" className="hover:text-cyan-400 transition-colors">Privacy Policy</Link></li>
                <li><Link to="/legal/terms/" className="hover:text-cyan-400 transition-colors">Terms of Service</Link></li>
                <li><Link to="/legal/cookies/" className="hover:text-cyan-400 transition-colors">Cookie Policy</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-base font-bold text-white mb-6">Other websites developed by us</h3>
              <ul className="space-y-4 text-sm text-slate-400">
                <li>
                  <a href="https://livesimulators.com" target="_blank" rel="noopener noreferrer" className="group block hover:bg-slate-800/50 -mx-3 p-3 rounded-lg transition-all">
                    <div className="flex items-center gap-2 font-bold text-slate-200 group-hover:text-cyan-400 mb-1">
                      <Activity className="w-4 h-4 text-cyan-400" />
                      Live Simulators
                      <ExternalLink className="w-3 h-3 opacity-50 group-hover:opacity-100" />
                    </div>
                    <p className="text-xs text-slate-500 group-hover:text-slate-400">Interactive live simulators & engineering dynamics.</p>
                  </a>
                </li>
                <li>
                  <a href="https://designcalculators.co.in" target="_blank" rel="noopener noreferrer" className="group block hover:bg-slate-800/50 -mx-3 p-3 rounded-lg transition-all">
                    <div className="flex items-center gap-2 font-bold text-slate-200 group-hover:text-cyan-400 mb-1">
                      <Calculator className="w-4 h-4" />
                      Design Calculators
                      <ExternalLink className="w-3 h-3 opacity-50 group-hover:opacity-100" />
                    </div>
                    <p className="text-xs text-slate-500 group-hover:text-slate-400">Engineering calculations for design and reliability improvements</p>
                  </a>
                </li>
                <li>
                  <a href="https://electrosafe.netlify.app" target="_blank" rel="noopener noreferrer" className="group block hover:bg-slate-800/50 -mx-3 p-3 rounded-lg transition-all">
                    <div className="flex items-center gap-2 font-bold text-slate-200 group-hover:text-cyan-400 mb-1">
                      <Zap className="w-4 h-4" />
                      ElectroSafe Homes
                      <ExternalLink className="w-3 h-3 opacity-50 group-hover:opacity-100" />
                    </div>
                    <p className="text-xs text-slate-500 group-hover:text-slate-400">Electrical home safety tips & tools.</p>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-12 flex flex-col items-center">
            {/* SEO Keyword Links */}
            <div className="mb-10 text-center text-xs text-slate-500 flex flex-wrap justify-center gap-2 max-w-4xl mx-auto leading-loose items-center">
              <Link to="/solutions/maintenance-optimization/" className="hover:text-cyan-400 transition-colors font-medium">Maintenance Optimization</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/solutions/process-safety-sil/" className="hover:text-cyan-400 transition-colors font-medium">Functional Safety &amp; SIL</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/solutions/manufacturing-oee/" className="hover:text-cyan-400 transition-colors font-medium">Manufacturing OEE</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/solutions/statistical-life-data/" className="hover:text-cyan-400 transition-colors font-medium">Statistical Life Data</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/mtbf/" className="hover:text-cyan-400 transition-colors font-medium">MTBF Calculator</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/mttr/" className="hover:text-cyan-400 transition-colors font-medium">MTTR Calculator</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/weibull/" className="hover:text-cyan-400 transition-colors font-medium">Weibull Analysis Tool</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/fmea/" className="hover:text-cyan-400 transition-colors font-medium">FMEA Template</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/oee/" className="hover:text-cyan-400 transition-colors font-medium">OEE Calculator</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/lcc/" className="hover:text-cyan-400 transition-colors font-medium">Life Cycle Cost Calculator</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/" className="hover:text-cyan-400 transition-colors font-medium">Reliability Engineering Tools</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/pm/" className="hover:text-cyan-400 transition-colors font-medium">Preventive Maintenance Calculator</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/jackknife-diagram/" className="hover:text-cyan-400 transition-colors font-medium">Jackknife Diagram</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/bearing-fault-frequencies/" className="hover:text-cyan-400 transition-colors font-medium">Bearing Fault Frequencies</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/api-510-remaining-life/" className="hover:text-cyan-400 transition-colors font-medium">API 510 Vessel Life</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/pump-affinity-laws/" className="hover:text-cyan-400 transition-colors font-medium">Pump Affinity Laws</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/iec-61508-hft-sff/" className="hover:text-cyan-400 transition-colors font-medium">IEC 61508 HFT &amp; SFF</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/control-valve-cv/" className="hover:text-cyan-400 transition-colors font-medium">Control Valve Cv</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/tools/mcf-repairable-systems/" className="hover:text-cyan-400 transition-colors font-medium">MCF Fleet Recurrence</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/failure-museum/" className="hover:text-cyan-400 transition-colors font-medium">Failure Museum</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/benchmarks/" className="hover:text-cyan-400 transition-colors font-medium">Industry Benchmarks</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/events/" className="hover:text-cyan-400 transition-colors font-medium">Reliability Events</Link> <span className="text-slate-700 px-1">·</span>
              <Link to="/api/docs/" className="hover:text-cyan-400 transition-colors font-medium">Developer API</Link>
            </div>

            {/* Disclaimer Box */}
            <div className="w-full max-w-4xl bg-slate-800/50 rounded-xl p-6 border border-slate-700/50 backdrop-blur-sm mb-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 text-center sm:text-left">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5 hidden sm:block" />
                <p className="text-sm text-slate-300 leading-relaxed">
                  <span className="font-bold text-amber-500 uppercase tracking-wide mr-2">Disclaimer:</span>
                  These tools are for estimation and educational purposes. <strong className="text-white">Do not use for safety-critical life-support system validation without independent verification by a certified Professional Engineer.</strong>{' '}
                  <span className="text-slate-400">
                    ReliabilityTools.co.in is an independent platform and is not affiliated with, sponsored by, endorsed by, or certified by IEC, IEEE, ISO, API, ASME, SAE, AIAG, VDA, ASQ, SMRP, or any other standards organization; standard designations are referenced solely to identify published engineering methodologies.
                  </span>
                </p>
              </div>
            </div>

            {/* Copyright */}
            <div className="text-center">
              <p className="text-sm text-slate-400">
                &copy; {new Date().getFullYear()} Reliability Tools. Created by: <a href={AUTHOR_LINKEDIN} target="_blank" rel="noopener noreferrer" className="text-white hover:text-cyan-400 font-medium underline decoration-cyan-500/50 transition-colors inline-flex items-center gap-1">{AUTHOR_NAME} <Linkedin className="w-3.5 h-3.5 inline text-cyan-400" /></a>. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
      <BackToTop />

    </div>
  );
};

export default Layout;