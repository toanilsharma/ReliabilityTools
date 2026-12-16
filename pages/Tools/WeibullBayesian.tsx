import React, { useState, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { BarChart2, Zap } from 'lucide-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import RelatedTools from '../../components/RelatedTools';
import { useTheme } from '../../context/ThemeContext';
import { useShareableState } from '../../hooks/useShareableState';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

const WeibullBayesian: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [wbState, setWbState, shareUrl] = useShareableState({
    priorMtbf: '10000', priorPseudoFailures: '3', testHours: '15000', observedFailures: '0', betaShape: '1.5', missionHours: '2000'
  });
  const { priorMtbf, priorPseudoFailures, testHours, observedFailures, betaShape, missionHours } = wbState;
  const setPriorMtbf = (v: string) => setWbState(s => ({ ...s, priorMtbf: v }));
  const setPriorPseudoFailures = (v: string) => setWbState(s => ({ ...s, priorPseudoFailures: v }));
  const setTestHours = (v: string) => setWbState(s => ({ ...s, testHours: v }));
  const setObservedFailures = (v: string) => setWbState(s => ({ ...s, observedFailures: v }));
  const setBetaShape = (v: string) => setWbState(s => ({ ...s, betaShape: v }));
  const setMissionHours = (v: string) => setWbState(s => ({ ...s, missionHours: v }));

  const res = useMemo(() => {
    const theta0 = Math.max(10, parseFloat(priorMtbf) || 10000);
    const alpha0 = Math.max(0.5, parseFloat(priorPseudoFailures) || 3);
    const beta0 = alpha0 * theta0; // Prior total pseudo-time
    const tTest = Math.max(0, parseFloat(testHours) || 0);
    const rObs = Math.max(0, parseFloat(observedFailures) || 0);
    const bShape = Math.max(0.2, parseFloat(betaShape) || 1.5);
    const tMission = Math.max(1, parseFloat(missionHours) || 2000);

    const alphaPost = alpha0 + rObs;
    const betaPost = beta0 + tTest;
    const postMeanMtbf = betaPost / alphaPost;
    const postLambda = alphaPost / betaPost;
    // Lower 90% credibility bound (approx normal/gamma quantile for display)
    const z90 = 1.2816;
    const postLowerMtbf = betaPost / (alphaPost + z90 * Math.sqrt(alphaPost));
    const missionRel = Math.exp(-Math.pow(tMission / postMeanMtbf, bShape)) * 100;

    return { alpha0, beta0, alphaPost, betaPost, postMeanMtbf, postLowerMtbf, postLambda, missionRel };
  }, [priorMtbf, priorPseudoFailures, testHours, observedFailures, betaShape, missionHours]);

  const chartOption = useMemo(() => {
    const minM = Math.max(500, res.postMeanMtbf * 0.3);
    const maxM = res.postMeanMtbf * 2.2;
    const priorPts: [number, number][] = [];
    const postPts: [number, number][] = [];
    const theta0 = parseFloat(priorMtbf) || 10000;
    for (let i = 0; i <= 40; i++) {
      const m = minM + (i / 40) * (maxM - minM);
      const sd0 = theta0 / Math.sqrt(res.alpha0);
      const sd1 = res.postMeanMtbf / Math.sqrt(res.alphaPost);
      const y0 = Math.exp(-0.5 * Math.pow((m - theta0) / sd0, 2));
      const y1 = Math.exp(-0.5 * Math.pow((m - res.postMeanMtbf) / sd1, 2));
      priorPts.push([Math.round(m), Number(y0.toFixed(3))]);
      postPts.push([Math.round(m), Number(y1.toFixed(3))]);
    }
    return {
      animation: false,
      grid: { left: '10%', right: '5%', top: '14%', bottom: '20%' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['Prior Belief', 'Posterior Updated'], textStyle: { color: '#94a3b8', fontSize: 11 }, top: 0 },
      xAxis: { type: 'value', name: 'MTBF / Scale (hrs)', nameLocation: 'middle', nameGap: 24, axisLabel: { color: '#94a3b8' } },
      yAxis: { type: 'value', name: 'Relative Density', axisLabel: { show: false }, splitLine: { lineStyle: { color: theme === 'dark' ? '#334155' : '#e2e8f0', type: 'dashed' } } },
      series: [
        { name: 'Prior Belief', type: 'line', showSymbol: false, data: priorPts, lineStyle: { width: 2, type: 'dashed', color: '#94a3b8' } },
        { name: 'Posterior Updated', type: 'line', showSymbol: false, data: postPts, lineStyle: { width: 3, color: '#06b6d4' }, areaStyle: { color: 'rgba(6,182,212,0.12)' } },
      ],
    };
  }, [res, priorMtbf, theme]);

  const ToolComponent = (
    <div ref={toolRef} className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-3 bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => { setPriorMtbf('10000'); setPriorPseudoFailures('3'); setTestHours('15000'); setObservedFailures('0'); setBetaShape('1.5'); setMissionHours('2000'); }} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500 flex items-center gap-1"><Zap className="w-3 h-3 text-cyan-500" /> Zero-Failure Field Test</button>
          <button type="button" onClick={() => { setPriorMtbf('25000'); setPriorPseudoFailures('4'); setTestHours('12000'); setObservedFailures('2'); setBetaShape('2.0'); setMissionHours('5000'); }} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500">Small-Sample Update</button>
        </div>
        <div><label className="font-bold text-slate-500 block mb-1">Prior Mean MTBF (hrs)</label><input type="number" value={priorMtbf} onChange={e => setPriorMtbf(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        <div><label className="font-bold text-slate-500 block mb-1">Prior Weight (Pseudo-Failures α₀)</label><input type="number" step="0.5" min="0.5" value={priorPseudoFailures} onChange={e => setPriorPseudoFailures(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        <div><label className="font-bold text-cyan-600 block mb-1">New Test Hours (T)</label><input type="number" min="0" value={testHours} onChange={e => setTestHours(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        <div><label className="font-bold text-cyan-600 block mb-1">Observed Failures (r)</label><input type="number" min="0" value={observedFailures} onChange={e => setObservedFailures(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
          <div><label className="font-bold text-slate-500 block mb-1">Weibull β</label><input type="number" step="0.1" value={betaShape} onChange={e => setBetaShape(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
          <div><label className="font-bold text-slate-500 block mb-1">Mission (hrs)</label><input type="number" value={missionHours} onChange={e => setMissionHours(e.target.value)} className="w-full p-2 font-mono bg-white dark:bg-slate-800 border rounded-lg" /></div>
        </div>
        <BlockMath math="\theta_{\text{post}} = \frac{\alpha_0 \theta_0 + T}{\alpha_0 + r}" />
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">Posterior Mean MTBF</div>
            <div className="text-3xl font-black font-mono text-cyan-600 dark:text-cyan-400 mt-1">{Math.round(res.postMeanMtbf).toLocaleString()}h</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">90% Lower Credible Bound</div>
            <div className="text-3xl font-black font-mono text-emerald-500 mt-1">{Math.round(res.postLowerMtbf).toLocaleString()}h</div>
          </div>
          <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="text-[10px] font-bold uppercase text-slate-400">Mission Reliability</div>
            <div className="text-3xl font-black font-mono text-purple-600 dark:text-purple-400 mt-1">{res.missionRel.toFixed(2)}%</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 h-64">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-cyan-600" /> Prior vs. Posterior Belief Distribution
          </div>
          <ReactECharts option={chartOption} style={{ height: 'calc(100% - 24px)', width: '100%' }} opts={{ renderer: 'svg' }} />
        </div>

        <ShareAndExport
          toolName="Weibull-Bayesian Updating Calculator"
          shareUrl={shareUrl}
          chartRef={toolRef}
          resultSummary={`Posterior MTBF=${Math.round(res.postMeanMtbf)}h`}
          exportData={[
            { Parameter: 'Prior MTBF (hrs)', Value: priorMtbf },
            { Parameter: 'Test Hours', Value: testHours },
            { Parameter: 'Observed Failures', Value: observedFailures },
            { Parameter: 'Posterior Mean MTBF (hrs)', Value: Math.round(res.postMeanMtbf) },
            { Parameter: '90% Lower Credible Bound (hrs)', Value: Math.round(res.postLowerMtbf) },
          ]}
        />
        <CalculationProofDrawer
          title="Conjugate Gamma-Poisson Bayesian Updating Audit"
          standard="IEC 61649 / NASA Bayesian Reliability"
          standardClause="Zero-Failure & Small-Sample Updating"
          steps={[
            {
              name: 'Conjugate Posterior Parameters',
              formula: '\\alpha_{\\text{post}} = \\alpha_0 + r,\\quad \\beta_{\\text{post}} = \\alpha_0\\theta_0 + T',
              substitution: `\\alpha_{\\text{post}} = ${res.alpha0} + ${observedFailures},\\; \\beta_{\\text{post}} = ${Math.round(res.beta0)} + ${testHours}`,
              result: `\\theta_{\\text{post}} = ${Math.round(res.postMeanMtbf).toLocaleString()}\\text{ hrs}`
            }
          ]}
        />
      </div>
    </div>
  );

  return (
    <ToolContentLayout
      title="Weibull-Bayesian Reliability Updating Calculator"
      description="Combine prior fleet reliability data with zero-failure or small-sample field tests using Bayesian updating for posterior MTBF and credible bounds."
      toolComponent={ToolComponent}
      content={<RelatedTools currentToolId="weibull-bayesian" />}
      faqs={[
        { question: 'Why use Bayesian updating for zero-failure tests?', answer: 'When field tests are expensive and yield 0 failures, classical confidence bounds can be overly pessimistic. Bayesian updating formally blends prior engineering/fleet data with new test hours.' },
        { question: 'What is α₀ (Prior Weight)?', answer: 'α₀ represents how strongly you weight the prior MTBF, expressed as equivalent pseudo-failures (e.g., α₀ = 2–5 for moderate fleet history).' }
      ]}
      canonicalUrl="https://reliabilitytools.co.in/tools/weibull-bayesian/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Weibull-Bayesian Calculator', applicationCategory: 'UtilitiesApplication' }}
    />
  );
};

export default WeibullBayesian;
