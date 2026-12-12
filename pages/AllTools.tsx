import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Activity, 
  Briefcase, 
  Calculator, 
  ArrowRight, 
  Filter,
  Zap,
  Shield,
  Layers,
  ChevronRight
} from 'lucide-react';
import { TOOLS } from '../constants';
import { IconMap, getThemeClasses } from '../utils/themeHelper';
import SEO from '../components/SEO';

const TOOL_DISCIPLINES: Record<string, 'lifedata' | 'maintenance' | 'safety' | 'quality'> = {
  'weibull': 'lifedata',
  'confidence-interval': 'lifedata',
  'hazard-rate': 'lifedata',
  'rbd': 'lifedata',
  'markov': 'lifedata',
  'growth': 'lifedata',
  'test-planner': 'lifedata',
  'k-out-of-n': 'lifedata',
  'reliability-allocation': 'lifedata',
  'parts-count-mtbf': 'lifedata',
  'mtbf': 'maintenance',
  'availability': 'maintenance',
  'mttr': 'maintenance',
  'spares': 'maintenance',
  'optimal-replacement': 'maintenance',
  'pm': 'maintenance',
  'lcc': 'maintenance',
  'rcm-decision': 'maintenance',
  'pf-interval-optimizer': 'maintenance',
  'eoq': 'maintenance',
  'eafor': 'maintenance',
  'cpm-turnaround': 'maintenance',
  'lubricant-life': 'maintenance',
  'cost-risk': 'maintenance',
  'warranty': 'maintenance',
  'sil-verification': 'safety',
  'lopa': 'safety',
  'fta': 'safety',
  'api-570-remaining-life': 'safety',
  'duval-triangle': 'safety',
  'npsh-cavitation': 'safety',
  'bearing-life': 'safety',
  'vibration-severity': 'safety',
  'gearbox-agma': 'safety',
  'validator': 'safety',
  'fmea-calculator': 'quality',
  'oee': 'quality',
  'pareto': 'quality',
  'spc': 'quality',
  '5-why': 'quality',
  'fishbone': 'quality',
  'downtime-cost': 'quality',
  'assessment': 'quality',
  'converter': 'quality',
  'miners-rule': 'quality',
};

const TOOL_STANDARDS: Record<string, string> = {
  'weibull': 'IEC 61649',
  'confidence-interval': 'IEC 60605',
  'mtbf': 'ISO 14224',
  'availability': 'ISO 14224',
  'sil-verification': 'IEC 61508',
  'lopa': 'IEC 61511',
  'fta': 'IEC 61025',
  'api-570-remaining-life': 'API 570',
  'duval-triangle': 'IEEE C57.104',
  'bearing-life': 'ISO 281',
  'vibration-severity': 'ISO 20816',
  'gearbox-agma': 'AGMA 6013',
  'fmea-calculator': 'AIAG-VDA',
  'rcm-decision': 'SAE JA1011',
  'parts-count-mtbf': 'MIL-HDBK-217F',
  'assessment': 'ISO 55000',
  'eafor': 'IEEE 762',
};

const AllTools: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDiscipline, setActiveDiscipline] = useState<'all' | 'lifedata' | 'maintenance' | 'safety' | 'quality'>('all');
  const [activeStandard, setActiveStandard] = useState<string>('All');

  const disciplines = [
    { id: 'all', label: 'All Disciplines' },
    { id: 'lifedata', label: 'Life Data & Weibull' },
    { id: 'maintenance', label: 'Maintenance & Spares' },
    { id: 'safety', label: 'Safety & Integrity' },
    { id: 'quality', label: 'Manufacturing & Quality' },
  ] as const;

  const standardFilters = ['All', 'IEC 61508', 'ISO 14224', 'API 570', 'AIAG-VDA', 'ISO 281'];

  const filteredTools = useMemo(() => {
    return TOOLS.filter(tool => {
      const q = searchQuery.toLowerCase();
      const std = TOOL_STANDARDS[tool.id] || '';
      const matchesSearch =
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        std.toLowerCase().includes(q);
      const matchesDiscipline =
        activeDiscipline === 'all' || (TOOL_DISCIPLINES[tool.id] || 'quality') === activeDiscipline;
      const matchesStandard =
        activeStandard === 'All' || std.includes(activeStandard);
      return matchesSearch && matchesDiscipline && matchesStandard;
    });
  }, [searchQuery, activeDiscipline, activeStandard]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <SEO 
        title="Reliability Engineering Tools Directory | Free Online Calculators"
        description={`Comprehensive directory of ${TOOLS.length} free reliability engineering tools. MTBF, Weibull, FMEA, OEE, LCC, Duval Triangle, LOPA, API 570, and more for maintenance professionals and students.`}
        keywords="reliability tools directory, engineering calculators, MTBF calculator, Weibull analysis, FMEA tool, OEE calculator, Duval Triangle, LOPA"
      />

      {/* Header Section */}
      <section className="relative pt-12 pb-16 overflow-hidden bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 text-xs font-bold uppercase tracking-wider mb-6">
            <Layers className="w-3 h-3" /> Professional Toolset
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-6 tracking-tight">
            Reliability Engineering <span className="text-cyan-600 dark:text-cyan-400">Directory</span>
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10">
            Access {TOOLS.length} professional-grade calculators for industrial maintenance, asset management, and statistical failure analysis.
          </p>

          {/* Search and Filter Bar */}
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="text"
                placeholder="Search tools, equations, or standards (e.g., IEC 61508, Weibull, API 570, AIAG-VDA)..."
                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {disciplines.map(d => (
                <button
                  key={d.id}
                  onClick={() => setActiveDiscipline(d.id)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors border ${
                    activeDiscipline === d.id
                      ? 'bg-cyan-600 text-white border-cyan-600 shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-cyan-500/50'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">Standard:</span>
              {standardFilters.map(std => (
                <button
                  key={std}
                  onClick={() => setActiveStandard(std)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold transition-colors border ${
                    activeStandard === std
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-cyan-500/50'
                  }`}
                >
                  {std}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tools List */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Filter className="w-5 h-5 text-cyan-600" /> 
            {disciplines.find(d => d.id === activeDiscipline)?.label || 'All Calculators'}
            <span className="ml-2 text-sm font-mono font-normal text-slate-500 tabular-nums">({filteredTools.length} tools)</span>
          </h2>
        </div>

        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTools.map((tool) => {
              let IconComponent = tool.iconName && IconMap[tool.iconName] ? IconMap[tool.iconName] : null;
              if (!IconComponent) {
                IconComponent = tool.category === 'Analysis' ? Activity :
                                tool.category === 'Planning' ? Briefcase : Calculator;
              }
              const theme = getThemeClasses(tool.colorTheme, tool.category);

              return (
                <Link
                  key={tool.id}
                  to={tool.path}
                  className="group card-precision flex flex-col p-5 bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700/60 shadow-sm hover:shadow-md hover:border-cyan-500/60 relative overflow-hidden"
                >
                  {/* Category & Standard Badge */}
                  <div className="flex justify-between items-start mb-4">
                    <div className={`p-2.5 rounded-xl ${theme.icon} transition-colors`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {TOOL_STANDARDS[tool.id] && (
                        <span className="text-[10px] font-mono font-semibold text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800/60 px-2 py-0.5 rounded">
                          {TOOL_STANDARDS[tool.id]}
                        </span>
                      )}
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/50 px-2 py-0.5 rounded">
                        {tool.category}
                      </span>
                    </div>
                  </div>

                  <h3 className={`text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors`}>
                    {tool.name}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 flex-grow leading-relaxed">
                    {tool.description}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700/50">
                    <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">Launch Tool</span>
                    <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-cyan-600 group-hover:text-white transition-all">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Subtle Background Glow */}
                  <div className={`absolute -right-8 -bottom-8 w-24 h-24 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-cyan-500`}></div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No tools found matching your search</h3>
            <p className="text-slate-500">Try adjusting your filters or search terms.</p>
            <button 
              onClick={() => {setSearchQuery(''); setActiveDiscipline('all'); setActiveStandard('All');}}
              className="mt-6 text-cyan-600 dark:text-cyan-400 font-bold hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </section>

      {/* Featured Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="bg-gradient-to-r from-cyan-600 to-blue-700 rounded-[32px] p-8 md:p-12 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 p-12 opacity-10">
            <Zap className="w-64 h-64" />
          </div>
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl font-extrabold mb-4 italic">Need a Custom Tool?</h2>
            <p className="text-cyan-100 text-lg mb-8 leading-relaxed">
              We are constantly expanding our library. If you need a specific reliability calculator or engineering template, let us know and we'll build it for you.
            </p>
            <Link 
              to="/contact/" 
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-cyan-900 font-bold rounded-2xl hover:bg-cyan-50 transition-colors shadow-lg"
            >
              Request a Calculator <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AllTools;
