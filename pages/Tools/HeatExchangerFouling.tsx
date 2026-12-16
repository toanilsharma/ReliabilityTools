import React, { useState, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { Flame, Zap } from 'lucide-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import RelatedTools from '../../components/RelatedTools';
import { useTheme } from '../../context/ThemeContext';
import { useShareableState } from '../../hooks/useShareableState';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

const HeatExchangerFouling: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [hxState, setHxState, shareUrl] = useShareableState({
    uClean: '850', areaM2: '120', tHotIn: '140', tHotOut: '90', tColdIn: '30', tColdOut: '72', actualDutyKw: '3200'
  });
  const { uClean, areaM2, tHotIn, tHotOut, tColdIn, tColdOut, actualDutyKw } = hxState;
  const setUClean = (v: string) => setHxState(s => ({ ...s, uClean: v }));
  const setAreaM2 = (v: string) => setHxState(s => ({ ...s, areaM2: v }));
  const setTHotIn = (v: string) => setHxState(s => ({ ...s, tHotIn: v }));
  const setTHotOut = (v: string) => setHxState(s => ({ ...s, tHotOut: v }));
  const setTColdIn = (v: string) => setHxState(s => ({ ...s, tColdIn: v }));
  const setTColdOut = (v: string) => setHxState(s => ({ ...s, tColdOut: v }));
  const setActualDutyKw = (v: string) => setHxState(s => ({ ...s, actualDutyKw: v }));

  const res = useMemo(() => {
    const uc = Math.max(10, parseFloat(uClean) || 850);
    const a = Math.max(1, parseFloat(areaM2) || 120);
    const thi = parseFloat(tHotIn) || 140;
    const tho = parseFloat(tHotOut) || 90;
    const tci = parseFloat(tColdIn) || 30;
    const tco = parseFloat(tColdOut) || 72;
    const qWatts = Math.max(1, parseFloat(actualDutyKw) || 3200) * 1000;

    const dt1 = Math.max(0.5, thi - tco);
    const dt2 = Math.max(0.5, tho - tci);
    const lmtd = Math.abs(dt1 - dt2) < 0.01 ? dt1 : (dt1 - dt2) / Math.log(dt1 / dt2);

    const uDirty = qWatts / (a * lmtd);
    const rf = Math.max(0, 1 / uDirty - 1 / uc); // m2K/W
    const cleanlinessPct = Math.min(100, (uDirty / uc) * 100);
    const capacityLossPct = Math.max(0, 100 - cleanlinessPct);

    return { lmtd, uDirty, rf, cleanlinessPct, capacityLossPct };
  }, [uClean, areaM2, tHotIn, tHotOut, tColdIn, tColdOut, actualDutyKw]);

  const chartOption = useMemo(() => {
    const uc = Math.max(10, parseFloat(uClean) || 850);
    const pts: Array<[number, number]> = [];
    for (let m = 0; m <= 12; m++) {
      const uEst = 1 / (1 / uc + (res.rf * m) / 12);
      pts.push([m, Number(uEst.toFixed(1))]);
    }
    return {
      animation: false,
      grid: { left: '12%', right: '5%', top: '12%', bottom: '20%' },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'value', name: 'Months Since Cleaning', nameLocation: 'middle', nameGap: 24, axisLabel: { color: '#94a3b8' } },
      yAxis: { type: 'value', name: 'Overall U (W/m²K)', axisLabel: { color: '#94a3b8' }, splitLine: { lineStyle: { color: theme === 'dark' ? '#334155' : '#e2e8f0', type: 'dashed' } } },
      series: [{ type: 'line', showSymbol: false, data: pts, lineStyle: { width: 3, color: '#f97316' }, areaStyle: { color: 'rgba(249,115,22,0.1)' } }],
    };
  }, [uClean, res.rf, theme]);

  const ToolComponent = (
    <div ref={toolRef} className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-4 bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => { setUClean('850'); setAreaM2('120'); setTHotIn('140'); setTHotOut('90'); setTColdIn('30'); setTColdOut('72'); setActualDutyKw('3200'); }} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500 flex items-center gap-1"><Zap className="w-3 h-3 text-cyan-500" /> Cooling Water Exchanger</button>
          <button type="button" onClick={() => { setUClean('520'); setAreaM2('240'); setTHotIn('260'); setTHotOut('185'); setTColdIn('110'); setTColdOut('175'); setActualDutyKw('5100'); }} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500">Crude Preheater (Fouled)</button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="font-bold text-slate-500 block mb-1">Clean U (W/m²K)</label><input type="number" value={uClean} onChange={e => setUClean(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Area A (m²)</label><input type="number" value={areaM2} onChange={e => setAreaM2(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Hot In (°C)</label><input type="number" value={tHotIn} onChange={e => setTHotIn(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Hot Out (°C)</label><input type="number" value={tHotOut} onChange={e => setTHotOut(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Cold In (°C)</label><input type="number" value={tColdIn} onChange={e => setTColdIn(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Cold Out (°C)</label><input type="number" value={tColdOut} onChange={e => setTColdOut(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        </div>
        <div><label className="font-bold text-cyan-600 block mb-1">Measured Duty Q (kW)</label><input type="number" value={actualDutyKw} onChange={e => setActualDutyKw(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        <BlockMath math="R_f = \frac{1}{U_{\text{dirty}}} - \frac{1}{U_{\text{clean}}}" />
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="grid sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">LMTD</div>
            <div className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1">{res.lmtd.toFixed(1)} °C</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">Dirty U_actual</div>
            <div className="text-2xl font-black font-mono text-cyan-600 dark:text-cyan-400 mt-1">{res.uDirty.toFixed(0)}</div>
            <div className="text-[10px] text-slate-500">W/m²K</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">Fouling Rf</div>
            <div className="text-2xl font-black font-mono text-orange-500 mt-1">{res.rf.toExponential(2)}</div>
            <div className="text-[10px] text-slate-500">m²K/W</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">Cleanliness</div>
            <div className={`text-2xl font-black font-mono mt-1 ${res.cleanlinessPct >= 80 ? 'text-emerald-500' : 'text-rose-500'}`}>{res.cleanlinessPct.toFixed(1)}%</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 h-64">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" /> Overall Heat Transfer Coefficient (U) Decay Trajectory
          </div>
          <ReactECharts option={chartOption} style={{ height: 'calc(100% - 24px)', width: '100%' }} opts={{ renderer: 'svg' }} />
        </div>

        <ShareAndExport
          toolName="Heat Exchanger Fouling Calculator"
          shareUrl={shareUrl}
          chartRef={toolRef}
          resultSummary={`U_dirty=${res.uDirty.toFixed(0)} W/m2K | Rf=${res.rf.toExponential(2)}`}
          exportData={[
            { Parameter: 'LMTD (C)', Value: res.lmtd.toFixed(2) },
            { Parameter: 'Dirty U (W/m2K)', Value: res.uDirty.toFixed(2) },
            { Parameter: 'Fouling Factor Rf (m2K/W)', Value: res.rf.toExponential(3) },
            { Parameter: 'Cleanliness (%)', Value: res.cleanlinessPct.toFixed(1) },
          ]}
        />
        <CalculationProofDrawer
          title="TEMA Heat Exchanger Fouling & LMTD Audit"
          standard="TEMA Standards / ASME PTC 12.5"
          standardClause="Fouling Resistance & Thermal Cleanliness"
          steps={[
            {
              name: 'LMTD, Dirty U & Fouling Factor',
              formula: 'U_{dirty} = \\frac{Q}{A \\cdot \\text{LMTD}},\\quad R_f = \\frac{1}{U_{dirty}} - \\frac{1}{U_{clean}}',
              substitution: `\\text{LMTD}=${res.lmtd.toFixed(2)}^\\circ\\text{C},\\; U_{dirty}=${res.uDirty.toFixed(1)}`,
              result: `R_f = ${res.rf.toExponential(3)}\\text{ m}^2\\text{K/W}`
            }
          ]}
        />
      </div>
    </div>
  );

  return (
    <ToolContentLayout
      title="Heat Exchanger Fouling Factor & LMTD Calculator"
      description="Calculate TEMA fouling resistance Rf, LMTD, dirty U-value, and thermal cleanliness factor to optimize heat exchanger cleaning cycles."
      toolComponent={ToolComponent}
      content={<RelatedTools currentToolId="heat-exchanger-fouling" />}
      faqs={[
        { question: 'What is a typical TEMA fouling factor trigger for cleaning?', answer: 'When measured Rf exceeds 2x the TEMA design fouling allowance (or cleanliness drops below 75-80%), hydro-blasting or chemical cleaning is typically economical.' },
        { question: 'What is LMTD?', answer: 'Log Mean Temperature Difference (LMTD) is the effective thermal driving force across a shell-and-tube or plate heat exchanger.' }
      ]}
      canonicalUrl="https://reliabilitytools.co.in/tools/heat-exchanger-fouling/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Heat Exchanger Fouling Calculator', applicationCategory: 'UtilitiesApplication' }}
    />
  );
};

export default HeatExchangerFouling;
