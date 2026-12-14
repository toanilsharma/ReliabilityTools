import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileSearch,
  Lock,
  ShieldCheck,
  Trophy,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import SEO from '../../components/SEO';
import hallOfFameData from '../../src/data/hallOfFame.json';
import {
  ChallengeCategory,
  ChallengeRpcError,
  CheckChallengeResultResponse,
  checkChallengeResult,
} from '../../src/lib/challengeApi';

interface HallWinner {
  rank: number;
  award?: string;
  name: string;
  category: ChallengeCategory | string;
  location: string;
  linkedin_url?: string | null;
  merit_score: number;
  accuracy: number;
  total_questions?: number;
  time_seconds: number;
  verification_id: string;
}

interface HallEdition {
  edition: string;
  title: string;
  examId: string;
  status: string;
  windowCloseIso: string;
  resultDayIso: string;
  resultDayLabel: string;
  winners: HallWinner[];
}

function formatDuration(seconds?: number): string {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds)) return '—';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getCountdownParts(targetIso: string) {
  const diffMs = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return { days, hours, mins, secs, isReached: diffMs === 0 };
}

function getAwardLabel(rank: number, customAward?: string): string {
  if (customAward) return customAward;
  if (rank === 1) return '#1 Champion';
  if (rank === 2 || rank === 3) return `#${rank} Top Finisher`;
  return `#${rank} Honors Distinction`;
}

const HallOfFame: React.FC = () => {
  const editions = (hallOfFameData as { editions: HallEdition[] }).editions;
  const [selectedEdition, setSelectedEdition] = useState<string>(editions[0]?.edition || '2026-12');
  const [activeTab, setActiveTab] = useState<ChallengeCategory>('Industry Professional');

  const currentEdition = useMemo(
    () => editions.find((e) => e.edition === selectedEdition) || editions[0],
    [editions, selectedEdition]
  );

  const [countdown, setCountdown] = useState(() =>
    getCountdownParts(currentEdition?.resultDayIso || '2027-01-01T16:30:00Z')
  );

  useEffect(() => {
    const target = currentEdition?.resultDayIso || '2027-01-01T16:30:00Z';
    setCountdown(getCountdownParts(target));
    const timer = setInterval(() => setCountdown(getCountdownParts(target)), 1000);
    return () => clearInterval(timer);
  }, [currentEdition]);

  // Self-Service Result Lookup State
  const [lookupEdition, setLookupEdition] = useState<string>(editions[0]?.edition || '2026-12');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupRef, setLookupRef] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [scorecard, setScorecard] = useState<CheckChallengeResultResponse | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setScorecard(null);

    if (!lookupEmail.trim() || !lookupRef.trim()) {
      setLookupError('Please enter both your Registered Email Address and Examination Reference ID.');
      return;
    }

    setIsChecking(true);
    try {
      const res = await checkChallengeResult({
        p_edition: lookupEdition,
        p_email: lookupEmail.trim().toLowerCase(),
        p_reference_code: lookupRef.trim().toUpperCase(),
      });
      setScorecard(res);
    } catch (err) {
      if (err instanceof ChallengeRpcError) {
        setLookupError(err.message);
      } else {
        setLookupError('Unable to retrieve examination record. Please verify your details and try again.');
      }
    } finally {
      setIsChecking(false);
    }
  };

  // Lazy-load jsPDF ONLY on click for Candidate Scorecard / Distinction PDF
  const handleDownloadScorecardPdf = async () => {
    if (!scorecard) return;
    setIsGeneratingPdf(true);
    try {
      const { default: jsPDF } = await import('jspdf');
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const w = doc.internal.pageSize.getWidth();
      const h = doc.internal.pageSize.getHeight();

      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, w, 34, 'F');

      doc.setTextColor(34, 211, 238);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('RELIABILITYTOOLS.CO.IN  |  OFFICIAL EXAMINATION SCORECARD', 18, 14);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.text(`Monthly Reliability Engineering Examination — Edition ${scorecard.edition}`, 18, 24);

      doc.setDrawColor(8, 145, 178);
      doc.setLineWidth(1);
      doc.rect(12, 42, w - 24, h - 62);

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text('AWARDED TO CANDIDATE', 22, 56);

      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text(scorecard.full_name || 'Candidate', 22, 68);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(
        `Category: ${scorecard.category || '—'}   |   Reference ID: ${scorecard.reference_code || lookupRef}`,
        22,
        78
      );

      const merit = typeof scorecard.merit_score === 'number' ? scorecard.merit_score.toFixed(2) : '—';
      const acc = typeof scorecard.accuracy_score === 'number' ? scorecard.accuracy_score.toFixed(2) : '—';
      const spd = typeof scorecard.speed_bonus === 'number' ? scorecard.speed_bonus.toFixed(2) : '—';
      const correct = scorecard.correct_count ?? '—';
      const total = scorecard.total_questions ?? 20;

      doc.setFillColor(241, 245, 249);
      doc.rect(22, 90, w - 44, 34, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text(`Merit Score: ${merit} / 100.00`, 30, 104);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(
        `Accuracy: ${correct}/${total} (${acc}/90.00)   |   Speed Bonus: ${spd}/10.00   |   Time: ${formatDuration(scorecard.time_taken_seconds)}`,
        30,
        115
      );

      if (scorecard.distinction) {
        doc.setTextColor(5, 150, 105);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text('STATUS: OFFICIAL DISTINCTION (>= 75% ACCURACY)', 22, 138);
      }

      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(
        `Verify at reliabilitytools.co.in/hall-of-fame/   |   Verification ID: ${scorecard.verification_id || scorecard.reference_code || lookupRef}`,
        22,
        h - 26
      );

      doc.save(`ReliabilityTools-Scorecard-${scorecard.edition}-${scorecard.reference_code || 'record'}.pdf`);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Lazy-load jsPDF ONLY on click for Hall of Fame Winner Certificate PDF
  const handleDownloadWinnerCertificate = async (winner: HallWinner) => {
    setIsGeneratingPdf(true);
    try {
      const { default: jsPDF } = await import('jspdf');
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const w = doc.internal.pageSize.getWidth();
      const h = doc.internal.pageSize.getHeight();

      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, w, h, 'F');

      doc.setDrawColor(8, 145, 178);
      doc.setLineWidth(1.5);
      doc.rect(10, 10, w - 20, h - 20);
      doc.setDrawColor(245, 158, 11);
      doc.setLineWidth(0.5);
      doc.rect(14, 14, w - 28, h - 28);

      doc.setTextColor(34, 211, 238);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('RELIABILITYTOOLS.CO.IN  —  OFFICIAL HALL OF FAME CERTIFICATE', w / 2, 34, { align: 'center' });

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(26);
      doc.text(getAwardLabel(winner.rank, winner.award).toUpperCase(), w / 2, 52, { align: 'center' });

      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(12);
      doc.text(`Edition ${currentEdition?.edition} (${currentEdition?.title})`, w / 2, 64, { align: 'center' });

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(30);
      doc.text(winner.name, w / 2, 96, { align: 'center' });

      doc.setTextColor(203, 213, 225);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(13);
      doc.text(`${winner.category}   •   ${winner.location}`, w / 2, 110, { align: 'center' });

      doc.setTextColor(34, 211, 238);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text(
        `Merit Score: ${winner.merit_score.toFixed(2)} / 100.00   |   Accuracy: ${winner.accuracy}/${winner.total_questions || 20}   |   Time: ${formatDuration(winner.time_seconds)}`,
        w / 2,
        134,
        { align: 'center' }
      );

      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`Verification ID: ${winner.verification_id}`, w / 2, h - 34, { align: 'center' });
      doc.text('Verify at reliabilitytools.co.in/hall-of-fame/', w / 2, h - 26, { align: 'center' });

      doc.save(`ReliabilityTools-Winner-${winner.verification_id}.pdf`);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const filteredWinners = useMemo(() => {
    const list = currentEdition?.winners || [];
    return list
      .filter((w) => w.category === activeTab)
      .sort((a, b) => a.rank - b.rank);
  }, [currentEdition, activeTab]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-10">
      <SEO />

      {/* Top Portal Banner + Live Result Day Countdown */}
      <section className="bg-slate-900 dark:bg-slate-950 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-mono font-bold">
              <Trophy className="w-3.5 h-3.5" />
              OFFICIAL MERIT REGISTRY &amp; RESULT PORTAL
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Reliability Engineering Hall of Fame
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Verified top performers and Distinction laureates from the Monthly Reliability Engineering Examination. Look up your sealed individual scorecard or verify any published certificate ID.
            </p>
            <div className="pt-1">
              <Link
                to="/challenge/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Take Edition 2026-12 Examination &rarr;</span>
              </Link>
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 shrink-0 min-w-[280px]">
            <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-bold mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Edition {currentEdition?.edition} Result Day
            </div>
            <div className="text-xs text-slate-300 mb-3">
              {currentEdition?.resultDayLabel}
            </div>
            {countdown.isReached ? (
              <div className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Results Declared
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: 'Days', val: countdown.days },
                  { label: 'Hrs', val: countdown.hours },
                  { label: 'Min', val: countdown.mins },
                  { label: 'Sec', val: countdown.secs },
                ].map((unit) => (
                  <div key={unit.label} className="bg-slate-900 rounded-lg py-2 px-1 border border-slate-700">
                    <div className="font-mono font-extrabold text-lg text-white tabular-nums">
                      {String(unit.val).padStart(2, '0')}
                    </div>
                    <div className="text-[10px] uppercase text-slate-400">{unit.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Self-Service Result & Answer Key Lookup */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400 shrink-0">
            <FileSearch className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Check Your Individual Scorecard &amp; Answer Key
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Enter your registered email and Examination Reference ID (e.g., <code className="font-mono">RT-2612-XXXXXX</code>) to verify submission status or unlock your full scorecard on Result Day.
            </p>
          </div>
        </div>

        <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 items-end">
          <div>
            <label htmlFor="lookup-edition" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Edition
            </label>
            <select
              id="lookup-edition"
              value={lookupEdition}
              onChange={(e) => setLookupEdition(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            >
              {editions.map((ed) => (
                <option key={ed.edition} value={ed.edition}>
                  {ed.edition}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lookup-email" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Registered Email
            </label>
            <input
              id="lookup-email"
              type="email"
              required
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="lookup-ref" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Reference ID
            </label>
            <input
              id="lookup-ref"
              type="text"
              required
              value={lookupRef}
              onChange={(e) => setLookupRef(e.target.value)}
              placeholder="RT-2612-XXXXXX"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-white uppercase"
            />
          </div>

          <button
            type="submit"
            disabled={isChecking}
            className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-60 h-[42px]"
          >
            {isChecking ? 'Checking...' : 'Check Scorecard'}
          </button>
        </form>

        {lookupError && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{lookupError}</span>
          </div>
        )}

        {/* Sealed Response Before Result Day */}
        {scorecard && scorecard.status === 'sealed' && (
          <div className="p-5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-extrabold text-sm">
              <Lock className="w-4 h-4" />
              <span>Submission Verified &amp; Sealed — Results Pending</span>
            </div>
            <p className="text-sm text-amber-900/90 dark:text-amber-100/90">
              {scorecard.message ||
                `Your examination attempt (${scorecard.reference_code || lookupRef}) is safely recorded and sealed. Official Scorecards, Answer Keys, and Distinction Certificates unlock on ${currentEdition?.resultDayLabel}.`}
            </p>
          </div>
        )}

        {/* Declared Scorecard After Result Day */}
        {scorecard && scorecard.status === 'declared' && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-400 font-bold">
                  Official Scorecard &middot; {scorecard.reference_code || lookupRef}
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {scorecard.full_name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {scorecard.category} {scorecard.location ? `· ${scorecard.location}` : ''}
                </p>
              </div>

              <button
                type="button"
                disabled={isGeneratingPdf}
                onClick={() => void handleDownloadScorecardPdf()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>{isGeneratingPdf ? 'Generating PDF...' : 'Download Official Scorecard / Distinction PDF'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Total Merit Score</div>
                <div className="font-mono font-extrabold text-2xl text-cyan-600 dark:text-cyan-400 tabular-nums">
                  {typeof scorecard.merit_score === 'number' ? scorecard.merit_score.toFixed(2) : '—'}
                  <span className="text-xs text-slate-400"> / 100</span>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Accuracy (/90)</div>
                <div className="font-mono font-extrabold text-xl text-slate-900 dark:text-white tabular-nums">
                  {typeof scorecard.accuracy_score === 'number' ? scorecard.accuracy_score.toFixed(2) : '—'}
                  <span className="text-xs text-slate-400">
                    {' '}
                    ({scorecard.correct_count ?? 0}/{scorecard.total_questions ?? 20})
                  </span>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Speed Bonus (/10)</div>
                <div className="font-mono font-extrabold text-xl text-slate-900 dark:text-white tabular-nums">
                  +{typeof scorecard.speed_bonus === 'number' ? scorecard.speed_bonus.toFixed(2) : '0.00'}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Recorded Time</div>
                <div className="font-mono font-extrabold text-xl text-slate-900 dark:text-white tabular-nums">
                  {formatDuration(scorecard.time_taken_seconds)}
                </div>
              </div>
            </div>

            {/* Domain Performance Bars */}
            {scorecard.domain_breakdown && scorecard.domain_breakdown.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Domain Performance Breakdown
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {scorecard.domain_breakdown.map((d) => {
                    const pct = d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
                    return (
                      <div key={d.domain} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="flex justify-between text-xs font-bold mb-1.5">
                          <span className="text-slate-800 dark:text-slate-200">{d.domain}</span>
                          <span className="font-mono text-cyan-600 dark:text-cyan-400">
                            {d.correct}/{d.total} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div className="h-full bg-cyan-600 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Full Question-by-Question Answer Key */}
            {scorecard.answer_key && scorecard.answer_key.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Official Question-by-Question Answer Key &amp; Explanations
                </h4>
                <div className="space-y-3">
                  {scorecard.answer_key.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`p-4 rounded-xl border ${
                        item.is_correct
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                          : 'bg-red-50/40 dark:bg-red-950/20 border-red-200 dark:border-red-900/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-xs font-mono font-bold text-slate-500">
                          Q{idx + 1} {item.standard ? `· ${item.standard}` : ''}
                        </span>
                        {item.is_correct ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 dark:text-red-400">
                            <XCircle className="w-3.5 h-3.5" /> Incorrect
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white mb-2">{item.question}</p>
                      <div className="text-xs space-y-1 text-slate-700 dark:text-slate-300">
                        <div>
                          <strong>Your Answer:</strong>{' '}
                          {item.selected_index !== null && item.options[item.selected_index]
                            ? item.options[item.selected_index]
                            : 'Unanswered'}
                        </div>
                        <div>
                          <strong>Verified Answer:</strong>{' '}
                          <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                            {item.options[item.correct_index]}
                          </span>
                        </div>
                        {item.explanation && (
                          <div className="pt-1 text-slate-600 dark:text-slate-400">{item.explanation}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Public Hall of Fame Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Official Hall of Fame — {currentEdition?.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Distinction Threshold: &ge;75% accuracy &middot; Ranked by Merit Score &rarr; Accuracy &rarr; Time.
            </p>
          </div>

          <select
            aria-label="Select Hall of Fame edition"
            value={selectedEdition}
            onChange={(e) => setSelectedEdition(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-slate-900 dark:text-white"
          >
            {editions.map((ed) => (
              <option key={ed.edition} value={ed.edition}>
                Edition {ed.edition} ({ed.status.toUpperCase()})
              </option>
            ))}
          </select>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          {(['Industry Professional', 'Engineering Student'] as ChallengeCategory[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold border transition-colors ${
                activeTab === tab
                  ? 'bg-cyan-600 text-white border-cyan-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-cyan-500/50'
              }`}
            >
              {tab === 'Industry Professional' ? 'Industry Professionals' : 'Engineering Students'}
            </button>
          ))}
        </div>

        {filteredWinners.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700">
            <Lock className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
              Edition {currentEdition?.edition} Leaderboard Sealed Until Result Day
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto mb-4">
              {activeTab} rankings and verified Distinction laureates will be published here on{' '}
              <strong>{currentEdition?.resultDayLabel}</strong>.
            </p>
            <Link
              to="/challenge/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline"
            >
              Enter Edition {currentEdition?.edition} Examination &rarr;
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-4">Rank / Award</th>
                  <th className="py-3 pr-4">Candidate</th>
                  <th className="py-3 pr-4">Location</th>
                  <th className="py-3 pr-4">Merit Score</th>
                  <th className="py-3 pr-4">Accuracy</th>
                  <th className="py-3 pr-4">Time</th>
                  <th className="py-3 pr-4">Verification ID</th>
                  <th className="py-3 text-right">Certificate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredWinners.map((w) => (
                  <tr key={w.verification_id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 pr-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {getAwardLabel(w.rank, w.award)}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold">
                      {w.linkedin_url ? (
                        <a
                          href={w.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
                        >
                          <span>{w.name}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-900 dark:text-white">{w.name}</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-600 dark:text-slate-300">{w.location}</td>
                    <td className="py-3.5 pr-4 font-mono font-bold text-cyan-600 dark:text-cyan-400 tabular-nums">
                      {w.merit_score.toFixed(2)} / 100
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                      {w.accuracy} / {w.total_questions || 20}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                      {formatDuration(w.time_seconds)}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {w.verification_id}
                    </td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isGeneratingPdf}
                        onClick={() => void handleDownloadWinnerCertificate(w)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold hover:opacity-90 disabled:opacity-60"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Verify &amp; Download PDF</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default HallOfFame;
