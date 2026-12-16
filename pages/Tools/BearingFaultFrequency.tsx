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

const BEARING_PRESETS = [
  { name: '6205 Deep Groove (Motor)', rpm: '1750', nb: '9', bd: '7.938', pd: '38.5', angle: '0' },
  { name: '6310 Pump Drive End', rpm: '1480', nb: '8', bd: '19.05', pd: '80.0', angle: '0' },
  { name: '22216 Spherical Roller', rpm: '980', nb: '18', bd: '16.5', pd: '110.0', angle: '10' },
];

const BearingFaultFrequency: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [bfState, setBfState, shareUrl] = useShareableState({
    rpm: '1750', numBalls: '9', ballDiam: '7.938', pitchDiam: '38.5', contactAngle: '0'
  });
  const { rpm, numBalls, ballDiam, pitchDiam, contactAngle } = bfState;
  const setRpm = (v: string) => setBfState(s => ({ ...s, rpm: v }));
  const setNumBalls = (v: string) => setBfState(s => ({ ...s, numBalls: v }));
  const setBallDiam = (v: string) => setBfState(s => ({ ...s, ballDiam: v }));
  const setPitchDiam = (v: string) => setBfState(s => ({ ...s, pitchDiam: v }));
  const setContactAngle = (v: string) => setBfState(s => ({ ...s, contactAngle: v }));

  const res = useMemo(() => {
    const nRpm = Math.max(1, parseFloat(rpm) || 1750);
    const nb = Math.max(3, parseInt(numBalls, 10) || 9);
    const bd = Math.max(0.1, parseFloat(ballDiam) || 7.938);
    const pd = Math.max(bd + 0.5, parseFloat(pitchDiam) || 38.5);
    const alphaRad = ((parseFloat(contactAngle) || 0) * Math.PI) / 180;
    const ratio = (bd / pd) * Math.cos(alphaRad);
    const shaftHz = nRpm / 60;

    const ftfOrder = 0.5 * (1 - ratio);
    const bpfoOrder = (nb / 2) * (1 - ratio);
    const bpfiOrder = (nb / 2) * (1 + ratio);
    const bsfOrder = (pd / (2 * bd)) * (1 - Math.pow(ratio, 2));

    return {
      shaftHz,
      ftfHz: ftfOrder * shaftHz,
      bpfoHz: bpfoOrder * shaftHz,
      bpfiHz: bpfiOrder * shaftHz,
      bsfHz: bsfOrder * shaftHz,
      ftfOrder,
      bpfoOrder,
      bpfiOrder,
      bsfOrder,
    };
  }, [rpm, numBalls, ballDiam, pitchDiam, contactAngle]);

  const spectrumOption = useMemo(() => {
    const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';
    const peaks = [
      { name: '1X Shaft', freq: Number(res.shaftHz.toFixed(1)), amp: 0.7, color: '#64748b' },
      { name: 'FTF (Cage)', freq: Number(res.ftfHz.toFixed(1)), amp: 0.45, color: '#10b981' },
      { name: 'BSF (Ball)', freq: Number(res.bsfHz.toFixed(1)), amp: 0.65, color: '#f59e0b' },
      { name: 'BPFO (Outer)', freq: Number(res.bpfoHz.toFixed(1)), amp: 0.9, color: '#06b6d4' },
      { name: 'BPFI (Inner)', freq: Number(res.bpfiHz.toFixed(1)), amp: 1.0, color: '#ef4444' },
      { name: '2× BPFO', freq: Number((res.bpfoHz * 2).toFixed(1)), amp: 0.55, color: '#06b6d4' },
      { name: '2× BPFI', freq: Number((res.bpfiHz * 2).toFixed(1)), amp: 0.6, color: '#ef4444' },
    ];
    return {
      animation: false,
      grid: { left: '10%', right: '5%', top: '14%', bottom: '20%' },
      tooltip: { trigger: 'item', formatter: (p: any) => `${p.name}: ${p.value[0]} Hz (${(p.value[0] * 60).toFixed(0)} CPM)` },
      xAxis: { type: 'value', name: 'Frequency (Hz)', nameLocation: 'middle', nameGap: 24, axisLabel: { color: axisColor } },
      yAxis: { type: 'value', name: 'Relative Spectral Peak', max: 1.15, axisLabel: { show: false }, splitLine: { lineStyle: { color: theme === 'dark' ? '#334155' : '#e2e8f0', type: 'dashed' } } },
      series: [{
        type: 'bar',
        barWidth: 6,
        data: peaks.map(pk => ({ name: pk.name, value: [pk.freq, pk.amp], itemStyle: { color: pk.color } })),
      }],
    };
  }, [res, theme]);

  const ToolComponent = (
    <div ref={toolRef} className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-5 bg-slate-50 dark:bg-slate-900/60 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="space-y-2">
          <div className="text-xs font-black uppercase text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" /> Bearing Presets
          </div>
          <div className="flex flex-wrap gap-1.5">
            {BEARING_PRESETS.map(p => (
              <button key={p.name} type="button" onClick={() => { setRpm(p.rpm); setNumBalls(p.nb); setBallDiam(p.bd); setPitchDiam(p.pd); setContactAngle(p.angle); }} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500">
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Shaft Speed (RPM)</label>
            <input type="number" value={rpm} onChange={e => setRpm(e.target.value)} className="w-full p-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Number of Rolling Elements (Nb)</label>
            <input type="number" min="3" value={numBalls} onChange={e => setNumBalls(e.target.value)} className="w-full p-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Ball Dia Bd (mm)</label>
              <input type="number" step="0.01" value={ballDiam} onChange={e => setBallDiam(e.target.value)} className="w-full p-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Pitch Dia Pd (mm)</label>
              <input type="number" step="0.1" value={pitchDiam} onChange={e => setPitchDiam(e.target.value)} className="w-full p-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Contact Angle α (Degrees)</label>
            <input type="number" min="0" max="45" step="0.5" value={contactAngle} onChange={e => setContactAngle(e.target.value)} className="w-full p-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'BPFO (Outer Race)', hz: res.bpfoHz, ord: res.bpfoOrder, color: 'text-cyan-600 dark:text-cyan-400' },
            { label: 'BPFI (Inner Race)', hz: res.bpfiHz, ord: res.bpfiOrder, color: 'text-rose-500' },
            { label: 'BSF (Ball Spin)', hz: res.bsfHz, ord: res.bsfOrder, color: 'text-amber-500' },
            { label: 'FTF (Cage Train)', hz: res.ftfHz, ord: res.ftfOrder, color: 'text-emerald-500' },
          ].map(card => (
            <div key={card.label} className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="text-[10px] font-bold uppercase text-slate-400">{card.label}</div>
              <div className={`text-2xl font-black font-mono mt-1 ${card.color}`}>{card.hz.toFixed(1)} Hz</div>
              <div className="text-[11px] text-slate-500 mt-1">{(card.hz * 60).toFixed(0)} CPM · {card.ord.toFixed(2)}×</div>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm h-64">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-600" /> Predicted FFT Defect Frequencies &amp; 2× Harmonics
          </div>
          <ReactECharts option={spectrumOption} style={{ height: 'calc(100% - 24px)', width: '100%' }} opts={{ renderer: 'svg' }} />
        </div>

        <ShareAndExport
          toolName="Bearing Fault Frequency Calculator"
          shareUrl={shareUrl}
          chartRef={toolRef}
          resultSummary={`BPFO ${res.bpfoHz.toFixed(1)} Hz | BPFI ${res.bpfiHz.toFixed(1)} Hz`}
          exportData={[
            { Parameter: 'Shaft Speed (RPM)', Value: rpm },
            { Parameter: 'BPFO (Hz)', Value: res.bpfoHz.toFixed(2) },
            { Parameter: 'BPFI (Hz)', Value: res.bpfiHz.toFixed(2) },
            { Parameter: 'BSF (Hz)', Value: res.bsfHz.toFixed(2) },
            { Parameter: 'FTF (Hz)', Value: res.ftfHz.toFixed(2) },
          ]}
        />
        <CalculationProofDrawer
          title="ISO 13373 Kinematic Bearing Defect Frequencies"
          standard="ISO 13373-1 / ISO 18436-2"
          standardClause="Rolling-Element Bearing Kinematics"
          steps={[
            {
              name: 'Outer & Inner Race Pass Frequencies',
              formula: '\\text{BPFO} = \\frac{N_b}{2} f_r \\left(1 - \\frac{B_d}{P_d}\\cos\\alpha\\right),\\quad \\text{BPFI} = \\frac{N_b}{2} f_r \\left(1 + \\frac{B_d}{P_d}\\cos\\alpha\\right)',
              substitution: `f_r = ${res.shaftHz.toFixed(2)}\\text{ Hz},\\; N_b=${numBalls},\\; B_d=${ballDiam},\\; P_d=${pitchDiam},\\; \\alpha=${contactAngle}^\\circ`,
              result: `\\text{BPFO} = ${res.bpfoHz.toFixed(2)}\\text{ Hz},\\; \\text{BPFI} = ${res.bpfiHz.toFixed(2)}\\text{ Hz}`
            }
          ]}
        />
      </div>
    </div>
  );

  const Content = (
    <div className="space-y-6 mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
      <h2 id="overview" className="text-2xl font-extrabold text-slate-900 dark:text-white">
        Rolling-Element Bearing Fault Frequencies (BPFO, BPFI, BSF, FTF)
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Condition monitoring analysts identify early-stage spalling and raceway fatigue by matching FFT envelope spectrum peaks against exact kinematic defect frequencies (<InlineMath math="\text{BPFO}, \text{BPFI}, \text{BSF}, \text{FTF}" />).
      </p>
      <BlockMath math="\text{BSF} = \frac{P_d}{2 B_d} f_r \left[1 - \left(\frac{B_d}{P_d}\cos\alpha\right)^2\right], \qquad \text{FTF} = \frac{f_r}{2}\left(1 - \frac{B_d}{P_d}\cos\alpha\right)" />
    </div>
  );

  const faqs = [
    {
      question: 'Which bearing fault frequency appears first during fatigue spalling?',
      answer: 'BPFO (Ball Pass Frequency Outer) and BPFI (Inner) typically appear first as high-frequency impacting in envelope/demodulated spectra, often accompanied by 2x/3x harmonics and 1X shaft sidebands around BPFI.'
    },
    {
      question: 'What units are used for Bd and Pd?',
      answer: 'Any consistent length unit (mm or inches) works because the kinematic equations depend only on the dimensionless ratio Bd / Pd.'
    }
  ];

  return (
    <ToolContentLayout
      title="Bearing Fault Frequency Calculator (BPFO, BPFI, BSF, FTF)"
      description="Calculate rolling-element bearing defect frequencies in Hz, CPM, and shaft orders with an interactive FFT harmonic spectrum per ISO 13373."
      toolComponent={ToolComponent}
      content={<>{Content}<RelatedTools currentToolId="bearing-fault-frequencies" /></>}
      faqs={faqs}
      canonicalUrl="https://reliabilitytools.co.in/tools/bearing-fault-frequencies/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Bearing Fault Frequency Calculator', applicationCategory: 'UtilitiesApplication' }}
    />
  );
};

export default BearingFaultFrequency;
