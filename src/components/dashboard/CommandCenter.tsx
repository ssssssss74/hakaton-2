// Bosh sahifa — «Hybrid Forensic Command Center»: birinchi ekranda faol ish, bosqichlar,
// dalillar holati, protsessual muddatlar va so'nggi harakatlar. Barcha ma'lumot mavjud manbalardan:
// useDocCase (kazus), usePracticeStore + buildProgressReport (hujjatlar), metrics (simulyatsiya vaqti).
import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BookOpen, Box, CheckCircle2, CircleDashed, Clock3, FileWarning, Gavel, Library, Scale, ShieldAlert, Sparkles } from 'lucide-react';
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
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<'all' | 'returned'>('all');

  const docState = (id?: string) => (id ? store.docs[id] : undefined);
  const stepDone = (n: number) => Boolean(docState(dc.tasks[n]?.id)?.accepted);
  const doneSteps = [1, 2, 3, 4, 5, 6].filter(stepDone).length;
  const current = [1, 2, 3, 4, 5, 6].find((n) => !stepDone(n)) || 6;
  const curTask = dc.tasks[current];
  const jk = (dc.sub.match(/JK\s*\d+/) || ['JK'])[0];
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

  const go = (step: number) => {
    setBusy(true);
    window.setTimeout(() => onStartInvestigation(step), 220);
  };

  const h = new Date().getHours();
  const hello = h < 5 ? 'Xayrli tun' : h < 11 ? 'Xayrli tong' : h < 17 ? 'Xayrli kun' : h < 22 ? 'Xayrli kech' : 'Xayrli tun';
  const first = state.studentName.replace(/\(.*?\)/g, '').trim().split(/\s+/)[1] || state.studentName.split(' ')[0];
  const now = new Date();
  const WD = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];
  const MO = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const today = `${now.getDate()}-${MO[now.getMonth()]}, ${WD[now.getDay()]}`;

  const card = 'rounded-ds-lg bg-ds-surface shadow-ds-card border border-ds-border/60';

  return (
    <div className="space-y-6">
      {/* Salomlashuv */}
      <section className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-ds-caption text-ds-muted">{today}</div>
          <h2 className="text-ds-h2 sm:text-ds-h1 font-bold tracking-tight text-ds-fg">
            {hello}, {first}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">
            <ShieldAlert className="w-3.5 h-3.5" /> Har bir xato JPK moddasi bilan ko‘rsatiladi
          </Badge>
          <Badge tone="neutral">O‘quv trenajyori · o‘ylab topilgan ishlar</Badge>
        </div>
      </section>

      {/* 1-qator: faol ish + muddatlar */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Faol tergov ishi — «dossier» */}
        <div data-theme="dark" className="xl:col-span-8 relative overflow-hidden rounded-ds-xl bg-ds-surface text-ds-fg shadow-ds-raised">
          <div className="absolute inset-0 opacity-[0.07] pointer-events-none bg-[linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] bg-[size:28px_28px]" />
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-ds-accent/20 blur-3xl pointer-events-none" />
          <div className="relative p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-ds-caption text-ds-muted">
                <span className="inline-flex h-2 w-2 rounded-full bg-ds-success animate-pulse" />
                Faol tergov ishi
                <span className="ds-mono text-ds-fg/80">№ {caseNo}</span>
              </div>
              <div className="flex gap-1.5" role="group" aria-label="Kazusni tanlash">
                {Object.values(DOC_CASES).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setDocCaseId(c.id)}
                    aria-pressed={dc.id === c.id}
                    className={`rounded-full px-3 py-1 text-[13px] font-semibold border transition-colors cursor-pointer ${
                      dc.id === c.id ? 'bg-ds-gold text-ds-on-gold border-transparent' : 'border-ds-border-strong text-ds-muted hover:text-ds-fg hover:border-ds-border-input'
                    }`}
                  >
                    {c.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-2">
              <h3 className="text-ds-h2 font-bold tracking-tight">{dc.title}</h3>
              <span className="ds-mono text-ds-body text-ds-gold">{jk}-modda</span>
            </div>
            <p className="mt-1 text-ds-body text-ds-muted max-w-2xl">{dc.sub}</p>

            {/* Bosqich lentasi */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-ds-caption text-ds-muted mb-2">
                <span>{dc.stepPhases[current - 1]}</span>
                <span className="ds-mono">{doneSteps}/6 qadam</span>
              </div>
              <div className="ds-steps">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <motion.span
                    key={n}
                    className="ds-steps__dot !h-2"
                    data-state={stepDone(n) ? 'done' : n === current ? 'current' : 'todo'}
                    initial={{ scaleX: 0.6, opacity: 0.4 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ delay: n * 0.05 }}
                    title={dc.stepTitles[n - 1]}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-5 items-end">
              <div className="rounded-ds-lg bg-ds-elevated/80 border border-ds-border p-4">
                <div className="text-ds-caption text-ds-muted">Keyingi vazifa · {current}-qadam</div>
                <div className="mt-0.5 text-ds-body-lg font-semibold">{dc.stepTitles[current - 1]}</div>
                {curTask && (
                  <div className="mt-1 text-ds-caption text-ds-muted">
                    Hujjat: {curTask.docSubtitle} {curTask.docTitle.toLowerCase()}
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2 md:items-end">
                <Button variant="gold" size="lg" onClick={() => go(current)} disabled={busy} aria-busy={busy}>
                  {busy ? <span className="ds-spinner !w-4 !h-4 !border-2" /> : null}
                  {doneSteps === 0 ? 'Tergovni boshlash' : 'Tergovni davom ettirish'}
                  {!busy && <ArrowRight className="w-4 h-4" />}
                </Button>
                <div className="text-ds-caption text-ds-muted">
                  Ball: <span className="ds-mono text-ds-fg">{metrics.totalScore}</span>
                </div>
              </div>
            </div>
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
          <p className="mt-4 text-ds-caption text-ds-muted">Muddat qoidalarini huquqshunos tasdiqlashi kerak (docs/HUQUQIY-TEKSHIRUV.md).</p>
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
                <button type="button" onClick={() => go(e.step)} className="w-full flex items-center gap-3 py-3 text-left rounded-ds-sm hover:bg-ds-surface-2 px-2 -mx-2 transition-colors cursor-pointer">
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
        <h3 className="text-ds-body-lg font-bold mb-3">Boshqa modullar</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { id: 'universal' as NavView, title: 'Istalgan jinoyat ishi', text: '13 ta JK moddasi, 17 ta JPK harakati', I: Scale, only: null },
            { id: 'practice' as NavView, title: 'Virtual amaliyot', text: 'Prokuror va tergovchi hujjatlari', I: Sparkles, only: null },
            { id: 'crime_scene_3d' as NavView, title: '3D hodisa joyi', text: 'Joyni aylanib, dalil topish', I: Box, only: ['tergovchi', 'oqituvchi', 'admin'] },
            { id: 'library' as NavView, title: 'Adabiyotlar', text: 'Darsliklar va namunalar', I: role === 'oqituvchi' || role === 'admin' ? Library : BookOpen, only: null },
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
                  <span className="block text-ds-caption text-ds-muted truncate">{text}</span>
                </span>
              </motion.button>
            ))}
        </div>
      </section>
    </div>
  );
};
