import React, { useState, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { ShieldCheck, Zap } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useShareableState } from '../../hooks/useShareableState';
import ToolContentLayout from '../../components/ToolContentLayout';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import RelatedTools from '../../components/RelatedTools';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

const HFT_PRESETS = [
  { name: 'Smart Transmitter (1oo1)', type: 'B' as const, hft: 0, ls: '1.2e-6', ldd: '2.8e-6', ldu: '2.5e-7' },
  { name: '2oo3 Pressure Trip', type: 'B' as const, hft: 1, ls: '1.5e-6', ldd: '3.2e-6', ldu: '3.0e-7' },
  { name: 'ESD Ball Valve (1oo2)', type: 'A' as const, hft: 1, ls: '8.0e-7', ldd: '4.0e-7', ldu: '6.0e-7' },
];

const HftSffChecker: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [hftState, setHftState, shareUrl] = useShareableState({
    deviceType: 'B' as 'A' | 'B', hft: 1, lambdaS: '2.5e-6', lambdaDD: '1.8e-6', lambdaDU: '4.0e-7'
  });
  const { deviceType, hft, lambdaS, lambdaDD, lambdaDU } = hftState;
  const setDeviceType = (v: 'A' | 'B') => setHftState(s => ({ ...s, deviceType: v }));
  const setHft = (v: number) => setHftState(s => ({ ...s, hft: v }));
  const setLambdaS = (v: string) => setHftState(s => ({ ...s, lambdaS: v }));
  const setLambdaDD = (v: string) => setHftState(s => ({ ...s, lambdaDD: v }));
  const setLambdaDU = (v: string) => setHftState(s => ({ ...s, lambdaDU: v }));

  const res = useMemo(() => {
    const ls = Math.max(0, parseFloat(lambdaS) || 0);
    const ldd = Math.max(0, parseFloat(lambdaDD) || 0);
    const ldu = Math.max(0, parseFloat(lambdaDU) || 0);
    const total = ls + ldd + ldu;
    const sff = total > 0 ? ((ls + ldd) / total) * 100 : 0;

    let maxSil = 0;
    if (deviceType === 'A') {
      if (hft === 0) maxSil = sff < 60 ? 1 : sff < 90 ? 2 : 3;
      else if (hft === 1) maxSil = sff < 60 ? 2 : sff < 90 ? 3 : 4;
      else maxSil = sff < 60 ? 3 : 4;
    } else {
      if (hft === 0) maxSil = sff < 60 ? 0 : sff < 90 ? 1 : sff < 99 ? 2 : 3;
      else if (hft === 1) maxSil = sff < 60 ? 1 : sff < 90 ? 2 : sff < 99 ? 3 : 4;
      else maxSil = sff < 60 ? 2 : sff < 90 ? 3 : 4;
    }

    return { sff, total, maxSil, ls, ldd, ldu };
  }, [deviceType, hft, lambdaS, lambdaDD, lambdaDU]);

  const ToolComponent = (
    <div ref={toolRef} className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-4 bg-slate-50 dark:bg-slate-900/60 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="space-y-2">
          <div className="text-xs font-black uppercase text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" /> SIF Subsystem Presets
          </div>
          <div className="flex flex-wrap gap-1.5">
            {HFT_PRESETS.map(p => (
              <button key={p.name} type="button" onClick={() => { setDeviceType(p.type); setHft(p.hft); setLambdaS(p.ls); setLambdaDD(p.ldd); setLambdaDU(p.ldu); }} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500">
                {p.name}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">IEC 61508 Type</label>
            <select value={deviceType} onChange={e => setDeviceType(e.target.value as 'A' | 'B')} className="w-full p-2.5 text-sm font-bold bg-white dark:bg-slate-800 border rounded-lg">
              <option value="A">Type A (Simple / Mechanical)</option>
              <option value="B">Type B (Smart / Complex)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Hardware Fault Tolerance (HFT)</label>
            <select value={hft} onChange={e => setHft(Number(e.target.value))} className="w-full p-2.5 text-sm font-bold bg-white dark:bg-slate-800 border rounded-lg">
              <option value={0}>HFT = 0 (e.g., 1oo1, 2oo2)</option>
              <option value={1}>HFT = 1 (e.g., 1oo2, 2oo3)</option>
              <option value={2}>HFT = 2 (e.g., 1oo3, 2oo4)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-xs">
          <div><label className="font-bold text-slate-500 block mb-1">λS (/hr)</label><input type="text" value={lambdaS} onChange={e => setLambdaS(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">λDD (/hr)</label><input type="text" value={lambdaDD} onChange={e => setLambdaDD(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">λDU (/hr)</label><input type="text" value={lambdaDU} onChange={e => setLambdaDU(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        </div>

        <BlockMath math="\text{SFF} = \frac{\lambda_S + \lambda_{DD}}{\lambda_S + \lambda_{DD} + \lambda_{DU}}" />
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
            <div className="text-xs font-bold uppercase text-slate-400">Safe Failure Fraction (SFF)</div>
            <div className="text-4xl font-black font-mono text-cyan-600 dark:text-cyan-400 mt-2">{res.sff.toFixed(1)}%</div>
          </div>
          <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
            <div className="text-xs font-bold uppercase text-slate-400">Max Architectural SIL</div>
            <div className="text-4xl font-black text-emerald-500 mt-2 flex items-center justify-center gap-2">
              <ShieldCheck className="w-8 h-8" /> SIL {res.maxSil}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 h-56">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Failure Mode Breakdown (Safe vs. Detected vs. Undetected)
          </div>
          <ReactECharts
            option={{
              animation: false,
              grid: { left: '14%', right: '5%', top: '12%', bottom: '20%' },
              tooltip: { trigger: 'axis' },
              xAxis: { type: 'category', data: ['λS (Safe)', 'λDD (Detected)', 'λDU (Undetected)'], axisLabel: { color: '#94a3b8' } },
              yAxis: { type: 'value', axisLabel: { color: '#94a3b8', formatter: (v: number) => v.toExponential(1) }, splitLine: { lineStyle: { color: theme === 'dark' ? '#334155' : '#e2e8f0', type: 'dashed' } } },
              series: [{
                type: 'bar',
                data: [
                  { value: res.ls, itemStyle: { color: '#10b981' } },
                  { value: res.ldd, itemStyle: { color: '#06b6d4' } },
                  { value: res.ldu, itemStyle: { color: '#ef4444' } }
                ]
              }]
            }}
            style={{ height: 'calc(100% - 24px)', width: '100%' }}
            opts={{ renderer: 'svg' }}
          />
        </div>

        <ShareAndExport
          toolName="IEC 61508 HFT & SFF Architectural Checker"
          shareUrl={shareUrl}
          chartRef={toolRef}
          resultSummary={`SFF=${res.sff.toFixed(1)}% | Max SIL ${res.maxSil}`}
          exportData={[
            { Parameter: 'Device Type', Value: `Type ${deviceType}` },
            { Parameter: 'HFT', Value: hft.toString() },
            { Parameter: 'SFF (%)', Value: res.sff.toFixed(2) },
            { Parameter: 'Max Achievable SIL', Value: `SIL ${res.maxSil}` },
          ]}
        />
        <CalculationProofDrawer
          title="IEC 61508-2 Route 1H Architectural Constraint Audit"
          standard="IEC 61508-2 Table 2 & Table 3"
          standardClause="Hardware Fault Tolerance & SFF"
          steps={[
            {
              name: 'Safe Failure Fraction (SFF)',
              formula: '\\text{SFF} = \\frac{\\lambda_S + \\lambda_{DD}}{\\lambda_S + \\lambda_{DD} + \\lambda_{DU}}',
              substitution: `\\text{SFF} = \\frac{${lambdaS} + ${lambdaDD}}{${res.total.toExponential(2)}}`,
              result: `${res.sff.toFixed(2)}\\% \\implies \\text{Max SIL } ${res.maxSil}\\; (\\text{Type ${deviceType}, HFT=${hft}})`
            }
          ]}
        />
      </div>
    </div>
  );

  return (
    <ToolContentLayout
      title="IEC 61508 HFT & SFF Architectural Constraint Checker"
      description="Calculate Safe Failure Fraction (SFF) and verify maximum allowable SIL under IEC 61508-2 Route 1H Hardware Fault Tolerance tables."
      toolComponent={ToolComponent}
      content={<RelatedTools currentToolId="iec-61508-hft-sff" />}
      faqs={[
        { question: 'What is the difference between Type A and Type B subsystems in IEC 61508?', answer: 'Type A subsystems have well-defined failure modes (e.g., mechanical valves, relays). Type B subsystems contain complex programmable or microprocessor components where failure modes cannot be completely determined.' },
        { question: 'What does HFT = 1 mean?', answer: 'Hardware Fault Tolerance (HFT) = 1 means the subsystem can sustain one dangerous hardware failure and still perform its safety function (e.g., 1oo2 or 2oo3).' }
      ]}
      canonicalUrl="https://reliabilitytools.co.in/tools/iec-61508-hft-sff/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'IEC 61508 HFT SFF Checker', applicationCategory: 'UtilitiesApplication' }}
    />
  );
};

export default HftSffChecker;
