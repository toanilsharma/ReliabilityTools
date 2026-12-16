import React, { useState, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { AlertTriangle, CheckCircle2, Zap } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useShareableState } from '../../hooks/useShareableState';
import ToolContentLayout from '../../components/ToolContentLayout';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import RelatedTools from '../../components/RelatedTools';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

const VALVE_PRESETS = [
  { name: 'Hydrocarbon Globe Valve', q: '45', sg: '0.85', p1: '12', p2: '6', pv: '0.5', pc: '45', fl: '0.90' },
  { name: 'High-ΔP Cavitation Check', q: '80', sg: '1.0', p1: '15', p2: '2', pv: '0.4', pc: '221', fl: '0.72' },
  { name: 'Cooling Water Butterfly', q: '220', sg: '1.0', p1: '5.5', p2: '4.2', pv: '0.06', pc: '221', fl: '0.68' },
];

const ControlValveCv: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [cvState, setCvState, shareUrl] = useShareableState({
    flowM3h: '45', sg: '0.85', p1Bar: '12', p2Bar: '6', pvBar: '0.5', pcBar: '45', fl: '0.90'
  });
  const { flowM3h, sg, p1Bar, p2Bar, pvBar, pcBar, fl } = cvState;
  const setFlowM3h = (v: string) => setCvState(s => ({ ...s, flowM3h: v }));
  const setSg = (v: string) => setCvState(s => ({ ...s, sg: v }));
  const setP1Bar = (v: string) => setCvState(s => ({ ...s, p1Bar: v }));
  const setP2Bar = (v: string) => setCvState(s => ({ ...s, p2Bar: v }));
  const setPvBar = (v: string) => setCvState(s => ({ ...s, pvBar: v }));
  const setPcBar = (v: string) => setCvState(s => ({ ...s, pcBar: v }));
  const setFl = (v: string) => setCvState(s => ({ ...s, fl: v }));

  const res = useMemo(() => {
    const qGpm = Math.max(0.1, parseFloat(flowM3h) || 45) * 4.40287;
    const gf = Math.max(0.1, parseFloat(sg) || 0.85);
    const p1Psi = Math.max(1, parseFloat(p1Bar) || 12) * 14.5038;
    const p2Psi = Math.max(0, parseFloat(p2Bar) || 6) * 14.5038;
    const pvPsi = Math.max(0.01, parseFloat(pvBar) || 0.5) * 14.5038;
    const pcPsi = Math.max(pvPsi + 1, parseFloat(pcBar) || 45) * 14.5038;
    const flVal = Math.min(1, Math.max(0.3, parseFloat(fl) || 0.9));

    const dpActual = Math.max(0.1, p1Psi - p2Psi);
    const ff = 0.96 - 0.28 * Math.sqrt(pvPsi / pcPsi);
    const dpChoked = flVal * flVal * (p1Psi - ff * pvPsi);
    const isChoked = dpActual >= dpChoked;
    const dpSizing = Math.min(dpActual, Math.max(0.1, dpChoked));
    const cv = qGpm * Math.sqrt(gf / dpSizing);
    const kv = cv * 0.865;
    const sigma = (p1Psi - pvPsi) / dpActual;

    return { cv, kv, dpChokedBar: dpChoked / 14.5038, isChoked, sigma, ff };
  }, [flowM3h, sg, p1Bar, p2Bar, pvBar, pcBar, fl]);

  const ToolComponent = (
    <div ref={toolRef} className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-4 bg-slate-50 dark:bg-slate-900/60 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="space-y-2">
          <div className="text-xs font-black uppercase text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" /> Process Service Presets
          </div>
          <div className="flex flex-wrap gap-1.5">
            {VALVE_PRESETS.map(p => (
              <button key={p.name} type="button" onClick={() => { setFlowM3h(p.q); setSg(p.sg); setP1Bar(p.p1); setP2Bar(p.p2); setPvBar(p.pv); setPcBar(p.pc); setFl(p.fl); }} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500">
                {p.name}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div><label className="font-bold text-slate-500 block mb-1">Flow Q (m³/h)</label><input type="number" value={flowM3h} onChange={e => setFlowM3h(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Specific Gravity (Gf)</label><input type="number" step="0.01" value={sg} onChange={e => setSg(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Inlet P1 (bar abs)</label><input type="number" step="0.1" value={p1Bar} onChange={e => setP1Bar(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Outlet P2 (bar abs)</label><input type="number" step="0.1" value={p2Bar} onChange={e => setP2Bar(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Vapor Press Pv (bar)</label><input type="number" step="0.05" value={pvBar} onChange={e => setPvBar(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Recovery Factor FL</label><input type="number" step="0.02" min="0.4" max="0.98" value={fl} onChange={e => setFl(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        </div>
        <BlockMath math="C_v = Q_{\text{gpm}} \sqrt{\frac{G_f}{\min(\Delta P,\; F_L^2(P_1 - F_F P_v))}}" />
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
            <div className="text-xs font-bold uppercase text-slate-400">Required Cv (Kv)</div>
            <div className="text-4xl font-black font-mono text-cyan-600 dark:text-cyan-400 mt-1">{res.cv.toFixed(1)}</div>
            <div className="text-xs text-slate-500 mt-1">Kv = {res.kv.toFixed(1)} m³/h</div>
          </div>
          <div className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
            <div className="text-xs font-bold uppercase text-slate-400">Choked Flow Limit</div>
            <div className={`text-2xl font-black mt-2 flex items-center justify-center gap-2 ${res.isChoked ? 'text-rose-500' : 'text-emerald-500'}`}>
              {res.isChoked ? <AlertTriangle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
              {res.isChoked ? 'Choked / Cavitation' : 'Sub-Critical'}
            </div>
            <div className="text-xs text-slate-500 mt-1">ΔP_max = {res.dpChokedBar.toFixed(2)} bar · σ = {res.sigma.toFixed(2)}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 h-56">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Flow Capacity vs. √ΔP (Choked Flow Ceiling at ΔP_max = {res.dpChokedBar.toFixed(1)} bar)
          </div>
          <ReactECharts
            option={{
              animation: false,
              grid: { left: '14%', right: '5%', top: '12%', bottom: '20%' },
              tooltip: { trigger: 'axis' },
              xAxis: { type: 'value', name: 'ΔP (bar)', nameLocation: 'middle', nameGap: 24, axisLabel: { color: '#94a3b8' } },
              yAxis: { type: 'value', name: 'Flow (m³/h)', axisLabel: { color: '#94a3b8' }, splitLine: { lineStyle: { color: theme === 'dark' ? '#334155' : '#e2e8f0', type: 'dashed' } } },
              series: [{
                type: 'line',
                showSymbol: false,
                data: Array.from({ length: 16 }, (_, i) => {
                  const dp = Math.max(0.2, (res.dpChokedBar * 1.4 * i) / 15);
                  const effDp = Math.min(dp, res.dpChokedBar);
                  const qEst = (res.cv / 4.40287) * Math.sqrt((effDp * 14.5038) / (parseFloat(sg) || 0.85));
                  return [Number(dp.toFixed(2)), Number(qEst.toFixed(1))];
                }),
                lineStyle: { width: 3, color: res.isChoked ? '#ef4444' : '#06b6d4' },
                areaStyle: { color: res.isChoked ? 'rgba(239,68,68,0.1)' : 'rgba(6,182,212,0.1)' }
              }]
            }}
            style={{ height: 'calc(100% - 24px)', width: '100%' }}
            opts={{ renderer: 'svg' }}
          />
        </div>

        <ShareAndExport
          toolName="Control Valve Cv Sizing Calculator"
          shareUrl={shareUrl}
          chartRef={toolRef}
          resultSummary={`Cv=${res.cv.toFixed(1)} | Kv=${res.kv.toFixed(1)}`}
          exportData={[
            { Parameter: 'Required Cv', Value: res.cv.toFixed(2) },
            { Parameter: 'Required Kv', Value: res.kv.toFixed(2) },
            { Parameter: 'Choked ΔP Max (bar)', Value: res.dpChokedBar.toFixed(2) },
            { Parameter: 'Cavitation Index σ', Value: res.sigma.toFixed(2) },
          ]}
        />
        <CalculationProofDrawer
          title="ISA-75.01 / IEC 60534 Liquid Control Valve Sizing"
          standard="ANSI/ISA-75.01.01 / IEC 60534-2-1"
          standardClause="Liquid Cv & Choked Cavitation Check"
          steps={[
            {
              name: 'Choked Pressure Drop & Sizing Cv',
              formula: '\\Delta P_{choked} = F_L^2(P_1 - F_F P_v),\\quad C_v = Q \\sqrt{\\frac{G_f}{\\Delta P_{sizing}}}',
              substitution: `\\Delta P_{choked} = ${res.dpChokedBar.toFixed(2)}\\text{ bar},\\; F_F=${res.ff.toFixed(3)}`,
              result: `C_v = ${res.cv.toFixed(2)}\\; (K_v = ${res.kv.toFixed(2)})`
            }
          ]}
        />
      </div>
    </div>
  );

  return (
    <ToolContentLayout
      title="Control Valve Cv Sizing & Cavitation Screening"
      description="Calculate liquid control valve Cv and Kv flow coefficients with ISA-75.01 choked flow and cavitation index screening."
      toolComponent={ToolComponent}
      content={<RelatedTools currentToolId="control-valve-cv" />}
      faqs={[
        { question: 'What happens when a control valve reaches choked flow?', answer: 'When ΔP exceeds ΔP_choked, vapor bubbles form at the vena contracta and collapse downstream (cavitation) or remain vaporized (flashing), capping mass flow and eroding trim.' },
        { question: 'How do Cv and Kv relate?', answer: 'Kv (metric m³/h at 1 bar ΔP) equals 0.865 × Cv (US GPM at 1 psi ΔP).' }
      ]}
      canonicalUrl="https://reliabilitytools.co.in/tools/control-valve-cv/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Control Valve Cv Sizing Calculator', applicationCategory: 'UtilitiesApplication' }}
    />
  );
};

export default ControlValveCv;
