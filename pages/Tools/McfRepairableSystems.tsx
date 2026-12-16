import React, { useState, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { TrendingUp, Zap } from 'lucide-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import BulkPasteButton from '../../components/BulkPasteButton';
import RelatedTools from '../../components/RelatedTools';
import { useTheme } from '../../context/ThemeContext';
import { useShareableState } from '../../hooks/useShareableState';
import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';

const FLEET_PRESETS: Record<string, string> = {
  '3-Truck Fleet (Wear-Out)': 'T1,120,F\nT1,260,F\nT1,410,F\nT1,520,F\nT1,600,C\nT2,180,F\nT2,340,F\nT2,490,F\nT2,550,C\nT3,220,F\nT3,390,F\nT3,580,C',
  'Improving Pump Fleet': 'P1,50,F\nP1,190,F\nP1,480,F\nP1,900,C\nP2,70,F\nP2,310,F\nP2,850,C\nP3,110,F\nP3,420,F\nP3,920,C',
};

interface McfPoint {
  time: number;
  atRisk: number;
  failuresAtT: number;
  mcf: number;
  stdErr: number;
}

const McfRepairableSystems: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [mcfState, setMcfState, shareUrl] = useShareableState({ rawInput: FLEET_PRESETS['3-Truck Fleet (Wear-Out)'] });
  const { rawInput } = mcfState;
  const setRawInput = (v: string) => setMcfState({ rawInput: v });

  const mcfResult = useMemo(() => {
    const lines = rawInput.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const events: Array<{ unit: string; time: number; type: 'F' | 'C' }> = [];
    for (const line of lines) {
      const parts = line.split(/[,\t]+/).map(s => s.trim());
      if (parts.length < 2) continue;
      const unit = parts[0];
      const time = parseFloat(parts[1]);
      const type = (parts[2] || 'F').toUpperCase().startsWith('C') ? 'C' : 'F';
      if (unit && Number.isFinite(time) && time > 0) events.push({ unit, time, type });
    }

    // Determine censoring / end-of-observation time for each unit
    const unitEnd = new Map<string, number>();
    for (const ev of events) {
      const prev = unitEnd.get(ev.unit) || 0;
      if (ev.time > prev) unitEnd.set(ev.unit, ev.time);
    }

    const failureTimes = Array.from(new Set(events.filter(e => e.type === 'F').map(e => e.time))).sort((a, b) => a - b);
    let cumMcf = 0;
    let cumVar = 0;
    const points: McfPoint[] = [];

    for (const t of failureTimes) {
      let atRisk = 0;
      unitEnd.forEach(endT => {
        if (endT >= t) atRisk++;
      });
      const failuresAtT = events.filter(e => e.type === 'F' && e.time === t).length;
      if (atRisk > 0) {
        const dM = failuresAtT / atRisk;
        cumMcf += dM;
        cumVar += failuresAtT / (atRisk * atRisk);
        points.push({ time: t, atRisk, failuresAtT, mcf: cumMcf, stdErr: Math.sqrt(cumVar) });
      }
    }

    const totalFailures = events.filter(e => e.type === 'F').length;
    const totalUnits = unitEnd.size;
    return { points, totalFailures, totalUnits, finalMcf: cumMcf };
  }, [rawInput]);

  const chartOption = useMemo(() => {
    const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';
    return {
      animation: false,
      grid: { left: '12%', right: '5%', top: '12%', bottom: '20%' },
      tooltip: {
        trigger: 'axis',
        formatter: (p: any) => `Age: ${p[0].value[0]}<br/>MCF M(t): ${Number(p[0].value[1]).toFixed(3)} failures/unit`,
      },
      xAxis: { type: 'value', name: 'Cumulative Asset Age (t)', nameLocation: 'middle', nameGap: 24, axisLabel: { color: axisColor } },
      yAxis: { type: 'value', name: 'Mean Cumulative Failures M(t)', axisLabel: { color: axisColor }, splitLine: { lineStyle: { color: theme === 'dark' ? '#334155' : '#e2e8f0', type: 'dashed' } } },
      series: [{
        type: 'line',
        step: 'end',
        data: mcfResult.points.map(pt => [pt.time, Number(pt.mcf.toFixed(4))]),
        lineStyle: { width: 3, color: '#06b6d4' },
        itemStyle: { color: '#06b6d4' },
        areaStyle: { color: 'rgba(6,182,212,0.1)' },
      }],
    };
  }, [mcfResult, theme]);

  const ToolComponent = (
    <div ref={toolRef} className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-4 bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" /> Fleet Log (Unit, Age, F/C)
          </span>
          <BulkPasteButton
            label="Paste"
            hint="Paste 3 columns: Unit ID, Cumulative Age, Status (F=Failure, C=Censored)."
            placeholder={"T1\t120\tF\nT1\t260\tF\nT1\t600\tC"}
            onImport={(rows) => {
              setRawInput(rows.map(r => `${r[0]},${r[1]},${r[2] || 'F'}`).join('\n'));
            }}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {Object.entries(FLEET_PRESETS).map(([name, data]) => (
            <button key={name} type="button" onClick={() => setRawInput(data)} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500">
              {name}
            </button>
          ))}
        </div>

        <textarea
          rows={12}
          value={rawInput}
          onChange={e => setRawInput(e.target.value)}
          className="w-full p-3 text-xs font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-cyan-500"
          placeholder="UnitID, Age, F or C"
        />
        <p className="text-[11px] text-slate-500">Format: <code>UnitID, CumulativeAge, F</code> (Failure) or <code>C</code> (End of observation).</p>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="text-[10px] font-bold uppercase text-slate-400">Fleet Units</div>
            <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">{mcfResult.totalUnits}</div>
            <div className="text-[11px] text-slate-500">Repairable systems</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="text-[10px] font-bold uppercase text-slate-400">Total Recurrences</div>
            <div className="text-3xl font-black text-cyan-600 dark:text-cyan-400 mt-1">{mcfResult.totalFailures}</div>
            <div className="text-[11px] text-slate-500">Observed failures</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="text-[10px] font-bold uppercase text-slate-400">Cumulative MCF M(t_max)</div>
            <div className="text-3xl font-black text-purple-600 dark:text-purple-400 mt-1">{mcfResult.finalMcf.toFixed(3)}</div>
            <div className="text-[11px] text-slate-500">Mean failures per unit</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm h-72">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-600" /> Nelson-Aalen Mean Cumulative Function M(t)
          </div>
          <ReactECharts option={chartOption} style={{ height: 'calc(100% - 24px)', width: '100%' }} opts={{ renderer: 'svg' }} />
        </div>

        <ShareAndExport
          toolName="Mean Cumulative Function (MCF) Calculator"
          shareUrl={shareUrl}
          chartRef={toolRef}
          resultSummary={`${mcfResult.totalUnits} units | Final MCF = ${mcfResult.finalMcf.toFixed(3)}`}
          exportData={mcfResult.points.map(pt => ({
            Age_t: pt.time,
            Units_At_Risk: pt.atRisk,
            Failures: pt.failuresAtT,
            MCF_M_t: pt.mcf.toFixed(4),
            Std_Error: pt.stdErr.toFixed(4),
          }))}
        />
        <CalculationProofDrawer
          title="Nelson-Aalen Mean Cumulative Function (MCF) Audit"
          standard="Nelson (2003) / IEC 60300-3-5"
          standardClause="Non-Parametric Repairable Fleet Recurrence"
          steps={[
            {
              name: 'Nelson-Aalen Cumulative Estimator',
              formula: '\\hat{M}(t) = \\sum_{t_i \\le t} \\frac{d_i}{n(t_i)}',
              substitution: `\\text{Units} = ${mcfResult.totalUnits},\\; \\text{Total Failures} = ${mcfResult.totalFailures}`,
              result: `\\hat{M}(t_{\\max}) = ${mcfResult.finalMcf.toFixed(4)}\\text{ failures/unit}`
            }
          ]}
        />
      </div>
    </div>
  );

  const Content = (
    <div className="space-y-6 mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
      <h2 id="overview" className="text-2xl font-extrabold text-slate-900 dark:text-white">
        Mean Cumulative Function (MCF) for Repairable Systems
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Standard Weibull life analysis assumes independent and identically distributed (IID) times between failures. For repairable fleets where systems age over multiple repairs, Nelson&apos;s non-parametric Mean Cumulative Function (<InlineMath math="M(t)" />) reveals whether the fleet recurrence rate (slope) is improving (concave down) or deteriorating (concave up).
      </p>
      <BlockMath math="\hat{M}(t) = \sum_{t_i \le t} \frac{d_i}{n(t_i)}, \qquad \widehat{\text{Var}}\big[\hat{M}(t)\big] = \sum_{t_i \le t} \frac{d_i}{n(t_i)^2}" />
    </div>
  );

  const faqs = [
    {
      question: 'When should I use MCF instead of Weibull analysis?',
      answer: 'Use MCF whenever you analyze a fleet of repairable assets with multiple sequential failures per asset over time, because Weibull assumes each repair restores the asset to as-good-as-new condition.'
    },
    {
      question: 'How do I interpret the slope of the MCF curve?',
      answer: 'The slope of M(t) is the Rate of Occurrence of Failures (ROCOF). An upward-curving (convex) MCF signals fleet wear-out; a downward-curving (concave) MCF signals reliability growth.'
    }
  ];

  return (
    <ToolContentLayout
      title="Mean Cumulative Function (MCF) Calculator"
      description="Non-parametric Nelson-Aalen Mean Cumulative Function M(t) for repairable fleets with staggered censoring and ECharts recurrence curves."
      toolComponent={ToolComponent}
      content={<>{Content}<RelatedTools currentToolId="mcf-repairable-systems" /></>}
      faqs={faqs}
      canonicalUrl="https://reliabilitytools.co.in/tools/mcf-repairable-systems/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Mean Cumulative Function MCF Calculator', applicationCategory: 'UtilitiesApplication' }}
    />
  );
};

export default McfRepairableSystems;
