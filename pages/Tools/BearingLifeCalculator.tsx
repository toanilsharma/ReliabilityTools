import React, { useState, useMemo, useRef } from 'react';
import { Settings, Clock, Activity, Shield, Info, CheckCircle2, Copy, Check, Share2, TrendingUp, RotateCcw, FileSpreadsheet, Zap } from 'lucide-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import HelpTooltip from '../../components/HelpTooltip';
import RelatedTools from '../../components/RelatedTools';
import AnimatedContainer from '../../components/AnimatedContainer';
import TheoryBlock from '../../components/TheoryBlock';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import { trackToolCalculation } from '../../utils/analytics';
import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';
import ReactECharts from 'echarts-for-react';
import { useShareableState } from '../../hooks/useShareableState';

interface BearingLifeState {
  dynamicLoadC: string;
  equivalentLoadP: string;
  speedRpm: string;
  bearingType: 'ball' | 'roller';
  reliabilityLevel: '90' | '95' | '96' | '98' | '99';
  kappa: string;
  contaminationEc: string;
  fatigueLimitCu: string;
}

const A1_FACTORS: Record<BearingLifeState['reliabilityLevel'], { a1: number; label: string }> = {
  '90': { a1: 1.0, label: '90% (L10)' },
  '95': { a1: 0.64, label: '95% (L5)' },
  '96': { a1: 0.55, label: '96% (L4)' },
  '98': { a1: 0.37, label: '98% (L2)' },
  '99': { a1: 0.25, label: '99% (L1)' },
};

const BearingLifeCalculator: React.FC = () => {
  const [state, setState, shareUrl] = useShareableState<BearingLifeState>({
    dynamicLoadC: '28.1',
    equivalentLoadP: '4.2',
    speedRpm: '1750',
    bearingType: 'ball',
    reliabilityLevel: '90',
    kappa: '1.5',
    contaminationEc: '0.6',
    fatigueLimitCu: '1.2'
  });

  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const toolRef = useRef<HTMLDivElement>(null);

  const { dynamicLoadC, equivalentLoadP, speedRpm, bearingType, reliabilityLevel, kappa, contaminationEc, fatigueLimitCu } = state;

  const validateInputs = (): boolean => {
    const newErrors: Record<string, string> = {};
    let isValid = true;

    const c = parseFloat(dynamicLoadC);
    if (!dynamicLoadC || isNaN(c) || c <= 0) {
      newErrors.dynamicLoadC = 'Enter a valid Dynamic Load Rating C (> 0).';
      isValid = false;
    }

    const p = parseFloat(equivalentLoadP);
    if (!equivalentLoadP || isNaN(p) || p <= 0) {
      newErrors.equivalentLoadP = 'Enter a valid Equivalent Load P (> 0).';
      isValid = false;
    }

    const rpm = parseFloat(speedRpm);
    if (!speedRpm || isNaN(rpm) || rpm <= 0) {
      newErrors.speedRpm = 'Enter a valid speed in RPM (> 0).';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateInputs()) {
      trackToolCalculation('L10 Bearing Life Calculator', 'bearing-life');
    }
  };

  const calculationResults = useMemo(() => {
    const c = parseFloat(dynamicLoadC) || 0;
    const p = parseFloat(equivalentLoadP) || 0;
    const rpm = parseFloat(speedRpm) || 0;

    if (c <= 0 || p <= 0 || rpm <= 0) {
      return { l10Revs: 0, l10Hours: 0, l10Years: 0, exponent: 3, a1: 1, aIso: 1, lnmHours: 0, lnmYears: 0 };
    }

    const exponent = bearingType === 'ball' ? 3 : 10 / 3;
    const l10Revs = Math.pow(c / p, exponent); // Millions of revolutions
    const l10Hours = (1e6 * l10Revs) / (60 * rpm);
    const l10Years = l10Hours / 8760;

    const a1 = A1_FACTORS[reliabilityLevel].a1;
    const kVal = Math.max(0.1, Math.min(4.0, parseFloat(kappa) || 1.5));
    const ecVal = Math.max(0.05, Math.min(1.0, parseFloat(contaminationEc) || 0.6));
    const cuVal = Math.max(0.05, parseFloat(fatigueLimitCu) || 1.2);
    const stressRatio = (ecVal * cuVal) / p;
    // ISO 281 curve approximation for a_ISO (bounded 0.1 .. 50)
    const rawAIso = bearingType === 'ball'
      ? 0.1 * Math.pow(Math.max(0.05, 1 - Math.pow(Math.max(0.01, 2.567 - 2.265 / Math.pow(kVal, 0.83)) * Math.pow(stressRatio, 1 / 3), -9.3)), -1)
      : 0.1 * Math.pow(Math.max(0.05, 1 - Math.pow(Math.max(0.01, 1.586 - 1.402 / Math.pow(kVal, 0.83)) * Math.pow(stressRatio, 0.4), -9.185)), -1);
    const aIso = Math.min(50, Math.max(0.1, Number.isFinite(rawAIso) ? rawAIso : 1.0));
    const lnmHours = l10Hours * a1 * aIso;
    const lnmYears = lnmHours / 8760;

    return {
      l10Revs,
      l10Hours,
      l10Years,
      exponent,
      a1,
      aIso,
      lnmHours,
      lnmYears
    };
  }, [dynamicLoadC, equivalentLoadP, speedRpm, bearingType, reliabilityLevel, kappa, contaminationEc, fatigueLimitCu]);

  const loadLifeCurve = useMemo(() => {
    const c = parseFloat(dynamicLoadC) || 28.1;
    const p = parseFloat(equivalentLoadP) || 4.2;
    const rpm = parseFloat(speedRpm) || 1750;
    const exp = bearingType === 'ball' ? 3 : 10 / 3;
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= 16; i++) {
      const load = p * (0.5 + i * 0.1);
      const hrs = (1e6 * Math.pow(c / load, exp)) / (60 * rpm);
      pts.push([Number(load.toFixed(2)), Math.round(hrs)]);
    }
    return pts;
  }, [dynamicLoadC, equivalentLoadP, speedRpm, bearingType]);

  const handleCopySnippet = () => {
    const text = `L10 Bearing Life Analysis (ISO 281):
- Bearing Type: ${bearingType === 'ball' ? 'Ball Bearing (p=3)' : 'Roller Bearing (p=10/3)'}
- Dynamic Load Rating (C): ${dynamicLoadC} kN
- Equivalent Load (P): ${equivalentLoadP} kN
- Speed: ${speedRpm} RPM
- L10 Life: ${calculationResults.l10Revs.toFixed(2)} Million Revolutions
- L10h Life: ${calculationResults.l10Hours.toLocaleString(undefined, { maximumFractionDigits: 0 })} Operating Hours (${calculationResults.l10Years.toFixed(2)} Years 24/7)
Calculated via Reliability Tools: https://reliabilitytools.co.in/tools/bearing-life/`;

    navigator.clipboard.writeText(text);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  const BEARING_PRESETS = [
    { name: "Motor DE (6309)", type: 'ball' as const, c: "55.3", p: "4.2", rpm: "1450", desc: "Ball, L10h ~26k hrs" },
    { name: "Pump DE (6312)", type: 'ball' as const, c: "85.2", p: "8.5", rpm: "2950", desc: "Ball, L10h ~5.6k hrs" },
    { name: "Conveyor (22216)", type: 'roller' as const, c: "245.0", p: "32.0", rpm: "120", desc: "Roller, L10h ~120k hrs" },
    { name: "Gearbox (NU 210)", type: 'roller' as const, c: "68.0", p: "12.0", rpm: "1800", desc: "Roller, L10h ~3k hrs" },
  ];

  const applyBearingPreset = (p: typeof BEARING_PRESETS[0]) => {
    setState(s => ({
      ...s,
      bearingType: p.type,
      dynamicLoadC: p.c,
      equivalentLoadP: p.p,
      speedRpm: p.rpm
    }));
    setErrors({});
  };

  const handleDownloadBearingTemplate = () => {
    const csv = [
      '# ISO 281 Bearing Life Calculation & Asset Register Template',
      '# Generated from https://reliabilitytools.co.in/tools/bearing-life/',
      '',
      'Asset Tag,Machine Name,Bearing Position,Bearing Designation,Bearing Type,Dynamic Load Rating C (kN),Equivalent Dynamic Load P (kN),Speed (RPM),Calculated L10 (Million Revs),Calculated L10h (Hours),ISO 281 Status',
      'PUMP-101,Main Feed Pump,Drive End,6312,Ball,85.2,8.5,2950,1000.0,5649,Design Conforming',
      'MTR-204,45kW Primary Motor,Drive End,6309,Ball,55.3,4.2,1450,2290.4,26326,Design Conforming',
      'CV-001,Primary Belt Conveyor,Head Pulley,22216,Spherical Roller,245.0,32.0,120,892.4,123944,Design Conforming'
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'ISO_281_Bearing_Life_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const faqs = [
    {
      question: 'What is ISO 281 Basic Rating Life (L10)?',
      answer: 'L10 life is the rating life associated with 90% reliability. It specifies the number of revolutions or operating hours that 90% of a population of identical bearings will achieve before showing the first signs of fatigue flaking or spalling under steady operating conditions.'
    },
    {
      question: 'What is the difference between Ball and Roller bearing life exponents?',
      answer: 'Per ISO 281 standard, ball bearings use a life exponent p = 3 due to point contact stress distribution. Roller bearings use p = 10/3 (approx 3.333) due to line contact stress distribution.'
    },
    {
      question: 'How do lubrication and contamination affect real-world bearing life?',
      answer: 'Standard L10 assumes clean lubrication and ideal alignment. For modified life (L10m), ISO 281 introduces life adjustment factors (a1 for reliability level, aISO for contamination, viscosity ratio, and fatigue load limit).'
    }
  ];

  const toolUI = (
    <div ref={toolRef} className="space-y-8">
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Input Panel */}
        <AnimatedContainer animation="slideUp" delay={0.1} className="lg:col-span-1 space-y-6">
          <form onSubmit={handleCalculate} className="bg-slate-50 dark:bg-slate-900/60 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-sm flex items-center gap-2">
                <Settings className="w-4 h-4 text-cyan-500" /> Bearing Parameters
              </h3>
              <button
                type="button"
                onClick={handleDownloadBearingTemplate}
                className="text-xs flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 font-bold"
                title="Download ISO 281 Bearing Life Template (.csv)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" /> Excel Template
              </button>
            </div>

            {/* Application Benchmark Presets */}
            <div className="bg-white dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <span className="flex items-center gap-1.5 text-cyan-600 dark:text-cyan-400">
                  <Zap className="w-3.5 h-3.5" /> Equipment Presets
                </span>
                <span className="text-[10px] text-slate-400 font-normal">Click to load</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {BEARING_PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => applyBearingPreset(p)}
                    className="px-2 py-1.5 rounded-lg text-left text-xs bg-slate-50 dark:bg-slate-900/60 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 border border-slate-200 dark:border-slate-700/60 hover:border-cyan-500/40 transition-all flex flex-col justify-center"
                  >
                    <span className="font-bold truncate text-[11px]">{p.name}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">{p.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Bearing Construction Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setState(s => ({ ...s, bearingType: 'ball' }))}
                  className={`py-2.5 px-3 rounded-xl font-bold text-xs border transition-all ${
                    bearingType === 'ball'
                      ? 'bg-cyan-500 text-white border-cyan-500 shadow-md'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Ball Bearing (p=3)
                </button>
                <button
                  type="button"
                  onClick={() => setState(s => ({ ...s, bearingType: 'roller' }))}
                  className={`py-2.5 px-3 rounded-xl font-bold text-xs border transition-all ${
                    bearingType === 'roller'
                      ? 'bg-cyan-500 text-white border-cyan-500 shadow-md'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Roller (p=10/3)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Basic Dynamic Load Rating C (kN)</span>
                <HelpTooltip text="Catalog dynamic load rating C from manufacturer specifications." />
              </label>
              <input
                type="number"
                step="any"
                value={dynamicLoadC}
                onChange={e => setState(s => ({ ...s, dynamicLoadC: e.target.value }))}
                className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold text-sm outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
              {errors.dynamicLoadC && <p className="text-rose-500 text-xs mt-1 font-semibold">{errors.dynamicLoadC}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Equivalent Dynamic Load P (kN)</span>
                <HelpTooltip text="Calculated equivalent radial + axial dynamic load acting on the bearing." />
              </label>
              <input
                type="number"
                step="any"
                value={equivalentLoadP}
                onChange={e => setState(s => ({ ...s, equivalentLoadP: e.target.value }))}
                className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold text-sm outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
              {errors.equivalentLoadP && <p className="text-rose-500 text-xs mt-1 font-semibold">{errors.equivalentLoadP}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Rotational Speed (RPM)</span>
                <HelpTooltip text="Shaft operating speed in revolutions per minute." />
              </label>
              <input
                type="number"
                step="any"
                value={speedRpm}
                onChange={e => setState(s => ({ ...s, speedRpm: e.target.value }))}
                className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold text-sm outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
              {errors.speedRpm && <p className="text-rose-500 text-xs mt-1 font-semibold">{errors.speedRpm}</p>}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-3">
              <div className="text-[11px] font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-400">ISO 281 Modified Life (a1 &amp; aISO)</div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Reliability (a1)</label>
                  <select value={reliabilityLevel} onChange={e => setState(s => ({ ...s, reliabilityLevel: e.target.value as any }))} className="w-full p-2 text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg">
                    {Object.entries(A1_FACTORS).map(([k, v]) => (
                      <option key={k} value={k}>{v.label} · a1={v.a1}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Viscosity Ratio (κ)</label>
                  <input type="number" step="0.1" min="0.1" max="4" value={kappa} onChange={e => setState(s => ({ ...s, kappa: e.target.value }))} className="w-full p-2 text-xs font-mono bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Contam. Factor (eC)</label>
                  <input type="number" step="0.05" min="0.05" max="1" value={contaminationEc} onChange={e => setState(s => ({ ...s, contaminationEc: e.target.value }))} className="w-full p-2 text-xs font-mono bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Fatigue Limit Cu (kN)</label>
                  <input type="number" step="0.1" min="0.05" value={fatigueLimitCu} onChange={e => setState(s => ({ ...s, fatigueLimitCu: e.target.value }))} className="w-full p-2 text-xs font-mono bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg" />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-extrabold text-sm rounded-xl shadow-lg hover:shadow-cyan-500/25 transition-all transform hover:-translate-y-0.5"
            >
              Calculate L10 &amp; Lnmh Life
            </button>
          </form>
        </AnimatedContainer>

        {/* Results Panel */}
        <AnimatedContainer animation="slideUp" delay={0.2} className="lg:col-span-2 space-y-6">
          <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-cyan-950 p-6 md:p-8 rounded-3xl border border-cyan-500/30 text-white shadow-2xl space-y-8 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-4">
              <div>
                <span className="text-cyan-400 text-xs font-black uppercase tracking-wider">ISO 281 Life Evaluation</span>
                <h4 className="text-2xl md:text-3xl font-black text-white mt-1">L10 Rating Life Output</h4>
              </div>
              <button
                onClick={handleCopySnippet}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold text-white transition-all"
              >
                {copiedSnippet ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copiedSnippet ? 'Copied Summary!' : 'Share Result'}
              </button>
            </div>

            {/* ISO 281 Rating Life Notice Banner */}
            <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-2xl p-4 flex items-start gap-3 text-cyan-200 text-xs leading-relaxed">
              <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-bold mb-0.5">Basic Rating Life (90% Reliability)</strong>
                Per ISO 281, L10 specifies the life that 90% of a group of identical bearings will achieve or exceed before material fatigue flaking occurs.
              </div>
            </div>

            {/* Metric Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
                <div className="text-xs font-bold text-slate-400 mb-1">L10 Operating Hours</div>
                <div className="text-2xl md:text-3xl font-black text-cyan-400">
                  {calculationResults.l10Hours.toLocaleString(undefined, { maximumFractionDigits: 0 })} hrs
                </div>
                <div className="text-[10px] text-slate-400 mt-1 font-semibold">Operating hours (L10h)</div>
              </div>

              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
                <div className="text-xs font-bold text-slate-400 mb-1">L10 Revolutions</div>
                <div className="text-2xl md:text-3xl font-black text-emerald-400">
                  {calculationResults.l10Revs.toFixed(2)} M
                </div>
                <div className="text-[10px] text-slate-400 mt-1 font-semibold">Millions of revolutions</div>
              </div>

              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
                <div className="text-xs font-bold text-slate-400 mb-1">L10 Years (24/7)</div>
                <div className="text-2xl md:text-3xl font-black text-amber-400">
                  {calculationResults.l10Years.toFixed(2)} yrs
                </div>
                <div className="text-[10px] text-slate-400 mt-1 font-semibold">Continuous 24/7 service</div>
              </div>

              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
                <div className="text-xs font-bold text-slate-400 mb-1">Load Ratio (C / P)</div>
                <div className="text-xl font-black text-white">
                  {(parseFloat(dynamicLoadC) / (parseFloat(equivalentLoadP) || 1)).toFixed(2)}
                </div>
                <div className="text-[10px] text-slate-400 mt-1 font-semibold">Dynamic load capacity ratio</div>
              </div>

              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
                <div className="text-xs font-bold text-slate-400 mb-1">Life Exponent (p)</div>
                <div className="text-xl font-black text-white">
                  {calculationResults.exponent.toFixed(2)}
                </div>
                <div className="text-[10px] text-slate-400 mt-1 font-semibold">{bearingType === 'ball' ? 'Ball (point contact)' : 'Roller (line contact)'}</div>
              </div>

              <div className="bg-white/5 border border-white/10 p-5 rounded-2xl">
                <div className="text-xs font-bold text-slate-400 mb-1">Modified Life (Lnmh)</div>
                <div className="text-xl font-black text-cyan-400">
                  {calculationResults.lnmHours.toLocaleString(undefined, { maximumFractionDigits: 0 })} hrs
                </div>
                <div className="text-[10px] text-slate-400 mt-1 font-semibold">a1={calculationResults.a1.toFixed(2)} · aISO={calculationResults.aIso.toFixed(2)} ({calculationResults.lnmYears.toFixed(2)} yrs)</div>
              </div>
            </div>

            {loadLifeCurve.length > 0 && (
              <div className="bg-white/5 border border-white/10 p-4 rounded-2xl h-64">
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Equivalent Load (P) vs. L10h Life Sensitivity Curve
                </div>
                <ReactECharts
                  option={{
                    animation: false,
                    grid: { left: '12%', right: '5%', top: '12%', bottom: '22%' },
                    tooltip: { trigger: 'axis', formatter: (p: any) => `Load P: ${p[0].value[0]} kN<br/>L10h: ${Number(p[0].value[1]).toLocaleString()} hrs`, backgroundColor: 'rgba(15,23,42,0.92)', textStyle: { color: '#f8fafc' } },
                    xAxis: { type: 'value', name: 'Equivalent Load P (kN)', nameLocation: 'middle', nameGap: 24, axisLabel: { color: '#94a3b8' }, splitLine: { show: false } },
                    yAxis: { type: 'value', name: 'L10h (hrs)', axisLabel: { color: '#94a3b8', formatter: (v: number) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : String(v) }, splitLine: { lineStyle: { color: '#334155', type: 'dashed' } } },
                    series: [{
                      type: 'line',
                      data: loadLifeCurve,
                      showSymbol: false,
                      itemStyle: { color: '#22d3ee' },
                      lineStyle: { width: 3 },
                      areaStyle: { color: 'rgba(34,211,238,0.12)' }
                    }]
                  }}
                  style={{ height: 'calc(100% - 24px)', width: '100%' }}
                  opts={{ renderer: 'svg' }}
                />
              </div>
            )}

            <ShareAndExport
              toolName="L10 Bearing Life Calculator (ISO 281)"
              shareUrl={shareUrl}
              resultSummary={`L10h: ${calculationResults.l10Hours.toFixed(0)} hours`}
            />

            <CalculationProofDrawer
              title="ISO 281 Bearing Fatigue Life Derivation"
              standard="ISO 281:2007"
              standardClause="Section 5.1 (Basic Rating Life)"
              steps={[
                {
                  name: 'Load Ratio & Life Exponent',
                  formula: 'p = 3 \\text{ (Ball)} \\quad | \\quad p = \\frac{10}{3} \\text{ (Roller)}',
                  substitution: `C = ${dynamicLoadC} \\text{ kN},\\; P = ${equivalentLoadP} \\text{ kN},\\; p = ${calculationResults.exponent.toFixed(2)}`,
                  result: `\\frac{C}{P} = ${(parseFloat(dynamicLoadC) / (parseFloat(equivalentLoadP) || 1)).toFixed(3)}`,
                  interpretation: 'Higher C/P ratio exponentially extends fatigue life.'
                },
                {
                  name: 'Basic Rating Life in Millions of Revolutions (L10)',
                  formula: 'L_{10} = \\left(\\frac{C}{P}\\right)^p',
                  substitution: `L_{10} = \\left(\\frac{${dynamicLoadC}}{${equivalentLoadP}}\\right)^{${calculationResults.exponent.toFixed(2)}}`,
                  result: `L_{10} = ${calculationResults.l10Revs.toFixed(2)} \\times 10^6 \\text{ revolutions}`
                },
                {
                  name: 'Basic Rating Life in Operating Hours (L10h)',
                  formula: 'L_{10h} = \\frac{10^6}{60 \\cdot n} \\cdot L_{10}',
                  substitution: `L_{10h} = \\frac{10^6}{60 \\cdot ${speedRpm}} \\cdot ${calculationResults.l10Revs.toFixed(2)}`,
                  result: `L_{10h} = ${calculationResults.l10Hours.toLocaleString(undefined, { maximumFractionDigits: 0 })} \\text{ hours}`
                }
              ]}
              assumptions={[
                'Clean, well-lubricated operating environment (uncontaminated film)',
                '90% survival probability (10% failure probability)',
                'Constant equivalent dynamic load P and rotational speed n'
              ]}
            />
          </div>
        </AnimatedContainer>
      </div>
    </div>
  );

  const theoryContent = (
    <div className="space-y-6">
      <h2>ISO 281 Rolling Element Bearing Life Theory</h2>
      <p>
        Rolling element bearings are among the most critical components in industrial rotating machinery. Under clean, properly lubricated operating conditions, bearing failure is caused by fatigue flaking of the rolling elements or raceways.
      </p>

      <h3>The Standard ISO 281 L10 Formula</h3>
      <p>The basic rating life <InlineMath math="L_{10}" /> in millions of revolutions is expressed as:</p>
      <BlockMath math="L_{10} = \left(\frac{C}{P}\right)^p" />

      <p>Where:</p>
      <ul>
        <li><strong>C:</strong> Basic Dynamic Load Rating in kN (from manufacturer rating tables).</li>
        <li><strong>P:</strong> Equivalent Dynamic Bearing Load in kN (<InlineMath math="P = X F_r + Y F_a" />).</li>
        <li><strong>p:</strong> Life exponent (<InlineMath math="p = 3" /> for ball bearings; <InlineMath math="p = 10/3" /> for roller bearings).</li>
      </ul>

      <h3>Converting to Operating Hours</h3>
      <p>To convert millions of revolutions <InlineMath math="L_{10}" /> to operating hours <InlineMath math="L_{10h}" /> at a constant speed RPM:</p>
      <BlockMath math="L_{10h} = \frac{10^6 \times L_{10}}{60 \times \text{RPM}}" />

      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-10 mb-4 flex items-center gap-2">
        📖 Step-by-Step Worked Industrial Example: Slurry Pump DE Bearing (SKF 6312)
      </h3>
      <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <p>
          A continuous mining process operates a heavy centrifugal slurry pump driven by a 2-pole electric motor running at <strong>2,950 RPM</strong>. The pump drive-end (DE) position is fitted with a single-row deep groove ball bearing (Designation <strong>6312</strong>):
        </p>

        <ul className="list-disc pl-6 space-y-1">
          <li><strong>Bearing Type:</strong> Deep Groove Ball Bearing (point contact, <InlineMath math="p = 3" />)</li>
          <li><strong>Catalog Dynamic Load Rating (<InlineMath math="C" />):</strong> <InlineMath math="85.2\text{ kN}" /></li>
          <li><strong>Equivalent Dynamic Radial + Thrust Load (<InlineMath math="P" />):</strong> <InlineMath math="8.5\text{ kN}" /></li>
          <li><strong>Shaft Rotational Speed (<InlineMath math="n" />):</strong> <InlineMath math="2{,}950\text{ RPM}" /></li>
        </ul>

        <div>
          <span className="font-bold text-cyan-600 dark:text-cyan-400">Step 1: Calculate Rating Life in Millions of Revolutions</span>
          <div className="my-2">
            <BlockMath math="L_{10} = \left(\frac{C}{P}\right)^p = \left(\frac{85.2}{8.5}\right)^3 = (10.024)^3 \approx 1{,}007.2\text{ Million Revolutions}" />
          </div>
        </div>

        <div>
          <span className="font-bold text-cyan-600 dark:text-cyan-400">Step 2: Convert to Basic Rating Life Hours (<InlineMath math="L_{10h}" />)</span>
          <div className="my-2">
            <BlockMath math="L_{10h} = \frac{10^6 \times 1{,}007.2}{60 \times 2{,}950} = \frac{1{,}007{,}200{,}000}{177{,}000} \approx 5{,}690\text{ Operating Hours}" />
          </div>
        </div>

        <div>
          <span className="font-bold text-cyan-600 dark:text-cyan-400">Step 3: Evaluate Replacement Interval in 24/7 Operation</span>
          <div className="my-2">
            <BlockMath math="\text{Operating Life} = \frac{5{,}690\text{ hours}}{8{,}760\text{ hours/year}} \approx 0.65\text{ Years (approx 7.8 Months)}" />
          </div>
        </div>

        <div className="p-4 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-xl">
          <span className="font-bold text-slate-800 dark:text-slate-100">💡 Reliability Engineering Assessment:</span>
          <p className="mt-1 text-slate-650 dark:text-slate-400">
            "An <InlineMath math="L_{10h}" /> of 5,690 hours means 10% of bearings in this slurry pump service will suffer fatigue flaking within 8 months. To achieve a 3-year turnaround overhaul target (25,000+ hours), the pump housing should be upgraded to a spherical roller bearing (e.g. <strong>22312</strong>, <InlineMath math="C = 280\text{ kN}, p = 10/3" />), which extends <InlineMath math="L_{10h}" /> to over <strong>54,000 hours</strong> under the identical load."
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <ToolContentLayout
      title="L10 Bearing Life Calculator (ISO 281)"
      description="Calculate Basic Rating Life (L10 in revolutions and L10h in operating hours) for ball and roller bearings per ISO 281 standard."
      toolComponent={toolUI}
      content={theoryContent}
      faqs={faqs}
      keywords="L10 bearing life calculator, ISO 281 bearing life, basic rating life, ball bearing life formula, roller bearing life hours"
      canonicalUrl="https://reliabilitytools.co.in/tools/bearing-life/"
    />
  );
};

export default BearingLifeCalculator;
