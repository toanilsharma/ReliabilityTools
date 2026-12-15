import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  Flag,
  Lock,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  Share2,
  FileCheck2,
} from 'lucide-react';
import SEO from '../../components/SEO';
import { InlineMath } from 'react-katex';
import {
  ChallengeCategory,
  ChallengeQuestion,
  ChallengeRpcError,
  GradeChallengeResponse,
  gradeChallenge,
  startChallenge,
} from '../../src/lib/challengeApi';

const EDITION = '2026-12';
const EXAM_ID = 'RT-EXAM-2026-12';
const DEFAULT_DURATION_SECONDS = 1500; // 25:00
const SESSION_STORAGE_KEY = 'rt_challenge_session_2026_12';

interface ShuffledOption {
  label: string;
  originalIndex: number;
}

interface ShuffledQuestion {
  id: string;
  domain: string;
  standard?: string;
  question: string;
  options: ShuffledOption[];
}

interface StoredExamSession {
  attemptId: string;
  referenceCode: string;
  fullName: string;
  category: ChallengeCategory;
  startedAtMs: number;
  durationSeconds: number;
  questions: ShuffledQuestion[];
  answers: Record<string, number>;
  flaggedIds: string[];
  tabSwitches: number;
  currentIndex: number;
}

interface SealedReceipt {
  fullName: string;
  category: ChallengeCategory;
  edition: string;
  attemptedCount: number;
  totalQuestions: number;
  timeTakenSeconds: number;
  referenceCode: string;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildShuffledQuestions(raw: ChallengeQuestion[]): ShuffledQuestion[] {
  return raw.map((q) => {
    const indexed: ShuffledOption[] = q.options.map((label, idx) => ({
      label,
      originalIndex: idx,
    }));
    return {
      id: q.id,
      domain: q.domain,
      standard: q.standard,
      question: q.question,
      options: shuffleArray(indexed),
    };
  });
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const SYLLABUS_DOMAINS = [
  {
    domain: '1. Statistical Reliability & Weibull',
    standards: 'IEC 61649 • IEC 60605-4',
    tools: [
      { name: 'Weibull Analysis', path: '/tools/weibull/' },
      { name: 'MTBF Confidence', path: '/tools/confidence-interval/' },
    ],
  },
  {
    domain: '2. Redundancy & Availability',
    standards: 'ISO 14224 • IEC 61078 • IEC 61165',
    tools: [
      { name: 'Availability', path: '/tools/availability/' },
      { name: 'RBD Builder', path: '/tools/rbd/' },
      { name: 'K-out-of-N', path: '/tools/k-out-of-n/' },
    ],
  },
  {
    domain: '3. Functional Safety & FTA',
    standards: 'IEC 61508 • IEC 61511 / CCPS • IEC 61025',
    tools: [
      { name: 'SIL Verification', path: '/tools/sil/' },
      { name: 'LOPA', path: '/tools/lopa/' },
      { name: 'Fault Tree', path: '/tools/fta/' },
    ],
  },
  {
    domain: '4. Equipment & Diagnostics',
    standards: 'API 570 • IEC 60599 • ISO 281 • ISO 20816-3',
    tools: [
      { name: 'API 570 Piping', path: '/tools/api-570-remaining-life/' },
      { name: 'Duval Triangle', path: '/tools/duval-triangle/' },
      { name: 'Bearing L10', path: '/tools/bearing-life/' },
    ],
  },
  {
    domain: '5. RCM, FMEA & Spares',
    standards: 'AIAG-VDA • SAE JA1011 • Poisson / SPC',
    tools: [
      { name: 'FMEA (AP/RPN)', path: '/tools/fmea/' },
      { name: 'RCM Wizard', path: '/tools/rcm-decision/' },
      { name: 'Poisson Spares', path: '/tools/spares/' },
    ],
  },
];

function getWindowCountdown(targetIso: string): string {
  const diffMs = Math.max(0, new Date(targetIso).getTime() - Date.now());
  if (diffMs === 0) return 'Window Closed';
  const totalMin = Math.floor(diffMs / 60000);
  const d = Math.floor(totalMin / 1440);
  const h = Math.floor((totalMin % 1440) / 60);
  const m = totalMin % 60;
  return `Closes in ${d}d ${h}h ${m}m`;
}

const MonthlyChallenge: React.FC = () => {
  // Stage: 'briefing' | 'exam' | 'receipt'
  const [stage, setStage] = useState<'briefing' | 'exam' | 'receipt'>('briefing');

  // Registration Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<ChallengeCategory>('Industry Professional');
  const [location, setLocation] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [ackIntegrity, setAckIntegrity] = useState(false);
  const [publishConsent, setPublishConsent] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [windowCountdown, setWindowCountdown] = useState<string>(() =>
    getWindowCountdown('2026-12-31T23:59:59+05:30')
  );
  const [showSampleQuestion, setShowSampleQuestion] = useState(false);
  const [showSampleSolution, setShowSampleSolution] = useState(false);

  // Active Exam State
  const [session, setSession] = useState<StoredExamSession | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(DEFAULT_DURATION_SECONDS);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [examError, setExamError] = useState<string | null>(null);

  // Receipt State
  const [receipt, setReceipt] = useState<SealedReceipt | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const autoSubmittedRef = useRef(false);

  // Resume active session from sessionStorage if candidate refreshed mid-exam
  useEffect(() => {
    const t = setInterval(() => {
      setWindowCountdown(getWindowCountdown('2026-12-31T23:59:59+05:30'));
    }, 30000);
    return () => clearInterval(t);
  }, []);

  // Resume active session from sessionStorage if candidate refreshed mid-exam
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as StoredExamSession;
      if (parsed && parsed.attemptId && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        const elapsed = Math.floor((Date.now() - parsed.startedAtMs) / 1000);
        const remaining = Math.max(0, parsed.durationSeconds - elapsed);
        setSession(parsed);
        setSecondsLeft(remaining);
        setStage('exam');
      }
    } catch {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, []);

  // Persist session changes to sessionStorage
  useEffect(() => {
    if (stage === 'exam' && session) {
      try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [stage, session]);

  // Silent tab-switch telemetry during active exam
  useEffect(() => {
    if (stage !== 'exam') return;
    const handleVisibility = () => {
      if (document.hidden) {
        setSession((prev) => (prev ? { ...prev, tabSwitches: prev.tabSwitches + 1 } : prev));
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [stage]);

  // Countdown timer & auto-submit at 00:00
  useEffect(() => {
    if (stage !== 'exam' || !session) return;
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - session.startedAtMs) / 1000);
      const remaining = Math.max(0, session.durationSeconds - elapsed);
      setSecondsLeft(remaining);
      if (remaining <= 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        clearInterval(interval);
        void performSubmit(true);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [stage, session]);

  const handleStartExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!fullName.trim() || !email.trim() || !location.trim()) {
      setFormError('Please complete all required candidate fields (Full Name, Email, and City & Country).');
      return;
    }
    if (!ackIntegrity) {
      setFormError('You must acknowledge the One-Attempt & Examination Integrity Rules before starting.');
      return;
    }
    const cleanLinkedin = linkedinUrl.trim();
    if (cleanLinkedin && !/^https?:\/\//i.test(cleanLinkedin)) {
      setFormError('LinkedIn Profile URL must begin with https:// or http:// (or leave blank).');
      return;
    }

    setIsStarting(true);
    try {
      const res = await startChallenge({
        p_edition: EDITION,
        p_full_name: fullName.trim(),
        p_email: email.trim().toLowerCase(),
        p_category: category,
        p_location: location.trim(),
        p_linkedin_url: cleanLinkedin || null,
        p_publish_consent: publishConsent,
      });

      const durationSeconds = res.duration_seconds || DEFAULT_DURATION_SECONDS;
      const newSession: StoredExamSession = {
        attemptId: res.attempt_id,
        referenceCode: res.reference_code,
        fullName: fullName.trim(),
        category,
        startedAtMs: Date.now(),
        durationSeconds,
        questions: buildShuffledQuestions(res.questions || []),
        answers: {},
        flaggedIds: [],
        tabSwitches: 0,
        currentIndex: 0,
      };

      autoSubmittedRef.current = false;
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
      setSession(newSession);
      setSecondsLeft(durationSeconds);
      setStage('exam');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof ChallengeRpcError) {
        setFormError(err.message);
      } else {
        setFormError('Unable to initialize examination session. Please try again.');
      }
    } finally {
      setIsStarting(false);
    }
  };

  const performSubmit = async (isAuto = false) => {
    if (!session || isSubmitting) return;
    setIsSubmitting(true);
    setExamError(null);

    const clientElapsed = Math.min(
      session.durationSeconds,
      Math.max(1, Math.floor((Date.now() - session.startedAtMs) / 1000))
    );

    try {
      const res: GradeChallengeResponse = await gradeChallenge({
        p_attempt_id: session.attemptId,
        p_answers: session.answers,
        p_tab_switches: session.tabSwitches,
      });

      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      setShowSubmitModal(false);

      setReceipt({
        fullName: session.fullName,
        category: session.category,
        edition: res.edition || EDITION,
        attemptedCount:
          typeof res.attempted_count === 'number'
            ? res.attempted_count
            : Object.keys(session.answers).length,
        totalQuestions: session.questions.length,
        timeTakenSeconds:
          typeof res.time_taken_seconds === 'number' ? res.time_taken_seconds : clientElapsed,
        referenceCode: res.reference_code || session.referenceCode,
      });
      setStage('receipt');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (isAuto) {
        autoSubmittedRef.current = false;
      }
      setExamError(
        err instanceof Error
          ? err.message
          : 'Failed to submit examination. Please check your connection and retry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const answeredCount = useMemo(
    () => (session ? Object.keys(session.answers).length : 0),
    [session]
  );

  const googleCalendarUrl = useMemo(() => {
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: 'ReliabilityTools Dec 2026 Exam — Result Day & Hall of Fame',
      dates: '20270101T163000Z/20270101T170000Z',
      details: `Official Results, Individual Scorecards, Answer Keys & Verified Certificates for Edition 2026-12 (${receipt?.referenceCode || ''}) will be declared at https://reliabilitytools.co.in/hall-of-fame/`,
      location: 'https://reliabilitytools.co.in/hall-of-fame/',
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }, [receipt]);

  const handleLinkedInShare = () => {
    const shareText = encodeURIComponent(
      'I just completed the December 2026 Reliability Engineering Examination on ReliabilityTools.co.in — awaiting official results on Jan 1 at 10 PM IST!'
    );
    const shareUrl = encodeURIComponent('https://reliabilitytools.co.in/challenge/');
    window.open(
      `https://www.linkedin.com/feed/?shareActive=true&text=${shareText}%20${shareUrl}`,
      '_blank',
      'width=640,height=640'
    );
  };

  const handleCopyRef = () => {
    if (!receipt) return;
    navigator.clipboard.writeText(receipt.referenceCode);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  // =========================================================================
  // STAGE 2: DISTRACTION-FREE CBT WORKSPACE
  // =========================================================================
  if (stage === 'exam' && session) {
    const currentQ = session.questions[session.currentIndex];
    const isUrgentRed = secondsLeft < 120;
    const isUrgentAmber = !isUrgentRed && secondsLeft < 300;
    const isFlagged = currentQ ? session.flaggedIds.includes(currentQ.id) : false;
    const selectedOrigIdx = currentQ ? session.answers[currentQ.id] : undefined;

    const selectOption = (originalIndex: number) => {
      if (!currentQ) return;
      setSession((prev) =>
        prev
          ? {
              ...prev,
              answers: { ...prev.answers, [currentQ.id]: originalIndex },
            }
          : prev
      );
    };

    const toggleFlag = () => {
      if (!currentQ) return;
      setSession((prev) => {
        if (!prev) return prev;
        const exists = prev.flaggedIds.includes(currentQ.id);
        return {
          ...prev,
          flaggedIds: exists
            ? prev.flaggedIds.filter((id) => id !== currentQ.id)
            : [...prev.flaggedIds, currentQ.id],
        };
      });
    };

    const goToIndex = (idx: number) => {
      setSession((prev) => (prev ? { ...prev, currentIndex: idx } : prev));
    };

    return (
      <div className="min-h-[calc(100dvh-80px)] bg-slate-50 dark:bg-slate-950 py-4 px-3 sm:px-6">
        <SEO noIndex />

        {/* Sticky Proctor Top Bar */}
        <div className="max-w-6xl mx-auto mb-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                {session.fullName}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Edition {EDITION} &middot; {session.category}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Answered
              </div>
              <div className="font-mono font-bold text-sm text-slate-900 dark:text-white tabular-nums">
                {answeredCount} / {session.questions.length}
              </div>
            </div>

            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono font-extrabold text-base tabular-nums ${
                isUrgentRed
                  ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800 animate-pulse'
                  : isUrgentAmber
                    ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border-slate-200 dark:border-slate-700'
              }`}
              aria-live="polite"
            >
              <Clock className="w-4 h-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 text-xs font-bold transition-opacity"
            >
              Submit Exam
            </button>
          </div>
        </div>

        {examError && (
          <div className="max-w-6xl mx-auto mb-4 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{examError}</span>
          </div>
        )}

        {/* Main CBT Grid */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Question Card */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-5 sm:p-7 select-none flex flex-col justify-between">
            {currentQ && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded bg-slate-900 dark:bg-slate-800 text-white text-xs font-mono font-bold">
                      Q{session.currentIndex + 1} / {session.questions.length}
                    </span>
                    <span className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                      {currentQ.domain}
                    </span>
                    {currentQ.standard && (
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {currentQ.standard}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={toggleFlag}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      isFlagged
                        ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>{isFlagged ? 'Flagged' : 'Flag for Review'}</span>
                  </button>
                </div>

                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed mb-6">
                  {currentQ.question}
                </h2>

                <div className="space-y-3">
                  {currentQ.options.map((opt, displayIdx) => {
                    const isSelected = selectedOrigIdx === opt.originalIndex;
                    const letter = String.fromCharCode(65 + displayIdx);
                    return (
                      <button
                        key={`${currentQ.id}-${opt.originalIndex}`}
                        type="button"
                        onClick={() => selectOption(opt.originalIndex)}
                        className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                          isSelected
                            ? 'bg-cyan-50/80 dark:bg-cyan-950/40 border-cyan-600 dark:border-cyan-400 ring-1 ring-cyan-600/40'
                            : 'bg-slate-50/60 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-cyan-500/60'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 border ${
                            isSelected
                              ? 'bg-cyan-600 text-white border-cyan-600'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 leading-relaxed">
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="flex items-center justify-between pt-6 mt-8 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={session.currentIndex === 0}
                onClick={() => goToIndex(session.currentIndex - 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              {session.currentIndex < session.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToIndex(session.currentIndex + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold transition-colors"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition-colors"
                >
                  Review &amp; Submit
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* 1-20 Question Navigator Palette */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-5 h-fit">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Question Navigator
            </h3>
            <div className="grid grid-cols-5 gap-2 mb-5">
              {session.questions.map((q, idx) => {
                const isCurrent = idx === session.currentIndex;
                const isAnswered = session.answers[q.id] !== undefined;
                const qFlagged = session.flaggedIds.includes(q.id);

                let cls =
                  'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
                if (qFlagged) {
                  cls =
                    'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-400 dark:border-amber-700';
                } else if (isAnswered) {
                  cls =
                    'bg-emerald-600 text-white border-emerald-600';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    className={`h-10 rounded-lg font-mono text-xs font-bold border transition-all ${cls} ${
                      isCurrent ? 'ring-2 ring-cyan-500 ring-offset-2 dark:ring-offset-slate-900' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-emerald-600 inline-block"></span>
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-amber-100 dark:bg-amber-950 border border-amber-400 inline-block"></span>
                <span>Flagged for Review ({session.flaggedIds.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 inline-block"></span>
                <span>Unanswered ({session.questions.length - answeredCount})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Confirmation Modal */}
        {showSubmitModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mb-2">
                Confirm Final Examination Submission
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                You have answered <strong>{answeredCount}</strong> of{' '}
                <strong>{session.questions.length}</strong> questions with{' '}
                <strong className="font-mono">{formatTimer(secondsLeft)}</strong> remaining.
                Once submitted, your attempt is permanently sealed until Result Day.
              </p>
              {answeredCount < session.questions.length && (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 mb-4">
                  Note: {session.questions.length - answeredCount} question(s) are still unanswered.
                </div>
              )}
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Return to Exam
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void performSubmit(false)}
                  className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold disabled:opacity-60"
                >
                  {isSubmitting ? 'Sealing Submission...' : 'Seal & Submit'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // STAGE 3: OFFICIAL SEALED SUBMISSION RECEIPT
  // =========================================================================
  if (stage === 'receipt' && receipt) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <SEO />
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-slate-900 dark:bg-slate-950 px-6 py-6 text-white border-b border-slate-800">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold mb-3 border border-emerald-500/30">
              <Lock className="w-3.5 h-3.5" />
              SUBMISSION SEALED &middot; {EXAM_ID}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Examination Submission Confirmed &amp; Sealed
            </h1>
            <p className="text-sm text-slate-300 mt-1.5">
              Thank you for completing the December 2026 Monthly Reliability Engineering Examination.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="p-4 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800/70 text-sm font-bold text-cyan-900 dark:text-cyan-100">
              Official Results, Individual Scorecards, Answer Keys &amp; Verified Certificates will be declared on 01 January 2027 at 10:00 PM IST (16:30 UTC).
            </div>

            {/* Prominent Reference ID */}
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Official Examination Reference ID (Save for Result Day)
                </div>
                <div className="text-2xl font-mono font-extrabold text-slate-900 dark:text-white tracking-wider mt-1">
                  {receipt.referenceCode}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyRef}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition-opacity shrink-0"
              >
                {copiedRef ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedRef ? 'Reference ID Copied' : 'Copy Reference ID'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Candidate</div>
                <div className="font-bold text-slate-900 dark:text-white mt-0.5 truncate">{receipt.fullName}</div>
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Category</div>
                <div className="font-bold text-slate-900 dark:text-white mt-0.5">{receipt.category}</div>
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Attempted</div>
                <div className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">
                  {receipt.attemptedCount} / {receipt.totalQuestions}
                </div>
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Recorded Time</div>
                <div className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">
                  {formatTimer(receipt.timeTakenSeconds)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={googleCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/60 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors"
              >
                <Calendar className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span>Add Result Day to Google Calendar</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-60" />
              </a>

              <button
                type="button"
                onClick={handleLinkedInShare}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A66C2] hover:bg-[#084e96] text-white text-xs font-bold transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Share on LinkedIn</span>
              </button>

              <Link
                to="/hall-of-fame/"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold hover:opacity-90 transition-opacity ml-auto"
              >
                <Award className="w-4 h-4 text-amber-400" />
                <span>Go to Hall of Fame &amp; Result Portal &rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 1: INSTITUTIONAL PRE-EXAM BRIEFING, SYLLABUS & REGISTRATION
  // =========================================================================
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-10">
      <SEO />

      {/* Institutional Header Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 dark:bg-white/10 text-white dark:text-cyan-300 text-xs font-mono font-bold">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              EDITION {EDITION} &middot; {EXAM_ID}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              100% Free &bull; No Account Needed &bull; Server-Timed
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-mono font-bold">
            <Clock className="w-3.5 h-3.5" />
            {windowCountdown}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">
          Monthly Reliability Engineering Examination
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed mb-6">
          An institution-grade, proctored 20-question assessment benchmarked against IEC, ISO, API, SAE, AIAG-VDA, and CCPS standards. Earn Official Distinction (&ge;75%) and compete on verified Industry Professional and Engineering Student merit leaderboards.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() =>
              document.getElementById('candidate-registration')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-sm font-extrabold shadow-md transition-all"
          >
            <span>Register &amp; Begin Exam &darr;</span>
          </button>
          <Link
            to="/hall-of-fame/"
            className="text-sm font-bold text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1.5"
          >
            <Award className="w-4 h-4" />
            <span>View Hall of Fame &amp; Check Sealed Scorecard &rarr;</span>
          </Link>
        </div>
      </section>

      {/* What Every Candidate Receives */}
      <section aria-label="What every candidate receives" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 mb-1.5">
            1. Official 5-Domain Scorecard
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            100-point Accuracy + Speed Merit breakdown released Jan 1 at 10:00 PM IST.
          </p>
        </div>
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 mb-1.5">
            2. Full Standards-Referenced Answer Key
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Complete worked solutions unlocked automatically on Jan 1.
          </p>
        </div>
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 mb-1.5">
            3. Verifiable PDF Distinction Certificate
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Unique Verification ID and Hall of Fame eligibility for &ge;75% accuracy.
          </p>
        </div>
      </section>

      {/* Official Examination Protocol Cards (Displayed BEFORE Registration) */}
      <section aria-labelledby="protocol-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <FileCheck2 className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <h2 id="protocol-heading" className="text-xl font-extrabold text-slate-900 dark:text-white">
            Official Examination Protocol
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 mb-1.5">
              1. Paper &amp; Timing
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong>20 standards-verified applied questions</strong> (same balanced paper for all candidates; randomized question &amp; option order) with a strict <strong>25:00</strong> server-verified timer.
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 mb-1.5">
              2. One-Attempt Policy
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Strictly <strong>1 attempt per email address per edition</strong> (locked at database level before launch). Ensure a stable internet connection before clicking Begin.
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 mb-1.5">
              3. Sealed Results &amp; Result Day
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Exam window closes <strong>31 Dec 2026 at 11:59 PM IST</strong> (18:29 UTC). Official Results, Scorecards, Answer Keys &amp; Hall of Fame declare on <strong>01 Jan 2027 at 10:00 PM IST</strong> (16:30 UTC).
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl md:col-span-2">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 mb-2.5">
              4. Official 100-Point Merit Formula
            </div>
            <div className="space-y-2 mb-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Accuracy Score (Max 90.00 pts)
                </span>
                <span className="text-sm text-cyan-700 dark:text-cyan-300">
                  <InlineMath math="90 \times \frac{\text{Correct}}{20}" />
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2.5">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Speed Efficiency Bonus (Max 10.00 pts)
                </span>
                <span className="text-sm text-cyan-700 dark:text-cyan-300">
                  <InlineMath math="10 \times \frac{\text{Correct}}{20} \times \frac{1500 - T_{\text{sec}}}{1500}" />
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Worked example: 17/20 in 15:00 (900s) = 76.50 + 3.40 = <strong>79.90 / 100.00</strong>.
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 mb-1.5">
              5. Distinction &amp; Categories
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong>&ge; 15/20 (75%)</strong> earns Official Distinction &amp; Hall of Fame eligibility. Separate leaderboards for <strong>Industry Professionals</strong> and <strong>Engineering Students</strong> (#1 Champion, #2–#3 Top Finishers, #4–#10 Honors Distinction). Tie-breaker: Merit Score &rarr; Raw Accuracy &rarr; Shortest Time &rarr; Earlier Submission.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <span>
            <strong>Integrity &amp; Calculator Policy:</strong> Scientific calculator permitted; external search/AI prohibited. Server timing and tab-switch telemetry are logged; certificate names print exactly as registered.
          </span>
        </div>
      </section>

      {/* Syllabus & Practice Tools Grid */}
      <section aria-labelledby="syllabus-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <h2 id="syllabus-heading" className="text-xl font-extrabold text-slate-900 dark:text-white">
            Examination Syllabus &amp; Practice Tools
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {SYLLABUS_DOMAINS.map((item) => (
            <div
              key={item.domain}
              className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-1">
                  {item.domain}
                </div>
                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mb-3">
                  {item.standards}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.tools.map((t) => (
                  <Link
                    key={t.path}
                    to={t.path}
                    className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-600 hover:text-white transition-colors"
                  >
                    {t.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Collapsible Retired Sample Question */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => setShowSampleQuestion((v) => !v)}
          aria-expanded={showSampleQuestion}
          className="w-full px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
        >
          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
            Preview Exam Difficulty &mdash; View 1 Retired Sample Question (Not in Live Paper)
          </span>
          {showSampleQuestion ? (
            <ChevronUp className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
          )}
        </button>

        {showSampleQuestion && (
          <div className="px-6 pb-6 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
              Two identical independent units with constant failure rate (<InlineMath math="\lambda \cdot t = 0.20" />) are compared in Active Parallel vs. Cold Standby (assuming an ideal switch). Which configuration yields higher mission reliability?
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <li className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <strong>A)</strong> Active parallel is always higher regardless of switch reliability
              </li>
              <li className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <strong>B)</strong> Cold standby is higher (~98.2% vs. ~96.7%) because the standby unit does not age while idle
              </li>
              <li className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <strong>C)</strong> Both yield identical reliability (96.7%)
              </li>
              <li className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <strong>D)</strong> Cold standby yields 81.9%
              </li>
            </ul>

            <div>
              <button
                type="button"
                onClick={() => setShowSampleSolution((v) => !v)}
                className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold hover:opacity-90 transition-opacity"
              >
                {showSampleSolution ? 'Hide Worked Solution' : 'Show Worked Solution'}
              </button>
              {showSampleSolution && (
                <div className="mt-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm text-emerald-900 dark:text-emerald-100 leading-relaxed space-y-1.5">
                  <div>
                    <strong>Correct Answer: B.</strong> Single-unit reliability <InlineMath math="R = e^{-0.20} = 0.8187" />.
                  </div>
                  <div>
                    Active Parallel: <InlineMath math="R_{\text{parallel}} = 1 - (1 - 0.8187)^2 = 0.9671\text{ (96.7\%)}" />.
                  </div>
                  <div>
                    Cold Standby (ideal switch): <InlineMath math="R_{\text{standby}} = e^{-0.20}(1 + 0.20) = 0.9825\text{ (98.2\%)}" />.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Candidate Registration Form */}
      <section
        id="candidate-registration"
        className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-md"
      >
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-1">
          Candidate Registration — Edition {EDITION}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Your timer begins immediately when your examination paper is issued.
        </p>

        {formError && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-sm text-red-800 dark:text-red-200 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleStartExam} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="cand-name" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Full Name (Prints on Certificate) *
              </label>
              <input
                id="cand-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Priya Nair"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              />
            </div>

            <div>
              <label htmlFor="cand-email" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                EMAIL ADDRESS (FOR SCORECARD &amp; VERIFICATION) *
              </label>
              <input
                id="cand-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g., priya.nair@gmail.com or company/college email"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Personal, work, or college email accepted. Strictly 1 attempt per email &mdash; kept private and never spammed.
              </p>
            </div>

            <div>
              <label htmlFor="cand-cat" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Candidate Category *
              </label>
              <select
                id="cand-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ChallengeCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              >
                <option value="Industry Professional">Industry Professional</option>
                <option value="Engineering Student">Engineering Student</option>
              </select>
            </div>

            <div>
              <label htmlFor="cand-loc" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                City &amp; Country *
              </label>
              <input
                id="cand-loc"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Pune, India"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cand-linkedin" className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              LinkedIn Profile URL (Optional)
            </label>
            <input
              id="cand-linkedin"
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://www.linkedin.com/in/your-profile/"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 outline-none"
            />
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={ackIntegrity}
                onChange={(e) => setAckIntegrity(e.target.checked)}
                required
                className="mt-1 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
              />
              <span>
                <strong>Mandatory:</strong> I acknowledge the <strong>One-Attempt Policy</strong> and <strong>Examination Integrity Rules</strong> (no external search or AI tools; 25:00 strict timer).
              </span>
            </label>

            <label className="flex items-start gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={publishConsent}
                onChange={(e) => setPublishConsent(e.target.checked)}
                className="mt-1 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
              />
              <span>
                I consent to publish my Name, Location, Merit Score, Time, and LinkedIn link on the public Hall of Fame if I qualify for Distinction (&ge;75%). (Optional &mdash; leave unchecked if you prefer a private scorecard only).
              </span>
            </label>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Before clicking Begin:</strong> Keep a scientific calculator ready and ensure 25 uninterrupted minutes. The server timer starts immediately and your single attempt cannot be paused or reset.
            </span>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isStarting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-extrabold text-sm shadow-lg shadow-cyan-900/20 transition-all disabled:opacity-60"
            >
              {isStarting ? 'Issuing Official Paper...' : 'Begin Edition 2026-12 Examination (25:00)'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default MonthlyChallenge;
