// Taqdimot rejimi — katta ekran (proyektor, TV) uchun 16:9 slaydlar.
// Matn o'lchami sahna kengligiga bog'liq (cqw), shuning uchun noutbukda ham, 4K ekranda ham bir xil ko'rinadi.
// Barcha raqamlar mavjud ma'lumotdan: kazus bosqichlari, hujjat tekshiruvi (runChecks) va shu qurilmadagi natijalar.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowRight,
  BookMarked,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Gauge,
  Gavel,
  Lightbulb,
  Maximize2,
  MessageSquare,
  Minimize2,
  NotebookText,
  Play,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { NavView, SimulationState } from '../types/simulation';
import { DOC_CASES, type DocCaseId } from '../data/cases';
import { runChecks } from '../utils/practiceEngine';
import { buildProgressReport } from '../utils/progressReport';
import { usePracticeStore } from './practice/practiceStore';
import { allCaseResults } from './analytics/analyticsData';
import { EPoligonLogo } from './EPoligonLogo';

const ThreeDSceneViewer = React.lazy(() => import('./ThreeDSceneViewer').then((m) => ({ default: m.ThreeDSceneViewer })));

interface PresentationTabletViewProps {
  state: SimulationState;
  onNavigate: (view: NavView) => void;
  onStartInvestigation: (step?: number) => void;
}

const STAND_URL = `${import.meta.env.BASE_URL}assets/aistudio/E-POLIGON__________1a8a09b0.html`;

const PHASE_COLOR = (phase: string) =>
  /^Sud/.test(phase) ? 'var(--ds-gold)' : /qo‘zg‘atish/.test(phase) ? 'var(--ds-chart-2)' : /qadar/.test(phase) ? 'var(--ds-muted)' : 'var(--ds-chart-1)';

export const PresentationTabletView: React.FC<PresentationTabletViewProps> = ({ state, onNavigate, onStartInvestigation }) => {
  const { store } = usePracticeStore();
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const [isFs, setIsFs] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [standOpen, setStandOpen] = useState(false);
  const [idle, setIdle] = useState(false);
  const [copied, setCopied] = useState(false);
  const [wfCase, setWfCase] = useState<DocCaseId>('kiber');
  const [demoPins, setDemoPins] = useState<string[]>([]);
  const deckRef = useRef<HTMLDivElement>(null);
  const idleTimer = useRef<number | null>(null);

  // ---- ma'lumot
  const wf = DOC_CASES[wfCase];
  const checkDemo = useMemo(() => {
    const dc = DOC_CASES.kiber;
    const task = dc.tasks[1];
    const draft = runChecks(dc.drafts[1], task.checks);
    const sample = runChecks(dc.samples[1], task.checks);
    return { task, draft, sample };
  }, []);
  const report = useMemo(() => buildProgressReport(), [store]); // eslint-disable-line react-hooks/exhaustive-deps
  const caseResults = useMemo(() => allCaseResults(store), [store]);

  // ---- slaydlar
  const slides: { id: string; title: string; note: string; render: (active: boolean) => React.ReactNode }[] = [
    {
      id: 'cover',
      title: 'Muqova',
      note: 'E-Tergov Lab — tergovchi va prokurorlar uchun virtual mashq maydoni. Talaba xatoni haqiqiy odamning ishida emas, virtual ishda qiladi va shu yerda o‘rganadi.',
      render: () => (
        <div className="h-full flex flex-col justify-between p-[6cqw]">
          <div className="flex items-center gap-[1.2cqw]">
            <EPoligonLogo size="sm" />
            <span className="text-[1.3cqw] font-semibold tracking-wider uppercase text-ds-muted">Huquqni muhofaza qilish akademiyasi</span>
          </div>
          <div>
            <h1 className="text-[6.4cqw] leading-[1.02] font-bold tracking-tight text-ds-fg">E-Tergov Lab</h1>
            <p className="mt-[1.6cqw] text-[2.2cqw] leading-snug text-ds-muted max-w-[60cqw]">
              Virtual tergov va prokuror nazorati trenajyori: xabar kelgan paytdan sud hukmigacha.
            </p>
          </div>
          <div className="flex items-center gap-[1.2cqw] text-[1.3cqw] text-ds-muted">
            <span className="h-[0.25cqw] w-[5cqw] rounded-full bg-ds-gold" />
            Tinglovchi hujjatni o‘zi yozadi · dastur JPK bo‘yicha tekshiradi · sud natijani ko‘rsatadi
          </div>
        </div>
      ),
    },
    {
      id: 'workflow',
      title: 'Tergov jarayoni',
      note: 'Bitta ish xabar kelgandan sudgacha 6 bosqichda o‘tadi. Rang qaysi protsessual bosqich ekanini ko‘rsatadi: tergovga qadar tekshiruv, ish qo‘zg‘atish, dastlabki tergov va sud.',
      render: (active) => (
        <div className="h-full flex flex-col p-[5cqw] gap-[2.4cqw]">
          <div className="flex items-end justify-between gap-[2cqw]">
            <div>
              <div className="text-[1.3cqw] font-semibold uppercase tracking-wider text-ds-accent">Tergov jarayoni</div>
              <h2 className="text-[3.6cqw] font-bold leading-tight text-ds-fg">Xabardan sudgacha — 6 bosqich</h2>
            </div>
            <div className="flex gap-[0.6cqw]" role="group" aria-label="Kazus">
              {(Object.keys(DOC_CASES) as DocCaseId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setWfCase(id)}
                  aria-pressed={wfCase === id}
                  className={`px-[1.2cqw] py-[0.5cqw] rounded-full text-[1.2cqw] font-semibold border cursor-pointer ${
                    wfCase === id ? 'bg-ds-primary text-ds-on-primary border-ds-primary' : 'border-ds-border-strong text-ds-fg hover:bg-ds-surface-2'
                  }`}
                >
                  {DOC_CASES[id].title}
                </button>
              ))}
            </div>
          </div>
          <ol className="flex-1 grid grid-cols-6 gap-[1.2cqw] items-stretch">
            {wf.stepTitles.map((t, i) => (
              <motion.li
                key={`${wfCase}-${i}`}
                initial={active ? { opacity: 0, y: 18 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: active ? 0.12 + i * 0.09 : 0, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="relative rounded-[1cqw] border border-ds-border bg-ds-surface p-[1.4cqw] flex flex-col"
              >
                <span className="absolute left-0 top-0 h-full w-[0.35cqw] rounded-l-[1cqw]" style={{ background: PHASE_COLOR(wf.stepPhases[i]) }} />
                <span className="ds-mono text-[2.6cqw] font-bold text-ds-accent leading-none">0{i + 1}</span>
                <span className="mt-[1cqw] text-[1.55cqw] font-semibold leading-snug text-ds-fg">{t}</span>
                <span className="mt-auto pt-[1cqw] text-[1.1cqw] leading-snug text-ds-muted">{wf.stepPhases[i]}</span>
                <span className="text-[1.05cqw] text-ds-muted/90 mt-[0.4cqw]">{wf.tasks[i + 1]?.legalBasis}</span>
              </motion.li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-x-[2.4cqw] gap-y-[0.6cqw] text-[1.15cqw] text-ds-muted">
            {['Tergovga qadar tekshiruv', 'Ish qo‘zg‘atish', 'Dastlabki tergov', 'Sud'].map((p) => (
              <span key={p} className="inline-flex items-center gap-[0.6cqw]">
                <span className="w-[1cqw] h-[1cqw] rounded-[0.25cqw]" style={{ background: PHASE_COLOR(p) }} />
                {p}
              </span>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: 'check',
      title: 'Hujjat tekshiruvi',
      note: 'Bu raqamlar hozir shu yerda hisoblanmoqda. Dastur bir xil raportning qoralamasi va to‘liq namunasini rekvizitlar bo‘yicha tekshirdi. Qabul uchun kamida 70 ball va barcha majburiy rekvizitlar kerak.',
      render: (active) => {
        const { task, draft, sample } = checkDemo;
        const rows = task.checks.map((c, i) => ({ c, d: draft.outcomes[i]?.passed, s: sample.outcomes[i]?.passed }));
        return (
          <div className="h-full grid grid-cols-[1fr_1.15fr] gap-[4cqw] p-[5cqw]">
            <div className="flex flex-col">
              <div className="text-[1.3cqw] font-semibold uppercase tracking-wider text-ds-accent">Hujjat tekshiruvi</div>
              <h2 className="text-[3.4cqw] font-bold leading-tight text-ds-fg">Dastur nima yetishmayotganini darhol ko‘rsatadi</h2>
              <p className="mt-[1.2cqw] text-[1.5cqw] text-ds-muted leading-snug">
                «{task.docSubtitle} {task.docTitle.toLowerCase()}» — {task.checks.length} ta rekvizit, {task.legalBasis}.
              </p>
              <div className="mt-auto space-y-[1.6cqw]">
                {[
                  { label: 'Qoralama', v: draft.score, ok: draft.accepted },
                  { label: 'To‘liq namuna', v: sample.score, ok: sample.accepted },
                ].map((b) => (
                  <div key={b.label}>
                    <div className="flex items-baseline justify-between text-[1.5cqw]">
                      <span className="text-ds-fg font-semibold">{b.label}</span>
                      <span className="ds-mono text-ds-fg">
                        <b className="text-[2.4cqw]">{b.v}</b> / 100 · {b.ok ? 'qabul' : 'qaytariladi'}
                      </span>
                    </div>
                    <div className="relative mt-[0.5cqw] h-[1.4cqw] rounded-full bg-ds-surface-2 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: b.ok ? 'var(--ds-chart-1)' : 'var(--ds-chart-2)' }}
                        initial={{ width: 0 }}
                        animate={{ width: active ? `${b.v}%` : 0 }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                      />
                      <span className="absolute top-0 bottom-0 w-[0.2cqw] bg-ds-fg/60" style={{ left: '70%' }} title="Qabul chegarasi: 70" />
                    </div>
                  </div>
                ))}
                <div className="text-[1.15cqw] text-ds-muted">Vertikal chiziq — qabul chegarasi (70 ball).</div>
              </div>
            </div>
            <div className="rounded-[1cqw] border border-ds-border bg-ds-surface overflow-hidden flex flex-col">
              <div className="grid grid-cols-[1fr_7cqw_7cqw] px-[1.4cqw] py-[0.8cqw] text-[1.1cqw] font-semibold text-ds-muted border-b border-ds-border">
                <span>Rekvizit</span>
                <span className="text-center">Qoralama</span>
                <span className="text-center">Namuna</span>
              </div>
              <ul className="flex-1 flex flex-col justify-around px-[1.4cqw]">
                {rows.map(({ c, d, s }) => (
                  <li key={c.id} className="grid grid-cols-[1fr_7cqw_7cqw] items-center text-[1.25cqw] py-[0.35cqw] border-b border-ds-border/60 last:border-0">
                    <span className="text-ds-fg leading-snug">
                      {c.label}
                      {c.critical && <span className="text-ds-danger"> *</span>}
                    </span>
                    {[d, s].map((ok, k) => (
                      <span key={k} className={`text-center font-bold ${ok ? 'text-ds-success' : 'text-ds-danger'}`} aria-label={ok ? 'bor' : 'yo‘q'}>
                        {ok ? '✓' : '✕'}
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      },
    },
    {
      id: '3d',
      title: '3D hodisa joyi',
      note: 'Hodisa joyini kompyuterda aylanib chiqamiz. Chapdagi reestrdan dalilni tanlasak, kamera unga yaqinlashadi va o‘ngda saqlash zanjiri ko‘rinadi. Bu slaydda strelkalar sahnada yurish uchun; slaydni almashtirish — PageDown yoki pult.',
      render: (active) => (
        <div className="h-full flex flex-col p-[2.4cqw] gap-[1.4cqw]">
          <div className="flex items-end justify-between px-[1cqw]">
            <div>
              <div className="text-[1.2cqw] font-semibold uppercase tracking-wider text-ds-accent">3D hodisa joyi</div>
              <h2 className="text-[2.6cqw] font-bold leading-tight text-ds-fg">Dalil topiladi, belgilanadi, zanjiri saqlanadi</h2>
            </div>
            <span className="text-[1.1cqw] text-ds-muted">Jonli sahna · sichqoncha bilan aylantiring</span>
          </div>
          <div className="flex-1 min-h-0">
            {active ? (
              <React.Suspense fallback={<div className="h-full grid place-items-center text-ds-muted text-[1.4cqw]">3D sahna yuklanmoqda…</div>}>
                <ThreeDSceneViewer
                  fill
                  pinnedClues={demoPins}
                  onTogglePinClue={(id) => setDemoPins((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))}
                  investigatorName={state.studentName}
                />
              </React.Suspense>
            ) : (
              <div className="h-full rounded-[1cqw] bg-[#0B1220]" />
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'ai',
      title: 'AI modullari',
      note: 'AI uchta vazifada yordam beradi. Har birida AI javobi, huquqiy manba, tavsiya va baho alohida ko‘rsatiladi. AI xulosasi rasmiy qaror emas — buni tinglovchi doim ko‘rib turadi.',
      render: (active) => (
        <div className="h-full flex flex-col p-[5cqw] gap-[2.6cqw]">
          <div>
            <div className="text-[1.3cqw] font-semibold uppercase tracking-wider text-ds-accent">AI modullari</div>
            <h2 className="text-[3.4cqw] font-bold leading-tight text-ds-fg">Har modul o‘z vazifasiga mos</h2>
          </div>
          <div className="flex-1 grid grid-cols-3 gap-[2cqw]">
            {[
              { Icon: MessageSquare, t: 'AI-so‘roq', d: 'Gumonlanuvchi rolini o‘ynaydi. Har savol JPK bo‘yicha baholanadi: to‘g‘ri, ehtiyot bo‘ling yoki huquq buzilishi.' },
              { Icon: FileText, t: 'AI nazoratchi prokuror', d: 'Yozilgan hujjatni o‘qib, dastlabki baho va tuzatish bo‘yicha tavsiya beradi.' },
              { Icon: Gavel, t: 'AI sud', d: 'Himoyachi e’tirozini keltiradi, tinglovchi raddiya yozadi, AI simulyatsiya bahosini beradi.' },
            ].map((m, i) => (
              <motion.div
                key={m.t}
                initial={active ? { opacity: 0, y: 16 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: active ? 0.1 + i * 0.1 : 0, duration: 0.35 }}
                className="rounded-[1cqw] border border-ds-border bg-ds-surface p-[2cqw] flex flex-col gap-[1cqw]"
              >
                <m.Icon className="w-[3cqw] h-[3cqw] text-ds-accent" />
                <div className="text-[2cqw] font-bold text-ds-fg">{m.t}</div>
                <p className="text-[1.4cqw] leading-snug text-ds-muted">{m.d}</p>
              </motion.div>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-[1.2cqw]">
            {[
              { Icon: Sparkles, t: 'AI javobi', c: 'text-ds-accent border-ds-border' },
              { Icon: BookMarked, t: 'Huquqiy manba', c: 'text-ds-gold-text border-ds-gold/50' },
              { Icon: Lightbulb, t: 'Tavsiya', c: 'text-ds-accent border-ds-accent/40' },
              { Icon: Gauge, t: 'Baholash', c: 'text-ds-fg border-ds-border-strong' },
            ].map((k) => (
              <div key={k.t} className={`flex items-center gap-[0.8cqw] rounded-[0.8cqw] border px-[1.2cqw] py-[0.9cqw] text-[1.35cqw] font-semibold ${k.c}`}>
                <k.Icon className="w-[1.6cqw] h-[1.6cqw]" /> {k.t}
              </div>
            ))}
          </div>
          <p className="text-[1.2cqw] text-ds-muted flex items-center gap-[0.6cqw]">
            <ShieldCheck className="w-[1.4cqw] h-[1.4cqw]" /> AI tahlili o‘quv maqsadida, rasmiy huquqiy qaror emas.
          </p>
        </div>
      ),
    },
    {
      id: 'results',
      title: 'O‘qituvchi uchun natija',
      note: 'O‘qituvchi har bir tinglovchining qaysi bosqichda va qaysi rekvizitda xato qilganini ko‘radi. Bu yerdagi natijalar shu qurilmada hozir yozilgan hujjatlardan olinadi.',
      render: () => {
        const t = report.totals;
        return (
          <div className="h-full flex flex-col p-[5cqw] gap-[2.4cqw]">
            <div>
              <div className="text-[1.3cqw] font-semibold uppercase tracking-wider text-ds-accent">O‘qituvchi uchun</div>
              <h2 className="text-[3.4cqw] font-bold leading-tight text-ds-fg">Kim, qayerda, qanday xato qilgani ko‘rinadi</h2>
              <p className="mt-[0.6cqw] text-[1.3cqw] text-ds-muted">Manba: shu qurilmada yozilgan hujjatlar ({state.studentName.replace(/\s*\(Siz\)\s*/, '')}).</p>
            </div>
            {report.isEmpty ? (
              <div className="flex-1 grid place-items-center rounded-[1cqw] border border-dashed border-ds-border-strong text-center p-[3cqw]">
                <div>
                  <NotebookText className="mx-auto w-[3.4cqw] h-[3.4cqw] text-ds-muted" />
                  <div className="mt-[1cqw] text-[2cqw] font-semibold text-ds-fg">Hali hujjat yozilmagan</div>
                  <p className="mt-[0.6cqw] text-[1.4cqw] text-ds-muted">Namoyishda tinglovchi sifatida hujjat yozing — natija shu slaydda paydo bo‘ladi.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-4 gap-[1.6cqw]">
                  {[
                    { l: 'Yozilgan', v: String(t.written) },
                    { l: 'Topshirilgan', v: String(t.submitted) },
                    { l: 'Qabul qilingan', v: t.submitted ? `${t.accepted}/${t.submitted}` : '—' },
                    { l: 'O‘rtacha ball', v: t.submitted ? String(t.avgScore) : '—' },
                  ].map((k) => (
                    <div key={k.l} className="rounded-[1cqw] border border-ds-border bg-ds-surface p-[1.6cqw]">
                      <div className="text-[1.3cqw] text-ds-muted">{k.l}</div>
                      <div className="ds-mono text-[3.6cqw] font-bold text-ds-fg leading-none mt-[0.6cqw]">{k.v}</div>
                    </div>
                  ))}
                </div>
                <div className="flex-1 grid grid-cols-2 gap-[2cqw]">
                  {caseResults.map(({ dc, steps }) => (
                    <div key={dc.id} className="rounded-[1cqw] border border-ds-border bg-ds-surface p-[1.6cqw] flex flex-col">
                      <div className="text-[1.5cqw] font-semibold text-ds-fg">{dc.title}</div>
                      <div className="flex-1 mt-[1cqw] grid grid-cols-6 gap-[0.8cqw] items-end">
                        {steps.map((s) => (
                          <div key={s.step} className="h-full flex flex-col justify-end items-center gap-[0.4cqw]">
                            <span className="ds-mono text-[1.15cqw] text-ds-fg">{s.score ?? '—'}</span>
                            <div className={`w-full rounded-t-[0.4cqw] flex-1 flex items-end overflow-hidden ${s.score === null ? 'border border-dashed border-ds-border' : ''}`}>
                              {s.score !== null && (
                                <div className="w-full rounded-t-[0.4cqw]" style={{ height: `${s.score}%`, background: s.status === 'qabul' ? 'var(--ds-chart-1)' : 'var(--ds-chart-2)' }} />
                              )}
                            </div>
                            <span className="text-[1.05cqw] text-ds-muted">{s.step}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[1.15cqw] text-ds-muted">Ustun — topshirilgan hujjat bali (teal: qabul, oltin: qaytarilgan). «—» — topshirilmagan.</p>
              </>
            )}
          </div>
        );
      },
    },
    {
      id: 'live',
      title: 'Jonli namoyish',
      note: 'Endi platformaning o‘zini ko‘rsataman. Har bir tugma kerakli bo‘limni ochadi.',
      render: () => (
        <div className="h-full flex flex-col justify-center p-[6cqw] gap-[3cqw]">
          <div>
            <div className="text-[1.3cqw] font-semibold uppercase tracking-wider text-ds-accent">Jonli namoyish</div>
            <h2 className="text-[4.4cqw] font-bold leading-tight text-ds-fg">Platformani ko‘rsatamiz</h2>
          </div>
          <div className="grid grid-cols-2 gap-[1.6cqw] max-w-[70cqw]">
            {[
              { t: 'Virtual tergovni boshlash', Icon: Play, on: () => onStartInvestigation(1), primary: true },
              { t: '3D hodisa joyi', Icon: Box, on: () => onNavigate('crime_scene_3d') },
              { t: 'Virtual amaliyot', Icon: FileText, on: () => onNavigate('practice') },
              { t: 'O‘qituvchi paneli', Icon: Gauge, on: () => onNavigate('analytics') },
            ].map((b) => (
              <button
                key={b.t}
                type="button"
                onClick={() => {
                  if (document.fullscreenElement) void document.exitFullscreen?.();
                  b.on();
                }}
                className={`flex items-center justify-between gap-[1cqw] rounded-[1cqw] px-[2cqw] py-[1.6cqw] text-[1.8cqw] font-semibold cursor-pointer transition-colors ${
                  b.primary ? 'bg-ds-primary text-ds-on-primary hover:bg-ds-primary-hover' : 'border border-ds-border-strong bg-ds-surface text-ds-fg hover:bg-ds-surface-2'
                }`}
              >
                <span className="inline-flex items-center gap-[1cqw]">
                  <b.Icon className="w-[2cqw] h-[2cqw]" /> {b.t}
                </span>
                <ArrowRight className="w-[1.8cqw] h-[1.8cqw]" />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStandOpen(true)} className="self-start inline-flex items-center gap-[0.8cqw] text-[1.4cqw] text-ds-accent font-semibold cursor-pointer hover:underline">
            <Volume2 className="w-[1.6cqw] h-[1.6cqw]" /> Ovozli taqdimot stendini ochish
          </button>
        </div>
      ),
    },
  ];
  const N = slides.length;

  const go = useCallback(
    (n: number) => {
      const next = Math.max(0, Math.min(N - 1, n));
      setDir(next >= idx ? 1 : -1);
      setIdx(next);
    },
    [idx, N],
  );

  // ---- klaviatura: ← → / PageUp PageDown / Space, Home End, F — to'liq ekran, N — eslatma
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tg = e.target as HTMLElement | null;
      if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) return;
      if (standOpen) {
        if (e.key === 'Escape') setStandOpen(false);
        return;
      }
      const on3d = slides[idx].id === '3d';
      if (e.key === 'PageDown' || (!on3d && (e.key === 'ArrowRight' || e.key === ' '))) {
        e.preventDefault();
        go(idx + 1);
      } else if (e.key === 'PageUp' || (!on3d && e.key === 'ArrowLeft')) {
        e.preventDefault();
        go(idx - 1);
      } else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(N - 1);
      else if (!on3d && (e.key === 'f' || e.key === 'F')) toggleFs();
      else if (!on3d && (e.key === 'n' || e.key === 'N')) setNotesOpen((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // har renderda yangilanadi: idx va slaydlar dolzarb

  useEffect(() => {
    const onFs = () => setIsFs(document.fullscreenElement === deckRef.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFs = () => {
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void deckRef.current?.requestFullscreen?.().catch(() => undefined);
  };

  // To'liq ekranda boshqaruv 2,5 soniya harakatsizlikdan keyin xiralashadi
  const wake = () => {
    setIdle(false);
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), 2500);
  };
  useEffect(() => () => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
  }, []);

  const copyNotes = () => {
    const txt = slides.map((s, i) => `${i + 1}. ${s.title}\n${s.note}`).join('\n\n');
    navigator.clipboard?.writeText(txt).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const ctl = 'inline-flex items-center justify-center w-9 h-9 rounded-ds-sm text-ds-fg hover:bg-ds-surface-2 cursor-pointer disabled:opacity-35 disabled:cursor-default';

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-4">
        {!isFs && (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-ds-caption font-semibold uppercase tracking-wider text-ds-accent">Taqdimot rejimi</div>
              <h1 className="text-ds-h1 font-bold text-ds-fg leading-tight">Katta ekran uchun taqdimot</h1>
              <p className="text-[14px] text-ds-muted mt-1">
                To‘liq ekran — <kbd className="ds-mono">F</kbd>, slaydlar — <kbd className="ds-mono">←</kbd> <kbd className="ds-mono">→</kbd> yoki pult, eslatma — <kbd className="ds-mono">N</kbd>.
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setStandOpen(true)} className="ds-btn ds-btn--secondary">
                <Volume2 className="w-4 h-4" /> Ovozli stend
              </button>
              <button type="button" onClick={toggleFs} className="ds-btn ds-btn--primary">
                <Maximize2 className="w-4 h-4" /> Taqdimotni boshlash
              </button>
            </div>
          </div>
        )}

        {/* ---- sahna */}
        <div
          ref={deckRef}
          onMouseMove={isFs ? wake : undefined}
          className={`relative ${isFs ? 'w-screen h-screen bg-ds-bg flex items-center justify-center' : ''}`}
          aria-roledescription="taqdimot"
          aria-label="E-Tergov Lab taqdimoti"
        >
          <div
            className="@container relative aspect-video w-full overflow-hidden bg-ds-bg text-ds-fg rounded-ds-lg border border-ds-border shadow-ds-card"
            style={isFs ? { width: 'min(100vw, calc(100vh * 16 / 9))', borderRadius: 0, border: 0 } : undefined}
          >
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.section
                key={slides[idx].id}
                custom={dir}
                initial={{ opacity: 0, x: dir * 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -20 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
                aria-label={`${idx + 1}-slayd: ${slides[idx].title}`}
              >
                {slides[idx].render(true)}
              </motion.section>
            </AnimatePresence>

            {/* progress */}
            <div className="absolute left-0 right-0 bottom-0 h-[0.3cqw] bg-ds-border/60" aria-hidden>
              <motion.div className="h-full bg-ds-accent" animate={{ width: `${((idx + 1) / N) * 100}%` }} transition={{ duration: 0.35 }} />
            </div>

            {/* minimal boshqaruv */}
            <div
              className={`absolute right-[1.2cqw] bottom-[1.2cqw] z-20 flex items-center gap-1 rounded-ds-md border border-ds-border bg-ds-surface/92 px-1 py-1 shadow-ds-card transition-opacity duration-300 ${
                isFs && idle ? 'opacity-0 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'
              }`}
              role="toolbar"
              aria-label="Taqdimot boshqaruvi"
            >
              <button type="button" className={ctl} onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="Oldingi slayd">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="ds-mono text-[13px] text-ds-muted px-1 min-w-[44px] text-center" aria-live="polite">
                {idx + 1} / {N}
              </span>
              <button type="button" className={ctl} onClick={() => go(idx + 1)} disabled={idx === N - 1} aria-label="Keyingi slayd">
                <ChevronRight className="w-5 h-5" />
              </button>
              <span className="w-px h-5 bg-ds-border mx-0.5" />
              <button type="button" className={`${ctl} ${notesOpen ? 'bg-ds-surface-2' : ''}`} onClick={() => setNotesOpen((v) => !v)} aria-pressed={notesOpen} aria-label="Ma’ruzachi eslatmasi (N)" title="Ma’ruzachi eslatmasi (N)">
                <NotebookText className="w-4 h-4" />
              </button>
              <button type="button" className={ctl} onClick={toggleFs} aria-label={isFs ? 'To‘liq ekrandan chiqish' : 'To‘liq ekran (F)'} title={isFs ? 'To‘liq ekrandan chiqish' : 'To‘liq ekran (F)'}>
                {isFs ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>

            {/* ma'ruzachi eslatmasi */}
            <AnimatePresence>
              {notesOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.2 }}
                  className="absolute left-[1.2cqw] bottom-[1.2cqw] z-20 w-[min(560px,60%)] rounded-ds-md border border-ds-border bg-ds-surface/96 p-4 shadow-ds-raised"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[12px] font-semibold uppercase tracking-wider text-ds-muted">Eslatma · {slides[idx].title}</span>
                    <button type="button" onClick={copyNotes} className="inline-flex items-center gap-1 text-[12px] text-ds-accent cursor-pointer">
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copied ? 'Nusxalandi' : 'Barchasini nusxalash'}
                    </button>
                  </div>
                  <p className="text-[14px] leading-relaxed text-ds-fg">{slides[idx].note}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* slaydlar ro'yxati (faqat oddiy rejimda) */}
        {!isFs && (
          <nav aria-label="Slaydlar" className="flex gap-2 overflow-x-auto pb-1">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-current={i === idx ? 'true' : undefined}
                className={`shrink-0 rounded-ds-sm border px-3 py-2 text-left cursor-pointer transition-colors ${
                  i === idx ? 'border-ds-accent bg-ds-accent/8' : 'border-ds-border bg-ds-surface hover:bg-ds-surface-2'
                }`}
              >
                <div className="ds-mono text-[11.5px] text-ds-muted">{String(i + 1).padStart(2, '0')}</div>
                <div className="text-[13px] font-semibold text-ds-fg whitespace-nowrap">{s.title}</div>
              </button>
            ))}
          </nav>
        )}

        {/* ovozli stend (mavjud interaktiv taqdimot) */}
        <AnimatePresence>
          {standOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[9999] flex flex-col bg-[#090E18]"
              role="dialog"
              aria-modal="true"
              aria-label="Ovozli taqdimot stendi"
            >
              <div data-theme="dark" className="h-[52px] px-5 border-b border-white/10 flex items-center justify-between gap-3 shrink-0 bg-[#0B1220] text-white">
                <span className="text-[14px] font-semibold">Ovozli interaktiv taqdimot stendi</span>
                <div className="flex items-center gap-2">
                  <a href={STAND_URL} target="_blank" rel="noopener noreferrer" className="ds-btn ds-btn--sm ds-btn--secondary">
                    <ExternalLink className="w-4 h-4" /> Alohida oynada
                  </a>
                  <button type="button" autoFocus onClick={() => setStandOpen(false)} className="ds-btn ds-btn--sm ds-btn--primary">
                    <X className="w-4 h-4" /> Yopish
                  </button>
                </div>
              </div>
              <iframe src={STAND_URL} title="Ovozli interaktiv taqdimot stendi" className="w-full flex-1 border-0" allow="autoplay; fullscreen" allowFullScreen />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};
