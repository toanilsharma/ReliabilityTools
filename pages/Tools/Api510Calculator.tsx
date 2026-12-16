import React, { useState, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { ShieldAlert, Zap } from 'lucide-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import RelatedTools from '../../components/RelatedTools';
import { useTheme } from '../../context/ThemeContext';
import { useShareableState } from '../../hooks/useShareableState';
import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';

const VESSEL_PRESETS = [
  { name: 'Separator Drum (SA-516-70)', tag: 'V-101 Separator', p: '1.8', r: '900', s: '138', e: '0.85', tInit: '18.0', tPrev: '16.5', tAct: '15.2', yInit: '2012', yPrev: '2019', yCurr: '2025' },
  { name: 'Amine Absorber Tower', tag: 'C-202 Absorber', p: '4.2', r: '1100', s: '138', e: '1.0', tInit: '38.0', tPrev: '36.2', tAct: '34.8', yInit: '2010', yPrev: '2020', yCurr: '2025' },
];

const Api510Calculator: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [vState, setVState, shareUrl] = useShareableState({
    vesselTag: 'V-101 Separator', geometry: 'cylindrical' as 'cylindrical' | 'hemispherical',
    designPressureMpa: '1.8', insideRadiusMm: '900', allowStressMpa: '138', jointEff: '0.85',
    tInitial: '18.0', tPrev: '16.5', tActual: '15.2', yInit: '2012', yPrev: '2019', yCurr: '2025'
  });
  const { vesselTag, geometry, designPressureMpa, insideRadiusMm, allowStressMpa, jointEff, tInitial, tPrev, tActual, yInit, yPrev, yCurr } = vState;
  const setVesselTag = (v: string) => setVState(s => ({ ...s, vesselTag: v }));
  const setGeometry = (v: 'cylindrical' | 'hemispherical') => setVState(s => ({ ...s, geometry: v }));
  const setDesignPressureMpa = (v: string) => setVState(s => ({ ...s, designPressureMpa: v }));
  const setInsideRadiusMm = (v: string) => setVState(s => ({ ...s, insideRadiusMm: v }));
  const setAllowStressMpa = (v: string) => setVState(s => ({ ...s, allowStressMpa: v }));
  const setJointEff = (v: string) => setVState(s => ({ ...s, jointEff: v }));
  const setTInitial = (v: string) => setVState(s => ({ ...s, tInitial: v }));
  const setTPrev = (v: string) => setVState(s => ({ ...s, tPrev: v }));
  const setTActual = (v: string) => setVState(s => ({ ...s, tActual: v }));
  const setYInit = (v: string) => setVState(s => ({ ...s, yInit: v }));
  const setYPrev = (v: string) => setVState(s => ({ ...s, yPrev: v }));
  const setYCurr = (v: string) => setVState(s => ({ ...s, yCurr: v }));

  const calc = useMemo(() => {
    const P = Math.max(0.01, parseFloat(designPressureMpa) || 1.8);
    const R = Math.max(10, parseFloat(insideRadiusMm) || 900);
    const S = Math.max(1, parseFloat(allowStressMpa) || 138);
    const E = Math.min(1, Math.max(0.4, parseFloat(jointEff) || 0.85));

    const tMin = geometry === 'cylindrical'
      ? (P * R) / Math.max(0.1, S * E - 0.6 * P)
      : (P * R) / Math.max(0.1, 2 * S * E - 0.2 * P);

    const ti = parseFloat(tInitial) || 18;
    const tp = parseFloat(tPrev) || 16.5;
    const ta = parseFloat(tActual) || 15.2;
    const yi = parseFloat(yInit) || 2012;
    const yp = parseFloat(yPrev) || 2019;
    const yc = parseFloat(yCurr) || 2025;

    const ltYears = Math.max(0.1, yc - yi);
    const stYears = Math.max(0.1, yc - yp);
    const ltRate = ti > ta ? (ti - ta) / ltYears : 0;
    const stRate = tp > ta ? (tp - ta) / stYears : 0;
    const govRate = Math.max(ltRate, stRate, 0.001);

    const remAllowance = Math.max(0, ta - tMin);
    const remLife = remAllowance / govRate;
    const nextInterval = Math.min(10, Math.max(0.5, remLife / 2));
    const nextDueYear = Math.round(yc + nextInterval);
    const mawpActual = geometry === 'cylindrical'
      ? (S * E * ta) / (R + 0.6 * ta)
      : (2 * S * E * ta) / (R + 0.2 * ta);

    return { tMin, ltRate, stRate, govRate, remAllowance, remLife, nextInterval, nextDueYear, mawpActual, yi, yp, yc, ti, tp, ta };
  }, [geometry, designPressureMpa, insideRadiusMm, allowStressMpa, jointEff, tInitial, tPrev, tActual, yInit, yPrev, yCurr]);

  const chartOption = useMemo(() => {
    const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';
    const projEndYear = Math.ceil(calc.yc + Math.min(35, calc.remLife + 2));
    const projEndThick = Math.max(0, calc.ta - calc.govRate * Math.min(35, calc.remLife + 2));
    return {
      animation: false,
      grid: { left: '10%', right: '5%', top: '12%', bottom: '20%' },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'value', name: 'Year', nameLocation: 'middle', nameGap: 24, min: Math.floor(calc.yi), max: projEndYear, axisLabel: { color: axisColor } },
      yAxis: { type: 'value', name: 'Wall (mm)', min: 0, axisLabel: { color: axisColor }, splitLine: { lineStyle: { color: theme === 'dark' ? '#334155' : '#e2e8f0', type: 'dashed' } } },
      series: [
        {
          name: 'Shell Thickness (mm)',
          type: 'line',
          data: [
            [calc.yi, Number(calc.ti.toFixed(2))],
            [calc.yp, Number(calc.tp.toFixed(2))],
            [calc.yc, Number(calc.ta.toFixed(2))],
            [projEndYear, Number(projEndThick.toFixed(2))],
          ],
          lineStyle: { width: 3, color: '#06b6d4' },
          areaStyle: { color: 'rgba(6,182,212,0.1)' },
        },
        {
          name: 'ASME t_min',
          type: 'line',
          showSymbol: false,
          data: [[calc.yi, Number(calc.tMin.toFixed(2))], [projEndYear, Number(calc.tMin.toFixed(2))]],
          lineStyle: { width: 2, type: 'dashed', color: '#ef4444' },
        },
      ],
    };
  }, [calc, theme]);

  const ToolComponent = (
    <div ref={toolRef} className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-4 bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="space-y-2">
          <div className="text-xs font-black uppercase text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" /> Vessel Presets
          </div>
          <div className="flex flex-wrap gap-1.5">
            {VESSEL_PRESETS.map(v => (
              <button key={v.name} type="button" onClick={() => { setVesselTag(v.tag); setDesignPressureMpa(v.p); setInsideRadiusMm(v.r); setAllowStressMpa(v.s); setJointEff(v.e); setTInitial(v.tInit); setTPrev(v.tPrev); setTActual(v.tAct); setYInit(v.yInit); setYPrev(v.yPrev); setYCurr(v.yCurr); }} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500">
                {v.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-200/60 dark:bg-slate-800 rounded-lg text-xs font-bold">
          <button type="button" onClick={() => setGeometry('cylindrical')} className={`py-1.5 rounded ${geometry === 'cylindrical' ? 'bg-white dark:bg-slate-700 text-cyan-600 shadow-sm' : 'text-slate-500'}`}>Cylindrical Shell</button>
          <button type="button" onClick={() => setGeometry('hemispherical')} className={`py-1.5 rounded ${geometry === 'hemispherical' ? 'bg-white dark:bg-slate-700 text-cyan-600 shadow-sm' : 'text-slate-500'}`}>Hemispherical</button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div><label className="font-bold text-slate-500 block mb-1">Design P (MPa)</label><input type="number" step="0.1" value={designPressureMpa} onChange={e => setDesignPressureMpa(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Inside Radius R (mm)</label><input type="number" value={insideRadiusMm} onChange={e => setInsideRadiusMm(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Allowable S (MPa)</label><input type="number" value={allowStressMpa} onChange={e => setAllowStressMpa(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Joint Eff. (E)</label><input type="number" step="0.05" min="0.4" max="1" value={jointEff} onChange={e => setJointEff(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-200 dark:border-slate-700">
          <div><label className="font-bold text-slate-500 block mb-1">Initial t (mm)</label><input type="number" step="0.1" value={tInitial} onChange={e => setTInitial(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Initial Year</label><input type="number" value={yInit} onChange={e => setYInit(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Previous t (mm)</label><input type="number" step="0.1" value={tPrev} onChange={e => setTPrev(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Prev Year</label><input type="number" value={yPrev} onChange={e => setYPrev(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-cyan-600 block mb-1">Current UT (mm)</label><input type="number" step="0.1" value={tActual} onChange={e => setTActual(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-cyan-600 block mb-1">Current Year</label><input type="number" value={yCurr} onChange={e => setYCurr(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="grid sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="text-[10px] font-bold uppercase text-slate-400">ASME t_min</div>
            <div className="text-2xl font-black font-mono text-cyan-600 dark:text-cyan-400 mt-1">{calc.tMin.toFixed(2)} mm</div>
            <div className="text-[10px] text-slate-500">MAWP: {calc.mawpActual.toFixed(2)} MPa</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="text-[10px] font-bold uppercase text-slate-400">Governing Rate</div>
            <div className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1">{calc.govRate.toFixed(3)}</div>
            <div className="text-[10px] text-slate-500">mm / year</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="text-[10px] font-bold uppercase text-slate-400">Remaining Life</div>
            <div className={`text-2xl font-black font-mono mt-1 ${calc.remLife < 5 ? 'text-rose-500' : 'text-emerald-500'}`}>{calc.remLife.toFixed(1)} yrs</div>
            <div className="text-[10px] text-slate-500">Allowance: {calc.remAllowance.toFixed(2)} mm</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="text-[10px] font-bold uppercase text-slate-400">Next Inspection</div>
            <div className="text-2xl font-black font-mono text-purple-600 dark:text-purple-400 mt-1">Year {calc.nextDueYear}</div>
            <div className="text-[10px] text-slate-500">Interval: {calc.nextInterval.toFixed(1)} yrs</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm h-72">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-cyan-600" /> Pressure Vessel Wall Thickness Decay vs. ASME t_min
          </div>
          <ReactECharts option={chartOption} style={{ height: 'calc(100% - 24px)', width: '100%' }} opts={{ renderer: 'svg' }} />
        </div>

        <ShareAndExport
          toolName="API 510 Pressure Vessel Remaining Life"
          shareUrl={shareUrl}
          chartRef={toolRef}
          resultSummary={`t_min=${calc.tMin.toFixed(2)}mm | RL=${calc.remLife.toFixed(1)} yrs`}
          exportData={[
            { Parameter: 'Vessel Tag', Value: vesselTag },
            { Parameter: 'ASME t_min (mm)', Value: calc.tMin.toFixed(2) },
            { Parameter: 'MAWP at Actual t (MPa)', Value: calc.mawpActual.toFixed(2) },
            { Parameter: 'Governing Corrosion Rate (mm/yr)', Value: calc.govRate.toFixed(4) },
            { Parameter: 'Remaining Life (yrs)', Value: calc.remLife.toFixed(2) },
            { Parameter: 'Next Inspection Year', Value: calc.nextDueYear },
          ]}
        />
        <CalculationProofDrawer
          title="API 510 & ASME Section VIII Div 1 Audit"
          standard="API 510 / ASME BPVC VIII-1 UG-27"
          standardClause="Minimum Thickness, MAWP & Half-Life Rule"
          steps={[
            {
              name: 'Minimum Required Thickness (t_min)',
              formula: geometry === 'cylindrical' ? 't_{\\min} = \\frac{P R}{S E - 0.6 P}' : 't_{\\min} = \\frac{P R}{2 S E - 0.2 P}',
              substitution: `P=${designPressureMpa}\\text{ MPa},\\; R=${insideRadiusMm}\\text{ mm},\\; S=${allowStressMpa}\\text{ MPa},\\; E=${jointEff}`,
              result: `t_{\\min} = ${calc.tMin.toFixed(2)}\\text{ mm}`
            },
            {
              name: 'Remaining Life & API 510 Half-Life Interval',
              formula: 'RL = \\frac{t_{actual} - t_{\\min}}{CR_{gov}}, \\quad I_{next} = \\min\\left(\\frac{RL}{2},\\; 10\\text{ yrs}\\right)',
              substitution: `RL = \\frac{${calc.ta} - ${calc.tMin.toFixed(2)}}{${calc.govRate.toFixed(3)}}`,
              result: `RL = ${calc.remLife.toFixed(1)}\\text{ yrs},\\; \\text{Due } ${calc.nextDueYear}`
            }
          ]}
        />
      </div>
    </div>
  );

  const Content = (
    <div className="space-y-6 mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
      <h2 id="overview" className="text-2xl font-extrabold text-slate-900 dark:text-white">
        API 510 Pressure Vessel Integrity &amp; ASME Section VIII Div. 1 <InlineMath math="t_{\min}" />
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        API 510 governs in-service inspection, rating, repair, and alteration of pressure vessels. Required shell thickness is computed per ASME BPVC Section VIII Div. 1 UG-27, and maximum internal inspection intervals are capped at half the remaining life or 10 years, whichever is less.
      </p>
      <BlockMath math="t_{\min,\text{cyl}} = \frac{P R}{S E - 0.6 P}, \qquad \text{MAWP}_{\text{actual}} = \frac{S E \, t_{\text{actual}}}{R + 0.6 \, t_{\text{actual}}}" />
    </div>
  );

  const faqs = [
    {
      question: 'What is the API 510 maximum internal inspection interval?',
      answer: 'Under API 510 Section 6.5, the internal or on-stream thickness inspection interval must not exceed half the remaining life of the vessel or 10 years, whichever is less (unless remaining life is < 4 years, where the full remaining life up to 2 years applies).'
    },
    {
      question: 'What is Weld Joint Efficiency (E) in ASME VIII-1?',
      answer: 'Joint Efficiency E reflects radiographic examination coverage: 1.00 for full RT, 0.85 for spot RT, and 0.70 for no RT on Type 1 butt joints.'
    }
  ];

  return (
    <ToolContentLayout
      title="API 510 Pressure Vessel Remaining Life Calculator"
      description="Calculate ASME Section VIII Div 1 minimum shell thickness (t_min), MAWP, corrosion rate, remaining life, and API 510 inspection intervals."
      toolComponent={ToolComponent}
      content={<>{Content}<RelatedTools currentToolId="api-510-remaining-life" /></>}
      faqs={faqs}
      canonicalUrl="https://reliabilitytools.co.in/tools/api-510-remaining-life/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'API 510 Pressure Vessel Remaining Life Calculator', applicationCategory: 'UtilitiesApplication' }}
    />
  );
};

export default Api510Calculator;
