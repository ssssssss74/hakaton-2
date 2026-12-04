// Tergov ish maydoni — «Hybrid» uch panelli ko'rinish:
// chapda 6 bosqich va holati, markazda joriy bosqich ishi, o'ngda dalillar, hujjatlar, huquqiy asos va kontekst.
// Navigatsiya qoidalari App.tsx dagidek: bosqich `maxUnlockedStep` dan oshmasa ochiq, hujjat qabul qilinsa bajarilgan.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ComputedMetrics, DecisionFormState, NavView, SimulationState } from '../types/simulation';
import { Step1Dispatch } from './steps/Step1Dispatch';
import { Step2EvidenceBoard } from './steps/Step2EvidenceBoard';
import { Step3RequestsAndDecision } from './steps/Step3RequestsAndDecision';
import { Step4Interrogation } from './steps/Step4Interrogation';
import { Step5ProsecutorReview } from './steps/Step5ProsecutorReview';
import { Step6VirtualCourt } from './steps/Step6VirtualCourt';
import { StepDocument } from './steps/StepDocument';
import { VirtualCourtroom } from './steps/VirtualCourtroom';
import { DOC_CASES, setDocCaseId, useDocCase } from '../data/cases';
import { usePracticeStore } from './practice/practiceStore';
import type { PracticeTask } from '../data/practiceData';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDashed,
  ClipboardList,
  CloudCheck,
  FileText,
  Info,
  Lock,
  PanelRightOpen,
  PenLine,
  Scale,
  X,
  XCircle,
} from 'lucide-react';
import { AIExpertAssistantModal } from './AIExpertAssistantModal';
import { Badge, Progress } from './ui';

interface InvestigationWorkspaceProps {
  state: SimulationState;
  metrics: ComputedMetrics;
  isSendingInterrogation: boolean;
  isLoadingCourtChallenge: boolean;
  isLoadingCourtVerdict: boolean;
  onSelectStep: (stepId: number) => void;
  onSelectStep1Decision: (optionId: string) => void;
  onToggleEvidenceClue: (clueId: string) => void;
  onCompleteStep2: () => void;
  onSolveDfir: (caseId: 'case1' | 'case2', artifact: string) => void;
  onSendAgencyRequest: (reqId: string) => void;
  onUpdateDecisionForm: (patch: Partial<DecisionFormState>) => void;
  onRunJpkAudit: () => void;
  onSendInterrogationQuestion: (q: string) => Promise<void>;
  onOpenEthics: () => void;
  onAnswerEthics: (choiceId: string) => void;
  onCompleteStep4: () => void;
  onToggleProsecutorChecklist: (id: string) => void;
  onSubmitToProsecutor: () => void;
  onRemediateProsecutorIssues: () => void;
  onProceedProsecutorWithRisk: () => void;
  onStartCourtHearing: () => Promise<void>;
  onSubmitCourtDefense: (defense: string) => Promise<void>;
  onNavigate: (view: NavView) => void;
  onSelectEngine: (engine: 'gemini' | 'claude') => void;
  onDocumentSubmitted?: (step: number, taskId: string, title: string, score: number, accepted: boolean) => void;
}

type StepStatus = 'done' | 'returned' | 'draft' | 'todo' | 'locked';

const STATUS_META: Record<StepStatus, { label: string; tone: 'success' | 'danger' | 'warning' | 'neutral' }> = {
  done: { label: 'Yakunlangan', tone: 'success' },
  returned: { label: 'Qaytarilgan', tone: 'danger' },
  draft: { label: 'Qoralama', tone: 'warning' },
  todo: { label: 'Boshlanmagan', tone: 'neutral' },
  locked: { label: 'Bloklangan', tone: 'neutral' },
};

const DAY = 86400000;
const pad = (n: number) => String(n).padStart(2, '0');
const fmtDate = (d: Date) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
const fmtTime = (ts: number) => {
  const d = new Date(ts);
  const today = new Date();
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return d.toDateString() === today.toDateString() ? `bugun ${hm}` : `${fmtDate(d)} ${hm}`;
};
const docName = (t: PracticeTask) => `${t.docSubtitle} ${t.docTitle.toLowerCase()}`;

export const InvestigationWorkspace: React.FC<InvestigationWorkspaceProps> = ({
  state,
  metrics,
  isSendingInterrogation,
  isLoadingCourtChallenge,
  isLoadingCourtVerdict,
  onSelectStep,
  onSelectStep1Decision,
  onToggleEvidenceClue,
  onCompleteStep2,
  onSolveDfir,
  onSendAgencyRequest,
  onUpdateDecisionForm,
  onRunJpkAudit,
  onSendInterrogationQuestion,
  onOpenEthics,
  onAnswerEthics,
  onCompleteStep4,
  onToggleProsecutorChecklist,
  onSubmitToProsecutor,
  onRemediateProsecutorIssues,
  onProceedProsecutorWithRisk,
  onStartCourtHearing,
  onSubmitCourtDefense,
  onNavigate,
  onSelectEngine,
  onDocumentSubmitted,
}) => {
  const currentStep = state.currentStep;
  const docCase = useDocCase();
  const { store } = usePracticeStore();
  const [showAiModal, setShowAiModal] = useState(false);
  const [showJournalDrawer, setShowJournalDrawer] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const prevStepRef = useRef<number>(currentStep);
  const direction = currentStep >= prevStepRef.current ? 1 : -1;
  const centerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prevStepRef.current !== currentStep) {
      // Yangi bosqich ochilganda ish maydonining boshiga qaytamiz
      centerRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    prevStepRef.current = currentStep;
  }, [currentStep]);

  const isLocked = (n: number) => n > state.maxUnlockedStep;

  const go = (n: number) => {
    if (n < 1 || n > 6 || n === currentStep || isLocked(n)) return;
    onSelectStep(n);
    setInfoOpen(false);
  };

  // Alt + ← / → bilan bosqichlar orasida o'tish
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      if (e.key === 'ArrowRight' && currentStep < 6 && !isLocked(currentStep + 1)) {
        e.preventDefault();
        onSelectStep(currentStep + 1);
      } else if (e.key === 'ArrowLeft' && currentStep > 1) {
        e.preventDefault();
        onSelectStep(currentStep - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, onSelectStep, state.maxUnlockedStep]);

  // O'ng panel ochiq bo'lsa Esc bilan yopiladi
  useEffect(() => {
    if (!infoOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setInfoOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [infoOpen]);

  // ---- Bosqich hujjatlari va holatlari (mavjud saqlamadan)
  const stepTasks = (n: number): PracticeTask[] =>
    [...(docCase.extra?.[n] || []).map((x) => x.task), docCase.tasks[n], ...(n === 5 ? [docCase.prosecutorTask] : [])].filter(Boolean) as PracticeTask[];

  const statusOf = (n: number): StepStatus => {
    if (isLocked(n)) return 'locked';
    const main = store.docs[docCase.tasks[n]?.id];
    if (main?.accepted) return 'done';
    if (main?.submittedAt) return 'returned';
    if (stepTasks(n).some((t) => store.docs[t.id]?.text?.trim())) return 'draft';
    return 'todo';
  };
  const statuses = [1, 2, 3, 4, 5, 6].map(statusOf);
  const doneCount = statuses.filter((s) => s === 'done').length;
  const curStatus = statuses[currentStep - 1];

  const tasksHere = stepTasks(currentStep);
  const mainTask = docCase.tasks[currentStep];
  const mainDoc = mainTask ? store.docs[mainTask.id] : undefined;
  const lastSaved = useMemo(
    () => Math.max(0, ...[1, 2, 3, 4, 5, 6].flatMap(stepTasks).map((t) => store.docs[t.id]?.updatedAt || 0)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, docCase.id],
  );

  const stepName = (n: number) => docCase.stepTitles[n - 1];
  const guide = {
    todo: [docCase.tasks[currentStep]?.brief || '', 'Pastdagi ish stolida hujjatni yozing va «Topshirish» ni bosing.'],
    mistake:
      docCase.court.evidence.find((e) => e.step === currentStep)?.objection ||
      'Asoslanmagan, xolislarsiz yoki shoshilinch rasmiylashtirilgan hujjat sudda dalil bo‘la olmaydi.',
  };

  const nextStepHandler = () => go(currentStep + 1);
  const nextLocked = currentStep >= 6 || isLocked(currentStep + 1);

  // ---- O'ng panel mazmuni
  const caseNo = (docCase.org.split('·')[1] || '').replace('Jinoyat ishi', '').trim();
  const reportDate = (() => {
    const [dd, mm, yy] = docCase.reportDate.split('.').map(Number);
    return new Date(yy, mm - 1, dd);
  })();
  const due329 = fmtDate(new Date(reportDate.getTime() + 10 * DAY));
  const norms = Array.from(
    new Set(tasksHere.flatMap((t) => t.checks.map((c) => c.norm)).filter((n) => /^(JPK|JK)\b/.test(n))),
  );
  const evidence = docCase.court.evidence.map((ev) => {
    const d = store.docs[docCase.tasks[ev.step]?.id];
    const st = d?.accepted ? 'maqbul' : d?.submittedAt ? 'xavf' : d?.text?.trim() ? 'qoralama' : 'yoq';
    return { ...ev, st };
  });
  const EV_LABEL: Record<string, { t: string; tone: 'success' | 'danger' | 'warning' | 'neutral' }> = {
    maqbul: { t: 'Maqbul', tone: 'success' },
    xavf: { t: 'Tuzatish kerak', tone: 'danger' },
    qoralama: { t: 'Qoralama', tone: 'warning' },
    yoq: { t: 'Yozilmagan', tone: 'neutral' },
  };
  const earlierDocs = [1, 2, 3, 4, 5, 6]
    .filter((n) => n < currentStep && docCase.tasks[n])
    .map((n) => ({ n, t: docCase.tasks[n], d: store.docs[docCase.tasks[n].id] }));

  const StepIcon = ({ s, n, cur }: { s: StepStatus; n: number; cur: boolean }) => (
    <span
      className={`w-8 h-8 shrink-0 rounded-ds-sm flex items-center justify-center text-[13px] font-bold ds-mono ${
        cur
          ? 'bg-ds-gold text-ds-on-gold'
          : s === 'done'
            ? 'bg-ds-accent text-white'
            : s === 'returned'
              ? 'bg-ds-danger/12 text-ds-danger border border-ds-danger/30'
              : s === 'locked'
                ? 'bg-ds-surface-2 text-ds-muted border border-ds-border'
                : 'bg-ds-surface text-ds-fg border border-ds-border-strong'
      }`}
    >
      {s === 'done' && !cur ? <Check className="w-4 h-4" /> : s === 'locked' ? <Lock className="w-3.5 h-3.5" /> : `0${n}`}
    </span>
  );

  const infoPanel = (
    <div className="space-y-4">
      {/* Kontekst */}
      <section className="ds-card p-4 space-y-3">
        <h3 className="flex items-center gap-2 text-ds-caption font-semibold uppercase tracking-wide text-ds-muted">
          <Info className="w-4 h-4 text-ds-accent" /> Ish ma’lumotlari
        </h3>
        <div>
          <div className="text-ds-body font-bold text-ds-fg leading-snug">{docCase.title}</div>
          <div className="text-[13px] text-ds-muted">{docCase.sub}</div>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[13px]">
          {caseNo && (
            <>
              <dt className="text-ds-muted">Ish raqami</dt>
              <dd className="ds-mono text-ds-fg text-right">{caseNo}</dd>
            </>
          )}
          <dt className="text-ds-muted">Xabar sanasi</dt>
          <dd className="ds-mono text-ds-fg text-right">{docCase.reportDate}</dd>
          <dt className="text-ds-muted">Bosqich turi</dt>
          <dd className="text-ds-fg text-right">{docCase.stepPhases[currentStep - 1]}</dd>
          <dt className="text-ds-muted">Hujjat muallifi</dt>
          <dd className="text-ds-fg text-right">{docCase.stepRole?.[currentStep]?.label || 'Tergovchi'}</dd>
          {docCase.stepPhases[currentStep - 1] === 'Tergovga qadar tekshiruv' && (
            <>
              <dt className="text-ds-muted">Tekshiruv muddati</dt>
              <dd className="ds-mono text-ds-fg text-right">{due329} gacha</dd>
            </>
          )}
        </dl>
      </section>

      {/* Huquqiy asos */}
      <section className="ds-card p-4 space-y-3">
        <h3 className="flex items-center gap-2 text-ds-caption font-semibold uppercase tracking-wide text-ds-muted">
          <Scale className="w-4 h-4 text-ds-accent" /> Huquqiy asos
        </h3>
        <ul className="space-y-2">
          {tasksHere.map((t) => (
            <li key={t.id} className="text-[13px] leading-snug">
              <div className="text-ds-muted">{docName(t)}</div>
              <div className="font-semibold text-ds-fg">{t.legalBasis}</div>
            </li>
          ))}
        </ul>
        {norms.length > 0 && (
          <div>
            <div className="text-[12px] text-ds-muted mb-1.5">Rekvizitlar tekshiriladigan normalar</div>
            <div className="flex flex-wrap gap-1.5">
              {norms.map((n) => (
                <span key={n} className="ds-mono text-[12px] px-2 py-0.5 rounded-ds-sm bg-ds-surface-2 border border-ds-border text-ds-fg">
                  {n}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Dalillar */}
      <section className="ds-card p-4 space-y-3">
        <h3 className="flex items-center justify-between gap-2 text-ds-caption font-semibold uppercase tracking-wide text-ds-muted">
          <span className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-ds-accent" /> Dalillar
          </span>
          <span className="ds-mono normal-case">
            {evidence.filter((e) => e.st === 'maqbul').length}/{evidence.length} maqbul
          </span>
        </h3>
        <p className="text-[12.5px] text-ds-muted leading-snug">Sud majlisida shu hujjatlar dalil sifatida ko‘riladi.</p>
        <ul className="space-y-1">
          {evidence.map((e) => {
            const L = EV_LABEL[e.st];
            const here = e.step === currentStep;
            return (
              <li key={e.step}>
                <button
                  type="button"
                  onClick={() => go(e.step)}
                  disabled={isLocked(e.step)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-ds-sm text-left cursor-pointer transition-colors ${
                    here ? 'bg-ds-gold/15 ring-1 ring-ds-gold/50' : 'hover:bg-ds-surface-2'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-ds-fg truncate">{e.short}</span>
                    <span className="block text-[11.5px] text-ds-muted">{e.step}-bosqich</span>
                  </span>
                  <Badge tone={L.tone} className="!h-[22px] !text-[12px] shrink-0">{L.t}</Badge>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Tegishli hujjatlar */}
      <section className="ds-card p-4 space-y-3">
        <h3 className="flex items-center gap-2 text-ds-caption font-semibold uppercase tracking-wide text-ds-muted">
          <FileText className="w-4 h-4 text-ds-accent" /> Tegishli hujjatlar
        </h3>
        <div>
          <div className="text-[12px] text-ds-muted mb-1">Shu bosqichda</div>
          <ul className="space-y-1">
            {tasksHere.map((t) => {
              const d = store.docs[t.id];
              const tone = d?.accepted ? 'text-ds-success' : d?.submittedAt ? 'text-ds-danger' : d?.text?.trim() ? 'text-ds-warning' : 'text-ds-muted';
              const lbl = d?.accepted ? `Qabul qilindi · ${d.score}%` : d?.submittedAt ? `Qaytarildi · ${d.score}%` : d?.text?.trim() ? 'Qoralama' : 'Yozilmagan';
              return (
                <li key={t.id} className="text-[13px] leading-snug">
                  <div className="font-semibold text-ds-fg">{docName(t)}</div>
                  <div className={`text-[12px] ${tone}`}>{lbl}</div>
                </li>
              );
            })}
          </ul>
        </div>
        {earlierDocs.length > 0 && (
          <div>
            <div className="text-[12px] text-ds-muted mb-1">Oldingi bosqichlarda</div>
            <ul className="space-y-0.5">
              {earlierDocs.map(({ n, t, d }) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => go(n)}
                    className="w-full flex items-center gap-2 px-1.5 py-1 rounded-ds-sm text-left text-[13px] hover:bg-ds-surface-2 cursor-pointer"
                  >
                    {d?.accepted ? (
                      <CheckCircle2 className="w-4 h-4 text-ds-success shrink-0" />
                    ) : d?.submittedAt ? (
                      <XCircle className="w-4 h-4 text-ds-danger shrink-0" />
                    ) : (
                      <CircleDashed className="w-4 h-4 text-ds-muted shrink-0" />
                    )}
                    <span className="truncate text-ds-fg">{t.docTitle.charAt(0) + t.docTitle.slice(1).toLowerCase()}</span>
                    <span className="ml-auto ds-mono text-[11.5px] text-ds-muted">0{n}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-[12px] text-ds-muted leading-snug">Ish materiallari hujjat yoziladigan ish stolining chap qismida.</p>
      </section>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="@container space-y-4">
        {showAiModal && (
          <AIExpertAssistantModal state={state} onClose={() => setShowAiModal(false)} onSelectEngine={onSelectEngine} />
        )}

        {/* Yuqori qator: kazus, saqlash holati, jurnal */}
        <section className="ds-card px-4 py-3 flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Kazusni tanlash">
            <span className="text-[14px] font-semibold text-ds-muted">Kazus:</span>
            {Object.values(DOC_CASES).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setDocCaseId(c.id)}
                aria-pressed={docCase.id === c.id}
                className={`rounded-ds-md border px-3 py-1.5 text-left cursor-pointer transition-colors ${
                  docCase.id === c.id ? 'bg-ds-primary border-ds-primary text-ds-on-primary' : 'bg-ds-surface border-ds-border-strong text-ds-fg hover:bg-ds-surface-2'
                }`}
              >
                <div className="text-[14px] font-bold leading-tight">{c.title}</div>
                <div className={`text-[12px] ${docCase.id === c.id ? 'text-ds-on-primary/75' : 'text-ds-muted'}`}>{c.sub}</div>
              </button>
            ))}
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] text-ds-muted" role="status" aria-live="polite">
              <CloudCheck className="w-4 h-4 text-ds-success" />
              {lastSaved ? `Avtomatik saqlandi · ${fmtTime(lastSaved)}` : 'Avtomatik saqlash yoqilgan'}
            </span>
            <button
              type="button"
              onClick={() => setShowJournalDrawer((v) => !v)}
              aria-expanded={showJournalDrawer}
              className={`ds-btn ds-btn--sm ${showJournalDrawer ? 'ds-btn--primary' : 'ds-btn--secondary'}`}
            >
              <ClipboardList className="w-4 h-4" />
              Qarorlar jurnali ({state.timeline.length})
              {showJournalDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <button type="button" onClick={() => setInfoOpen(true)} className="ds-btn ds-btn--sm ds-btn--secondary @[1400px]:hidden">
              <PanelRightOpen className="w-4 h-4" />
              Ish ma’lumotlari
            </button>
          </div>
          <div className="basis-full empty:hidden">
            {/* Smooth Animated Qarorlar Jurnali Drawer */}
          <AnimatePresence initial={false}>
            {showJournalDrawer && (
              <motion.div
                key="journal-drawer"
                initial={{ opacity: 0, y: -10, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.99 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-xl border border-ds-border-strong bg-ds-surface-2 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-ds-border-strong">
                  <div>
                    <div className="text-xs font-bold text-ds-fg">
                      Qarorlar jurnali va protsessual xronologiya (Jonli nazorat)
                    </div>
                    <div className="text-[11px] text-ds-muted">
                      Har bir tergov harakati vaqti, JPK moddasi va ball ta’siri bilan qayd etiladi
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
                    <span className="text-ds-success font-semibold">
                      To‘g‘ri: {state.timeline.filter((t) => t.status === 'green').length}
                    </span>
                    <span className="text-ds-muted">|</span>
                    <span className="text-ds-warning font-semibold">
                      Ogohlantirish: {state.timeline.filter((t) => t.status === 'yellow').length}
                    </span>
                    <span className="text-ds-muted">|</span>
                    <span className="text-ds-danger font-semibold">
                      Xato: {state.timeline.filter((t) => t.status === 'red').length}
                    </span>
                  </div>
                </div>

                {state.timeline.length === 0 ? (
                  <div className="text-xs text-ds-muted py-2">
                    Hali qarorlar qayd etilmagan. 1-bosqichdan tergov harakatini bajaring.
                  </div>
                ) : (
                  <div className="max-h-56 overflow-y-auto divide-y divide-ds-border-strong pr-1">
                    {state.timeline.map((ev) => (
                      <div
                        key={ev.id}
                        className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          {ev.status === 'green' && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-ds-success shrink-0 mt-0.5" />
                          )}
                          {ev.status === 'yellow' && (
                            <AlertTriangle className="w-3.5 h-3.5 text-ds-warning shrink-0 mt-0.5" />
                          )}
                          {ev.status === 'red' && (
                            <XCircle className="w-3.5 h-3.5 text-ds-danger shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-ds-fg truncate">{ev.title}</div>
                            <div className="text-[11px] text-ds-muted font-mono tabular-nums">
                              {ev.step}-bosqich · {ev.timestampSim} · {ev.jpkRef}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`font-mono font-semibold tabular-nums shrink-0 ${
                            ev.status === 'green'
                              ? 'text-ds-success'
                              : ev.status === 'yellow'
                                ? 'text-ds-warning'
                                : 'text-ds-danger'
                          }`}
                        >
                          {ev.scoreDelta >= 0 ? `+${ev.scoreDelta}` : ev.scoreDelta} ball
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </section>

        {/* Mobil / planshet: bosqichlar gorizontal lentada */}
        <nav aria-label="Ish bosqichlari" className="@[1000px]:hidden ds-card p-2 overflow-x-auto">
          <ol className="flex gap-1.5 min-w-max">
            {[1, 2, 3, 4, 5, 6].map((n) => {
              const s = statuses[n - 1];
              const cur = n === currentStep;
              return (
                <li key={n}>
                  <button
                    type="button"
                    onClick={() => go(n)}
                    disabled={s === 'locked'}
                    aria-current={cur ? 'step' : undefined}
                    className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-ds-md text-left cursor-pointer disabled:cursor-not-allowed ${
                      cur ? 'bg-ds-primary text-ds-on-primary' : 'hover:bg-ds-surface-2 text-ds-fg'
                    }`}
                  >
                    <StepIcon s={s} n={n} cur={cur} />
                    <span className="text-[13px] font-semibold whitespace-nowrap">{stepName(n)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="grid gap-5 @[1000px]:grid-cols-[248px_minmax(0,1fr)] @[1400px]:grid-cols-[248px_minmax(0,1fr)_300px] items-start">
          {/* ---------- Chap panel: bosqichlar */}
          <aside className="hidden @[1000px]:block sticky top-[88px]" aria-label="Bosqichlar paneli">
            <nav aria-label="Ish bosqichlari" className="ds-card p-3 space-y-3">
              <div className="px-1 pt-1 space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-ds-caption font-semibold uppercase tracking-wide text-ds-muted">Ish bosqichlari</span>
                  <span className="ds-mono text-[13px] font-semibold text-ds-fg">{doneCount}/6</span>
                </div>
                <Progress value={(doneCount / 6) * 100} label="Bajarilgan bosqichlar" />
              </div>
              <ol className="space-y-1">
                {[1, 2, 3, 4, 5, 6].map((n) => {
                  const s = statuses[n - 1];
                  const cur = n === currentStep;
                  const M = STATUS_META[s];
                  return (
                    <li key={n} className="relative">
                      {n < 6 && <span aria-hidden className="absolute left-[25px] top-[44px] h-[calc(100%-36px)] w-px bg-ds-border" />}
                      <button
                        type="button"
                        onClick={() => go(n)}
                        disabled={s === 'locked'}
                        aria-current={cur ? 'step' : undefined}
                        data-tooltip={s === 'locked' ? 'Oldingi bosqich hujjati qabul qilingach ochiladi' : undefined}
                        data-tooltip-pos="right"
                        className={`relative w-full flex items-start gap-2.5 p-2 rounded-ds-md text-left transition-colors cursor-pointer disabled:cursor-not-allowed ${
                          cur ? 'bg-ds-primary text-ds-on-primary shadow-ds-card' : s === 'locked' ? 'opacity-60' : 'hover:bg-ds-surface-2'
                        }`}
                      >
                        {cur && (
                          <motion.span
                            layoutId="ws-step-bar"
                            className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-ds-gold"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          />
                        )}
                        <StepIcon s={s} n={n} cur={cur} />
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[14px] font-semibold leading-snug ${cur ? '' : 'text-ds-fg'}`}>{stepName(n)}</span>
                          <span className={`block text-[12px] leading-snug ${cur ? 'text-ds-on-primary/85' : 'text-ds-muted'}`}>
                            {docCase.stepPhases[n - 1]}
                          </span>
                          <span
                            className={`mt-1 inline-block text-[11.5px] font-semibold ${
                              cur
                                ? 'text-ds-on-primary'
                                : M.tone === 'success'
                                  ? 'text-ds-success'
                                  : M.tone === 'danger'
                                    ? 'text-ds-danger'
                                    : M.tone === 'warning'
                                      ? 'text-ds-warning'
                                      : 'text-ds-muted'
                            }`}
                          >
                            {cur ? `Faol · ${M.label.toLowerCase()}` : M.label}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="px-1 text-[12px] text-ds-muted leading-snug">
                Alt + ← / → — bosqichlar orasida o‘tish
              </p>
            </nav>
          </aside>

          {/* ---------- Markaz: joriy bosqich */}
          <section ref={centerRef} className="min-w-0 space-y-4 scroll-mt-[96px]" aria-labelledby="ws-step-title">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={`${docCase.id}-${currentStep}`}
                custom={direction}
                initial={{ opacity: 0, x: direction * 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -12 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4"
              >
                {/* Bosqich sarlavhasi va ko'rsatma */}
                <section className="ds-card overflow-hidden">
                  <div className="px-5 pt-4 pb-3 flex flex-wrap items-start justify-between gap-3 border-b border-ds-border">
                    <div className="min-w-0">
                      <div className="ds-mono text-ds-caption text-ds-muted">
                        {currentStep}-bosqich / 6 · {docCase.stepPhases[currentStep - 1]}
                      </div>
                      <h2 id="ws-step-title" className="text-ds-h2 font-bold text-ds-fg leading-tight">
                        {stepName(currentStep)}
                      </h2>
                    </div>
                    <Badge tone={curStatus === 'todo' ? 'gold' : STATUS_META[curStatus].tone}>
                      {curStatus === 'todo' ? 'Faol' : STATUS_META[curStatus].label}
                    </Badge>
                  </div>
                  <div className="px-5 py-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
                    <div>
                      <div className="text-ds-caption font-semibold uppercase tracking-wide text-ds-muted mb-2">Nima qilasiz</div>
                      <ol className="space-y-2">
                        {guide.todo.map((t, k) => (
                          <li key={k} className="flex gap-2.5 text-[15px] leading-relaxed text-ds-fg">
                            <span className="mt-0.5 w-6 h-6 shrink-0 rounded-full bg-ds-accent/12 text-ds-accent text-[13px] font-bold flex items-center justify-center">
                              {k + 1}
                            </span>
                            <span>{t}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div className="rounded-ds-md border border-ds-warning/35 bg-ds-warning/8 px-4 py-3">
                      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-ds-warning">
                        <AlertTriangle className="w-4 h-4" /> Ko‘p uchraydigan xato
                      </div>
                      <p className="mt-1 text-[14px] leading-snug text-ds-fg">{guide.mistake}</p>
                    </div>
                  </div>
                </section>

                {/* Topshirish natijasi */}
                {mainDoc?.submittedAt && (
                  <div
                    role="status"
                    className={`rounded-ds-md border px-4 py-3 flex flex-wrap items-center gap-3 ${
                      mainDoc.accepted ? 'border-ds-success/35 bg-ds-success/8' : 'border-ds-danger/35 bg-ds-danger/8'
                    }`}
                  >
                    {mainDoc.accepted ? (
                      <CheckCircle2 className="w-5 h-5 text-ds-success shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-ds-danger shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] font-semibold text-ds-fg">
                        {mainDoc.accepted
                          ? `Hujjat qabul qilindi — rekvizitlar ${mainDoc.score}%`
                          : `Hujjat qayta ishlashga qaytarildi — rekvizitlar ${mainDoc.score}%`}
                      </div>
                      <div className="text-[13px] text-ds-muted">
                        {mainDoc.accepted
                          ? currentStep < 6
                            ? `Bosqich yakunlandi. Keyingisi: ${currentStep + 1}-bosqich, «${stepName(currentStep + 1)}».`
                            : 'Barcha bosqichlar hujjatlari bilan ish sudga tayyor.'
                          : 'Ish stolidagi «Rekvizitlar» ro‘yxatida yetishmagan qismlarni to‘ldirib, hujjatni qayta topshiring.'}
                        {' '}
                        <span className="ds-mono">{fmtTime(mainDoc.submittedAt)}</span>
                        {mainDoc.attempts && mainDoc.attempts > 1 ? ` · ${mainDoc.attempts}-urinish` : ''}
                      </div>
                    </div>
                    {mainDoc.accepted && currentStep < 6 && !nextLocked && (
                      <button type="button" onClick={() => go(currentStep + 1)} className="ds-btn ds-btn--sm ds-btn--primary">
                        Keyingi bosqich <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}

                {/* Ish stoli: hujjat(lar) */}
                <div className="space-y-5">
                  <StepDocument
                    key={`pora-${currentStep}`}
                    step={currentStep}
                    studentName={state.studentName}
                    aiEngine={state.aiEngine}
                    onSubmitted={onDocumentSubmitted}
                  />
                  {currentStep === 6 && <VirtualCourtroom state={state} />}
                  {docCase.id === 'kiber' && (
                    <details className="rounded-2xl border border-ds-border bg-ds-surface">
                      <summary className="cursor-pointer select-none px-5 py-3.5 text-[15px] font-semibold text-ds-fg">
                        Qo‘shimcha mashq (ixtiyoriy) — ochish ▾
                      </summary>
                      <div className="px-3 pb-4 sm:px-4">

              {docCase.id === 'kiber' && currentStep === 1 && (
                <Step1Dispatch
                                    state={state}
                  onSelectDecision={onSelectStep1Decision}
                  onNextStep={nextStepHandler}
                />
              )}

              {docCase.id === 'kiber' && currentStep === 2 && (
                <Step2EvidenceBoard
                                    state={state}
                  onToggleClue={onToggleEvidenceClue}
                  onCompleteStep2={onCompleteStep2}
                  onSolveDfir={onSolveDfir}
                  onNextStep={nextStepHandler}
                />
              )}

              {docCase.id === 'kiber' && currentStep === 3 && (
                <Step3RequestsAndDecision
                                    state={state}
                  onSendAgencyRequest={onSendAgencyRequest}
                  onUpdateDecisionForm={onUpdateDecisionForm}
                  onRunJpkAudit={onRunJpkAudit}
                  onNextStep={nextStepHandler}
                />
              )}

              {docCase.id === 'kiber' && currentStep === 4 && (
                <Step4Interrogation
                                    state={state}
                  isSending={isSendingInterrogation}
                  onSendQuestion={onSendInterrogationQuestion}
                  onOpenEthics={onOpenEthics}
                  onAnswerEthics={onAnswerEthics}
                  onCompleteStep4={onCompleteStep4}
                  onNextStep={nextStepHandler}
                />
              )}

              {docCase.id === 'kiber' && currentStep === 5 && (
                <Step5ProsecutorReview
                                    state={state}
                  metrics={metrics}
                  onToggleChecklist={onToggleProsecutorChecklist}
                  onSubmitToProsecutor={onSubmitToProsecutor}
                  onRemediateIssues={onRemediateProsecutorIssues}
                  onProceedWithRisk={onProceedProsecutorWithRisk}
                  onNextStep={nextStepHandler}
                />
              )}

              {docCase.id === 'kiber' && currentStep === 6 && (
                <Step6VirtualCourt
                                    state={state}
                  metrics={metrics}
                  isLoadingChallenge={isLoadingCourtChallenge}
                  isLoadingVerdict={isLoadingCourtVerdict}
                  onStartCourtHearing={onStartCourtHearing}
                  onSubmitDefense={onSubmitCourtDefense}
                  onNavigate={onNavigate}
                  hideCourtroom
                />
              )}
                      </div>
                    </details>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Pastki navigatsiya */}
            <div className="ds-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <button type="button" disabled={currentStep <= 1} onClick={() => go(currentStep - 1)} className="ds-btn ds-btn--sm ds-btn--secondary">
                <ArrowLeft className="w-4 h-4" />
                {currentStep > 1 ? `${currentStep - 1}. ${stepName(currentStep - 1)}` : 'Birinchi bosqich'}
              </button>
              {curStatus !== 'done' && currentStep < 6 && (
                <span className="text-[13px] text-ds-muted inline-flex items-center gap-1.5">
                  <PenLine className="w-4 h-4" /> Bosqich hujjati hali qabul qilinmagan
                </span>
              )}
              <button
                type="button"
                disabled={nextLocked}
                onClick={() => go(currentStep + 1)}
                className={`ds-btn ds-btn--sm ${curStatus === 'done' ? 'ds-btn--primary' : 'ds-btn--secondary'}`}
              >
                {currentStep < 6 ? `${currentStep + 1}. ${stepName(currentStep + 1)}` : 'Yakuniy bosqich'}
                {currentStep < 6 && isLocked(currentStep + 1) ? <Lock className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          </section>

          {/* ---------- O'ng panel: keng ekranda doimiy */}
          <aside className="hidden @[1400px]:block sticky top-[88px] max-h-[calc(100vh-104px)] overflow-y-auto pr-1" aria-label="Ish ma’lumotlari">
            {infoPanel}
          </aside>
        </div>

        {/* O'ng panel: tor ekranda chiqib keladigan oyna */}
        <AnimatePresence>
          {infoOpen && (
            <div className="fixed inset-0 z-50 @[1400px]:hidden" role="dialog" aria-modal="true" aria-label="Ish ma’lumotlari">
              <motion.button
                type="button"
                aria-label="Yopish"
                className="absolute inset-0 bg-black/40 cursor-default"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setInfoOpen(false)}
              />
              <motion.div
                className="absolute right-0 top-0 h-full w-[min(360px,92vw)] bg-ds-bg border-l border-ds-border shadow-ds-raised overflow-y-auto p-4"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 380, damping: 38 }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-ds-body font-bold text-ds-fg">Ish ma’lumotlari</span>
                  <button type="button" autoFocus onClick={() => setInfoOpen(false)} className="ds-btn ds-btn--sm ds-btn--ghost ds-btn--icon" aria-label="Yopish">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {infoPanel}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};
