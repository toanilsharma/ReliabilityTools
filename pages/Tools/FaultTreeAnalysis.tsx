import React, { useState } from 'react';
import { Plus, Trash2, GitMerge, LayoutList, Download, Activity, FileText } from 'lucide-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import HelpTooltip from '../../components/HelpTooltip';
import TheoryBlock from '../../components/TheoryBlock';
import { BlockMath } from 'react-katex';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import { useRef } from 'react';
import { FaultTreeVisual } from '../../components/TheoryVisuals';
import { useShareableState } from '../../hooks/useShareableState';


type NodeType = 'AND' | 'OR' | 'K_OF_N' | 'EVENT';

interface FTANode {
  id: string;
  type: NodeType;
  name: string;
  probability: number;
  k?: number;
  children: FTANode[];
}

const generateId = () => Math.random().toString(36).substr(2, 9);

const FTA_PRESETS: Array<{ name: string; tree: () => FTANode }> = [
  {
    name: 'Dual Pump Failure',
    tree: () => ({
      id: generateId(), type: 'OR', name: 'Loss of Cooling Water', probability: 0,
      children: [
        { id: generateId(), type: 'EVENT', name: 'Power Bus Trip', probability: 0.02, children: [] },
        { id: generateId(), type: 'AND', name: 'Both Pumps Fail', probability: 0, children: [
          { id: generateId(), type: 'EVENT', name: 'Main Pump Fails', probability: 0.08, children: [] },
          { id: generateId(), type: 'EVENT', name: 'Standby Pump Fails', probability: 0.08, children: [] },
        ]},
      ],
    }),
  },
  {
    name: '2oo3 Sensor Trip',
    tree: () => ({
      id: generateId(), type: 'OR', name: 'Failure to Trip on High Pressure', probability: 0,
      children: [
        { id: generateId(), type: 'K_OF_N', name: '2oo3 Sensors Fail Dangerous', probability: 0, k: 2, children: [
          { id: generateId(), type: 'EVENT', name: 'PT-101 Fails', probability: 0.015, children: [] },
          { id: generateId(), type: 'EVENT', name: 'PT-102 Fails', probability: 0.015, children: [] },
          { id: generateId(), type: 'EVENT', name: 'PT-103 Fails', probability: 0.015, children: [] },
        ]},
        { id: generateId(), type: 'EVENT', name: 'ESD Valve Stuck', probability: 0.012, children: [] },
      ],
    }),
  },
];

function kOutOfNProb(probs: number[], k: number): number {
  const n = probs.length;
  if (k <= 0) return 1;
  if (k > n) return 0;
  // Exact DP for probability at least k of independent events occur
  let dp = new Array(n + 1).fill(0);
  dp[0] = 1;
  for (const p of probs) {
    const next = new Array(n + 1).fill(0);
    for (let j = 0; j <= n; j++) {
      next[j] += dp[j] * (1 - p);
      if (j + 1 <= n) next[j + 1] += dp[j] * p;
    }
    dp = next;
  }
  return dp.slice(k).reduce((a, b) => a + b, 0);
}

function getCombinations<T>(arr: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (arr.length < k) return [];
  const [first, ...rest] = arr;
  const withFirst = getCombinations(rest, k - 1).map(c => [first, ...c]);
  const withoutFirst = getCombinations(rest, k);
  return [...withFirst, ...withoutFirst];
}

function extractMinimalCutSets(node: FTANode): string[][] {
  if (node.type === 'EVENT') return [[node.name || node.id]];
  if (node.children.length === 0) return [];
  const childCutSets = node.children.map(extractMinimalCutSets).filter(cs => cs.length > 0);
  if (childCutSets.length === 0) return [];

  let raw: string[][] = [];
  if (node.type === 'OR') {
    raw = childCutSets.flat();
  } else if (node.type === 'AND') {
    raw = childCutSets.reduce<string[][]>((acc, cs) => {
      if (acc.length === 0) return cs;
      const prod: string[][] = [];
      for (const a of acc) {
        for (const b of cs) {
          prod.push(Array.from(new Set([...a, ...b])));
        }
      }
      return prod;
    }, []);
  } else if (node.type === 'K_OF_N') {
    const k = Math.min(node.children.length, Math.max(1, node.k || 2));
    const combos = getCombinations(childCutSets, k);
    for (const combo of combos) {
      const prod = combo.reduce<string[][]>((acc, cs) => {
        if (acc.length === 0) return cs;
        const out: string[][] = [];
        for (const a of acc) {
          for (const b of cs) out.push(Array.from(new Set([...a, ...b])));
        }
        return out;
      }, []);
      raw.push(...prod);
    }
  }

  // Minimize: remove supersets & duplicates
  const sorted = raw.map(s => Array.from(new Set(s)).sort()).sort((a, b) => a.length - b.length);
  const minimal: string[][] = [];
  for (const candidate of sorted) {
    const isSuperset = minimal.some(m => m.every(item => candidate.includes(item)));
    if (!isSuperset) minimal.push(candidate);
  }
  return minimal;
}

const FaultTreeAnalysis: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const [ftaState, setFtaState, shareUrl] = useShareableState<{ tree: FTANode }>({
    tree: {
      id: generateId(),
      type: 'OR',
      name: 'Top Event',
      probability: 0,
      children: [
        { id: generateId(), type: 'EVENT', name: 'Software Failure', probability: 0.05, children: [] },
        { id: generateId(), type: 'AND', name: 'Hardware Failure', probability: 0, children: [
            { id: generateId(), type: 'EVENT', name: 'Primary Pump Fails', probability: 0.1, children: [] },
            { id: generateId(), type: 'EVENT', name: 'Backup Pump Fails', probability: 0.1, children: [] }
        ]}
      ]
    }
  });
  const { tree } = ftaState;
  const setTree = (nextTree: FTANode) => setFtaState({ tree: nextTree });

  // Math
  const calculateProbability = (node: FTANode, override?: { id: string; prob: number }): number => {
    if (node.type === 'EVENT') {
      return override && override.id === node.id ? override.prob : node.probability;
    }
    if (node.children.length === 0) return 0;
    
    if (node.type === 'AND') {
      return node.children.reduce((acc, child) => acc * calculateProbability(child, override), 1);
    } else if (node.type === 'K_OF_N') {
      const k = Math.min(node.children.length, Math.max(1, node.k || 2));
      return kOutOfNProb(node.children.map(c => calculateProbability(c, override)), k);
    } else { // OR
      const unreliabilityProd = node.children.reduce((acc, child) => acc * (1 - calculateProbability(child, override)), 1);
      return 1 - unreliabilityProd;
    }
  };

  const topEventProbability = calculateProbability(tree);

  const collectEvents = (node: FTANode): FTANode[] => {
    if (node.type === 'EVENT') return [node];
    return node.children.flatMap(collectEvents);
  };

  const basicEvents = collectEvents(tree);
  const minimalCutSets = extractMinimalCutSets(tree);
  const eventProbMap = new Map(basicEvents.map(e => [e.name || e.id, e.probability]));
  const cutSetSummaries = minimalCutSets.map(cs => {
    const prob = cs.reduce((acc, name) => acc * (eventProbMap.get(name) ?? 0), 1);
    return { events: cs, prob };
  }).sort((a, b) => b.prob - a.prob);

  const importanceMeasures = basicEvents.map(ev => {
    const p1 = calculateProbability(tree, { id: ev.id, prob: 1 });
    const p0 = calculateProbability(tree, { id: ev.id, prob: 0 });
    const birnbaum = Math.max(0, p1 - p0);
    const fussellVesely = topEventProbability > 0 ? Math.max(0, (topEventProbability - p0) / topEventProbability) : 0;
    return { id: ev.id, name: ev.name, prob: ev.probability, birnbaum, fussellVesely };
  }).sort((a, b) => b.fussellVesely - a.fussellVesely);

  // Tree manipulation
  const updateNode = (currentNode: FTANode, id: string, modifier: (n: FTANode) => FTANode): FTANode => {
    if (currentNode.id === id) return modifier({ ...currentNode });
    return {
      ...currentNode,
      children: currentNode.children.map(child => updateNode(child, id, modifier))
    };
  };

  const addChild = (parentId: string, type: NodeType) => {
    setTree(updateNode(tree, parentId, (node) => ({
      ...node,
      children: [...node.children, { id: generateId(), type, name: type === 'EVENT' ? 'New Event' : type === 'K_OF_N' ? '2oo3 Voting Gate' : `New ${type} Gate`, probability: 0.01, k: type === 'K_OF_N' ? 2 : undefined, children: [] }]
    })));
  };

  const removeChild = (parentId: string, childId: string) => {
    setTree(updateNode(tree, parentId, (node) => ({
      ...node,
      children: node.children.filter(c => c.id !== childId)
    })));
  };

  // UI Components
  const NodeView: React.FC<{ node: FTANode, parentId: string | null }> = ({ node, parentId }) => {
    const isGate = node.type === 'AND' || node.type === 'OR' || node.type === 'K_OF_N';
    const prob = isGate ? calculateProbability(node) : node.probability;

    return (
      <div className="flex flex-col items-center">
        <div className={`relative p-3 rounded-lg border-2 min-w-[160px] shadow-sm flex flex-col items-center
          ${node.type === 'OR' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-300' : 
            node.type === 'AND' ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300' : 
            'bg-white dark:bg-slate-800 border-slate-300'}`}>
          
          {parentId && (
            <button onClick={() => removeChild(parentId, node.id)} aria-label={`Remove ${node.name}`} className="absolute -top-2 -right-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-full p-1 shadow-sm">
              <Trash2 className="w-3 h-3" />
            </button>
          )}

          <div className="flex flex-col items-center text-center w-full">
            <input 
              value={node.name}
              onChange={(e) => setTree(updateNode(tree, node.id, n => ({ ...n, name: e.target.value })))}
              className="text-sm font-bold bg-transparent text-center border-b border-transparent hover:border-slate-300 focus:border-cyan-500 outline-none w-full"
            />
            
            {isGate ? (
              <div className="flex items-center gap-1 mt-1">
                <div className="text-[10px] font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-900 text-slate-500 uppercase">{node.type === 'K_OF_N' ? `${node.k || 2}-of-${node.children.length} GATE` : `${node.type} GATE`}</div>
                {node.type === 'K_OF_N' && (
                  <input
                    type="number"
                    min="1"
                    max={Math.max(1, node.children.length)}
                    value={node.k || 2}
                    onChange={(e) => setTree(updateNode(tree, node.id, n => ({ ...n, k: Math.max(1, parseInt(e.target.value, 10) || 1) })))}
                    className="w-10 text-[10px] text-center border border-slate-200 dark:border-slate-700 rounded p-0.5 bg-white dark:bg-slate-900"
                    title="Voting threshold K"
                  />
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1 mt-2">
                <span className="text-[10px] text-slate-500">P =</span>
                <input 
                  type="number" step="0.001" min="0" max="1"
                  value={node.probability}
                  onChange={(e) => setTree(updateNode(tree, node.id, n => ({ ...n, probability: parseFloat(e.target.value) || 0 })))}
                  className="w-16 text-xs text-center border border-slate-200 rounded p-1 dark:bg-slate-900 dark:border-slate-700"
                />
              </div>
            )}

            {isGate && (
              <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400 mt-2 font-bold">
                P(gate) = {prob.toExponential(3)}
              </div>
            )}
          </div>

          {isGate && (
            <div className="flex flex-wrap justify-center gap-1 mt-3">
              <button onClick={() => addChild(node.id, 'EVENT')} className="text-[10px] px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded hover:bg-slate-300">+ Event</button>
              <button onClick={() => addChild(node.id, 'AND')} className="text-[10px] px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded hover:bg-slate-300">+ AND</button>
              <button onClick={() => addChild(node.id, 'OR')} className="text-[10px] px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded hover:bg-slate-300">+ OR</button>
              <button onClick={() => addChild(node.id, 'K_OF_N')} className="text-[10px] px-2 py-1 bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300 rounded hover:bg-cyan-200">+ K/N</button>
            </div>
          )}
        </div>

        {/* Children rendering */}
        {node.children.length > 0 && (
          <div className="flex flex-col items-center mt-2">
            <div className="w-0.5 h-6 bg-slate-300 dark:bg-slate-600"></div>
            <div className="flex gap-6 relative">
              {/* Horizontal connecting line for > 1 child */}
              {node.children.length > 1 && (
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-slate-300 dark:bg-slate-600"
                     style={{ left: `calc(50% / ${node.children.length})`, right: `calc(50% / ${node.children.length})` }}></div>
              )}
              {node.children.map(child => (
                <div key={child.id} className="flex flex-col items-center pt-4 relative">
                  {node.children.length > 1 && <div className="absolute top-0 w-0.5 h-4 bg-slate-300 dark:bg-slate-600"></div>}
                  <NodeView node={child} parentId={node.id} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const ToolComponent = (
    <div className="space-y-6" ref={toolRef}>

      {/* Top Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg">Top Event Probability</h3>
          <p className="text-sm text-slate-500">The overall likelihood of the system failure occurring ({minimalCutSets.length} Minimal Cut Sets).</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {FTA_PRESETS.map(p => (
              <button key={p.name} type="button" onClick={() => setTree(p.tree())} className="px-2.5 py-1 text-[11px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500 text-slate-600 dark:text-slate-300">
                Load: {p.name}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 border-2 border-cyan-500 px-6 py-3 rounded-xl shadow-sm text-center">
          <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white">
            {topEventProbability.toFixed(5)}
          </div>
          <div className="text-xs text-cyan-600 mt-1 uppercase font-bold tracking-wider">
            {topEventProbability.toExponential(3)}
          </div>
        </div>
      </div>

      {/* Tree View Canvas */}
      <div className="bg-slate-50 dark:bg-slate-900 overflow-x-auto p-8 rounded-xl border border-slate-200 dark:border-slate-800 min-h-[500px]">
        <div className="flex justify-center min-w-max pb-16">
          <NodeView node={tree} parentId={null} />
        </div>
      </div>

      {/* Minimal Cut Sets & Importance Measures */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h4 className="font-bold text-slate-900 dark:text-white text-sm uppercase tracking-wider mb-3">
            Minimal Cut Sets ({cutSetSummaries.length})
          </h4>
          <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
            {cutSetSummaries.map((cs, idx) => (
              <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                <div className="font-medium text-slate-700 dark:text-slate-200">
                  <span className="font-mono text-[10px] text-slate-400 mr-2">MCS-{idx + 1}</span>
                  {cs.events.join(' ∧ ')}
                </div>
                <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400 shrink-0 ml-2">
                  {cs.prob.toExponential(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h4 className="font-bold text-slate-900 dark:text-white text-sm uppercase tracking-wider mb-3">
            Importance Measures (Birnbaum &amp; Fussell-Vesely)
          </h4>
          <div className="overflow-x-auto max-h-60">
            <table className="w-full text-xs text-left">
              <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-1.5">Basic Event</th>
                  <th className="py-1.5 text-right">q</th>
                  <th className="py-1.5 text-right">Birnbaum</th>
                  <th className="py-1.5 text-right">Fussell-Vesely</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {importanceMeasures.map(im => (
                  <tr key={im.id}>
                    <td className="py-1.5 font-medium text-slate-700 dark:text-slate-200">{im.name}</td>
                    <td className="py-1.5 text-right font-mono">{im.prob.toFixed(3)}</td>
                    <td className="py-1.5 text-right font-mono text-indigo-600 dark:text-indigo-400">{im.birnbaum.toFixed(3)}</td>
                    <td className="py-1.5 text-right font-mono font-bold text-cyan-600 dark:text-cyan-400">{(im.fussellVesely * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <ShareAndExport 
          toolName="Fault Tree Analysis"
          shareUrl={shareUrl}
          chartRef={toolRef}
          resultSummary={`${topEventProbability.toExponential(3)}`}
          exportData={[
            { Parameter: "Top Event", Value: tree.name },
            { Parameter: "Calculated Probability", Value: topEventProbability.toExponential(5) },
            { Parameter: "Minimal Cut Sets", Value: minimalCutSets.length.toString() },
          ]}
        />
      </div>
      <CalculationProofDrawer
        title="IEC 61025 Fault Tree & Cut Set Audit"
        standard="IEC 61025"
        standardClause="Minimal Cut Sets & Importance Measures"
        steps={[
          {
            name: 'Top Event Probability',
            formula: 'P_{top} = f(P_{AND}, P_{OR}, P_{k/n})',
            substitution: `\\text{Basic Events} = ${basicEvents.length},\\; \\text{MCS Count} = ${minimalCutSets.length}`,
            result: `P_{top} = ${topEventProbability.toExponential(4)}`
          },
          {
            name: 'Dominant Minimal Cut Set',
            formula: 'P(MCS_1) = \\prod_{e \\in MCS_1} q_e',
            substitution: cutSetSummaries[0] ? `\\text{${cutSetSummaries[0].events.join(' \\land ')}}` : '\\text{None}',
            result: cutSetSummaries[0] ? `${cutSetSummaries[0].prob.toExponential(3)}` : '0'
          }
        ]}
      />
    </div>

  );

  const Content = (
    <div className="space-y-8 mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
      <div className="text-center mb-10">
        <h2 id="overview" className="text-3xl font-extrabold text-slate-900 dark:text-white mb-4">Fault Tree Analysis (FTA)</h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">FTA is a top-down, deductive failure analysis where an undesired system state is investigated using Boolean logic to combine a series of lower-level component events.</p>
      </div>

      <div className="my-8 flex justify-center">
        <FaultTreeVisual />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <TheoryBlock 
          title="AND Gate Logic"
          icon={<LayoutList className="w-5 h-5" />}
          formula="P_{out} = \prod_{i=1}^{N} P_i"
          delay={0.1}
        >
          <p>
            The output event occurs <strong>only</strong> if ALL of the input events occur. Used to model parallel systems or robust redundant fail-safes.
          </p>
        </TheoryBlock>

        <TheoryBlock 
          title="OR Gate Logic"
          icon={<GitMerge className="w-5 h-5" />}
          formula="P_{out} = 1 - \prod_{i=1}^{N} (1 - P_i)"
          delay={0.2}
        >
          <p>
            The output event occurs if <strong>ANY</strong> of the input events occur. Used to model single points of failure (series systems) or independent component breakdowns.
          </p>
        </TheoryBlock>
      </div>
    </div>
  );

  const faqs = [
    {
        "question": "What is a Top Event in Fault Tree Analysis?",
        "answer": "A Top Event is the primary hazard or undesired failure state under analysis (e.g., 'Brake System Failure'). The tree maps downward to trace all underlying causes."
    },
    {
        "question": "What is the difference between an AND gate and an OR gate?",
        "answer": "An AND gate requires all inputs to fail for the output to occur. An OR gate triggers the output if any single input fails."
    }
];

  return (
    <ToolContentLayout
      title="Visual Fault Tree Analysis (FTA)"
      description="Calculate the combined probability of complex top events using interactive Boolean logic gates (AND/OR)."
      toolComponent={ToolComponent}
      content={Content}
      faqs={faqs}
      schema={{ "@context": "https://schema.org", "@type": "SoftwareApplication", "name": "FTA Calculator", "applicationCategory": "BusinessApplication" }}
    />
  );
};

export default FaultTreeAnalysis;
