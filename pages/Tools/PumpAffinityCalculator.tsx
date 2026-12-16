import React, { useState, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { Activity, Zap } from 'lucide-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import RelatedTools from '../../components/RelatedTools';
import { useTheme } from '../../context/ThemeContext';
import { useShareableState } from '../../hooks/useShareableState';
import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';

const PUMP_PRESETS = [
  { name: 'VFD Speed Trim (1750 → 1450 RPM)', q1: '120', h1: '65', p1: '32', n1: '1750', n2: '1450', d1: '250', d2: '250', bepQ: '125' },
  { name: 'Impeller Trim (280 → 252 mm)', q1: '200', h1: '80', p1: '60', n1: '1480', n2: '1480', d1: '280', d2: '252', bepQ: '190' },
];

const PumpAffinityCalculator: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [paState, setPaState, shareUrl] = useShareableState({
    q1: '120', h1: '65', p1: '32', n1: '1750', n2: '1450', d1: '250', d2: '250', bepQ: '125'
  });
  const { q1, h1, p1, n1, n2, d1, d2, bepQ } = paState;
  const setQ1 = (v: string) => setPaState(s => ({ ...s, q1: v }));
  const setH1 = (v: string) => setPaState(s => ({ ...s, h1: v }));
  const setP1 = (v: string) => setPaState(s => ({ ...s, p1: v }));
  const setN1 = (v: string) => setPaState(s => ({ ...s, n1: v }));
  const setN2 = (v: string) => setPaState(s => ({ ...s, n2: v }));
  const setD1 = (v: string) => setPaState(s => ({ ...s, d1: v }));
  const setD2 = (v: string) => setPaState(s => ({ ...s, d2: v }));
  const setBepQ = (v: string) => setPaState(s => ({ ...s, bepQ: v }));

  const res = useMemo(() => {
    const q = Math.max(0.1, parseFloat(q1) || 120);
    const h = Math.max(0.1, parseFloat(h1) || 65);
    const p = Math.max(0.1, parseFloat(p1) || 32);
    const rpm1 = Math.max(1, parseFloat(n1) || 1750);
    const rpm2 = Math.max(1, parseFloat(n2) || 1450);
    const dia1 = Math.max(1, parseFloat(d1) || 250);
    const dia2 = Math.max(1, parseFloat(d2) || 250);
    const bepBase = Math.max(1, parseFloat(bepQ) || 125);

    const kN = rpm2 / rpm1;
    const kD = dia2 / dia1;

    const q2 = q * kN * kD;
    const h2 = h * Math.pow(kN, 2) * Math.pow(kD, 2);
    const p2 = p * Math.pow(kN, 3) * Math.pow(kD, 3);
    const bep2 = bepBase * kN * kD;
    const pctBep = (q2 / bep2) * 100;
    const inPor = pctBep >= 70 && pctBep <= 120;

    return { q2, h2, p2, kN, kD, pctBep, inPor, powerSavedPct: (1 - p2 / p) * 100 };
  }, [q1, h1, p1, n1, n2, d1, d2, bepQ]);

  const chartOption = useMemo(() => {
    const qBase = Math.max(1, parseFloat(q1) || 120);
    const hBase = Math.max(1, parseFloat(h1) || 65);
    const c1: [number, number][] = [];
    const c2: [number, number][] = [];
    for (let f = 0; f <= 1.4; f += 0.1) {
      const qPt = qBase * f;
      const hPt = hBase * (1.25 - 0.25 * f * f);
      c1.push([Number(qPt.toFixed(1)), Number(hPt.toFixed(1))]);
      c2.push([Number((qPt * res.kN * res.kD).toFixed(1)), Number((hPt * res.kN * res.kN * res.kD * res.kD).toFixed(1))]);
    }
    return {
      animation: false,
      grid: { left: '10%', right: '5%', top: '14%', bottom: '20%' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['Original H-Q', 'Modified H-Q'], textStyle: { color: '#94a3b8', fontSize: 11 }, top: 0 },
      xAxis: { type: 'value', name: 'Flow Q (m³/h)', nameLocation: 'middle', nameGap: 24, axisLabel: { color: '#94a3b8' } },
      yAxis: { type: 'value', name: 'Head H (m)', axisLabel: { color: '#94a3b8' }, splitLine: { lineStyle: { color: theme === 'dark' ? '#334155' : '#e2e8f0', type: 'dashed' } } },
      series: [
        { name: 'Original H-Q', type: 'line', showSymbol: false, data: c1, lineStyle: { width: 2, color: '#94a3b8', type: 'dashed' } },
        { name: 'Modified H-Q', type: 'line', showSymbol: false, data: c2, lineStyle: { width: 3, color: '#06b6d4' } },
      ],
    };
  }, [q1, h1, res.kN, res.kD, theme]);

  const ToolComponent = (
    <div ref={toolRef} className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-4 bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="text-xs font-black uppercase text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5" /> Pump Presets
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PUMP_PRESETS.map(p => (
            <button key={p.name} type="button" onClick={() => { setQ1(p.q1); setH1(p.h1); setP1(p.p1); setN1(p.n1); setN2(p.n2); setD1(p.d1); setD2(p.d2); setBepQ(p.bepQ); }} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500">
              {p.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div><label className="font-bold text-slate-500 block mb-1">Initial Flow Q1 (m³/h)</label><input type="number" value={q1} onChange={e => setQ1(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Initial Head H1 (m)</label><input type="number" value={h1} onChange={e => setH1(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Initial Power P1 (kW)</label><input type="number" value={p1} onChange={e => setP1(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">BEP Flow Q_BEP (m³/h)</label><input type="number" value={bepQ} onChange={e => setBepQ(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Speed N1 (RPM)</label><input type="number" value={n1} onChange={e => setN1(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-cyan-600 block mb-1">New Speed N2 (RPM)</label><input type="number" value={n2} onChange={e => setN2(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Impeller D1 (mm)</label><input type="number" value={d1} onChange={e => setD1(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-cyan-600 block mb-1">New Dia D2 (mm)</label><input type="number" value={d2} onChange={e => setD2(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="grid sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">New Flow Q2</div>
            <div className="text-2xl font-black font-mono text-cyan-600 dark:text-cyan-400 mt-1">{res.q2.toFixed(1)} m³/h</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">New Head H2</div>
            <div className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1">{res.h2.toFixed(1)} m</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">New Power P2</div>
            <div className="text-2xl font-black font-mono text-emerald-500 mt-1">{res.p2.toFixed(1)} kW</div>
            <div className="text-[10px] text-slate-500">{res.powerSavedPct >= 0 ? `-${res.powerSavedPct.toFixed(1)}% power` : `+${Math.abs(res.powerSavedPct).toFixed(1)}% power`}</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">BEP Operating %</div>
            <div className={`text-2xl font-black font-mono mt-1 ${res.inPor ? 'text-emerald-500' : 'text-amber-500'}`}>{res.pctBep.toFixed(0)}%</div>
            <div className="text-[10px] text-slate-500">{res.inPor ? 'Within HI POR (70-120%)' : 'Outside POR!'}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 h-72">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-600" /> Scaled Pump H-Q Performance Curve
          </div>
          <ReactECharts option={chartOption} style={{ height: 'calc(100% - 24px)', width: '100%' }} opts={{ renderer: 'svg' }} />
        </div>

        <ShareAndExport
          toolName="Pump Affinity Laws & BEP Calculator"
          shareUrl={shareUrl}
          chartRef={toolRef}
          resultSummary={`Q2=${res.q2.toFixed(1)} m3/h | H2=${res.h2.toFixed(1)} m | P2=${res.p2.toFixed(1)} kW`}
          exportData={[
            { Parameter: 'New Flow Q2 (m3/h)', Value: res.q2.toFixed(2) },
            { Parameter: 'New Head H2 (m)', Value: res.h2.toFixed(2) },
            { Parameter: 'New Power P2 (kW)', Value: res.p2.toFixed(2) },
            { Parameter: 'BEP %', Value: res.pctBep.toFixed(1) + '%' },
          ]}
        />
        <CalculationProofDrawer
          title="Hydraulic Institute Pump Affinity Laws Audit"
          standard="HI 9.6.3 / ISO 9906"
          standardClause="Speed & Impeller Diameter Scaling"
          steps={[
            {
              name: 'Flow, Head & Cubic Power Scaling',
              formula: '\\frac{Q_2}{Q_1} = \\frac{N_2 D_2}{N_1 D_1},\\quad \\frac{H_2}{H_1} = \\left(\\frac{N_2 D_2}{N_1 D_1}\\right)^2,\\quad \\frac{P_2}{P_1} = \\left(\\frac{N_2 D_2}{N_1 D_1}\\right)^3',
              substitution: `k = \\frac{${n2} \\cdot ${d2}}{${n1} \\cdot ${d1}} = ${(res.kN * res.kD).toFixed(3)}`,
              result: `Q_2=${res.q2.toFixed(1)},\\; H_2=${res.h2.toFixed(1)},\\; P_2=${res.p2.toFixed(1)}\\text{ kW}`
            }
          ]}
        />
      </div>
    </div>
  );

  const Content = (
    <div className="space-y-6 mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
      <h2 id="overview" className="text-2xl font-extrabold text-slate-900 dark:text-white">
        Centrifugal Pump Affinity Laws &amp; BEP Reliability (HI 9.6.3)
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Operating a centrifugal pump far from its Best Efficiency Point (<InlineMath math="\text{BEP}" />) induces radial shaft deflection, mechanical seal failure, and suction recirculation. Per Hydraulic Institute HI 9.6.3, the Preferred Operating Region (POR) is 70%–120% of BEP flow.
      </p>
      <BlockMath math="P_2 = P_1 \left(\frac{N_2}{N_1}\right)^3 \left(\frac{D_2}{D_1}\right)^3" />
    </div>
  );

  return (
    <ToolContentLayout
      title="Centrifugal Pump Affinity Laws & BEP Checker"
      description="Calculate centrifugal pump flow, head, and cubic power changes across VFD speed or impeller trims with HI 9.6.3 BEP operating region check."
      toolComponent={ToolComponent}
      content={<>{Content}<RelatedTools currentToolId="pump-affinity-laws" /></>}
      faqs={[
        { question: 'Why does reducing pump speed by 20% save nearly 50% power?', answer: 'Because brake horsepower scales with the cube of speed (0.8³ = 0.512), a 20% VFD speed reduction cuts hydraulic power demand by ~48.8%.' },
        { question: 'What is the Preferred Operating Region (POR)?', answer: 'Hydraulic Institute HI 9.6.3 defines 70% to 120% of BEP flow as the Preferred Operating Region for maximum seal and bearing life.' }
      ]}
      canonicalUrl="https://reliabilitytools.co.in/tools/pump-affinity-laws/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Pump Affinity Laws Calculator', applicationCategory: 'UtilitiesApplication' }}
    />
  );
};

export default PumpAffinityCalculator;
