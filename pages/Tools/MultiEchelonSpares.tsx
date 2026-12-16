import React, { useState, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { Layers, Zap } from 'lucide-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import RelatedTools from '../../components/RelatedTools';
import { useTheme } from '../../context/ThemeContext';
import { useShareableState } from '../../hooks/useShareableState';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

function poissonTail(mu: number, s: number): { fillRate: number; ebo: number } {
  let cdf = 0;
  let term = Math.exp(-mu);
  let ebo = 0;
  // EBO(s) = sum_{x=s+1}^{\infty} (x - s) P(X=x) = mu * (1 - CDF(s-1)) - s * (1 - CDF(s))
  let cdfPrev = 0;
  for (let k = 0; k <= s; k++) {
    if (k === s) cdfPrev = cdf;
    cdf += term;
    term *= mu / (k + 1);
  }
  ebo = Math.max(0, mu * (1 - (s > 0 ? cdfPrev : 0)) - s * (1 - cdf));
  return { fillRate: cdf * 100, ebo };
}

const MultiEchelonSpares: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [meState, setMeState, shareUrl] = useShareableState({
    fleetSize: '12', mtbfHours: '15000', repairTurnaroundDays: '30', siteTransitDays: '4', depotStock: '2', siteStock: '1'
  });
  const { fleetSize, mtbfHours, repairTurnaroundDays, siteTransitDays, depotStock, siteStock } = meState;
  const setFleetSize = (v: string) => setMeState(s => ({ ...s, fleetSize: v }));
  const setMtbfHours = (v: string) => setMeState(s => ({ ...s, mtbfHours: v }));
  const setRepairTurnaroundDays = (v: string) => setMeState(s => ({ ...s, repairTurnaroundDays: v }));
  const setSiteTransitDays = (v: string) => setMeState(s => ({ ...s, siteTransitDays: v }));
  const setDepotStock = (v: string) => setMeState(s => ({ ...s, depotStock: v }));
  const setSiteStock = (v: string) => setMeState(s => ({ ...s, siteStock: v }));

  const res = useMemo(() => {
    const m = Math.max(1, parseFloat(fleetSize) || 12);
    const mtbf = Math.max(100, parseFloat(mtbfHours) || 15000);
    const repHours = Math.max(1, parseFloat(repairTurnaroundDays) || 30) * 24;
    const transitHours = Math.max(0, parseFloat(siteTransitDays) || 4) * 24;
    const sDepot = Math.max(0, parseInt(depotStock, 10) || 0);
    const sSite = Math.max(0, parseInt(siteStock, 10) || 0);

    const demandRate = m / mtbf; // failures/hr
    const depotPipeline = demandRate * repHours;
    const depotMetrics = poissonTail(depotPipeline, sDepot);
    const effectiveSitePipeline = demandRate * transitHours + depotMetrics.ebo;
    const siteMetrics = poissonTail(effectiveSitePipeline, sSite);

    const curve: Array<[number, number]> = [];
    for (let s = 0; s <= 6; s++) {
      const mSite = poissonTail(effectiveSitePipeline, s);
      curve.push([s, Number(mSite.fillRate.toFixed(1))]);
    }

    return { demandRate, depotPipeline, effectiveSitePipeline, depotEbo: depotMetrics.ebo, siteFill: siteMetrics.fillRate, siteEbo: siteMetrics.ebo, curve };
  }, [fleetSize, mtbfHours, repairTurnaroundDays, siteTransitDays, depotStock, siteStock]);

  const ToolComponent = (
    <div ref={toolRef} className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-3 bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => { setFleetSize('12'); setMtbfHours('15000'); setRepairTurnaroundDays('30'); setSiteTransitDays('4'); setDepotStock('2'); setSiteStock('1'); }} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500 flex items-center gap-1"><Zap className="w-3 h-3 text-cyan-500" /> Pump Mech Seals</button>
          <button type="button" onClick={() => { setFleetSize('6'); setMtbfHours('22000'); setRepairTurnaroundDays('45'); setSiteTransitDays('7'); setDepotStock('1'); setSiteStock('1'); }} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500">Turbine Controls</button>
        </div>
        <div><label className="font-bold text-slate-500 block mb-1">Installed Fleet Units</label><input type="number" min="1" value={fleetSize} onChange={e => setFleetSize(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        <div><label className="font-bold text-slate-500 block mb-1">Unit MTBF (Hours)</label><input type="number" min="100" value={mtbfHours} onChange={e => setMtbfHours(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        <div><label className="font-bold text-slate-500 block mb-1">Depot Repair TAT (Days)</label><input type="number" min="1" value={repairTurnaroundDays} onChange={e => setRepairTurnaroundDays(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        <div><label className="font-bold text-slate-500 block mb-1">Depot-to-Site Transit (Days)</label><input type="number" min="0" value={siteTransitDays} onChange={e => setSiteTransitDays(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
          <div><label className="font-bold text-cyan-600 block mb-1">Central Depot Spares</label><input type="number" min="0" value={depotStock} onChange={e => setDepotStock(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-cyan-600 block mb-1">Site Store Spares</label><input type="number" min="0" value={siteStock} onChange={e => setSiteStock(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        </div>
        <BlockMath math="\mu_{\text{site}} = \lambda \cdot T_{\text{transit}} + \text{EBO}_{\text{depot}}(s_0)" />
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">Site Fill Rate</div>
            <div className={`text-3xl font-black font-mono mt-1 ${res.siteFill >= 95 ? 'text-emerald-500' : 'text-amber-500'}`}>{res.siteFill.toFixed(1)}%</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">Expected Backorders</div>
            <div className="text-3xl font-black font-mono text-cyan-600 dark:text-cyan-400 mt-1">{res.siteEbo.toFixed(3)}</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">Depot Pipeline (μ₀)</div>
            <div className="text-3xl font-black font-mono text-slate-900 dark:text-white mt-1">{res.depotPipeline.toFixed(2)}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 h-64">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-600" /> Site Fill Rate vs. Site Pool Size (METRIC Model)
          </div>
          <ReactECharts
            option={{
              animation: false,
              grid: { left: '12%', right: '5%', top: '12%', bottom: '20%' },
              tooltip: { trigger: 'axis' },
              xAxis: { type: 'category', name: 'Site Spares', nameLocation: 'middle', nameGap: 24, data: res.curve.map(c => c[0]), axisLabel: { color: '#94a3b8' } },
              yAxis: { type: 'value', name: 'Fill Rate (%)', max: 100, axisLabel: { color: '#94a3b8' }, splitLine: { lineStyle: { color: theme === 'dark' ? '#334155' : '#e2e8f0', type: 'dashed' } } },
              series: [{ type: 'bar', data: res.curve.map(c => c[1]), itemStyle: { color: '#06b6d4', borderRadius: [4, 4, 0, 0] } }]
            }}
            style={{ height: 'calc(100% - 24px)', width: '100%' }}
            opts={{ renderer: 'svg' }}
          />
        </div>

        <ShareAndExport
          toolName="Multi-Echelon METRIC Spare Parts Calculator"
          shareUrl={shareUrl}
          chartRef={toolRef}
          resultSummary={`Site Fill=${res.siteFill.toFixed(1)}% | EBO=${res.siteEbo.toFixed(3)}`}
          exportData={[
            { Parameter: 'Depot Spares', Value: depotStock },
            { Parameter: 'Site Spares', Value: siteStock },
            { Parameter: 'Site Fill Rate (%)', Value: res.siteFill.toFixed(2) },
            { Parameter: 'Expected Backorders (EBO)', Value: res.siteEbo.toFixed(4) },
          ]}
        />
        <CalculationProofDrawer
          title="Sherbrooke METRIC & Palm's Theorem Audit"
          standard="Sherbrooke METRIC / ISO 14224"
          standardClause="Two-Echelon Repairable Pool"
          steps={[
            {
              name: 'Pipeline Demand & Expected Backorders',
              formula: '\\mu_0 = \\lambda T_{\\text{repair}},\\quad \\mu_{\\text{site}} = \\lambda T_{\\text{transit}} + \\text{EBO}(s_0)',
              substitution: `\\mu_0 = ${res.depotPipeline.toFixed(2)},\\; \\mu_{\\text{site}} = ${res.effectiveSitePipeline.toFixed(2)}`,
              result: `\\text{Fill} = ${res.siteFill.toFixed(2)}\\%,\\; \\text{EBO} = ${res.siteEbo.toFixed(3)}`
            }
          ]}
        />
      </div>
    </div>
  );

  return (
    <ToolContentLayout
      title="Multi-Echelon Spare Parts (METRIC) Calculator"
      description="Optimize two-echelon repairable rotable spare pools across Central Depot and Site Stores using Sherbrooke METRIC and Palm's Theorem."
      toolComponent={ToolComponent}
      content={<RelatedTools currentToolId="multi-echelon-spares" />}
      faqs={[
        { question: 'What is Palm’s Theorem in spare parts modeling?', answer: 'Palm’s Theorem states that if failures arrive as a Poisson process and repair times are independent, the steady-state number of units in repair follows a Poisson distribution with mean equal to failure rate × mean repair time.' },
        { question: 'How does METRIC handle central depot delays?', answer: 'Central depot Expected Backorders (EBO) add directly to the local site pipeline, accurately reflecting how central stockouts delay site replenishment.' }
      ]}
      canonicalUrl="https://reliabilitytools.co.in/tools/multi-echelon-spares/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Multi-Echelon METRIC Spares Calculator', applicationCategory: 'UtilitiesApplication' }}
    />
  );
};

export default MultiEchelonSpares;
