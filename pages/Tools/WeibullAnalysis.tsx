import React, { useState, useRef, useMemo } from 'react';
import { calculateWeibull, generateWeibullCurves, calculate3ParameterWeibull, generateContourPlotData } from '../../services/reliabilityMath';
import { WeibullResult } from '../../types';
import { Activity, Upload, AlertTriangle, CheckCircle2, Download, RotateCcw, Save, Loader2, BookOpen, TrendingUp, BarChart2, FileSpreadsheet, Zap } from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';
import { useTheme } from '../../context/ThemeContext';
import Papa from 'papaparse';
import HelpTooltip from '../../components/HelpTooltip';
import RelatedTools from '../../components/RelatedTools';
import ToolContentLayout from '../../components/ToolContentLayout';
import ShareAndExport from '../../components/ShareAndExport';
import AnimatedContainer from '../../components/AnimatedContainer';
import TheoryBlock from '../../components/TheoryBlock';
import AnimatedNumber from '../../components/AnimatedNumber';
import CalculationProofDrawer from '../../components/CalculationProofDrawer';
import BathtubVisualizer from '../../components/BathtubVisualizer';
import { useRecentTools } from '../../hooks/useRecentTools';
import { useLocation, Link } from 'react-router-dom';
import { BathtubCurveDiagram } from '../../components/TheoryVisuals';
import { downloadSvgAsEps, downloadSvgElement } from '../../services/exportUtils';
import { trackToolCalculation } from '../../utils/analytics';
import { useToast } from '../../context/ToastContext';

type ChartTab = 'prob' | 'rel' | 'pdf' | 'hazard' | 'contour';

type Scenario = {
  id: string;
  name: string;
  beta: number;
  eta: number;
  color: string;
};

const SCENARIO_COLORS = ['#14b8a6', '#f97316', '#6366f1', '#ef4444', '#eab308'];

export interface CompetingModeSummary {
  mode: string;
  color: string;
  failures: number;
  censored: number;
  beta: number;
  eta: number;
  b10: number;
  rSquared: number;
  diagnosis: { title: string; description: string };
  result: WeibullResult;
}

const WeibullAnalysis: React.FC = () => {
  const [inputData, setInputData] = useState<string>('85:Seal\n140:Seal\n220:Seal\n450:Bearing\n680:Bearing\n890:Bearing\n1150:Bearing\n1400+\n1650+');
  const [result, setResult] = useState<WeibullResult | null>(null);
  const [activeTab, setActiveTab] = useState<ChartTab>('prob');
  const [is3Parameter, setIs3Parameter] = useState(false);
  const [showBounds, setShowBounds] = useState(false);
  const [lineControl, setLineControl] = useState<{ start: { time: number; medianRank: number }; end: { time: number; medianRank: number } } | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [scenarioName, setScenarioName] = useState('Design A');
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chartRef = useRef<ReactECharts>(null);
  const toolWrapperRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  const { addRecentTool } = useRecentTools();
  const { showToast } = useToast();
  const location = useLocation();

  const shareUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}${window.location.pathname}#/weibull-analysis?data=${encodeURIComponent(inputData)}`
    : '';

  const parseRawData = React.useCallback((raw: string) => {
    const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(s => s.length > 0);
    const items: Array<{ time: number; suspended: boolean; mode?: string }> = [];

    for (const line of lines) {
      const isPureNumbers = line.includes(',') && line.split(',').every(part => {
        const clean = part.trim().replace('+', '');
        return !isNaN(Number(clean)) && clean.length > 0;
      });

      const subParts = isPureNumbers ? line.split(',') : [line];

      for (const part of subParts) {
        const trimmed = part.trim();
        if (!trimmed) continue;

        let timePart = trimmed;
        let modePart: string | undefined = undefined;

        if (trimmed.includes(':')) {
          const idx = trimmed.indexOf(':');
          timePart = trimmed.substring(0, idx).trim();
          modePart = trimmed.substring(idx + 1).trim();
        } else if (trimmed.includes(',') && isNaN(Number(trimmed.split(',')[1]?.trim()?.replace('+', '') ?? 'x'))) {
          const idx = trimmed.indexOf(',');
          timePart = trimmed.substring(0, idx).trim();
          modePart = trimmed.substring(idx + 1).trim();
        } else if (trimmed.includes(';') && isNaN(Number(trimmed.split(';')[1]?.trim()?.replace('+', '') ?? 'x'))) {
          const idx = trimmed.indexOf(';');
          timePart = trimmed.substring(0, idx).trim();
          modePart = trimmed.substring(idx + 1).trim();
        } else if (trimmed.includes('\t')) {
          const idx = trimmed.indexOf('\t');
          timePart = trimmed.substring(0, idx).trim();
          modePart = trimmed.substring(idx + 1).trim();
        }

        const isSuspended = timePart.endsWith('+') || 
          timePart.toLowerCase().endsWith('s') || 
          (modePart?.toLowerCase().startsWith('susp') ?? false) ||
          (modePart?.toLowerCase().startsWith('cens') ?? false);

        const numStr = timePart.replace(/[^0-9.]/g, '');
        const timeVal = parseFloat(numStr);

        if (!isNaN(timeVal) && timeVal > 0) {
          let cleanMode = modePart ? modePart.replace(/[^a-zA-Z0-9_\-\s]/g, '').trim() : undefined;
          if (cleanMode && (cleanMode.toLowerCase().startsWith('susp') || cleanMode.toLowerCase().startsWith('cens'))) {
            cleanMode = undefined;
          }
          items.push({
            time: timeVal,
            suspended: isSuspended,
            mode: cleanMode || undefined
          });
        }
      }
    }

    return items;
  }, []);

  React.useEffect(() => {
    addRecentTool({
      id: 'weibull',
      name: 'Weibull Analysis',
      path: '/tools/weibull/'
    });

    const searchParams = new URLSearchParams(location.search);
    const data = searchParams.get('data');
    if (data) {
      const decoded = decodeURIComponent(data);
      setInputData(decoded);
      setTimeout(() => {
        const dataPts = parseRawData(decoded);
        if (dataPts.filter(d => !d.suspended).length >= 2) setResult(calculateWeibull(dataPts));
      }, 100);
    } else {
      // Initialize with default dataset
      const dataPts = parseRawData(inputData);
      if (dataPts.filter(d => !d.suspended).length >= 2) setResult(calculateWeibull(dataPts));
    }
  }, [location.search, addRecentTool, parseRawData]);

  React.useEffect(() => {
    if (result?.linePoints.length && result.linePoints.length >= 2) {
      setLineControl({
        start: { ...result.linePoints[0] },
        end: { ...result.linePoints[1] },
      });
    }
  }, [result]);

  const manualFit = useMemo(() => {
    if (!result || !lineControl) return null;

    const ordered = lineControl.start.time <= lineControl.end.time
      ? lineControl
      : { start: lineControl.end, end: lineControl.start };

    const x1 = Math.log(Math.max(1e-6, ordered.start.time));
    const x2 = Math.log(Math.max(1e-6, ordered.end.time));
    const y1 = Math.log(-Math.log(1 - Math.min(0.99, Math.max(0.01, ordered.start.medianRank))));
    const y2 = Math.log(-Math.log(1 - Math.min(0.99, Math.max(0.01, ordered.end.medianRank))));

    const dx = x2 - x1;
    if (!isFinite(dx) || Math.abs(dx) < 1e-8) return null;

    const beta = (y2 - y1) / dx;
    if (!isFinite(beta) || beta <= 0) return null;

    const intercept = y1 - beta * x1;
    const eta = Math.exp(-intercept / beta);
    if (!isFinite(eta) || eta <= 0) return null;

    const failures = result.points.filter(p => !p.suspended && typeof p.medianRank === 'number') as Array<{ time: number; medianRank: number }>;
    const residuals = failures.map((p) => {
      const yActual = Math.log(-Math.log(1 - p.medianRank));
      const yPred = beta * Math.log(p.time) + intercept;
      return yActual - yPred;
    });

    const ssRes = residuals.reduce((acc, v) => acc + v * v, 0);
    const meanY = failures.length
      ? failures.reduce((acc, p) => acc + Math.log(-Math.log(1 - p.medianRank)), 0) / failures.length
      : 0;
    const ssTot = failures.reduce((acc, p) => {
      const y = Math.log(-Math.log(1 - p.medianRank));
      return acc + (y - meanY) * (y - meanY);
    }, 0);
    const rSquared = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

    const b10 = eta * Math.pow(-Math.log(0.9), 1 / beta);

    return {
      ...result,
      beta,
      eta,
      rSquared,
      b10,
      linePoints: [ordered.start, ordered.end],
    } as WeibullResult;
  }, [result, lineControl]);

  const activeModel = manualFit ?? result;

  const outliers = useMemo(() => {
    if (!activeModel) return [] as Array<{ time: number; medianRank: number }>;

    const failures = activeModel.points.filter(p => !p.suspended && typeof p.medianRank === 'number') as Array<{ time: number; medianRank: number }>;
    if (failures.length < 4) return [];

    const residuals = failures.map((p) => {
      const shifted = Math.max(1e-6, p.time - (activeModel.t0 ?? 0));
      const predicted = 1 - Math.exp(-Math.pow(shifted / activeModel.eta, activeModel.beta));
      return Math.abs(predicted - p.medianRank);
    });

    const mean = residuals.reduce((a, b) => a + b, 0) / residuals.length;
    const variance = residuals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / residuals.length;
    const std = Math.sqrt(variance);
    const limit = mean + 2 * std;

    return failures.filter((p, idx) => residuals[idx] > limit);
  }, [activeModel]);

  const rawEntries = useMemo(() => parseRawData(inputData), [inputData, parseRawData]);

  // Competing Risk Multi-Mode Detection
  const detectedModes = useMemo(() => {
    const counts = new Map<string, number>();
    rawEntries.forEach(item => {
      if (!item.suspended && item.mode) {
        counts.set(item.mode, (counts.get(item.mode) || 0) + 1);
      }
    });
    return Array.from(counts.keys()).filter(m => (counts.get(m) || 0) >= 2);
  }, [rawEntries]);

  const isMultiMode = detectedModes.length >= 2;

  const competingModes = useMemo<CompetingModeSummary[]>(() => {
    if (!isMultiMode) return [];
    const colors = ['#06b6d4', '#f59e0b', '#8b5cf6', '#ec4899', '#10b981'];

    return detectedModes.map((modeName, idx) => {
      // By competing risk theory, units that failed from other modes or were censored
      // did not fail from this mode up to their logged operating hours.
      const modeData = rawEntries.map(d => ({
        time: d.time,
        suspended: d.mode !== modeName || d.suspended
      }));

      const res = calculateWeibull(modeData);
      const failures = modeData.filter(d => !d.suspended).length;
      const censored = modeData.filter(d => d.suspended).length;

      return {
        mode: modeName,
        color: colors[idx % colors.length],
        failures,
        censored,
        beta: res.beta,
        eta: res.eta,
        b10: res.b10,
        rSquared: res.rSquared,
        diagnosis: getBetaInterpretation(res.beta),
        result: res
      };
    });
  }, [detectedModes, isMultiMode, rawEntries]);

  // System B10 life when multiple modes compete in series:
  // R_sys(t) = exp(-sum((t/eta_m)^beta_m)) = 0.90 => sum((t/eta_m)^beta_m) = -ln(0.9)
  const systemB10 = useMemo(() => {
    if (competingModes.length < 2) return null;
    const target = -Math.log(0.9);
    let low = 0;
    let high = Math.min(...competingModes.map(c => c.eta));
    for (let iter = 0; iter < 40; iter++) {
      const mid = (low + high) / 2;
      const sum = competingModes.reduce((acc, c) => acc + Math.pow(mid / c.eta, c.beta), 0);
      if (sum < target) low = mid;
      else high = mid;
    }
    return (low + high) / 2;
  }, [competingModes]);

  const handleAnalyze = () => {
    const dataPoints = parseRawData(inputData);
    const failures = dataPoints.filter(d => !d.suspended);

    if (failures.length < 2) {
      showToast('Please enter at least 2 valid failure data points > 0', 'warning');
      return;
    }

    setIsCalculating(true);
    setTimeout(() => {
      const res = is3Parameter ? calculate3ParameterWeibull(dataPoints) : calculateWeibull(dataPoints);
      setResult(res);
      setIsCalculating(false);
      trackToolCalculation('Weibull Analysis', 'weibull');
    }, 350);
  };

  const curveData = useMemo(() => {
    if (!activeModel) return { curves: [], contour: [], boundsLines: [] as any[] };

    const maxTime = Math.max(...activeModel.points.map(p => p.time)) * 1.5;
    const curves = generateWeibullCurves(activeModel.beta, activeModel.eta, maxTime);
    if (activeModel.t0) curves.forEach(c => c.t += activeModel.t0!);

    let contour: any[] = [];
    if (activeModel.bounds) {
      contour = generateContourPlotData(activeModel.beta, activeModel.eta, activeModel.bounds.varBeta, activeModel.bounds.varEta);
    }

    const boundsLines: any[] = [];
    if (activeModel.bounds && activeModel.linePoints.length >= 2) {
      const startT = activeModel.linePoints[0].time;
      const endT = activeModel.linePoints[1].time;
      const { betaLower, betaUpper, etaLower, etaUpper } = activeModel.bounds;
      boundsLines.push([
        { time: startT, medianRank: 1 - Math.exp(-Math.pow(startT / etaUpper, betaUpper)) },
        { time: endT, medianRank: 1 - Math.exp(-Math.pow(endT / etaUpper, betaUpper)) }
      ]);
      boundsLines.push([
        { time: startT, medianRank: 1 - Math.exp(-Math.pow(startT / etaLower, betaLower)) },
        { time: endT, medianRank: 1 - Math.exp(-Math.pow(endT / etaLower, betaLower)) }
      ]);
    }

    return { curves, contour, boundsLines };
  }, [activeModel]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      complete: (results) => {
        const values: string[] = [];
        results.data.forEach((row: any) => {
          let valStr = '';
          if (Array.isArray(row)) {
            valStr = String(row[0]).trim();
            if (row.length > 1 && String(row[1]).toUpperCase().startsWith('S')) valStr += '+';
          } else if (typeof row === 'object' && row !== null) {
            valStr = String(Object.values(row)[0]).trim();
          } else {
            valStr = String(row).trim();
          }
          if (valStr.match(/[0-9]/)) values.push(valStr);
        });

        if (values.length > 0) setInputData(values.join('\n'));
        else showToast('Could not find valid data in the CSV file.', 'error');
      },
      header: false,
      skipEmptyLines: true
    });
  };

  const WEIBULL_PRESETS = [
    {
      name: "Multi-Mode (Seal Early + Bearing Wear)",
      desc: "Competing risk de-mixing",
      data: "85:Seal\n140:Seal\n220:Seal\n450:Bearing\n680:Bearing\n890:Bearing\n1150:Bearing\n1400+\n1650+"
    },
    {
      name: "Bearings Wear-Out (β ~ 2.8)",
      desc: "Mechanical wear failures",
      data: "1250\n1800\n2200\n2600\n2900\n3100\n3500\n3800+\n4200+"
    },
    {
      name: "Electronics Random (β ~ 1.0)",
      desc: "Constant failure rate",
      data: "450\n1120\n2300\n3800\n5100\n7200\n8900+\n12000+"
    },
    {
      name: "Infant Mortality (β ~ 0.6)",
      desc: "Early defects / burn-in",
      data: "15\n42\n95\n180\n350\n620\n1400+\n2500+"
    },
    {
      name: "Abernethy Bearing Rig (Textbook)",
      desc: "New Weibull Handbook benchmark",
      data: "17.88\n28.92\n33.00\n41.52\n42.12\n45.60\n48.48\n51.84\n51.96\n54.12\n55.56\n67.80\n68.64\n68.64\n68.88\n84.12\n93.12\n98.64\n105.12\n105.84\n127.92\n128.04\n173.40"
    },
    {
      name: "OREDA Offshore Pump Seals",
      desc: "API 610 field-censored data",
      data: "1100\n2450\n3200\n4150\n5800\n6900\n8760+\n8760+\n10500+\n12400+"
    }
  ];

  const handleApplyPreset = (preset: typeof WEIBULL_PRESETS[0]) => {
    setInputData(preset.data);
    const dataPts = parseRawData(preset.data);
    if (dataPts.filter(d => !d.suspended).length >= 2) {
      setResult(calculateWeibull(dataPts));
    }
  };

  const handleDownloadWeibullTemplate = () => {
    const csv = [
      '# Weibull Life Data Analysis Template (ISO 14224 / IEC 61649 Compliant)',
      '# Enter failure hours. Append "+" to suspended/censored units that did not fail.',
      '# For multi-mode competing failure analysis, append ":Mode" (e.g. 120:Seal, 450:Bearing)',
      '# Generated from https://reliabilitytools.co.in/tools/weibull/',
      '',
      'Time to Failure or Suspension,Status,Asset Tag,Component',
      '85:Seal,Failed,PUMP-101,Mechanical Seal',
      '140:Seal,Failed,PUMP-102,Mechanical Seal',
      '220:Seal,Failed,PUMP-103,Mechanical Seal',
      '450:Bearing,Failed,PUMP-104,Bearing DE',
      '680:Bearing,Failed,PUMP-105,Bearing DE',
      '890:Bearing,Failed,PUMP-106,Bearing DE',
      '1150:Bearing,Failed,PUMP-107,Bearing DE',
      '1400+,Suspended (Still Running),PUMP-108,Pump Train',
      '1650+,Suspended (Still Running),PUMP-109,Pump Train'
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Weibull_Analysis_Data_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const chartColors = {
    grid: theme === 'dark' ? '#334155' : '#e2e8f0',
    axis: theme === 'dark' ? '#94a3b8' : '#64748b',
  };

  const getBetaInterpretation = (beta: number) => {
    if (beta < 0.9) return { title: 'Infant Mortality', description: 'Early failures due to defects or installation error.', icon: <AlertTriangle className="w-5 h-5 text-amber-500" /> };
    if (beta >= 0.9 && beta <= 1.15) return { title: 'Random Failures', description: 'Constant failure rate driven by external stress.', icon: <CheckCircle2 className="w-5 h-5 text-green-500" /> };
    return { title: 'Wear Out', description: 'Failures increase with time due to aging and mechanical fatigue.', icon: <Activity className="w-5 h-5 text-red-500" /> };
  };

  const updateControlPoint = React.useCallback((target: 'start' | 'end', next: { time: number; medianRank: number }) => {
    setLineControl(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        [target]: {
          time: Math.max(1e-3, next.time),
          medianRank: Math.min(0.99, Math.max(0.01, next.medianRank)),
        }
      };
    });
  }, []);

  React.useEffect(() => {
    if (activeTab !== 'prob' || !activeModel || !lineControl || !chartRef.current) return;

    const instance = chartRef.current.getEchartsInstance();
    if (!instance) return;

    const syncHandles = () => {
      const toPixel = (point: { time: number; medianRank: number }) =>
        instance.convertToPixel({ xAxisIndex: 0, yAxisIndex: 0 }, [point.time, point.medianRank]) as [number, number];

      instance.setOption({
        graphic: [
          {
            id: 'fit-start',
            type: 'circle',
            draggable: true,
            z: 100,
            cursor: 'move',
            position: toPixel(lineControl.start),
            shape: { r: 8 },
            style: { fill: '#22c55e', stroke: '#ffffff', lineWidth: 2 },
            ondrag: function (this: any) {
              const converted = instance.convertFromPixel({ xAxisIndex: 0, yAxisIndex: 0 }, this.position) as unknown;
              const [time, rank] = Array.isArray(converted) ? converted as number[] : [0, 0];
              updateControlPoint('start', { time: Number(time), medianRank: Number(rank) });
            },
          },
          {
            id: 'fit-end',
            type: 'circle',
            draggable: true,
            z: 100,
            cursor: 'move',
            position: toPixel(lineControl.end),
            shape: { r: 8 },
            style: { fill: '#f97316', stroke: '#ffffff', lineWidth: 2 },
            ondrag: function (this: any) {
              const converted = instance.convertFromPixel({ xAxisIndex: 0, yAxisIndex: 0 }, this.position) as unknown;
              const [time, rank] = Array.isArray(converted) ? converted as number[] : [0, 0];
              updateControlPoint('end', { time: Number(time), medianRank: Number(rank) });
            },
          },
        ]
      });
    };

    syncHandles();
    window.addEventListener('resize', syncHandles);

    return () => {
      window.removeEventListener('resize', syncHandles);
      instance.setOption({ graphic: [] });
    };
  }, [activeTab, activeModel, lineControl, updateControlPoint]);

  const addScenario = () => {
    if (!activeModel) return;
    const id = Math.random().toString(36).slice(2, 10);
    const color = SCENARIO_COLORS[scenarios.length % SCENARIO_COLORS.length];
    const name = scenarioName.trim() || `Design ${String.fromCharCode(65 + scenarios.length)}`;

    setScenarios(prev => [...prev, { id, name, beta: activeModel.beta, eta: activeModel.eta, color }]);
    setScenarioName(`Design ${String.fromCharCode(66 + scenarios.length)}`);
  };

  const exportChart = async (format: 'svg' | 'eps') => {
    const svg = chartRef.current?.getEchartsInstance()?.getDom()?.querySelector('svg') as SVGSVGElement | null;
    if (!svg) {
      showToast('Chart export is only available after rendering a chart.', 'warning');
      return;
    }

    const baseName = `weibull-${activeTab}-${new Date().toISOString().slice(0, 10)}`;
    if (format === 'svg') downloadSvgElement(svg, `${baseName}.svg`);
    else await downloadSvgAsEps(svg, `${baseName}.eps`);
  };
  const ToolComponent = (
    <div className="flex flex-col lg:grid lg:grid-cols-3 gap-6" ref={toolWrapperRef}>
      <AnimatedContainer animation="slideUp" delay={0.1} className="lg:col-span-1 space-y-6">
        <div className="space-y-4">
          {/* Distribution Presets */}
          <div className="bg-slate-50 dark:bg-slate-900/40 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-cyan-600 dark:text-cyan-400">
                <Zap className="w-3.5 h-3.5" /> Distribution Benchmark Presets
              </span>
              <span className="text-[10px] text-slate-400 font-normal">Click to load</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {WEIBULL_PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="px-2.5 py-1.5 rounded-lg text-left text-xs bg-white dark:bg-slate-800 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/40 transition-all"
                >
                  <div className="font-bold truncate text-[11px]">{p.name}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center">
            <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 flex items-center">
              Failures & Suspensions
              <HelpTooltip 
                text="Enter raw failure times (numbers) and suspensions (numbers with +)." 
                why="Weibull analysis requires both success and failure data to avoid over-optimistic life estimates."
                formula="F(t) = 1 - e^{-(t/\eta)^\beta}"
              />
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadWeibullTemplate}
                className="text-xs flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 font-semibold"
                title="Download Excel / CSV Data Template"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" /> Excel Template
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-xs flex items-center gap-1 text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-300 font-semibold"
              >
                <Upload className="w-3 h-3" /> Import CSV
              </button>
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv,.txt" className="hidden" />
          </div>

          <textarea
            value={inputData}
            onChange={(e) => setInputData(e.target.value)}
            rows={8}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-3 text-slate-900 dark:text-white font-mono text-sm focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none"
            placeholder="100&#10;250+&#10;500..."
          />

          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input type="checkbox" checked={is3Parameter} onChange={(e) => setIs3Parameter(e.target.checked)} className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 bg-transparent" />
              Use 3-Parameter Weibull
              <HelpTooltip text="Estimate t0 (failure-free delay)." why="Useful when assets have a known guarantee period before wear starts." />
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input type="checkbox" checked={showBounds} onChange={(e) => setShowBounds(e.target.checked)} className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 bg-transparent" />
              Show Confidence Bounds
            </label>
          </div>

          <button
            onClick={handleAnalyze}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {isCalculating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />} Calculate Parameters
          </button>

          {isCalculating && (
            <div className="h-1 bg-slate-200 dark:bg-slate-700 rounded overflow-hidden">
              <div className="h-full w-full bg-cyan-500 animate-pulse" />
            </div>
          )}
        </div>

        {activeModel && (
          <div className="relative group">
            {/* Glowing blur background halo */}
            <div className="absolute -inset-0.5 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-700 bg-gradient-to-r from-cyan-500 to-indigo-500 animate-pulse"></div>
            
            <div className="relative bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
              <div className={`grid ${activeModel.t0 ? 'grid-cols-3' : 'grid-cols-2'} gap-4`}>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-center shadow-sm border border-slate-100 dark:border-slate-700">
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400">Beta (Shape &beta;)</div>
                  <div className="text-3xl font-black text-cyan-600 dark:text-cyan-400 mt-1">
                    <AnimatedNumber value={activeModel.beta} decimals={3} />
                  </div>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-center shadow-sm border border-slate-100 dark:border-slate-700">
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400">Eta (Scale &eta;)</div>
                  <div className="text-2xl font-black text-slate-900 dark:text-slate-200 mt-1">
                    <AnimatedNumber value={activeModel.eta} decimals={1} />
                  </div>
                </div>
                {activeModel.t0 ? (
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-center shadow-sm border border-slate-100 dark:border-slate-700">
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400">t_0 (Guar.)</div>
                    <div className="text-2xl font-black text-teal-600 dark:text-teal-400 mt-1">
                      <AnimatedNumber value={activeModel.t0} decimals={1} />
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border-l-4 border-cyan-500 shadow-sm">
                {getBetaInterpretation(activeModel.beta).icon}
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{getBetaInterpretation(activeModel.beta).title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{getBetaInterpretation(activeModel.beta).description}</div>
                </div>
              </div>

              <div className="text-xs text-slate-450 text-center font-mono">
                R&sup2; Fit: <span className="font-bold"><AnimatedNumber value={activeModel.rSquared} decimals={3} /></span> | B10 Life: <span className="font-bold text-rose-500"><AnimatedNumber value={activeModel.b10} decimals={1} /></span>
              </div>
              {outliers.length > 0 && (
                <div className="text-xs text-amber-600 dark:text-amber-400 text-center font-semibold">
                  ⚠️ Outliers detected: {outliers.length} points beyond 2-sigma residual
                </div>
              )}

              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-850 text-slate-850 dark:text-slate-200 mt-2 overflow-x-auto">
                <h4 className="flex items-center gap-2 text-xs font-black text-slate-400 dark:text-slate-550 mb-2 uppercase tracking-widest">
                  <RotateCcw className="w-3.5 h-3.5" /> Live Equation
                </h4>
                <BlockMath math={`R(t) = e^{-\\left(\\frac{t ${activeModel.t0 ? `- ${activeModel.t0.toFixed(2)}` : ''}}{${activeModel.eta.toFixed(2)}}\\right)^{${activeModel.beta.toFixed(3)}}}`} />
              </div>

              <div className="rounded-xl border border-slate-205 dark:border-slate-700/80 p-3 bg-slate-50 dark:bg-slate-800/40">
                <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">Scenario Compare</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    className="flex-1 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-cyan-500"
                    placeholder="Design A"
                  />
                  <button onClick={addScenario} className="px-3 py-2 text-xs bg-cyan-600 text-white rounded-lg flex items-center gap-1 font-bold hover:bg-cyan-500 transition-colors"><Save className="w-3 h-3" /> Save</button>
                </div>
                {scenarios.length > 0 && (
                  <div className="mt-3 space-y-1.5 max-h-24 overflow-auto text-xs border-t border-slate-200 dark:border-slate-700 pt-2 font-mono">
                    {scenarios.map(s => (
                      <div key={s.id} className="flex items-center justify-between">
                        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: s.color }}></span>{s.name}</span>
                        <span className="text-slate-450">&beta;={s.beta.toFixed(2)} / &eta;={s.eta.toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </AnimatedContainer>

      <AnimatedContainer animation="staggerContainer" delay={0.2} className="lg:col-span-2">
        {activeModel ? (
          <div className="h-[520px] flex flex-col">
            <div className="flex justify-between items-center mb-4 gap-4 flex-wrap">
              <div className="flex items-center space-x-2">
                {['prob', 'rel', 'pdf', 'hazard', 'contour'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as ChartTab)}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-colors capitalize border ${activeTab === tab ? 'bg-cyan-600 text-white border-cyan-600' : 'text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-cyan-500'}`}
                  >
                    {tab === 'prob' ? 'Probability' : tab}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => exportChart('svg')} className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center gap-1 hover:border-cyan-500"><Download className="w-3 h-3" /> SVG</button>
                <button onClick={() => exportChart('eps')} className="px-3 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center gap-1 hover:border-cyan-500"><Download className="w-3 h-3" /> EPS</button>
              </div>
            </div>

            <div className="flex-grow bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-2" style={{ minHeight: 0 }}>
              {activeTab === 'prob' && (
                <ReactECharts
                  ref={chartRef}
                  option={{
                    animationDurationUpdate: 450,
                    progressive: 4000,
                    grid: { left: '8%', right: '5%', bottom: '14%' },
                    dataZoom: [{ type: 'inside' }, { type: 'slider', height: 16 }],
                    tooltip: { 
                      trigger: 'item', 
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      borderColor: '#334155',
                      textStyle: { color: '#f8fafc' },
                      formatter: (p: any) => `<div class="font-bold border-b border-slate-700 pb-1 mb-1">${p.seriesName}</div><div class="flex justify-between gap-4 text-xs mt-1"><span>Time (t):</span> <span class="text-cyan-400 font-mono">${Number(p.value[0]).toFixed(2)}</span></div><div class="flex justify-between gap-4 text-xs mt-1"><span>Rank:</span> <span class="text-cyan-400 font-mono">${(p.value[1] * 100).toFixed(2)}%</span></div>` 
                    },
                    xAxis: { type: 'log', name: 'Time (t)', nameLocation: 'middle', nameGap: 30, splitLine: { lineStyle: { type: 'dashed', color: chartColors.grid } }, axisLabel: { color: chartColors.axis } },
                    yAxis: { type: 'value', min: 0.01, max: 0.99, splitLine: { lineStyle: { type: 'dashed', color: chartColors.grid } }, axisLabel: { color: chartColors.axis, formatter: (v: number) => `${(v * 100).toFixed(0)}%` } },
                    backgroundColor: 'transparent',
                    series: [
                      { name: 'Failures', type: 'scatter', large: true, largeThreshold: 2000, itemStyle: { color: '#06b6d4' }, data: activeModel.points.filter(p => !p.suspended).map(p => [p.time, p.medianRank]) },
                      { name: 'Suspensions', type: 'scatter', symbol: 'triangle', itemStyle: { color: '#94a3b8' }, data: activeModel.points.filter(p => p.suspended).map(p => [p.time, 0.01]) },
                      { name: 'Fit Line (Drag Endpoints)', type: 'line', showSymbol: false, itemStyle: { color: '#f43f5e' }, lineStyle: { width: 2.5 }, data: activeModel.linePoints.map(p => [p.time, p.medianRank]) },
                      { name: 'Outliers', type: 'scatter', symbol: 'diamond', symbolSize: 10, itemStyle: { color: '#f59e0b' }, data: outliers.map(p => [p.time, p.medianRank]) },
                      ...scenarios.map((s) => ({
                        name: s.name,
                        type: 'line',
                        showSymbol: false,
                        lineStyle: { width: 1.6, type: 'dashed', color: s.color },
                        data: activeModel.linePoints.map((p) => [
                          p.time,
                          1 - Math.exp(-Math.pow(p.time / s.eta, s.beta)),
                        ])
                      })),
                      ...(showBounds ? curveData.boundsLines.map((line: any) => ({ name: 'Bounds', type: 'line', showSymbol: false, itemStyle: { color: '#f43f5e' }, lineStyle: { type: 'dashed', width: 1 }, data: line.map((p: any) => [p.time, p.medianRank]) })) : [])
                    ]
                  }}
                  opts={{ renderer: 'svg' }}
                  style={{ height: '100%', width: '100%' }}
                />
              )}
              {activeTab === 'contour' && (
                <ReactECharts
                  ref={chartRef}
                  option={{
                    animationDurationUpdate: 450,
                    grid: { left: '8%', right: '5%', bottom: '10%' },
                    tooltip: { trigger: 'item', formatter: (p: any) => p.componentSubType === 'scatter' && p.seriesName === 'Likelihood' ? `Eta: ${p.value[0].toFixed(2)}<br/>Beta: ${p.value[1].toFixed(3)}<br/>Likelihood: ${(p.value[2] * 100).toFixed(1)}%` : 'Optimal Fit' },
                    xAxis: { type: 'value', name: 'Scale (Eta)', scale: true, nameLocation: 'middle', nameGap: 25, splitLine: { lineStyle: { type: 'dashed', color: chartColors.grid } }, axisLabel: { color: chartColors.axis } },
                    yAxis: { type: 'value', name: 'Shape (Beta)', scale: true, splitLine: { lineStyle: { type: 'dashed', color: chartColors.grid } }, axisLabel: { color: chartColors.axis } },
                    backgroundColor: 'transparent',
                    series: [
                      { name: 'Likelihood', type: 'scatter', symbolSize: (data: any) => Math.max(2, data[2] * 20), itemStyle: { color: 'rgba(14, 165, 233, 0.6)' }, data: curveData.contour.map((c: any) => [c.eta, c.beta, c.likelihood]) },
                      { name: 'Optimal', type: 'scatter', symbol: 'star', symbolSize: 15, itemStyle: { color: '#f43f5e' }, data: [[activeModel.eta, activeModel.beta]] }
                    ]
                  }}
                  opts={{ renderer: 'svg' }}
                  style={{ height: '100%', width: '100%' }}
                />
              )}
              {['rel', 'pdf', 'hazard'].includes(activeTab) && (
                <ReactECharts
                  ref={chartRef}
                  option={{
                    animationDurationUpdate: 450,
                    progressive: 4000,
                    grid: { left: '8%', right: '5%', bottom: '10%' },
                    tooltip: { trigger: 'axis', formatter: (params: any) => `Time: ${params[0].value[0].toFixed(1)}<br/>Value: ${params[0].value[1].toFixed(5)}` },
                    xAxis: { type: 'value', name: 'Time (t)', nameLocation: 'middle', nameGap: 25, splitLine: { lineStyle: { color: chartColors.grid } }, axisLabel: { color: chartColors.axis } },
                    yAxis: { type: 'value', splitLine: { lineStyle: { color: chartColors.grid } }, axisLabel: { color: chartColors.axis } },
                    backgroundColor: 'transparent',
                    series: [
                      { name: activeTab, type: 'line', showSymbol: false, itemStyle: { color: '#06b6d4' }, lineStyle: { width: 3 }, data: curveData.curves.map((c: any) => [c.t, c[activeTab as keyof typeof c]]) },
                      ...scenarios.map((s) => {
                        const comparisonCurve = generateWeibullCurves(s.beta, s.eta, Math.max(...curveData.curves.map((c: any) => c.t || 1), 1));
                        return {
                          name: s.name,
                          type: 'line',
                          showSymbol: false,
                          lineStyle: { width: 1.8, type: 'dashed', color: s.color },
                          data: comparisonCurve.map((c: any) => [c.t, c[activeTab as keyof typeof c]])
                        };
                      }),
                      ...(activeTab === 'rel' && isMultiMode ? [
                        ...competingModes.map(cm => ({
                          name: `Mode: ${cm.mode} (\u03B2=${cm.beta.toFixed(2)})`,
                          type: 'line',
                          showSymbol: false,
                          lineStyle: { width: 2, type: 'dashed', color: cm.color },
                          data: curveData.curves.map((c: any) => [
                            c.t,
                            Math.exp(-Math.pow(c.t / cm.eta, cm.beta))
                          ])
                        })),
                        {
                          name: 'Combined System R_sys(t) [\u220F R_m(t)]',
                          type: 'line',
                          showSymbol: false,
                          lineStyle: { width: 3.5, color: '#10b981' },
                          data: curveData.curves.map((c: any) => [
                            c.t,
                            competingModes.reduce((prod, cm) => prod * Math.exp(-Math.pow(c.t / cm.eta, cm.beta)), 1)
                          ])
                        }
                      ] : [])
                    ]
                  }}
                  opts={{ renderer: 'svg' }}
                  style={{ height: '100%', width: '100%' }}
                />
              )}
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 bg-slate-50 dark:bg-slate-900/30 rounded-lg border border-dashed border-slate-300 dark:border-slate-800">
            <Activity className="w-16 h-16 mb-4 opacity-20" />
            <p>Enter data and click Calculate</p>
          </div>
        )}
      </AnimatedContainer>
      
      {/* Competing Risk Multi-Mode De-Mixing Analysis Card */}
      {isMultiMode && competingModes.length >= 2 && (
        <AnimatedContainer animation="slideUp" delay={0.25} className="lg:col-span-3">
          <div className="bg-slate-50 dark:bg-slate-900/60 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                    <Zap className="w-5 h-5" />
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Competing Failure Mode De-Mixing Analysis
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                  Disentangle competing failure mechanisms (e.g. Seal infant defects vs. Bearing fatigue). When pooled together, distinct failure modes create false &quot;s-bends&quot; and misleading &beta; parameters.
                </p>
              </div>
              <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 rounded-full text-xs font-bold font-mono">
                {competingModes.length} Sub-Modes Isolated
              </span>
            </div>

            {/* De-Mixing Matrix Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-3">Failure Mode</th>
                    <th className="p-3">Isolated Diagnosis</th>
                    <th className="p-3 text-center">Fails / Censored</th>
                    <th className="p-3 text-center">Shape (&beta;)</th>
                    <th className="p-3 text-center">Characteristic Life (&eta;)</th>
                    <th className="p-3 text-center">B10 Life</th>
                    <th className="p-3 text-center">R&sup2; Fit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 font-mono">
                  {competingModes.map((cm) => (
                    <tr key={cm.mode} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                      <td className="p-3 font-bold font-sans flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cm.color }}></span>
                        <span className="text-slate-900 dark:text-white">{cm.mode}</span>
                      </td>
                      <td className="p-3 font-sans">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                          cm.beta < 0.9 ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' :
                          cm.beta <= 1.15 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                          'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}>
                          {cm.diagnosis.title}
                        </span>
                      </td>
                      <td className="p-3 text-center text-slate-600 dark:text-slate-400">
                        {cm.failures} fails / {cm.censored} cens
                      </td>
                      <td className="p-3 text-center font-bold text-cyan-600 dark:text-cyan-400">
                        {cm.beta.toFixed(3)}
                      </td>
                      <td className="p-3 text-center font-bold text-slate-900 dark:text-white">
                        {cm.eta.toFixed(1)} hrs
                      </td>
                      <td className="p-3 text-center text-rose-500 font-bold">
                        {cm.b10.toFixed(1)} hrs
                      </td>
                      <td className="p-3 text-center text-slate-500">
                        {cm.rSquared.toFixed(3)}
                      </td>
                    </tr>
                  ))}

                  {/* System Combined Row */}
                  <tr className="bg-emerald-50/50 dark:bg-emerald-950/20 font-bold border-t-2 border-emerald-500/40">
                    <td className="p-3 font-sans text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                      Combined System R_sys(t)
                    </td>
                    <td className="p-3 font-sans text-emerald-700 dark:text-emerald-300">
                      Series Competing Risk Envelope [&prod; R_m(t)]
                    </td>
                    <td className="p-3 text-center text-slate-600 dark:text-slate-400">
                      {rawEntries.filter(d => !d.suspended).length} fails / {rawEntries.filter(d => d.suspended).length} cens
                    </td>
                    <td className="p-3 text-center text-slate-400">
                      Multi-Beta
                    </td>
                    <td className="p-3 text-center text-slate-400">
                      Composite
                    </td>
                    <td className="p-3 text-center text-emerald-600 dark:text-emerald-400 text-sm font-black">
                      {systemB10 ? `${systemB10.toFixed(1)} hrs` : 'N/A'}
                    </td>
                    <td className="p-3 text-center text-emerald-600 dark:text-emerald-400">
                      Exact Series
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* System Reliability Formula Card */}
            <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Series Competing Risk Mathematical Formulation (SAE / Abernethy Standard)
              </span>
              <BlockMath math={`R_{\\text{sys}}(t) = \\prod_{m=1}^{${competingModes.length}} R_m(t) = \\exp\\left( -\\sum_{m=1}^{${competingModes.length}} \\left(\\frac{t}{\\eta_m}\\right)^{\\beta_m} \\right)`} />
            </div>
          </div>
        </AnimatedContainer>
      )}

      {activeModel && (
        <AnimatedContainer animation="slideUp" delay={0.3} className="lg:col-span-3 space-y-6">
          {/* Dynamic Bathtub Curve Synchronizer */}
          <BathtubVisualizer currentBeta={activeModel.beta} interactive={true} />

          {/* Glass-Box Step-by-Step Mathematical Derivation Drawer */}
          <CalculationProofDrawer
            title="Weibull Parameter Estimation & Life Audit"
            standard="IEC 61649 & Abernethy Weibull Analysis Standard"
            standardClause={is3Parameter ? "3-Parameter Threshold Model" : "2-Parameter Rank Regression"}
            steps={[
              {
                name: "1. Median Ranks Calculation (Bernard's Approximation)",
                formula: "F(i) = \\frac{i - 0.3}{N + 0.4}",
                substitution: `F(1) = \\frac{1 - 0.3}{${activeModel.points.length} + 0.4} = ${(0.7 / (activeModel.points.length + 0.4) * 100).toFixed(2)}\\%`,
                result: `F(1) = ${(0.7 / (activeModel.points.length + 0.4) * 100).toFixed(2)}\\%`,
                dimensionalAnalysis: "[\\text{cumulative failure probability} \\in [0, 1]]",
                interpretation: "Establishes non-parametric failure percentiles taking into account sample censorship and finite sample size."
              },
              {
                name: "2. Weibull Double-Log Linearization & Rank Regression",
                formula: "\\ln\\left( \\ln\\left( \\frac{1}{1 - F(t)} \\right) \\right) = \\beta \\ln(t) - \\beta \\ln(\\eta)",
                substitution: `\\text{Regression Slope } m = \\beta = ${activeModel.beta.toFixed(3)}, \\quad \\text{Intercept } c = -\\beta \\ln(\\eta)`,
                result: `\\beta = ${activeModel.beta.toFixed(3)}, \\quad \\eta = ${activeModel.eta.toFixed(1)}\\text{ hours}`,
                dimensionalAnalysis: "\\beta: [\\text{dimensionless shape}], \\quad \\eta: [\\text{operating hours}]",
                interpretation: `Regression coefficient of determination R² = ${activeModel.rSquared.toFixed(3)}. ${getBetaInterpretation(activeModel.beta).title}: ${getBetaInterpretation(activeModel.beta).description}`
              },
              {
                name: "3. B10 Reliable Life Threshold (90% Population Survival)",
                formula: "B_{10} = \\eta \\cdot \\left( -\\ln(0.90) \\right)^{1/\\beta}",
                substitution: `B_{10} = ${activeModel.eta.toFixed(1)} \\times (0.10536)^{1/${activeModel.beta.toFixed(3)}} = ${activeModel.b10.toFixed(1)}\\text{ hours}`,
                result: `B_{10} = ${activeModel.b10.toFixed(1)}\\text{ hours}`,
                dimensionalAnalysis: "[\\text{operating hours}]",
                interpretation: `90% of identical operating assets will survive beyond ${activeModel.b10.toFixed(1)} hours without failure.`
              },
              {
                name: "4. Characteristic Life (Scale Parameter \u03B7)",
                formula: "R(\\eta) = \\exp\\left( -\\left(\\frac{\\eta}{\\eta}\\right)^\\beta \\right) = e^{-1} \\approx 36.79\\%",
                substitution: `R(${activeModel.eta.toFixed(1)}\\text{h}) = e^{-1} = 36.79\\% \\implies F(${activeModel.eta.toFixed(1)}\\text{h}) = 63.21\\%`,
                result: `\\eta = ${activeModel.eta.toFixed(1)}\\text{ hours}`,
                dimensionalAnalysis: "[\\text{operating hours}]",
                interpretation: `Nominal scale metric: exactly 63.2% of all units fail prior to ${activeModel.eta.toFixed(1)} operating hours regardless of \u03B2.`
              }
            ]}
            assumptions={[
              "Times to failure are identically distributed and statistically independent.",
              "Operating environments and stress profiles remain statistically stationary over the observation horizon.",
              `Suspensions (right-censored units) were accounted for via Johnson / Nelson cumulative hazard rank adjustments.`
            ]}
            auditChecklist={[
              "IEC 61649 Compliance: Goodness-of-fit R² exceeds minimum benchmark (> 0.85).",
              "Outlier residuals checked beyond 2-sigma regression threshold.",
              "Infant mortality vs wear-out distinction validated prior to prescribing PM overhaul tasks."
            ]}
          />

          <ShareAndExport 
            toolName="Weibull Analysis"
            shareUrl={shareUrl}
            chartRef={toolWrapperRef}
            resultSummary={`\u03B2=${activeModel.beta.toFixed(2)}, \u03B7=${activeModel.eta.toFixed(0)}`}
            pdfData={{
              inputs: {
                "Total Data Points": activeModel.points.length,
                "Failures": activeModel.points.filter(p => !p.suspended).length,
                "Suspensions": activeModel.points.filter(p => p.suspended).length,
                "Model Type": is3Parameter ? "3-Parameter Weibull" : "2-Parameter Weibull"
              },
              results: {
                "Shape Parameter (\u03B2)": activeModel.beta.toFixed(4),
                "Scale Parameter (\u03B7)": `${activeModel.eta.toFixed(2)} hours/units`,
                "Location Parameter (\u03B3)": activeModel.t0?.toFixed(2) || "0.00",
                "B10 Life": activeModel.b10.toFixed(2),
                "R-Squared (Fit)": activeModel.rSquared.toFixed(4),
                "Failure Mode": getBetaInterpretation(activeModel.beta).title
              },
              formula: `R(t) = exp(-((t - ${activeModel.t0?.toFixed(1) || '0'}) / ${activeModel.eta.toFixed(1)})^${activeModel.beta.toFixed(2)})`,
              interpretation: `${getBetaInterpretation(activeModel.beta).title}: ${getBetaInterpretation(activeModel.beta).description} Characteristic life (\u03B7) is ${activeModel.eta.toFixed(1)} operating hours, with B10 reliability life at ${activeModel.b10.toFixed(1)} hours.`
            }}
            exportData={[
              { Parameter: "Shape Parameter (\u03B2)", Value: activeModel.beta },
              { Parameter: "Scale Parameter / Characteristic Life (\u03B7)", Value: activeModel.eta },
            { Parameter: "Location Parameter (\u03B3)", Value: activeModel.t0 || 0 },
            { Parameter: "B10 Life", Value: activeModel.b10 },
            { Parameter: "R-Squared", Value: activeModel.rSquared },
            {}, // Empty row for separation
            { Parameter: "--- DATA POINTS ---", Value: "" },
            ...activeModel.points.map(p => ({
              "Time (t)": p.time,
              "Status": p.suspended ? "Suspended" : "Failed",
              "Median Rank": p.medianRank || "N/A"
            }))
          ]}
        />
        </AnimatedContainer>
      )}
    </div>
  );

  const Content = (
    <div className="space-y-8 mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
      <div className="space-y-6">
        <h2 id="overview" className="text-3xl font-extrabold text-slate-900 dark:text-white mb-4">
          Ultimate Life Data Analysis: The Weibull Distribution
        </h2>
        <p>
          In the discipline of reliability engineering, life data analysis (commonly known as Weibull analysis) is the premier methodology for predicting component failure rates and optimizing maintenance intervals. This <strong>Weibull analysis tool</strong> provides a mathematically rigorous, interactive environment for engineering professionals to fit time-to-failure data, analyze failure modes, and visualize failure trends. By utilizing our <strong>free Weibull calculator</strong>, you can easily convert raw equipment lifetimes into actionable engineering data, establishing a foundation for predictive maintenance programs and strategic asset management.
        </p>

        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-8 mb-4">
          Why Use the Weibull Distribution?
        </h3>
        <p>
          The primary strength of the Weibull distribution lies in its extreme flexibility. Unlike simple distributions (like the Exponential distribution, which assumes a constant failure rate, or the Normal distribution, which assumes a symmetric wear pattern), the Weibull distribution can model multiple failure profiles by adjusting its core parameters. Whether an asset experiences infant mortality, random breakdowns, or progressive mechanical wear, the Weibull distribution fits the data accurately. 
        </p>
        <p>
          Historically, this distribution was introduced by Waloddi Weibull in 1937 and popularized in 1951. Today, it is recognized globally by organizations such as IEEE, IEC, and NASA as the industry-standard model for mechanical and electrical component life prediction, working alongside tools such as the <strong>reliability engineering calculator</strong> directory.
        </p>

        <h2 id="how-to" className="text-3xl font-extrabold text-slate-900 dark:text-white mt-12 mb-6">
          Decoding the Weibull Parameters: Beta, Eta, and Gamma
        </h2>
        <p>
          The standard Weibull probability density function is governed by three primary mathematical parameters:
        </p>

        <div className="my-8">
          <BathtubCurveDiagram />
        </div>

        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-8 mb-4">
          1. The Shape Parameter (Beta β)
        </h3>
        <p>
          The shape parameter, denoted as Beta (<span className="font-serif italic font-bold">β</span>), is the slope of the fitted line on a Weibull probability plot. It is the most critical output because it directly dictates the system's <strong>failure mode</strong>:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong>β &lt; 1 (Decreasing Failure Rate - Infant Mortality):</strong> Components are highly likely to fail early in their life cycle. These "burn-in" failures are usually caused by manufacturing defects, poor installation, or transport damage. 
          </li>
          <li>
            <strong>β = 1 (Constant Failure Rate - Random Failures):</strong> The failure rate is independent of time. This indicates random events (such as power surges, foreign object damage, or operator errors). Under this condition, the Weibull distribution simplifies to the Exponential distribution, which is the baseline model used in our standard <Link to="/tools/mtbf/" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">MTBF Calculator</Link> (or <strong>MTBF calculator free</strong> online tool).
          </li>
          <li>
            <strong>β &gt; 1 (Increasing Failure Rate - Wear-Out Phase):</strong> The failure rate increases as time goes on. This is characteristic of assets subjected to physical degradation, fatigue, corrosion, or friction. Typical wear-out wear parameters fall between β = 1.5 and 4.0 (e.g., bearings, valves, motor brushes). In this phase, reactive maintenance becomes expensive, and engineers must calculate the <Link to="/tools/optimal-replacement/" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">Optimal Replacement Age</Link> to swap parts before they fail.
          </li>
        </ul>

        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-8 mb-4">
          2. The Scale Parameter (Eta η - Characteristic Life)
        </h3>
        <p>
          The scale parameter, denoted as Eta (<span className="font-serif italic font-bold">η</span>), is also known as the <strong>characteristic life</strong>. By definition, Eta represents the exact operational time at which <strong>63.2%</strong> of the population will have failed, regardless of the Beta value. It determines the horizontal stretch of the failure probability distribution.
        </p>

        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-8 mb-4">
          3. The Location Parameter (Gamma γ - Threshold Parameter)
        </h3>
        <p>
          The location parameter, denoted as Gamma (<span className="font-serif italic font-bold">γ</span>), represents a minimum guaranteed failure-free operating period. If Gamma is positive, it means zero failures can occur before time <span className="font-serif italic font-bold">γ</span>. By default, standard 2-Parameter Weibull assumes <span className="font-serif italic font-bold">γ</span> = 0. However, in our interactive tool, you can check the "3-Parameter Weibull" checkbox to let the algorithm estimate a non-zero shift in the time axis.
        </p>

        <h2 id="applications" className="text-3xl font-extrabold text-slate-900 dark:text-white mt-12 mb-6">
          Weibull Probability Plotting and Parameter Estimation
        </h2>
        <p>
          How do we derive these parameters from life data? The classical method is <strong>Weibull Probability Plotting</strong>, which linearizes the cumulative distribution function (CDF) so that parameters can be fitted using linear regression:
        </p>
        <div className="my-6">
          <BlockMath math="\ln\left(-\ln\left(1 - F(t)\right)\right) = \beta \ln(t) - \beta \ln(\eta)" />
        </div>
        <p>
          This takes the linear format of <InlineMath math="Y = mX + C" />, where:
        </p>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <InlineMath math="Y = \ln(-\ln(1 - F(t)))" /> is plotted on the vertical y-axis.
          </li>
          <li>
            <InlineMath math="X = \ln(t)" /> is plotted on the horizontal x-axis.
          </li>
          <li>
            The slope of the regression line directly equals Beta (<span className="font-serif italic font-bold">β</span>), and the y-intercept is used to calculate Eta (<span className="font-serif italic font-bold">η</span>).
          </li>
        </ul>
        <p>
          To compile the vertical coordinates, failure data points are sorted in ascending order and assigned a cumulative probability of failure (<InlineMath math="F(t)" />) using the Bernard's Median Rank formula:
        </p>
        <div className="my-6">
          <BlockMath math="F(t_i) \approx \frac{i - 0.3}{N + 0.4}" />
        </div>
        <p>
          Where <InlineMath math="i" /> is the sorted rank of the failure, and <InlineMath math="N" /> is the total number of data points. For small sample sizes, computing the confidence interval of these rankings is critical to understanding uncertainty. You can calculate statistical ranges using our <Link to="/tools/confidence-interval/" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">MTBF Confidence Interval Calculator</Link>.
        </p>

        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-8 mb-4">
          Handling Suspended Data (Right-Censored Data)
        </h3>
        <p>
          In real-world settings, not all components run to failure. Some units are decommissioned or removed from service due to preventive maintenance, while others are still running when the data is collected. These non-failed units are called <strong>Suspensions</strong> (or right-censored data points). 
        </p>
        <p>
          Ignoring suspensions completely introduces a major bias, making the system appear less reliable than it is. Our Weibull calculator utilizes the standard <strong>Johnson Method</strong> to adjust the failure rankings of subsequent failures, ensuring that suspensions are mathematically integrated into the final line-fitting equation. Simply append a plus sign (<code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">+</code>) or an <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">s</code> (e.g. <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">450+</code>) to denote suspensions in the calculator input box.
        </p>

        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-10 mb-4 flex items-center gap-2">
          📖 Step-by-Step Practical Life Data Example: Wind Turbine Bearings
        </h3>
        <div className="space-y-4 text-sm leading-relaxed text-slate-750 dark:text-slate-300">
          <div>
            <span className="font-bold text-cyan-600 dark:text-cyan-400">Step 1: Life Data Collection</span>
            <p className="mt-1">
              A wind farm manager tracks the fatigue life of main bearings across 5 turbines (recorded in operating hours):
              <br />
              • turbine 1: <strong>12,500 hours</strong> (failed)
              <br />
              • turbine 2: <strong>18,200 hours</strong> (failed)
              <br />
              • turbine 3: <strong>24,100 hours</strong> (failed)
              <br />
              • turbine 4: <strong>28,000 hours</strong> (still operational - censored: <code>28000+</code>)
              <br />
              • turbine 5: <strong>31,500 hours</strong> (failed)
            </p>
          </div>
          <div>
            <span className="font-bold text-cyan-600 dark:text-cyan-400">Step 2: Regression and Parameter Extraction</span>
            <p className="mt-1">
              Applying the Johnson Method adjustments for the censored data point and executing median rank regression yields:
              <br />
              • Shape parameter: <strong>Beta (β) = 2.45</strong> (indicating progressive mechanical wear-out)
              <br />
              • Characteristic life: <strong>Eta (η) = 28,650 hours</strong> (63.2% probability of failing by this age)
            </p>
          </div>
          <div>
            <span className="font-bold text-cyan-600 dark:text-cyan-400">Step 3: Calculate B10 Life Target</span>
            <p className="mt-1">
              The B10 life represents the age where 10% of the bearing population has failed:
              <BlockMath math="B_{10} = \eta \cdot \ln(1/0.90)^{1/\beta} = 28{,}650 \cdot (0.10536)^{1/2.45} \approx 11{,}420 \text{ hours}" />
            </p>
          </div>
          <div className="p-4 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 border border-cyan-500/20 rounded-xl">
            <span className="font-bold text-slate-800 dark:text-slate-100">💡 Maintenance Recommendation:</span>
            <p className="mt-1 text-slate-655 dark:text-slate-400">
              "To mitigate expensive unexpected turbine downtime, main bearing swap-outs should be scheduled at <strong>11,000 hours</strong> (just before the B10 life threshold) or diagnostic vibration transmitters should be installed to flag the onset of bearing outer race defects."
            </p>
          </div>
        </div>

        <h2 id="standards" className="text-3xl font-extrabold text-slate-900 dark:text-white mt-12 mb-6">
          Reliability-Centered Maintenance Strategies Powered by Weibull Plots
        </h2>
        <p>
          Weibull parameters are not just numbers; they dictate what maintenance strategy to deploy:
        </p>
        <div className="grid md:grid-cols-2 gap-6 my-8">
          <div className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
            <h4 className="font-bold text-purple-600 dark:text-purple-400 mb-2">Age-Based Maintenance (β &gt; 1.5)</h4>
            <p className="text-sm">
              If Beta is high, components degrade predictably. Preventive replacements make sense. Calculate the optimal swap interval using our <Link to="/tools/optimal-replacement/" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">Optimal Replacement Age Tool</Link> and schedule them in the <Link to="/tools/pm/" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">PM Scheduler</Link>.
            </p>
          </div>
          <div className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
            <h4 className="font-bold text-purple-600 dark:text-purple-400 mb-2">Condition-Based Monitoring (β ≈ 1.0)</h4>
            <p className="text-sm">
              For random failures, calendar replacements are useless. Instead, implement vibration analysis, oil analysis, or thermal imaging to catch failures. Compare costs over the lifecycle via our <Link to="/tools/lcc/" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">Life Cycle Cost (LCC) Calculator</Link>.
            </p>
          </div>
        </div>
        <p>
          By aligning maintenance tasks with Weibull analysis results, organizations can minimize unexpected breakdowns, reduce unnecessary PM activities, and maximize the operational availability of critical production assets.
        </p>
      </div>
    </div>
  );

  const faqs = [
    {
      question: "How does the Johnson Method handle right-censored (suspended) data?",
      answer: "When an asset is removed from service without failing, it is 'right-censored' (a suspension). If we ignore suspensions, we bias our model to look less reliable. If we treat them as failures, we bias it to look more reliable. The Johnson Method adjusts the order number (rank) of all failures that occur after the suspension point, effectively shifting their positions on the probability scale to reflect that fewer active units remain in the population."
    },
    {
      question: "What is the physical meaning of the B10 Life, and how does it relate to L10 bearing ratings?",
      answer: "B10 Life is the operational age at which 10% of a population is expected to fail (meaning 90% of the assets survive). In bearing design, this is equivalent to the L10 nominal fatigue life specified by manufacturers under ISO 281. It is a critical design metric for rotating equipment, used as a threshold for scheduling overhaul tasks."
    },
    {
      question: "When should I use 3-Parameter Weibull analysis instead of 2-Parameter?",
      answer: "Use 3-Parameter Weibull when there is a physical reason to believe that failures cannot occur before a certain threshold time (t0, the location parameter). For example, a new machinery design with a guaranteed coating or a corrosion-resistant liner might have a 2,000-hour failure-free period. The 3-parameter model subtracts t0 from all data points (t - t0) before fitting the distribution."
    },
    {
      question: "Why does dragging the fitted line endpoints update Beta and Eta?",
      answer: "By default, the calculator performs a least-squares linear regression (median rank regression) on the linearized data to compute the slope (Beta) and intercept (to get Eta). When you drag the endpoints in the Probability plot, you override the regression with a manual visual fit. This recalculates Beta based on the slope of your custom line, and Eta based on the time where the line crosses the 63.2% probability marker."
    },
    {
      question: "What are the typical values of the Weibull shape parameter (Beta) for industrial assets?",
      answer: "Shape parameters dictate failure mechanics: (1) β = 0.5 to 0.8 represents infant mortality or burn-in defects, (2) β = 1.0 represents random external events (constant failure rate), (3) β = 1.5 to 2.2 represents early wear-out (like rolling element bearing fatigue), (4) β = 2.5 to 4.0 indicates progressive mechanical wear (such as reciprocating piston wear, mechanical seal degradation, or gear tooth fatigue), and (5) β > 4.0 signifies rapid structural wear-out."
    }
  ];

  return (
    <ToolContentLayout
      title="Free Weibull Analysis Calculator"
      description="Estimate Weibull beta and eta, drag the probability fit line interactively, detect outliers, and compare side-by-side design scenarios."
      toolComponent={ToolComponent}
      content={
        <>
          {Content}
          <RelatedTools currentToolId="weibull" />
        </>
      }
      faqs={faqs}
      keywords="Weibull analysis tool, free Weibull calculator, Weibull distribution, beta eta parameters, reliability analysis India, life data analysis, B10 life, characteristic life"
      canonicalUrl="https://reliabilitytools.co.in/tools/weibull/"
      pipelineParams={result && Number.isFinite(result.beta) && Number.isFinite(result.eta) && result.eta > 0 ? { beta: Number(result.beta.toFixed(3)), eta: Math.round(result.eta) } : undefined}
      schema={{
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Free Weibull Analysis Calculator',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
      }}
    />
  );
};

export default WeibullAnalysis;



