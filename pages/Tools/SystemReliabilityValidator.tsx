
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Shield, AlertTriangle, FileText, ClipboardCheck, ThumbsUp, Scale, ZapOff } from 'lucide-react';
import ToolContentLayout from '../../components/ToolContentLayout';
import TheoryBlock from '../../components/TheoryBlock';
import ReactECharts from 'echarts-for-react';
import { useTheme } from '../../context/ThemeContext';
import ShareAndExport from '../../components/ShareAndExport';
import { useRef } from 'react';
import { useShareableState } from '../../hooks/useShareableState';


const AUDIT_TEMPLATES: Record<string, Array<{ id: number; category: string; text: string; checked: boolean; note?: string }>> = {
    'Design Review Gate': [
        { id: 1, category: 'Requirements', text: 'Are Reliability & Availability targets quantitatively defined (e.g., 99.9% Up-time)?', checked: false, note: '' },
        { id: 2, category: 'Requirements', text: 'Is the environmental profile (Temp, Vibration, Humidity) defined for all mission phases?', checked: false, note: '' },
        { id: 3, category: 'Design', text: 'Have Single Points of Failure (SPOF) been eliminated or mitigated?', checked: false, note: '' },
        { id: 4, category: 'Design', text: 'Has de-rating been applied to electronic/mechanical components (e.g., 50-70% rated load)?', checked: false, note: '' },
        { id: 5, category: 'Analysis', text: 'Is a Failure Modes Effects Analysis (FMEA) complete for key subsystems?', checked: false, note: '' },
        { id: 6, category: 'Analysis', text: 'Has spare parts accessibility & MTTR maintainability been verified?', checked: false, note: '' },
        { id: 7, category: 'Testing', text: 'Is there a HALT/HASS or qualification test plan to precipitate early failures?', checked: false, note: '' },
        { id: 8, category: 'Software', text: 'Are software & PLC failure modes (watchdogs, deadlocks) included in the safety case?', checked: false, note: '' }
    ],
    'ISO 55000 Readiness': [
        { id: 1, category: 'Asset Register', text: 'Are all critical assets tagged with hierarchy & criticality ranking in CMMS?', checked: false, note: '' },
        { id: 2, category: 'Risk & RCM', text: 'Do Top-20% critical assets have documented RCM/FMEA maintenance strategies?', checked: false, note: '' },
        { id: 3, category: 'Spares', text: 'Are Min/Max & Poisson safety stock levels defined for long-lead insurance spares?', checked: false, note: '' },
        { id: 4, category: 'KPIs', text: 'Are MTBF, MTTR, and OEE tracked automatically with bad-actor Pareto reviews?', checked: false, note: '' },
        { id: 5, category: 'Competency', text: 'Are technicians & reliability engineers certified for CBM (vibration, thermography, DGA)?', checked: false, note: '' },
        { id: 6, category: 'Governance', text: 'Is Management of Change (MOC) enforced for PM interval or setpoint changes?', checked: false, note: '' }
    ],
    'Commissioning Gate': [
        { id: 1, category: 'Mechanical', text: 'Laser shaft alignment & soft-foot checks signed off within ISO tolerance?', checked: false, note: '' },
        { id: 2, category: 'Vibration', text: 'Baseline vibration spectrum recorded and verified within ISO 20816 Zone A?', checked: false, note: '' },
        { id: 3, category: 'Safety (SIL)', text: 'SIF loop proof tests & trip setpoints witnessed and documented?', checked: false, note: '' },
        { id: 4, category: 'Lubrication', text: 'Oil cleanliness verified against ISO 4406 target code before startup?', checked: false, note: '' },
        { id: 5, category: 'Spares & Docs', text: 'As-built P&IDs, OEM manuals, and commissioning spares handed over to Maintenance?', checked: false, note: '' }
    ]
};

const SystemReliabilityValidator: React.FC = () => {
    const toolRef = useRef<HTMLDivElement>(null);
    const [svState, setSvState, shareUrl] = useShareableState({
        activeTemplate: 'Design Review Gate',
        checklist: AUDIT_TEMPLATES['Design Review Gate'],
    });
    const { activeTemplate, checklist } = svState;
    const setActiveTemplate = (v: string) => setSvState(s => ({ ...s, activeTemplate: v }));
    const setChecklist = (updater: typeof checklist | ((p: typeof checklist) => typeof checklist)) => {
        setSvState(s => ({ ...s, checklist: typeof updater === 'function' ? updater(s.checklist) : updater }));
    };

    const switchTemplate = (tplName: string) => {
        setActiveTemplate(tplName);
        setChecklist(AUDIT_TEMPLATES[tplName].map(item => ({ ...item })));
    };

    const updateNote = (id: number, note: string) => {
        setChecklist(prev => prev.map(item => item.id === id ? { ...item, note } : item));
    };

    const toggleCheck = (id: number) => {
        setChecklist(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
    };

    const progress = Math.round((checklist.filter(i => i.checked).length / checklist.length) * 100);

    const { theme } = useTheme();

    const categoryScores = React.useMemo(() => {
        const categories = [...new Set(checklist.map(i => i.category))];
        return categories.map(cat => {
            const items = checklist.filter(i => i.category === cat);
            const score = Math.round((items.filter(i => i.checked).length / items.length) * 100);
            return { category: cat, score };
        });
    }, [checklist]);

    const ToolComponent = (
        <div className="grid lg:grid-cols-3 gap-8" ref={toolRef}>

            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                        <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <ClipboardCheck className="w-5 h-5 text-cyan-600" /> {activeTemplate} Checklist
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                            {Object.keys(AUDIT_TEMPLATES).map(tpl => (
                                <button key={tpl} type="button" onClick={() => switchTemplate(tpl)} className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition ${activeTemplate === tpl ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-cyan-400'}`}>
                                    {tpl}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-3">
                        {checklist.map(item => (
                            <div key={item.id}
                                className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${item.checked ? 'bg-green-50/50 dark:bg-green-900/10 border-green-200 dark:border-green-900' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-cyan-300 dark:hover:border-cyan-700'}`}
                            >
                                <button type="button" onClick={() => toggleCheck(item.id)} className={`mt-1 w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 ${item.checked ? 'bg-green-500 border-green-500 text-white' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'}`}>
                                    {item.checked && <CheckSquare className="w-4 h-4" />}
                                </button>
                                <div className="flex-1 min-w-0">
                                    <div onClick={() => toggleCheck(item.id)} className="cursor-pointer">
                                        <div className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-1">{item.category}</div>
                                        <div className={`text-sm font-medium ${item.checked ? 'text-slate-800 dark:text-slate-200' : 'text-slate-600 dark:text-slate-400'}`}>
                                            {item.text}
                                        </div>
                                    </div>
                                    <input
                                        type="text"
                                        value={item.note || ''}
                                        onChange={e => updateNote(item.id, e.target.value)}
                                        placeholder="Owner / Evidence link..."
                                        className="mt-2 w-full px-2.5 py-1 text-xs bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 outline-none focus:ring-1 focus:ring-cyan-500"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="lg:col-span-1 space-y-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg text-center sticky top-24">
                    <div className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Readiness</div>
                    <div className={`text-6xl font-black mb-4 ${progress === 100 ? 'text-green-500' : progress >= 75 ? 'text-cyan-500' : 'text-slate-400'}`}>
                        {progress}%
                    </div>

                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden mb-6">
                        <div className={`h-full transition-all duration-500 ${progress === 100 ? 'bg-green-500' : 'bg-cyan-500'}`} style={{ width: `${progress}%` }}></div>
                    </div>

                    <div className={`p-4 rounded-lg text-sm transition-colors ${progress === 100 ? 'bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300' : 'bg-slate-50 text-slate-600 dark:bg-slate-900/50 dark:text-slate-400'}`}>
                        {progress === 100 ? (
                            <div className="flex flex-col items-center">
                                <ThumbsUp className="w-8 h-8 mb-2" />
                                <strong>Design Validated!</strong>
                                <p className="mt-1 text-xs">Ready for Peer Review.</p>
                            </div>
                        ) : (
                            <p>Complete all items to validate the reliability design assurance case.</p>
                        )}
                    </div>

                    <div className="mt-6 h-56">
                        <ReactECharts
                            option={{
                                animation: false,
                                radar: {
                                    indicator: categoryScores.map(c => ({ name: c.category, max: 100 })),
                                    shape: 'polygon',
                                    splitArea: { areaStyle: { color: theme === 'dark' ? ['rgba(6, 182, 212, 0.05)', 'rgba(6, 182, 212, 0.02)'] : ['rgba(6, 182, 212, 0.08)', 'rgba(6, 182, 212, 0.02)'] } },
                                    axisName: { color: theme === 'dark' ? '#94a3b8' : '#64748b', fontSize: 10 },
                                    splitLine: { lineStyle: { color: theme === 'dark' ? '#334155' : '#e2e8f0' } },
                                    axisLine: { lineStyle: { color: theme === 'dark' ? '#334155' : '#e2e8f0' } }
                                },
                                series: [{
                                    type: 'radar',
                                    data: [{
                                        value: categoryScores.map(c => c.score),
                                        itemStyle: { color: '#06b6d4' },
                                        areaStyle: { color: 'rgba(6, 182, 212, 0.2)' },
                                        lineStyle: { width: 2 }
                                    }]
                                }]
                            }}
                            style={{ height: '100%', width: '100%' }}
                            opts={{ renderer: 'svg' }}
                        />
                    </div>
                    <div className="mt-4">
                        <ShareAndExport
                            toolName="System Reliability Validation"
                            shareUrl={shareUrl}
                            chartRef={toolRef}
                            resultSummary={`${progress}% Readiness`}
                            exportData={[
                                { Parameter: "Overall Readiness", Value: progress + "%" },
                                {},
                                { Parameter: "--- CHECKLIST STATUS ---", Value: "" },
                                ...checklist.map(item => ({ Parameter: item.text, Value: item.checked ? "YES" : "NO" }))
                            ]}
                        />
                    </div>
                </div>
            </div>
        </div>
    );

    const Content = (
        <div className="space-y-8 mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
            <div className="text-center mb-10">
                <h2 id="overview" className="text-3xl font-extrabold text-slate-900 dark:text-white mb-4">Design for Reliability (DfR)</h2>
                <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">System Reliability Validation is a proactive design process. Any design deficiencies or failure modes uncovered here should be logged in a <Link to="/fmea-tool" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">Failure Modes and Effects Analysis (FMEA)</Link> worksheet.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <TheoryBlock
                    title="Component Derating"
                    icon={<Scale className="w-5 h-5" />}
                    delay={0.1}
                >
                    <p>
                        <strong>Derating</strong> is the practice of operating a component at significantly less than its rated maximum limit (e.g., using a 50V capacitor in a 12V circuit).
                    </p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Per the Arrhenius Equation, reducing thermal and electrical stress exponentially increases the life expectancy of electronic components.
                    </p>
                </TheoryBlock>

                <TheoryBlock
                    title="Single Point of Failure (SPOF)"
                    icon={<ZapOff className="w-5 h-5" />}
                    delay={0.2}
                >
                    <p>
                        A <strong>Single Point of Failure (SPOF)</strong> is a node in a system architecture that, if it fails, will halt the entire system from working.
                    </p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        A robust reliability design explicitly identifies and eliminates SPOFs through redundant pathways, fail-safe mechanisms, or structural reinforcement.
                    </p>
                </TheoryBlock>
            </div>
        </div>
    );

    const faqs = [
        {
            question: "Can I customize this checklist?",
            answer: "This tool provides a standard baseline. In a real-world scenario, you would export this and add specific requirements from your Product Requirements Document (PRD)."
        },
        {
            question: "What is HALT?",
            answer: "<strong>Highly Accelerated Life Testing (HALT)</strong> is a stress test used during design to find weak links. It forces failures by applying extreme vibration and temperature changes, allowing you to fix design flaws before production."
        }
    ];

    return (
        <ToolContentLayout
            title="System Reliability Validator"
            description="Validate your system design against core reliability engineering principles. A checklist for Design for Reliability (DfR), Environmental Profiling, and Failure Analysis."
            toolComponent={ToolComponent}
            content={Content}
            faqs={faqs}
            keywords="system reliability validator, engineering compliance checklist, reliability audit tool, validation check tool, design compliance verification, reliability engineering calculator"
      canonicalUrl="https://reliabilitytools.co.in/tools/validator/"
      schema={{
                "@context": "https://schema.org",
                "@type": "SoftwareApplication",
                "name": "System Reliability Validator",
                "applicationCategory": "ProductivityApplication"
            }}
        />
    );
};

export default SystemReliabilityValidator;