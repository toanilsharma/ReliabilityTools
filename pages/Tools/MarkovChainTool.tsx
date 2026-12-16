import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Network, Plus, Trash2, ArrowRightCircle, Target, GitMerge, Settings } from 'lucide-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import HelpTooltip from '../../components/HelpTooltip';
import TheoryBlock from '../../components/TheoryBlock';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '../../context/ThemeContext';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import { useRef } from 'react';
import { useToast } from '../../context/ToastContext';
import 'katex/dist/katex.min.css';
import { InlineMath } from 'react-katex';
import { useShareableState } from '../../hooks/useShareableState';


// Simple Gaussian Elimination to solve linear systems A * x = B
const solveLinearSystem = (A: number[][], B: number[]) => {
  const n = B.length;
  // Create augmented matrix
  const M = A.map((row, i) => [...row, B[i]]);

  for (let i = 0; i < n; i++) {
    // Search for maximum in this column
    let maxEl = Math.abs(M[i][i]);
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(M[k][i]) > maxEl) {
        maxEl = Math.abs(M[k][i]);
        maxRow = k;
      }
    }

    // Swap maximum row with current row
    for (let k = i; k < n + 1; k++) {
      const tmp = M[maxRow][k];
      M[maxRow][k] = M[i][k];
      M[i][k] = tmp;
    }

    if (Math.abs(M[i][i]) < 1e-12) continue; // Singular

    // Make all rows below this one 0 in current column
    for (let k = i + 1; k < n; k++) {
      const c = -M[k][i] / M[i][i];
      for (let j = i; j < n + 1; j++) {
        if (i === j) {
          M[k][j] = 0;
        } else {
          M[k][j] += c * M[i][j];
        }
      }
    }
  }

  // Solve equation Ax=b for an upper triangular matrix M
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    if (Math.abs(M[i][i]) < 1e-12) return null; // Unsolvable
    x[i] = M[i][n] / M[i][i];
    for (let k = i - 1; k >= 0; k--) {
      M[k][n] -= M[k][i] * x[i];
    }
  }
  return x;
};

// Calculate steady state vector pi for continuous-time Markov chain using rate matrix Q
// pi * Q = 0 and sum(pi) = 1
// We transpose Q so Q^T * pi^T = 0.
// Then replace last row of Q^T with 1s, and set last element of B to 1.
const calculateSteadyState = (Q: number[][]) => {
  const n = Q.length;
  if (n === 0) return [];
  
  // Create Q Transpose
  const QT = Array(n).fill(0).map(() => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      QT[j][i] = Q[i][j];
    }
  }

  // Replace last row with 1s for the probability constraint sum(P) = 1
  for (let j = 0; j < n; j++) {
    QT[n - 1][j] = 1;
  }

  // B vector is [0, 0, ..., 1]
  const B = Array(n).fill(0);
  B[n - 1] = 1;

  const res = solveLinearSystem(QT, B);
  return res || Array(n).fill(0);
};

const MarkovChainTool: React.FC = () => {
  const { showToast } = useToast();
  const toolRef = useRef<HTMLDivElement>(null);
  const [mcState, setMcState, shareUrl] = useShareableState<{
    states: { id: string; name: string }[];
    rates: Record<string, Record<string, number>>;
  }>({
    states: [
      { id: 'S1', name: 'Working (OK)' },
      { id: 'S2', name: 'Degraded' },
      { id: 'S3', name: 'Failed (Repair)' }
    ],
    rates: {
      'S1': { 'S2': 0.005, 'S3': 0.001 },
      'S2': { 'S1': 0.010, 'S3': 0.008 },
      'S3': { 'S1': 0.050, 'S2': 0.000 }
    }
  });
  const { states, rates } = mcState;
  const setStates = (next: { id: string; name: string }[]) => setMcState(s => ({ ...s, states: next }));
  const setRates = (updater: Record<string, Record<string, number>> | ((prev: Record<string, Record<string, number>>) => Record<string, Record<string, number>>)) => {
    setMcState(s => ({ ...s, rates: typeof updater === 'function' ? updater(s.rates) : updater }));
  };

  const addState = () => {
    const newId = `S${Math.max(0, ...states.map(s => parseInt(s.id.replace('S', '')) || 0)) + 1}`;
    setStates([...states, { id: newId, name: `New State ${newId}` }]);
    setRates(prev => ({
      ...prev,
      [newId]: {}
    }));
  };

  const removeState = (idToRemove: string) => {
    if (states.length <= 2) {
      showToast('System must have at least 2 states.', 'warning');
      return;
    }
    setStates(states.filter(s => s.id !== idToRemove));
    
    // Clean up rates
    const newRates = { ...rates };
    delete newRates[idToRemove];
    Object.keys(newRates).forEach(fromId => {
      const row = { ...newRates[fromId] };
      delete row[idToRemove];
      newRates[fromId] = row;
    });
    setRates(newRates);
  };

  const updateRate = (fromId: string, toId: string, val: number) => {
    setRates(prev => ({
      ...prev,
      [fromId]: {
        ...(prev[fromId] || {}),
        [toId]: val
      }
    }));
  };

  const updateStateName = (id: string, name: string) => {
    setStates(states.map(s => s.id === id ? { ...s, name } : s));
  };

  const { QMatrix, steadyStates, availability, transientCurve } = useMemo(() => {
    const n = states.length;
    const Q = Array(n).fill(0).map(() => Array(n).fill(0));
    
    // Fill off-diagonals
    for (let i = 0; i < n; i++) {
        let rowSum = 0;
        for (let j = 0; j < n; j++) {
            if (i !== j) {
                const rate = rates[states[i].id]?.[states[j].id] || 0;
                Q[i][j] = rate;
                rowSum += rate;
            }
        }
        // Fill diagonal
        Q[i][i] = -rowSum;
    }

    const ss = calculateSteadyState(Q);
    
    // Calculate simple availability: sum of probabilities of states not containing "Fail"
    let avail = 0;
    ss.forEach((p, idx) => {
      if (!states[idx].name.toLowerCase().includes('fail')) avail += p;
    });

    // Transient P(t) time-domain curve via Euler integration dP/dt = P(t)*Q
    let pCurr = Array(n).fill(0);
    if (n > 0) pCurr[0] = 1;
    const transientCurve: Array<[number, number]> = [];
    const dt = 0.5;
    const totalHours = 300;
    const steps = Math.round(totalHours / dt);
    for (let step = 0; step <= steps; step++) {
      if (step % 20 === 0) {
        let aT = 0;
        pCurr.forEach((pv, idx) => {
          if (!states[idx].name.toLowerCase().includes('fail')) aT += pv;
        });
        transientCurve.push([Number((step * dt).toFixed(0)), Number((aT * 100).toFixed(3))]);
      }
      const nextP = [...pCurr];
      for (let i = 0; i < n; i++) {
        let dp = 0;
        for (let k = 0; k < n; k++) dp += pCurr[k] * Q[k][i];
        nextP[i] = Math.max(0, pCurr[i] + dp * dt);
      }
      const sumP = nextP.reduce((a, b) => a + b, 0) || 1;
      pCurr = nextP.map(v => v / sumP);
    }

    return { QMatrix: Q, steadyStates: ss, availability: avail, transientCurve };
  }, [states, rates]);

  const { theme } = useTheme();
  const chartColors = {
    axis: theme === 'dark' ? '#94a3b8' : '#64748b',
  };


  const ToolComponent = (
    <div className="grid lg:grid-cols-3 gap-8" ref={toolRef}>

      <div className="lg:col-span-1 space-y-6">
        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap gap-1.5 mb-4">
            <button
              type="button"
              onClick={() => {
                setStates([{ id: 'S1', name: 'Working (OK)' }, { id: 'S2', name: 'Degraded' }, { id: 'S3', name: 'Failed (Repair)' }]);
                setRates({ S1: { S2: 0.005, S3: 0.001 }, S2: { S1: 0.01, S3: 0.008 }, S3: { S1: 0.05, S2: 0 } });
              }}
              className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded hover:border-cyan-500 text-slate-600 dark:text-slate-300"
            >
              3-State Pump
            </button>
            <button
              type="button"
              onClick={() => {
                setStates([{ id: 'S1', name: '2/2 Working' }, { id: 'S2', name: '1/2 Degraded' }, { id: 'S3', name: '0/2 Failed' }]);
                setRates({ S1: { S2: 0.002, S3: 0.0001 }, S2: { S1: 0.08, S3: 0.001 }, S3: { S1: 0.04, S2: 0.06 } });
              }}
              className="px-2 py-1 text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded hover:border-cyan-500 text-slate-600 dark:text-slate-300"
            >
              1oo2 + CCF
            </button>
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-4 flex justify-between items-center">
            System States
            <button onClick={addState} className="text-xs bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 px-2 py-1 rounded hover:bg-cyan-200 flex items-center gap-1"><Plus className="w-3 h-3"/> Add</button>
          </h3>
          
          <div className="space-y-3">
            {states.map((s, idx) => (
              <div key={s.id} className={`flex items-center gap-2 p-2 rounded border ${s.name.toLowerCase().includes('fail') ? 'bg-red-50 dark:bg-red-900/10 border-red-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
                <div className="text-xs font-mono font-bold text-slate-500 w-6">S{idx+1}</div>
                <input 
                  value={s.name} onChange={(e) => updateStateName(s.id, e.target.value)} 
                  className="flex-grow text-sm bg-transparent border-none focus:ring-0 p-0 dark:text-slate-200" 
                />
                <button onClick={() => removeState(s.id)} className="text-red-400 hover:text-red-500"><Trash2 className="w-4 h-4"/></button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-indigo-50 dark:bg-indigo-900/10 p-6 rounded-xl border border-indigo-100 dark:border-indigo-800/30 text-center shadow-sm">
           <h3 className="text-sm font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-widest mb-2 flex items-center justify-center gap-2"><Target className="w-4 h-4" /> System Availability</h3>
           <div className="text-4xl font-bold text-slate-900 dark:text-white my-2">{(availability * 100).toFixed(4)}%</div>
           <p className="text-xs text-indigo-700/80 dark:text-indigo-400">Sum of steady-state probabilities for non-failed states.</p>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-6">
        <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-4">Transition Rates Matrix (Failures/Repairs per hour)</h3>
          
          <table className="w-full text-sm text-left">
            <thead>
              <tr>
                <th className="p-2 border-b-2 border-slate-300 dark:border-slate-700 font-bold text-slate-500 uppercase text-xs">From \ To</th>
                {states.map(s => <th key={`h-${s.id}`} className="p-2 border-b-2 border-slate-300 dark:border-slate-700 font-bold text-slate-800 dark:text-slate-200">{s.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {states.map((fromS, i) => (
                <tr key={`r-${fromS.id}`} className="border-b border-slate-200 dark:border-slate-800/50">
                  <td className="p-2 font-bold text-slate-700 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/30 rounded-l">{fromS.name}</td>
                  {states.map((toS, j) => (
                    <td key={`c-${fromS.id}-${toS.id}`} className="p-1">
                      {i === j ? (
                        <div className="text-slate-400 text-center text-xs p-2 bg-slate-100 dark:bg-slate-800/50 rounded cursor-not-allowed border border-dashed border-slate-300 dark:border-slate-700">
                          {QMatrix[i][j].toFixed(4)}
                        </div>
                      ) : (
                        <input 
                          type="number" step="0.001" min="0" placeholder="0.0"
                          value={rates[fromS.id]?.[toS.id] || ''}
                          onChange={(e) => updateRate(fromS.id, toS.id, parseFloat(e.target.value) || 0)}
                          className="w-full text-center text-sm p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded focus:border-cyan-500 outline-none transition-colors"
                        />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2"><ArrowRightCircle className="w-4 h-4 text-cyan-500" /> Steady-State Probabilities</h3>
          <div className="grid md:grid-cols-3 gap-4">
            {states.map((s, i) => (
              <div key={`prob-${s.id}`} className={`p-4 rounded-lg flex flex-col items-center justify-center border shadow-sm ${s.name.toLowerCase().includes('fail') ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/50' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1 text-center">{s.name}</span>
                <span className="text-2xl font-mono text-slate-900 dark:text-white">{(steadyStates[i] * 100).toFixed(2)}%</span>
              </div>
            ))}
          </div>

          <div className="mt-6 h-64">
            <ReactECharts
              option={{
                animation: false,
                tooltip: { trigger: 'item', formatter: '{b}: {d}%', backgroundColor: 'rgba(15, 23, 42, 0.9)', textStyle: { color: '#f8fafc' }, borderColor: '#334155' },
                series: [{
                  type: 'pie',
                  radius: ['40%', '70%'],
                  avoidLabelOverlap: true,
                  itemStyle: { borderRadius: 8, borderColor: theme === 'dark' ? '#1e293b' : '#ffffff', borderWidth: 2 },
                  label: { color: chartColors.axis, fontSize: 11 },
                  data: states.map((s, i) => ({
                    name: s.name,
                    value: parseFloat((steadyStates[i] * 100).toFixed(2)),
                    itemStyle: { color: s.name.toLowerCase().includes('fail') ? '#ef4444' : s.name.toLowerCase().includes('degrad') ? '#f59e0b' : '#06b6d4' }
                  }))
                }]
              }}
              style={{ height: '100%', width: '100%' }}
              opts={{ renderer: 'svg' }}
            />
          </div>
          <div className="mt-6 h-56 border-t border-slate-200 dark:border-slate-800 pt-4">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Transient Availability A(t) Over First 300 Hours
            </h4>
            <ReactECharts
              option={{
                animation: false,
                grid: { left: '12%', right: '5%', top: '10%', bottom: '22%' },
                tooltip: { trigger: 'axis', formatter: (p: any) => `Time: ${p[0].value[0]}h<br/>Availability: ${p[0].value[1]}%`, backgroundColor: 'rgba(15,23,42,0.9)', textStyle: { color: '#f8fafc' } },
                xAxis: { type: 'value', name: 'Time (hrs)', nameLocation: 'middle', nameGap: 24, axisLabel: { color: chartColors.axis } },
                yAxis: { type: 'value', name: 'A(t) %', scale: true, axisLabel: { color: chartColors.axis } },
                series: [{ type: 'line', showSymbol: false, data: transientCurve, lineStyle: { width: 3, color: '#06b6d4' }, areaStyle: { color: 'rgba(6,182,212,0.1)' } }]
              }}
              style={{ height: 'calc(100% - 24px)', width: '100%' }}
              opts={{ renderer: 'svg' }}
            />
          </div>
        </div>
        <div className="mt-4">
          <ShareAndExport 
            toolName="Markov Modeler"
            shareUrl={shareUrl}
            chartRef={toolRef}
            resultSummary={`${(availability * 100).toFixed(4)}% Availability`}
            exportData={[
              { Parameter: "Number of States", Value: states.length.toString() },
              { Parameter: "System Availability", Value: (availability * 100).toFixed(4) + "%" },
              {},
              { Parameter: "--- STEADY STATE PROBABILITIES ---", Value: "" },
              ...states.map((s, i) => ({ Parameter: s.name, Value: (steadyStates[i] * 100).toFixed(2) + "%" }))
            ]}
          />
        </div>
        <CalculationProofDrawer
          title="CTMC Steady-State Equilibrium Audit"
          standard="IEC 61165"
          standardClause="Continuous-Time Markov Chain"
          steps={[
            {
              name: 'Generator Matrix Equilibrium',
              formula: '\\pi \\cdot Q = 0, \\qquad \\sum_{i=1}^{n} \\pi_i = 1',
              substitution: `n = ${states.length}\\text{ states}`,
              result: `A_{\\text{steady}} = ${(availability * 100).toFixed(4)}\\%`
            }
          ]}
        />
      </div>
    </div>
  );

  const Content = (
    <div className="space-y-8 mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
      <div className="text-center mb-10">
        <h2 id="overview" className="text-3xl font-extrabold text-slate-900 dark:text-white mb-4">Markov Chain Theory</h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">A Continuous-Time Markov Chain (CTMC) is a stochastic model. For simpler, non-repairable system structures, evaluate options using a <Link to="/tools/rbd/" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">Reliability Block Diagram (RBD)</Link>.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <TheoryBlock 
          title="Transition Rate Matrix (Q)"
          icon={<Network className="w-5 h-5" />}
          delay={0.1}
        >
          <p>
            Unlike static fault trees, Markov models capture the exact probability flux of leaping from one operational state to another, defining failure rates (<InlineMath math="\lambda" />) and repair rates (<InlineMath math="\mu" />) concurrently.
          </p>
        </TheoryBlock>

        <TheoryBlock 
          title="Steady-State Equilibrium"
          icon={<Target className="w-5 h-5" />}
          formula="P \times \mathbf{Q} = 0"
          delay={0.2}
        >
          <p>
            By solving this core linear algebra identity (where the sum of all state probabilities equals 1), the system reveals the ultimate convergence of availability mathematically over an infinite time horizon.
          </p>
        </TheoryBlock>
      </div>
    </div>
  );

  const faqs = [
    {
        "question": "When should I use a Markov model instead of an RBD?",
        "answer": "Use Markov models when system states are dependent, or when there are complex transition loops, standby redundancies with repair dependencies, or degradation phases that standard Reliability Block Diagrams (RBD) cannot model."
    },
    {
        "question": "What is the steady-state probability?",
        "answer": "It represents the long-term fraction of time the system spends in each defined state (such as fully operational, degraded, or failed) as time approaches infinity."
    }
];

  return (
    <ToolContentLayout
      title="Markov Chain Modeler"
      description="Model highly complex repairable system states and calculate steady-state availability using continuous-time rate matrices."
      toolComponent={ToolComponent}
      content={Content}
      faqs={faqs}
      keywords="Markov chain modeler, state transition diagram, reliability Markov model, steady state probability, Markov availability, transition matrix calculator, reliability engineering calculator"
      canonicalUrl="https://reliabilitytools.co.in/tools/markov/"
      schema={{ "@context": "https://schema.org", "@type": "SoftwareApplication", "name": "Markov Modeler", "applicationCategory": "BusinessApplication" }}
    />
  );
};

export default MarkovChainTool;
