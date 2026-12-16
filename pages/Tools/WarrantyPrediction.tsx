import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import { useRef } from 'react';

import ReactECharts from 'echarts-for-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import TheoryBlock from '../../components/TheoryBlock';
import { useShareableState } from '../../hooks/useShareableState';

const WarrantyPrediction: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const [wState, setWState, shareUrl] = useShareableState({
    beta: 1.5, eta: 24, salesPerMonth: 1000, monthsOfSales: 12, warrantyLength: 12, costPerReturn: 250
  });
  const { beta, eta, salesPerMonth, monthsOfSales, warrantyLength, costPerReturn } = wState;
  const setBeta = (v: number) => setWState(s => ({ ...s, beta: v }));
  const setEta = (v: number) => setWState(s => ({ ...s, eta: v }));
  const setSalesPerMonth = (v: number) => setWState(s => ({ ...s, salesPerMonth: v }));
  const setMonthsOfSales = (v: number) => setWState(s => ({ ...s, monthsOfSales: v }));
  const setWarrantyLength = (v: number) => setWState(s => ({ ...s, warrantyLength: v }));
  const setCostPerReturn = (v: number) => setWState(s => ({ ...s, costPerReturn: v }));

  const { forecast, summary } = useMemo(() => {
    const forecastData = [] as Array<{ month: number; failures: number; cost: number }>;
    let totalFailures = 0;

    for (let futureMonth = 1; futureMonth <= warrantyLength; futureMonth++) {
      let monthlyFailures = 0;
      for (let cohort = 1; cohort <= monthsOfSales; cohort++) {
        const ageAtStartOfMonth = (cohort - 1) + (futureMonth - 1);
        const ageAtEndOfMonth = ageAtStartOfMonth + 1;
        if (ageAtEndOfMonth > warrantyLength) continue;

        const cdfStart = 1 - Math.exp(-Math.pow(ageAtStartOfMonth / eta, beta));
        const cdfEnd = 1 - Math.exp(-Math.pow(ageAtEndOfMonth / eta, beta));
        monthlyFailures += salesPerMonth * (cdfEnd - cdfStart);
      }

      forecastData.push({ month: futureMonth, failures: monthlyFailures, cost: monthlyFailures * costPerReturn });
      totalFailures += monthlyFailures;
    }

    return { forecast: forecastData, summary: { totalFailures, liability: totalFailures * costPerReturn } };
  }, [beta, eta, salesPerMonth, monthsOfSales, warrantyLength, costPerReturn]);

  const option = {
    grid: { left: '8%', right: '8%', bottom: '12%' },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' as const },
      formatter: (params: any[]) => {
        const units = params.find((p) => p.seriesName === 'Units');
        const cost = params.find((p) => p.seriesName === 'Cost');
        return `Month ${units.axisValue}<br/>Units: ${Number(units.value).toFixed(0)}<br/>Cost: $${Number(cost.value).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
      }
    },
    xAxis: {
      type: 'category',
      name: 'Future Month',
      data: forecast.map((f) => f.month),
      axisLabel: { color: '#94a3b8' },
    },
    yAxis: [
      {
        type: 'value',
        name: 'Units Returned',
        axisLabel: { color: '#0ea5e9' },
        splitLine: { lineStyle: { color: '#e2e8f0' } },
      },
      {
        type: 'value',
        name: 'Cost ($)',
        axisLabel: { color: '#f59e0b', formatter: (v: number) => `$${Math.round(v / 1000)}k` },
      }
    ],
    series: [
      {
        name: 'Units',
        type: 'bar',
        itemStyle: { color: '#0ea5e9' },
        data: forecast.map((f) => f.failures),
      },
      {
        name: 'Cost',
        type: 'line',
        yAxisIndex: 1,
        showSymbol: false,
        lineStyle: { color: '#f59e0b', width: 2 },
        data: forecast.map((f) => f.cost),
      },
    ],
  };

  const ToolComponent = (
    <div className="grid lg:grid-cols-3 gap-8" ref={toolRef}>

      <div className="lg:col-span-1 space-y-4">
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl space-y-4">
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setWState({ beta: 1.5, eta: 24, salesPerMonth: 1000, monthsOfSales: 12, warrantyLength: 12, costPerReturn: 250 })} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded hover:border-cyan-500">12-Mo Industrial Pump</button>
            <button type="button" onClick={() => setWState({ beta: 0.8, eta: 48, salesPerMonth: 2500, monthsOfSales: 18, warrantyLength: 24, costPerReturn: 180 })} className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded hover:border-cyan-500">Infant Mortality Electronics</button>
          </div>
          <h3 className="font-bold text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 pb-2">Product Reliability</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Shape (beta)</label>
              <input type="number" step="0.1" value={beta} onChange={e => setBeta(parseFloat(e.target.value) || 0)} className="w-full p-2 text-sm border rounded dark:bg-slate-800 dark:border-slate-700" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Scale (eta mo)</label>
              <input type="number" step="1" value={eta} onChange={e => setEta(parseFloat(e.target.value) || 0)} className="w-full p-2 text-sm border rounded dark:bg-slate-800 dark:border-slate-700" />
            </div>
          </div>

          <h3 className="font-bold text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 pb-2 mt-6">Sales and Cost Data</h3>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Avg Sales / Month</label>
            <input type="number" value={salesPerMonth} onChange={e => setSalesPerMonth(parseFloat(e.target.value) || 0)} className="w-full p-2 text-sm border rounded dark:bg-slate-800 dark:border-slate-700" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Past Months of Sales</label>
            <input type="number" value={monthsOfSales} onChange={e => setMonthsOfSales(parseFloat(e.target.value) || 0)} className="w-full p-2 text-sm border rounded dark:bg-slate-800 dark:border-slate-700" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Warranty (mo)</label>
              <input type="number" value={warrantyLength} onChange={e => setWarrantyLength(parseFloat(e.target.value) || 0)} className="w-full p-2 text-sm border rounded dark:bg-slate-800 dark:border-slate-700" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Cost / Return ($)</label>
              <input type="number" value={costPerReturn} onChange={e => setCostPerReturn(parseFloat(e.target.value) || 0)} className="w-full p-2 text-sm border rounded dark:bg-slate-800 dark:border-slate-700" />
            </div>
          </div>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30 p-6 rounded-xl">
          <h3 className="text-amber-800 dark:text-amber-300 font-bold flex items-center gap-2 mb-4"><ShieldAlert className="w-5 h-5" /> Expected Warranty Liability</h3>
          <div className="text-4xl font-black text-amber-600 dark:text-amber-400 mb-2">
            ${summary.liability.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
          <p className="text-sm text-amber-700 dark:text-amber-500">
            Predicted cost for {summary.totalFailures.toLocaleString(undefined, { maximumFractionDigits: 0 })} returned units over the next {warrantyLength} months.
          </p>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="h-[500px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4 px-4 pt-2">Forecasted Monthly Returns (Next {warrantyLength} Months)</h3>
          <div className="flex-grow min-h-0">
            <ReactECharts option={option} opts={{ renderer: 'svg' }} style={{ height: '100%', width: '100%' }} />
          </div>
        </div>
        <div className="mt-4">
          <ShareAndExport 
            toolName="Warranty Prediction"
            shareUrl={shareUrl}
            chartRef={toolRef}
            resultSummary={`Liability: $${summary.liability.toLocaleString()}`}
            exportData={[
              { Parameter: "Beta (Shape)", Value: beta.toString() },
              { Parameter: "Eta (Scale mo)", Value: eta.toString() },
              { Parameter: "Sales per Month", Value: salesPerMonth.toString() },
              { Parameter: "Months of Sales", Value: monthsOfSales.toString() },
              { Parameter: "Warranty Length", Value: warrantyLength.toString() },
              { Parameter: "Cost per Return", Value: "$" + costPerReturn.toString() },
              {},
              { Parameter: "--- RESULTS ---", Value: "" },
              { Parameter: "Total Failures", Value: Math.round(summary.totalFailures).toString() },
              { Parameter: "Total Liability", Value: "$" + summary.liability.toLocaleString() }
            ]}
          />
        </div>
        <CalculationProofDrawer
          title="Weibull Cohort Warranty Liability Audit"
          standard="IEC 61649 / Nelson Cohort Superposition"
          standardClause="Monthly Return & Financial Reserve"
          steps={[
            {
              name: 'Cohort Superposition Return Forecast',
              formula: 'N_{\\text{claims}} = \\sum_{c} N_c \\cdot \\left[F(t_{\\text{end}}) - F(t_{\\text{start}})\\right]',
              substitution: `\\beta=${beta},\\; \\eta=${eta}\\text{ mo},\\; \\text{Sales}=${salesPerMonth}/\\text{mo},\\; W=${warrantyLength}\\text{ mo}`,
              result: `${Math.round(summary.totalFailures).toLocaleString()}\\text{ returns} \\; (\\$${Math.round(summary.liability).toLocaleString()})`
            }
          ]}
        />
      </div>
    </div>

  );

  const Content = (
    <div className="space-y-8 mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
      <div className="text-center mb-10">
        <h2 id="overview" className="text-3xl font-extrabold text-slate-900 dark:text-white mb-4">Warranty Forecasting Theory</h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Accurately predict future return volumes and financial liability by cross-referencing Weibull reliability characteristics with historical cohort sales data.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <TheoryBlock 
          title="Cohort Superposition"
          icon={<ShieldAlert className="w-5 h-5" />}
          formula="N_{\text{claims}}(t) = N_{\text{units}} \cdot \left[1 - \exp\!\left(-\left(\frac{t}{\eta}\right)^\beta\right)\right]"
          delay={0.1}
        >
          <p>
            Unlike naive forecasting, this model superimposes the Cumulative Distribution Function (CDF) of the Weibull curve across staggering months of sales. To estimate these shape parameters first, use our <Link to="/weibull-analysis" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">Weibull Analysis Tool</Link> to fit historical data.
          </p>
        </TheoryBlock>
      </div>
    </div>
  );

  const faqs = [
    {
        "question": "What is the purpose of warranty prediction modeling?",
        "answer": "It forecasts future product failures and return rates over the warranty period based on product reliability parameters, helping companies set financial reserves and warranty terms."
    },
    {
        "question": "Which distribution is best for warranty forecasting?",
        "answer": "The Weibull distribution is widely preferred as it accommodates infant mortality, constant random failures, and wear-out failure characteristics."
    }
];

  return (
    <ToolContentLayout
      title="Warranty Prediction Model"
      description="Estimate future warranty liabilities and return volumes with industrial-scale chart rendering."
      toolComponent={ToolComponent}
      content={Content}
      faqs={faqs}
      keywords="warranty prediction model, warranty cost estimator, Weibull warranty calculator, product return forecasting, claims projection calculator, reliability engineering calculator"
      canonicalUrl="https://reliabilitytools.co.in/tools/warranty/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Warranty Forecaster', applicationCategory: 'BusinessApplication' }}
    />
  );
};

export default WarrantyPrediction;
