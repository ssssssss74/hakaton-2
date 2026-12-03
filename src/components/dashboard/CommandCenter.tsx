import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Box, Briefcase, CheckCircle2, CircleDashed, Clock3, FileSignature, FileWarning, Gavel, Scale } from 'lucide-react';
import { DOC_CASES, setDocCaseId, useDocCase } from '../../data/cases';
import { usePracticeStore } from '../practice/practiceStore';
import { buildProgressReport } from '../../utils/progressReport';
import type { ComputedMetrics, NavView, SimulationState } from '../../types/simulation';
import { Badge, Button, EmptyState, Progress, Tabs } from '../ui';

const DAY = 86400000;
function parseDate(d: string): Date {
  const [dd, mm, yy] = d.split('.').map(Number);
  return new Date(yy, mm - 1, dd);
}
const fmt = (d: Date) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
function ago(ts: number): string {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return 'hozirgina';
  if (m < 60) return `${m} daqiqa oldin`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} soat oldin`;
  return `${Math.round(h / 24)} kun oldin`;
}

interface Props {
  state: SimulationState;
  metrics: ComputedMetrics;
  onNavigate: (v: NavView) => void;
  onStartInvestigation: (step?: number) => void;
  role: string | null;
}

export const CommandCenter: React.FC<Props> = ({ state, metrics, onNavigate, onStartInvestigation, role }) => {
  const dc = useDocCase();
  const { store } = usePracticeStore();
  const [tab, setTab] = useState<'all' | 'returned'>('all');

  const docState = (id?: string) => (id ? store.docs[id] : undefined);
  const stepDone = (n: number) => Boolean(docState(dc.tasks[n]?.id)?.accepted);
  const doneSteps = [1, 2, 3, 4, 5, 6].filter(stepDone).length;
  const current = [1, 2, 3, 4, 5, 6].find((n) => !stepDone(n)) || 6;
  const curTask = dc.tasks[current];
  const hasStarted = doneSteps > 0 || Boolean(docState(curTask?.id)?.text?.trim());
  const caseNo = (dc.org.split('·')[1] || '').replace('Jinoyat ishi', '').trim();

  // Dalillar holati: sudda ko'riladigan dalillar = shu qadam hujjatlari
  const evidence = dc.court.evidence.map((ev) => {
    const d = docState(dc.tasks[ev.step]?.id);
    const status = d?.accepted ? 'maqbul' : d?.submittedAt ? 'xavf' : d?.text?.trim() ? 'qoralama' : 'yoq';
    return { ...ev, status, score: d?.score ?? 0 };
  });
  const admissible = evidence.filter((e) => e.status === 'maqbul').length;

  // Protsessual muddatlar
  const report = parseDate(dc.reportDate);
  const due329 = new Date(report.getTime() + 10 * DAY);
  const initiated = stepDone(dc.tasks[2]?.id.includes('qozgatish') ? 2 : 3);
  const hoursPct = Math.round((metrics.hoursRemaining / Math.max(1, state.totalHoursBudget)) * 100);

  // So'nggi harakatlar
  const recent = useMemo(() => {
    const rep = buildProgressReport();
    return rep.docs.filter((d) => d.updatedAt > 0).sort((a, b) => b.updatedAt - a.updatedAt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store]);
  const list = (tab === 'returned' ? recent.filter((d) => d.status === 'qaytarildi') : recent).slice(0, 6);

  const card = 'rounded-ds-lg bg-ds-surface shadow-ds-card border border-ds-border/60';

  return (
    <div className="space-y-5">
      <section aria-labelledby="active-training" className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className={`xl:col-span-8 ${card} p-4 sm:p-6`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-ds-md bg-ds-accent/10 text-ds-accent">
                <Briefcase aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ds-muted">Tergov mashqi</p>
                <h2 id="active-training" className="text-2xl font-bold leading-tight tracking-tight">{dc.title}</h2>
              </div>
            </div>
            {caseNo && <span className="ds-mono text-sm text-ds-muted">Ish № {caseNo}</span>}
          </div>
          <p className="mt-3 text-base text-ds-muted">{dc.sub}</p>

          <div className="mt-4 rounded-ds-lg border border-ds-accent/20 bg-ds-accent/6 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <div className="min-w-0 flex-1 basis-52">
                <p className="text-sm font-semibold text-ds-accent">{current}-bosqich · {dc.stepPhases[current - 1]}</p>
                <h3 className="mt-1 text-lg font-bold leading-tight">{dc.stepTitles[current - 1]}</h3>
                {curTask && (
                  <p className="mt-1.5 text-sm leading-snug text-ds-muted">
                    Hujjat: {curTask.docSubtitle} {curTask.docTitle.toLowerCase()}
                  </p>
                )}
              </div>
              <Button variant="accent" size="lg" className="w-full sm:w-auto" onClick={() => onStartInvestigation(current)}>
                {hasStarted ? 'Mashqni davom ettirish' : 'Tergovni boshlash'}
              </Button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-ds-muted">
            <span>{doneSteps} / 6 bosqich bajarildi</span>
            <span>Ball <strong className="ds-mono text-ds-fg">{metrics.totalScore}</strong></span>
          </div>
          <div className="ds-steps mt-2" aria-hidden="true">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <span
                key={n}
                className="ds-steps__dot"
                data-state={stepDone(n) ? 'done' : n === current ? 'current' : 'todo'}
                title={dc.stepTitles[n - 1]}
              />
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-ds-border pt-3" role="group" aria-label="Mashq uchun ishni tanlash">
            <span className="text-sm font-semibold text-ds-muted">Ishni tanlash</span>
            {Object.values(DOC_CASES).map((c) => (
              <Button
                key={c.id}
                variant={dc.id === c.id ? 'primary' : 'secondary'}
                size="sm"
                className="min-h-10"
                onClick={() => setDocCaseId(c.id)}
                aria-pressed={dc.id === c.id}
              >
                {c.title}
              </Button>
            ))}
          </div>
        </div>

        {/* Protsessual muddatlar */}
        <div className={`xl:col-span-4 ${card} p-5 sm:p-6 flex flex-col`}>
          <div className="flex items-center gap-2">
            <Clock3 className="w-5 h-5 text-ds-accent" />
            <h3 className="text-ds-body-lg font-bold">Protsessual muddatlar</h3>
          </div>
          <ul className="mt-4 space-y-4 flex-1">
            <li>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">Tergovga qadar tekshiruv</div>
                  <div className="text-ds-caption text-ds-muted">JPK 329 · 10 sutka (prokuror 1 oygacha uzaytiradi)</div>
                </div>
                {initiated ? <Badge tone="success">Qaror chiqarildi</Badge> : <Badge tone="warning">Ochiq</Badge>}
              </div>
              <div className="mt-2 flex items-center justify-between text-ds-caption">
                <span className="ds-mono text-ds-muted">{fmt(report)}</span>
                <span className="ds-mono font-semibold">{fmt(due329)} gacha</span>
              </div>
            </li>
            <li>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">Ishni yuritish muddati</div>
                  <div className="text-ds-caption text-ds-muted">Simulyatsiya soati · {state.totalHoursBudget} soat</div>
                </div>
                <Badge tone={metrics.isOverdue ? 'danger' : metrics.hoursRemaining <= 20 ? 'warning' : 'accent'}>
                  {metrics.isOverdue ? `+${Math.abs(metrics.hoursRemaining)} soat` : `${metrics.hoursRemaining} soat qoldi`}
                </Badge>
              </div>
              <Progress className="mt-2" value={metrics.isOverdue ? 100 : hoursPct} label="Qolgan vaqt" tone={metrics.hoursRemaining <= 20 ? 'gold' : 'accent'} />
            </li>
          </ul>
          <p className="mt-4 text-ds-caption text-ds-muted">Muddat qoidalari huquqiy tasdiqdan o‘tishi kerak.</p>
        </div>
      </section>

      {/* 2-qator: dalillar + so'nggi harakatlar */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className={`xl:col-span-7 ${card} p-5 sm:p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Gavel className="w-5 h-5 text-ds-accent" />
              <h3 className="text-ds-body-lg font-bold">Dalillar holati</h3>
            </div>
            <span className="text-ds-caption text-ds-muted">
              Sudda maqbul: <span className="ds-mono font-semibold text-ds-fg">{admissible}/{evidence.length}</span>
            </span>
          </div>
          <Progress className="mt-3" value={(admissible / Math.max(1, evidence.length)) * 100} label="Maqbul dalillar" />
          <ul className="mt-4 divide-y divide-ds-border">
            {evidence.map((e) => (
              <li key={e.step}>
                <button type="button" onClick={() => onStartInvestigation(e.step)} className="w-full flex items-center gap-3 py-3 text-left rounded-ds-sm hover:bg-ds-surface-2 px-2 -mx-2 transition-colors cursor-pointer">
                  <span className="ds-mono text-ds-caption text-ds-muted w-6">{String(e.step).padStart(2, '0')}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold truncate">{e.name}</span>
                    {e.status === 'xavf' && <span className="block text-ds-caption text-ds-danger truncate">Himoyachi e’tirozi xavfi: hujjat qaytarilgan ({e.score}%)</span>}
                  </span>
                  {e.status === 'maqbul' && <Badge tone="success"><CheckCircle2 className="w-3.5 h-3.5" /> Maqbul</Badge>}
                  {e.status === 'xavf' && <Badge tone="danger"><FileWarning className="w-3.5 h-3.5" /> Tuzatish kerak</Badge>}
                  {e.status === 'qoralama' && <Badge tone="warning">Qoralama</Badge>}
                  {e.status === 'yoq' && <Badge tone="neutral"><CircleDashed className="w-3.5 h-3.5" /> Yozilmagan</Badge>}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className={`xl:col-span-5 ${card} p-5 sm:p-6 flex flex-col`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-ds-body-lg font-bold">So‘nggi harakatlar</h3>
            <Tabs
              label="Harakatlar filtri"
              value={tab}
              onChange={setTab}
              items={[
                { id: 'all', label: 'Hammasi' },
                { id: 'returned', label: `Qaytarilgan (${recent.filter((d) => d.status === 'qaytarildi').length})` },
              ]}
            />
          </div>
          <div className="mt-4 flex-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={tab} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.16 }}>
                {list.length === 0 ? (
                  <EmptyState
                    title={tab === 'returned' ? 'Qaytarilgan hujjat yo‘q' : 'Hali harakat yo‘q'}
                    text={tab === 'returned' ? 'Barcha topshirilgan hujjatlar qabul qilingan.' : 'Birinchi hujjatni yozing — u shu yerda paydo bo‘ladi.'}
                  />
                ) : (
                  <ol className="relative space-y-3 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-ds-border">
                    {list.map((d) => (
                      <li key={d.taskId} className="relative pl-6">
                        <span
                          className={`absolute left-0 top-1.5 w-[15px] h-[15px] rounded-full border-2 border-ds-surface ${
                            d.status === 'qabul' ? 'bg-ds-success' : d.status === 'qaytarildi' ? 'bg-ds-danger' : 'bg-ds-gold'
                          }`}
                        />
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-semibold leading-snug truncate">{d.title}</div>
                            <div className="text-ds-caption text-ds-muted">
                              {d.area} · {d.status === 'qabul' ? 'qabul qilindi' : d.status === 'qaytarildi' ? 'qaytarildi' : 'qoralama'} · {ago(d.updatedAt)}
                            </div>
                          </div>
                          <span className="ds-mono text-ds-caption text-ds-muted shrink-0">{d.score}%</span>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 3-qator: boshqa modullar (ixcham) */}
      <section>
        <h2 className="mb-3 text-ds-body-lg font-bold">Boshqa bo‘limlar</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { id: 'universal' as NavView, title: 'Istalgan jinoyat ishi', text: '13 ta JK moddasi, 17 ta JPK harakati', I: Scale, only: null },
            { id: 'practice' as NavView, title: 'Virtual amaliyot', text: 'Prokuror va tergovchi hujjatlari', I: FileSignature, only: null },
            { id: 'crime_scene_3d' as NavView, title: '3D hodisa joyi', text: 'Joyni aylanib, dalil topish', I: Box, only: ['tergovchi', 'oqituvchi', 'admin'] },
            { id: 'library' as NavView, title: 'Adabiyotlar', text: 'Darsliklar va namunalar', I: BookOpen, only: null },
          ]
            .filter((m) => !m.only || !role || m.only.includes(role))
            .map(({ id, title, text, I }) => (
              <motion.button
                key={id}
                type="button"
                whileHover={{ y: -3 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                onClick={() => onNavigate(id)}
                className={`${card} p-4 text-left flex items-center gap-3 cursor-pointer hover:border-ds-accent/40`}
              >
                <span className="w-10 h-10 rounded-ds-md bg-ds-accent/10 text-ds-accent grid place-items-center shrink-0">
                  <I className="w-5 h-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{title}</span>
                  <span className="block text-ds-caption text-ds-muted">{text}</span>
                </span>
              </motion.button>
            ))}
        </div>
      </section>
    </div>
  );
};
