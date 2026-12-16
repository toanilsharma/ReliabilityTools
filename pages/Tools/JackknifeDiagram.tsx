import React, { useState, useMemo, useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import { Crosshair, Plus, Trash2, AlertTriangle, CheckCircle2, Zap } from 'lucide-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import ShareAndExport from '../../components/ShareAndExport';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import BulkPasteButton from '../../components/BulkPasteButton';
import RelatedTools from '../../components/RelatedTools';
import { useTheme } from '../../context/ThemeContext';
import { useShareableState } from '../../hooks/useShareableState';
import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';

interface AssetRow {
  id: string;
  tag: string;
  failures: number;
  downtimeHours: number;
  operatingHours: number;
}

const PRESET_FLEETS: Record<string, AssetRow[]> = {
  'Refinery Pumps (CMMS)': [
    { id: '1', tag: 'P-101A Charge Pump', failures: 14, downtimeHours: 112, operatingHours: 8760 },
    { id: '2', tag: 'P-102B Seal Flush', failures: 22, downtimeHours: 38, operatingHours: 8760 },
    { id: '3', tag: 'K-201 Gas Compressor', failures: 3, downtimeHours: 145, operatingHours: 8760 },
    { id: '4', tag: 'P-305 Cooling Water', failures: 4, downtimeHours: 16, operatingHours: 8760 },
    { id: '5', tag: 'E-104 Fin Fan Drive', failures: 9, downtimeHours: 27, operatingHours: 8760 },
    { id: '6', tag: 'P-401 Slurry Pump', failures: 18, downtimeHours: 162, operatingHours: 8760 },
  ],
  'Mining Haul & Crushers': [
    { id: '1', tag: 'CR-01 Primary Crusher', failures: 8, downtimeHours: 190, operatingHours: 7200 },
    { id: '2', tag: 'CV-12 Overland Belt', failures: 19, downtimeHours: 52, operatingHours: 7200 },
    { id: '3', tag: 'HT-404 Haul Truck', failures: 15, downtimeHours: 110, operatingHours: 6500 },
    { id: '4', tag: 'SC-03 Vibrating Screen', failures: 5, downtimeHours: 20, operatingHours: 7200 },
  ],
};

const JackknifeDiagram: React.FC = () => {
  const toolRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const [jkState, setJkState, shareUrl] = useShareableState<{ assets: AssetRow[]; availabilityTargetPct: string }>({
    assets: PRESET_FLEETS['Refinery Pumps (CMMS)'],
    availabilityTargetPct: '98.5',
  });
  const { assets, availabilityTargetPct } = jkState;
  const setAssets = (updater: AssetRow[] | ((prev: AssetRow[]) => AssetRow[])) => {
    setJkState(prev => ({ ...prev, assets: typeof updater === 'function' ? updater(prev.assets) : updater }));
  };
  const setAvailabilityTargetPct = (val: string) => setJkState(prev => ({ ...prev, availabilityTargetPct: val }));

  const evaluated = useMemo(() => {
    const valid = assets.filter(a => a.failures > 0 && a.downtimeHours > 0 && a.operatingHours > 0);
    const items = valid.map(a => {
      const mtbf = a.operatingHours / a.failures;
      const mttr = a.downtimeHours / a.failures;
      const avail = (mtbf / (mtbf + mttr)) * 100;
      return { ...a, mtbf, mttr, avail };
    });

    const avgFreq = items.length > 0 ? items.reduce((s, x) => s + x.failures, 0) / items.length : 1;
    const avgMttr = items.length > 0 ? items.reduce((s, x) => s + x.mttr, 0) / items.length : 1;

    return {
      items: items.map(x => {
        const isChronic = x.failures >= avgFreq;
        const isAcute = x.mttr >= avgMttr;
        const quadrant = isChronic && isAcute
          ? 'Critical (Chronic + Acute)'
          : isChronic
          ? 'Chronic (High Frequency)'
          : isAcute
          ? 'Acute (Long MTTR)'
          : 'Acceptable';
        return { ...x, quadrant, isChronic, isAcute };
      }),
      avgFreq,
      avgMttr,
    };
  }, [assets]);

  const addRow = () => {
    setAssets(prev => [...prev, { id: String(Date.now()), tag: `Asset-${prev.length + 1}`, failures: 5, downtimeHours: 25, operatingHours: 8760 }]);
  };

  const updateRow = (id: string, field: keyof AssetRow, val: string) => {
    setAssets(prev => prev.map(a => a.id === id ? { ...a, [field]: field === 'tag' ? val : Math.max(0, parseFloat(val) || 0) } : a));
  };

  const removeRow = (id: string) => {
    if (assets.length <= 1) return;
    setAssets(prev => prev.filter(a => a.id !== id));
  };

  const criticalCount = evaluated.items.filter(x => x.quadrant === 'Critical (Chronic + Acute)').length;
  const targetUnavailRatio = Math.max(0.0001, (100 - (parseFloat(availabilityTargetPct) || 98.5)) / 100);

  const chartOption = useMemo(() => {
    const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';
    const gridColor = theme === 'dark' ? '#334155' : '#e2e8f0';
    const maxF = Math.max(30, ...evaluated.items.map(i => i.failures * 1.4));
    const maxM = Math.max(20, ...evaluated.items.map(i => i.mttr * 1.4));
    const isoLine: [number, number][] = [];
    const avgObsHrs = evaluated.items.length > 0 ? evaluated.items[0].operatingHours : 8760;
    for (let f = 1; f <= maxF; f += Math.max(1, maxF / 20)) {
      const m = (avgObsHrs * targetUnavailRatio) / f;
      if (m <= maxM * 2 && m >= 0.5) isoLine.push([Number(f.toFixed(1)), Number(m.toFixed(2))]);
    }

    const colorMap: Record<string, string> = {
      'Critical (Chronic + Acute)': '#ef4444',
      'Chronic (High Frequency)': '#f59e0b',
      'Acute (Long MTTR)': '#8b5cf6',
      'Acceptable': '#10b981',
    };

    return {
      animation: false,
      grid: { left: '12%', right: '8%', top: '12%', bottom: '18%' },
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15,23,42,0.92)',
        textStyle: { color: '#f8fafc' },
        formatter: (p: any) => {
          const d = p.data;
          if (!d?.meta) return '';
          return `<strong>${d.meta.tag}</strong><br/>Quadrant: ${d.meta.quadrant}<br/>Failures: ${d.meta.failures}<br/>MTTR: ${d.meta.mttr.toFixed(1)} hrs<br/>MTBF: ${Math.round(d.meta.mtbf)} hrs<br/>Availability: ${d.meta.avail.toFixed(2)}%`;
        },
      },
      xAxis: { type: 'log', name: 'Failure Count (Frequency)', nameLocation: 'middle', nameGap: 26, min: 1, axisLabel: { color: axisColor }, splitLine: { lineStyle: { color: gridColor, type: 'dashed' } } },
      yAxis: { type: 'log', name: 'MTTR (Hours / Repair)', min: 1, axisLabel: { color: axisColor }, splitLine: { lineStyle: { color: gridColor, type: 'dashed' } } },
      series: [
        {
          name: 'Assets',
          type: 'scatter',
          symbolSize: (val: any, params: any) => Math.min(34, Math.max(12, Math.sqrt(params.data.meta.downtimeHours) * 1.8)),
          data: evaluated.items.map(item => ({
            value: [item.failures, Number(item.mttr.toFixed(2))],
            meta: item,
            itemStyle: { color: colorMap[item.quadrant] },
          })),
          markLine: {
            silent: true,
            lineStyle: { color: '#64748b', type: 'dashed' },
            data: [
              { xAxis: Number(evaluated.avgFreq.toFixed(2)), name: 'Avg Freq' },
              { yAxis: Number(evaluated.avgMttr.toFixed(2)), name: 'Avg MTTR' },
            ],
          },
        },
        {
          name: `Target ${availabilityTargetPct}% Iso-Availability`,
          type: 'line',
          showSymbol: false,
          data: isoLine,
          lineStyle: { color: '#06b6d4', width: 2, type: 'dotted' },
        },
      ],
    };
  }, [evaluated, theme, availabilityTargetPct, targetUnavailRatio]);

  const ToolComponent = (
    <div ref={toolRef} className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-5">
          <div className="bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> CMMS Fleet Presets
              </span>
              <BulkPasteButton
                label="Paste CMMS"
                hint="Paste 4 columns: Asset Tag, Failures, Downtime Hrs, Operating Hrs."
                placeholder={"P-101A\t14\t112\t8760\nK-201\t3\t145\t8760"}
                onImport={(rows) => {
                  const imported: AssetRow[] = rows.map((r, idx) => ({
                    id: String(Date.now() + idx),
                    tag: r[0] || `Asset-${idx + 1}`,
                    failures: Math.max(1, parseFloat(r[1]) || 1),
                    downtimeHours: Math.max(0.1, parseFloat(r[2]) || 1),
                    operatingHours: Math.max(1, parseFloat(r[3]) || 8760),
                  }));
                  if (imported.length > 0) setAssets(imported);
                }}
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(PRESET_FLEETS).map(name => (
                <button key={name} type="button" onClick={() => setAssets(PRESET_FLEETS[name])} className="px-2.5 py-1 text-[11px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-cyan-500">
                  {name}
                </button>
              ))}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                Iso-Availability Target Contour (%)
              </label>
              <input type="number" step="0.1" min="80" max="99.99" value={availabilityTargetPct} onChange={e => setAvailabilityTargetPct(e.target.value)} className="w-full p-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg" />
            </div>

            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              {assets.map(a => (
                <div key={a.id} className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input value={a.tag} onChange={e => updateRow(a.id, 'tag', e.target.value)} className="text-xs font-bold bg-transparent border-b border-transparent focus:border-cyan-500 outline-none flex-1" />
                    <button type="button" onClick={() => removeRow(a.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                    <div>
                      <span className="text-slate-400 block">Failures</span>
                      <input type="number" min="1" value={a.failures} onChange={e => updateRow(a.id, 'failures', e.target.value)} className="w-full p-1 font-mono bg-slate-50 dark:bg-slate-900 border rounded" />
                    </div>
                    <div>
                      <span className="text-slate-400 block">Downtime (h)</span>
                      <input type="number" min="0.1" step="0.5" value={a.downtimeHours} onChange={e => updateRow(a.id, 'downtimeHours', e.target.value)} className="w-full p-1 font-mono bg-slate-50 dark:bg-slate-900 border rounded" />
                    </div>
                    <div>
                      <span className="text-slate-400 block">Op Hrs</span>
                      <input type="number" min="1" value={a.operatingHours} onChange={e => updateRow(a.id, 'operatingHours', e.target.value)} className="w-full p-1 font-mono bg-slate-50 dark:bg-slate-900 border rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={addRow} className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" /> Add Asset
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="text-[10px] font-bold uppercase text-slate-400">Critical Bad Actors</div>
              <div className="text-3xl font-black text-rose-500 mt-1 flex items-center gap-2">
                {criticalCount}
                {criticalCount > 0 ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
              </div>
              <div className="text-[11px] text-slate-500">Top-right (Chronic + Acute)</div>
            </div>
            <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="text-[10px] font-bold uppercase text-slate-400">Fleet Avg Failures</div>
              <div className="text-3xl font-black text-cyan-600 dark:text-cyan-400 mt-1">{evaluated.avgFreq.toFixed(1)}</div>
              <div className="text-[11px] text-slate-500">Chronic threshold line</div>
            </div>
            <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="text-[10px] font-bold uppercase text-slate-400">Fleet Avg MTTR</div>
              <div className="text-3xl font-black text-purple-600 dark:text-purple-400 mt-1">{evaluated.avgMttr.toFixed(1)}h</div>
              <div className="text-[11px] text-slate-500">Acute threshold line</div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm h-80">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-cyan-600" /> Log-Log Jackknife Scatter Plot (Bubble Size = Total Downtime)
            </div>
            <ReactECharts option={chartOption} style={{ height: 'calc(100% - 24px)', width: '100%' }} opts={{ renderer: 'svg' }} />
          </div>

          <ShareAndExport
            toolName="Jackknife Bad-Actor Diagram"
            shareUrl={shareUrl}
            chartRef={toolRef}
            resultSummary={`${criticalCount} Critical Bad Actors across ${evaluated.items.length} assets`}
            exportData={evaluated.items.map(i => ({
              Asset: i.tag,
              Failures: i.failures,
              Downtime_Hrs: i.downtimeHours,
              MTBF_Hrs: Math.round(i.mtbf),
              MTTR_Hrs: i.mttr.toFixed(2),
              Availability_Pct: i.avail.toFixed(2),
              Classification: i.quadrant,
            }))}
          />
          <CalculationProofDrawer
            title="Jackknife Log-Log Availability Contour Audit"
            standard="Knights (2001) / ISO 14224"
            standardClause="Bad-Actor Classification & Iso-Downtime"
            steps={[
              {
                name: 'Downtime Identity on Log-Log Axes',
                formula: '\\log(D) = \\log(N_{\\text{failures}}) + \\log(\\text{MTTR})',
                substitution: `\\bar{N} = ${evaluated.avgFreq.toFixed(2)},\\; \\overline{\\text{MTTR}} = ${evaluated.avgMttr.toFixed(2)}\\text{ hrs}`,
                result: `${criticalCount}\\text{ Critical Bad Actors}`
              }
            ]}
          />
        </div>
      </div>
    </div>
  );

  const Content = (
    <div className="space-y-6 mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
      <h2 id="overview" className="text-2xl font-extrabold text-slate-900 dark:text-white">
        Jackknife Diagram for Plant Bad-Actor Prioritization
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        Developed by Peter Knights, the Jackknife Diagram plots failure frequency against Mean Time To Repair (<InlineMath math="\text{MTTR}" />) on log-log axes. Because total downtime <InlineMath math="D = N \times \text{MTTR}" />, constant-downtime lines appear as diagonal boundaries with slope <InlineMath math="-1" />.
      </p>
      <BlockMath math="D_{\text{total}} = N_{\text{failures}} \times \text{MTTR} \implies \log(\text{MTTR}) = \log(D_{\text{total}}) - \log(N_{\text{failures}})" />
    </div>
  );

  const faqs = [
    {
      question: 'What is the difference between Chronic and Acute failures in a Jackknife diagram?',
      answer: 'Chronic failures sit in the bottom-right quadrant (high frequency, short repair time) and are best solved with design-out or PM/CBM. Acute failures sit in the top-left (low frequency, long MTTR) and require spares, modularization, or turnaround planning.'
    },
    {
      question: 'Why does the Jackknife plot use logarithmic axes?',
      answer: 'Logarithmic axes convert the multiplicative downtime product (Failures × MTTR) into linear diagonal iso-availability contours, preventing high-MTTR outliers from compressing the rest of the fleet.'
    }
  ];

  return (
    <ToolContentLayout
      title="Jackknife Diagram (Bad-Actor Scatter Plot)"
      description="Classify chronic vs. acute plant bad actors on a log-log Jackknife diagram with iso-availability contours from pasted CMMS data."
      toolComponent={ToolComponent}
      content={<>{Content}<RelatedTools currentToolId="jackknife-diagram" /></>}
      faqs={faqs}
      canonicalUrl="https://reliabilitytools.co.in/tools/jackknife-diagram/"
      schema={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Jackknife Diagram Bad-Actor Calculator', applicationCategory: 'UtilitiesApplication' }}
    />
  );
};

export default JackknifeDiagram;
