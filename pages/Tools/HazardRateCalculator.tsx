import React, { useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import { Activity, Zap, TrendingDown, TrendingUp, MinusCircle } from 'lucide-react';
import HelpTooltip from '../../components/HelpTooltip';
import ToolContentLayout from '../../components/ToolContentLayout';
import TheoryBlock from '../../components/TheoryBlock';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import { useRef } from 'react';


const HazardRateCalculator: React.FC = () => {
  const location = useLocation();
  const qp = React.useMemo(() => new URLSearchParams(location.search), [location.search]);
  const urlBeta = parseFloat(qp.get('beta') || '');
  const urlEta = parseFloat(qp.get('eta') || '');

  const toolRef = useRef<HTMLDivElement>(null);
  const shareUrl = typeof window !== 'undefined' ? window.location.href : 'https://reliabilitytools.co.in/tools/hazard-rate/';
  const [beta, setBeta] = useState<string>(Number.isFinite(urlBeta) && urlBeta > 0 ? String(urlBeta) : '1.5');

  const [eta, setEta] = useState<string>(Number.isFinite(urlEta) && urlEta > 0 ? String(urlEta) : '1000');
  const [timeHorizon, setTimeHorizon] = useState<string>('2000');

  const data = useMemo(() => {
    const b = parseFloat(beta) || 1.5;
    const e = parseFloat(eta) || 1000;
    const maxT = parseFloat(timeHorizon) || 2000;
    const points = [] as Array<{ t: number; h: number }>;

    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * maxT;
      const h = t > 0 ? (b / e) * Math.pow((t / e), b - 1) : 0;
      points.push({ t, h });
    }
    return points;
  }, [beta, eta, timeHorizon]);

  const option = {
    grid: { left: '10%', right: '5%', bottom: '12%' },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const p = params[0];
        return `Time: ${Number(p.value[0]).toFixed(1)}<br/>h(t): ${Number(p.value[1]).toExponential(4)}`;
      },
    },
    xAxis: {
      type: 'value',
      name: 'Time (t)',
      nameLocation: 'middle' as const,
      nameGap: 26,
      axisLabel: { color: '#94a3b8' },
      splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' as const } },
    },
    yAxis: {
      type: 'value',
      name: 'Failure Rate h(t)',
      axisLabel: { color: '#94a3b8' },
      splitLine: { lineStyle: { color: '#e2e8f0' } },
    },
    series: [
      {
        type: 'line',
        showSymbol: false,
        lineStyle: { width: 3, color: '#06b6d4' },
        areaStyle: { color: 'rgba(6,182,212,0.12)' },
        data: data.map((d) => [d.t, d.h]),
      },
    ],
  };

  const ToolComponent = (
    <div className="grid lg:grid-cols-3 gap-8" ref={toolRef}>

      <div className="lg:col-span-1 space-y-6">
        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-cyan-600" /> Weibull Parameters
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
              Shape (beta)
              <HelpTooltip text="Slope of hazard profile." why="beta determines whether failure risk is decreasing, flat, or increasing." />
            </label>
            <input type="number" step="0.1" value={beta} onChange={e => setBeta(e.target.value)} className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-3" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Scale (eta)</label>
            <input type="number" value={eta} onChange={e => setEta(e.target.value)} className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-3" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Time Horizon</label>
            <input type="number" value={timeHorizon} onChange={e => setTimeHorizon(e.target.value)} className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-3" />
          </div>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl h-[450px] flex flex-col">
          <h3 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-600" /> Hazard Rate Function h(t)
          </h3>
          <div className="flex-grow">
            <ReactECharts option={option} opts={{ renderer: 'svg' }} style={{ height: '100%', width: '100%' }} />
          </div>
        </div>
        <div className="mt-4">
          <ShareAndExport 
            toolName="Hazard Rate Analysis"
            shareUrl={shareUrl}
            chartRef={toolRef}
            resultSummary={`Beta: ${beta}`}
            exportData={[
              { Parameter: "Shape (Beta)", Value: beta },
              { Parameter: "Scale (Eta)", Value: eta },
              { Parameter: "Time Horizon", Value: timeHorizon },
              {},
              { Parameter: "--- MODEL ---", Value: beta === '1' ? "Constant (Random)" : parseFloat(beta) < 1 ? "Decreasing (Infant)" : "Increasing (Wear-out)" }
            ]}
          />
        </div>
        <CalculationProofDrawer
          title="Weibull Instantaneous Hazard Rate h(t) Audit"
          standard="IEC 61649"
          standardClause="Failure Rate Function"
          steps={[
            {
              name: 'Weibull Hazard Function',
              formula: 'h(t) = \\frac{\\beta}{\\eta} \\left(\\frac{t}{\\eta}\\right)^{\\beta - 1}',
              substitution: `\\beta = ${beta},\\; \\eta = ${eta},\\; t_{\\max} = ${timeHorizon}`,
              result: `h(${timeHorizon}) = ${(((parseFloat(beta) || 1.5) / (parseFloat(eta) || 1000)) * Math.pow((parseFloat(timeHorizon) || 2000) / (parseFloat(eta) || 1000), (parseFloat(beta) || 1.5) - 1)).toExponential(3)}\\text{ /hr}`
            }
          ]}
        />
      </div>
    </div>

  );

  const Content = (
    <div className="space-y-8 mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
      <div className="text-center mb-10">
        <h2 id="overview" className="text-3xl font-extrabold text-slate-900 dark:text-white mb-4">Hazard Rate Theory</h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">The instantaneous failure rate h(t) describes the conditional probability of failure in the next instant, given survival up to time t.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <TheoryBlock 
          title="Infant Mortality"
          icon={<TrendingDown className="w-5 h-5" />}
          formula="\beta < 1"
          delay={0.1}
        >
          <p>
            The failure rate is high initially but decreases over time. This indicates early-life failures due to manufacturing defects, installation errors, or material flaws.
          </p>
        </TheoryBlock>

        <TheoryBlock 
          title="Random Failures"
          icon={<MinusCircle className="w-5 h-5" />}
          formula="\beta = 1"
          delay={0.2}
        >
          <p>
            The failure rate is constant. The asset does not "age" in a reliability sense; a component that has survived 10 years is just as likely to fail in the next hour as a brand new component.
          </p>
        </TheoryBlock>

        <TheoryBlock 
          title="Wear-Out"
          icon={<TrendingUp className="w-5 h-5" />}
          formula="\beta > 1"
          delay={0.3}
        >
          <p>
            The failure rate increases over time. This indicates components degrading due to fatigue, friction, corrosion, or simple aging. Preventive maintenance is highly effective here.
          </p>
        </TheoryBlock>
      </div>
    </div>
  );

  const faqs = [
    {
        "question": "What is a hazard rate?",
        "answer": "Also known as the conditional failure rate, it is the instantaneous rate of failure at time <em>t</em>. This is related to the hazard profiles in the standard <a href=\"#/mtbf-calculator\" class=\"text-cyan-600 dark:text-cyan-400 font-bold hover:underline\">Bathtub Curve model</a>, given that the component has survived up to time <em>t</em>."
    },
    {
        "question": "How is it different from the failure rate?",
        "answer": "While the average failure rate measures failures over a calendar window, the hazard rate changes dynamically with component age (e.g., rising as wear-out occurs)."
    }
];

  return (
    <ToolContentLayout
      title="Hazard Rate Calculator"
      description="Visualize instantaneous failure rate h(t) using Weibull parameters with high-performance ECharts rendering."
      toolComponent={ToolComponent}
      content={Content}
      faqs={faqs}
      keywords="hazard rate calculator, failure rate lambda, conditional failure probability, constant hazard rate, hazard rate formula, reliability rate, reliability engineering calculator"
      canonicalUrl="https://reliabilitytools.co.in/tools/hazard-rate/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Hazard Rate Calculator', applicationCategory: 'UtilitiesApplication' }}
    />
  );
};

export default HazardRateCalculator;