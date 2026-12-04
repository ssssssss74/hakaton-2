// O'qituvchi paneli. Ikki xil ma'lumot aniq ajratilgan:
//  • «Tinglovchi natijalari» — HAQIQIY: shu qurilmada yozilgan hujjatlar va simulyatsiya jurnali;
//  • «Guruh statistikasi» — NAMUNA: reytingdagi namuna ro'yxatidan hisoblanadi (server ulanmagan).
// Hisoblab bo'lmaydigan qiymat «—» bo'lib ko'rinadi, 0 % deb ko'rsatilmaydi.
import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, CheckCircle2, CircleDashed, FileText, PlusCircle, Users, XCircle } from 'lucide-react';
import { INITIAL_LEADERBOARD } from '../data/caseData';
import { CustomCase, SimulationState } from '../types/simulation';
import { usePracticeStore } from './practice/practiceStore';
import { buildProgressReport } from '../utils/progressReport';
import { allCaseResults, sampleGroupStats, sampleScoreHistogram, STATUS_TEXT, submissionsOverTime, timelineByStep } from './analytics/analyticsData';
import { Badge, Dialog, EmptyState, Tabs } from './ui';

interface InstructorAnalyticsViewProps {
  state: SimulationState;
  onAddCustomCase: (newCase: CustomCase) => void;
  onActivateCase: (caseId: string, navigateToInvestigation?: boolean) => void;
}

type Tab = 'real' | 'group' | 'cases';

const fmtDT = (ts: number) => {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

const Kpi: React.FC<{ label: string; value: React.ReactNode; hint?: string }> = ({ label, value, hint }) => (
  <div className="ds-card p-4">
    <div className="text-[13px] text-ds-muted">{label}</div>
    <div className="mt-1 text-[28px] leading-none font-bold text-ds-fg ds-mono">{value}</div>
    {hint && <div className="mt-1.5 text-[12px] text-ds-muted">{hint}</div>}
  </div>
);

const Panel: React.FC<{ title: string; sub?: string; right?: React.ReactNode; children: React.ReactNode; className?: string }> = ({
  title,
  sub,
  right,
  children,
  className = '',
}) => (
  <section className={`ds-card p-5 ${className}`}>
    <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
      <div>
        <h2 className="text-[16px] font-bold text-ds-fg">{title}</h2>
        {sub && <p className="text-[13px] text-ds-muted mt-0.5">{sub}</p>}
      </div>
      {right}
    </div>
    {children}
  </section>
);

const ChartTip: React.FC<{ active?: boolean; payload?: Array<{ payload: Record<string, unknown> }>; render: (p: Record<string, unknown>) => React.ReactNode }> = ({
  active,
  payload,
  render,
}) =>
  active && payload?.length ? (
    <div className="rounded-ds-sm border border-ds-border bg-ds-surface px-3 py-2 text-[12.5px] text-ds-fg shadow-ds-raised max-w-[260px]">{render(payload[0].payload)}</div>
  ) : null;

const StatusIcon: React.FC<{ s: string }> = ({ s }) =>
  s === 'qabul' ? (
    <CheckCircle2 className="w-4 h-4 text-ds-success" />
  ) : s === 'qaytarildi' ? (
    <XCircle className="w-4 h-4 text-ds-danger" />
  ) : s === 'qoralama' ? (
    <FileText className="w-4 h-4 text-ds-warning" />
  ) : (
    <CircleDashed className="w-4 h-4 text-ds-muted" />
  );

export const InstructorAnalyticsView: React.FC<InstructorAnalyticsViewProps> = ({ state, onAddCustomCase, onActivateCase }) => {
  const { store } = usePracticeStore();
  const [tab, setTab] = useState<Tab>('real');
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Kiberfiribgarlik (JK 168-modda)');
  const [caseNumber, setCaseNumber] = useState(`102-2026/HMQA-${Math.floor(100 + Math.random() * 899)}`);
  const [summary102, setSummary102] = useState('');
  const [difficulty, setDifficulty] = useState<"Boshlang'ich" | "O'rta" | 'Murakkab'>("O'rta");
  const [successMessage, setSuccessMessage] = useState(false);

  // ---- haqiqiy ma'lumot
  const report = useMemo(() => buildProgressReport(), [store]); // eslint-disable-line react-hooks/exhaustive-deps
  const cases = useMemo(() => allCaseResults(store), [store]);
  const titleOf = useMemo(() => {
    const m = new Map(report.docs.map((d) => [d.taskId, d.title]));
    return (id: string) => m.get(id) || null;
  }, [report]);
  const dynamics = useMemo(() => submissionsOverTime(store, titleOf).map((x, i) => ({ ...x, n: i + 1 })), [store, titleOf]);
  const journal = timelineByStep(state);
  const journalTotal = state.timeline.length;
  const t = report.totals;

  // ---- namuna
  const groups = useMemo(() => sampleGroupStats(), []);
  const hist = useMemo(() => sampleScoreHistogram(), []);

  const handleCreateCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary102.trim()) return;
    const newCase: CustomCase = {
      id: `custom-${Date.now()}`,
      caseNumber,
      title: title.trim(),
      category,
      summary102: summary102.trim(),
      difficulty,
      createdAt: new Date().toLocaleDateString('uz-UZ'),
    };
    onAddCustomCase(newCase);
    setTitle('');
    setSummary102('');
    setCaseNumber(`102-2026/HMQA-${Math.floor(100 + Math.random() * 899)}`);
    setModalOpen(false);
    setSuccessMessage(true);
    setTab('cases');
    setTimeout(() => setSuccessMessage(false), 4000);
  };

  const inputCls =
    'w-full rounded-ds-sm border border-ds-border-strong bg-ds-surface px-3 py-2 text-[14px] text-ds-fg focus:outline-none focus:ring-2 focus:ring-ds-accent';

  return (
    <div className="space-y-6">
      {/* Sarlavha */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-ds-caption font-semibold uppercase tracking-wider text-ds-accent">HMQA · o‘qituvchi va kafedra</div>
          <h1 className="text-ds-h1 font-bold text-ds-fg leading-tight">O‘qituvchi paneli</h1>
          <p className="text-[14px] text-ds-muted mt-1 max-w-2xl">
            Tinglovchining hujjatlari, protsessual xatolari va bosqichlar bo‘yicha natijalari. Har bir raqam qayerdan olingani ko‘rsatilgan.
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="ds-btn ds-btn--primary">
          <PlusCircle className="w-4 h-4" /> Yangi kazus qo‘shish
        </button>
      </div>

      {successMessage && (
        <div role="status" className="rounded-ds-md border border-ds-success/35 bg-ds-success/8 px-4 py-3 text-[14px] text-ds-fg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-ds-success" /> Kazus qo‘shildi. U «Kazuslar» bo‘limida va simulyatorda mavjud.
        </div>
      )}

      <Tabs
        value={tab}
        onChange={setTab}
        label="O‘qituvchi paneli bo‘limlari"
        items={[
          { id: 'real', label: 'Tinglovchi natijalari' },
          { id: 'group', label: <>Guruh statistikasi <span className="ml-1 text-[11px] font-semibold text-ds-warning">NAMUNA</span></> },
          { id: 'cases', label: `Kazuslar (${state.customCases.length})` },
        ]}
      />

      {/* ============================ HAQIQIY NATIJALAR */}
      {tab === 'real' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ds-muted">
            <Badge tone="accent">Haqiqiy ma’lumot</Badge>
            <span>
              Tinglovchi: <b className="text-ds-fg">{state.studentName.replace(/\s*\(Siz\)\s*/, '')}</b> · {state.studentGroup}
            </span>
            <span>· Manba: shu qurilmada yozilgan hujjatlar va simulyatsiya jurnali. Bir necha tinglovchini ko‘rish uchun server ulanishi kerak.</span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Kpi label="Yozilgan hujjatlar" value={t.written} hint={t.written ? `${t.written - t.submitted} tasi qoralama` : 'Hali hujjat yo‘q'} />
            <Kpi label="Topshirilgan" value={t.submitted} />
            <Kpi
              label="Qabul qilingan"
              value={t.submitted ? `${t.accepted}/${t.submitted}` : '—'}
              hint={t.submitted ? `${Math.round((t.accepted / t.submitted) * 100)} % topshirilganlardan` : 'Topshirilgan hujjat yo‘q'}
            />
            <Kpi label="O‘rtacha ball" value={t.submitted ? t.avgScore : '—'} hint={t.submitted ? 'topshirilgan hujjatlar bo‘yicha, 100 dan' : 'Hisoblash uchun topshirilgan hujjat kerak'} />
          </div>

          {/* Bosqichlar kesimi */}
          <Panel title="Bosqichlar kesimidagi natijalar" sub="Har bir kazusning 6 bosqichi: hujjat holati va topshirilgan bo‘lsa — rekvizitlar bali.">
            <div className="space-y-5">
              {cases.map(({ dc, steps }) => (
                <div key={dc.id}>
                  <div className="flex items-baseline justify-between gap-2 mb-2">
                    <div className="text-[14px] font-semibold text-ds-fg">
                      {dc.title} <span className="font-normal text-ds-muted">· {dc.sub}</span>
                    </div>
                    <span className="ds-mono text-[12.5px] text-ds-muted">{steps.filter((s) => s.status === 'qabul').length}/6 qabul</span>
                  </div>
                  <ol className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2">
                    {steps.map((s) => (
                      <li key={s.step} className="rounded-ds-sm border border-ds-border bg-ds-surface-2/60 p-2.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="ds-mono text-[11.5px] text-ds-muted">{s.step}-bosqich</span>
                          <StatusIcon s={s.status} />
                        </div>
                        <div className="mt-1 text-[13px] font-semibold text-ds-fg leading-snug min-h-[2.6em]">{s.title}</div>
                        <div className="mt-2 h-1.5 rounded-full bg-ds-border overflow-hidden" aria-hidden>
                          {s.score !== null && (
                            <div
                              className={`h-full rounded-full ${s.status === 'qabul' ? 'bg-ds-success' : 'bg-ds-danger'}`}
                              style={{ width: `${Math.max(3, s.score)}%` }}
                            />
                          )}
                        </div>
                        <div className="mt-1 flex justify-between text-[12px]">
                          <span className="text-ds-muted">{STATUS_TEXT[s.status]}</span>
                          <span className="ds-mono text-ds-fg">{s.score !== null ? `${s.score}` : '—'}</span>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-ds-muted">
              Chiziq faqat topshirilgan hujjatda chiziladi. Qoralama va yozilmagan bosqich «—» bilan ko‘rsatiladi, ular 0 ball emas.
            </p>
          </Panel>

          <div className="grid gap-5 xl:grid-cols-2">
            {/* Protsessual xatolar */}
            <Panel
              title="Protsessual xatolar"
              sub={report.docs.length ? `Yozilgan ${report.docs.length} ta hujjatda yetishmagan rekvizitlar (necha hujjatda uchragani)` : undefined}
            >
              {report.topMistakes.length === 0 ? (
                <EmptyState
                  title={report.docs.length ? 'Kamchilik topilmadi' : 'Hali hujjat yozilmagan'}
                  text={report.docs.length ? 'Yozilgan hujjatlarning barcha rekvizitlari joyida.' : 'Tinglovchi hujjat yozgach, eng ko‘p yetishmagan rekvizitlar shu yerda chiqadi.'}
                />
              ) : (
                <ul className="space-y-2.5">
                  {report.topMistakes.map((m) => (
                    <li key={m.label}>
                      <div className="flex items-baseline justify-between gap-3 text-[13.5px]">
                        <span className="text-ds-fg">
                          {m.label}
                          {m.critical && <span className="ml-1.5 text-[11.5px] font-semibold text-ds-danger">majburiy</span>}
                        </span>
                        <span className="ds-mono text-ds-muted shrink-0">
                          {m.count}/{report.docs.length}
                        </span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-ds-surface-2 overflow-hidden">
                        <div className="h-full rounded-full bg-ds-chart-1" style={{ width: `${(m.count / report.docs.length) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            {/* Vaqt bo'yicha dinamika */}
            <Panel title="Vaqt bo‘yicha dinamika" sub="Har bir hujjatning oxirgi topshirilishi va bali. Chiziq — qabul chegarasi (70).">
              {dynamics.length < 2 ? (
                <EmptyState
                  title="Dinamika uchun ma’lumot yetarli emas"
                  text={`Kamida 2 ta topshirilgan hujjat kerak. Hozir: ${dynamics.length}.`}
                />
              ) : (
                <div className="h-[260px]" role="img" aria-label={`Topshirilgan ${dynamics.length} ta hujjat bali vaqt bo‘yicha`}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dynamics} margin={{ top: 8, right: 12, bottom: 4, left: -16 }}>
                      <CartesianGrid stroke="var(--ds-border)" vertical={false} />
                      <XAxis dataKey="n" tick={{ fontSize: 12, fill: 'var(--ds-muted)' }} tickLine={false} axisLine={{ stroke: 'var(--ds-border)' }} />
                      <YAxis domain={[0, 100]} ticks={[0, 25, 50, 70, 100]} tick={{ fontSize: 12, fill: 'var(--ds-muted)' }} tickLine={false} axisLine={false} />
                      <ReferenceLine y={70} stroke="var(--ds-chart-2)" strokeDasharray="4 4" />
                      <Tooltip
                        cursor={{ stroke: 'var(--ds-border-strong)' }}
                        content={
                          <ChartTip
                            render={(p) => (
                              <>
                                <div className="font-semibold">{String(p.title)}</div>
                                <div className="text-ds-muted">{fmtDT(p.at as number)}</div>
                                <div>
                                  Ball: <b className="ds-mono">{String(p.score)}</b> · {p.accepted ? 'qabul qilindi' : 'qaytarildi'}
                                </div>
                              </>
                            )}
                          />
                        }
                      />
                      <Line type="monotone" dataKey="score" stroke="var(--ds-chart-1)" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: 'var(--ds-surface)', fill: 'var(--ds-chart-1)' }} activeDot={{ r: 6 }} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Panel>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            {/* Individual progress */}
            <Panel title="Individual progress" sub="Barcha bo‘limlarda yozilgan hujjatlar, oxirgisi birinchi.">
              {report.docs.length === 0 ? (
                <EmptyState title="Hujjatlar yo‘q" text="Tinglovchi «Virtual amaliyot» yoki tergov ishida hujjat yozgach, ro‘yxat shu yerda paydo bo‘ladi." />
              ) : (
                <div className="overflow-x-auto -mx-1">
                  <table className="ds-table min-w-[720px]">
                    <thead>
                      <tr>
                        <th>Hujjat</th>
                        <th>Bo‘lim</th>
                        <th>Holat</th>
                        <th className="text-right">Ball</th>
                        <th className="text-right">Urinish</th>
                        <th className="text-right">Yangilangan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.docs.map((d) => (
                        <tr key={d.taskId}>
                          <td className="min-w-[240px]">
                            <div className="font-medium text-ds-fg leading-snug">{d.title}</div>
                            {d.missingCritical.length > 0 && (
                              <div className="text-[12px] text-ds-danger">Majburiy yetishmaydi: {d.missingCritical.length}</div>
                            )}
                          </td>
                          <td className="text-ds-muted whitespace-nowrap">{d.area}</td>
                          <td>
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                              <StatusIcon s={d.status} />
                              {d.status === 'qabul' ? 'Qabul' : d.status === 'qaytarildi' ? 'Qaytarildi' : 'Qoralama'}
                            </span>
                          </td>
                          <td className="ds-num text-right">{d.status === 'qoralama' ? '—' : d.score}</td>
                          <td className="ds-num text-right">{d.attempts || '—'}</td>
                          <td className="ds-num text-right whitespace-nowrap">{d.updatedAt ? fmtDT(d.updatedAt) : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            {/* Simulyatsiya jurnali */}
            <Panel title="Qarorlar jurnali" sub="Simulyatsiyadagi harakatlar bosqichlar bo‘yicha.">
              {journalTotal === 0 ? (
                <EmptyState title="Jurnal bo‘sh" text="Tergov bosqichlarida harakat qilinganda bu yerda yashil, sariq va qizil qarorlar soni chiqadi." />
              ) : (
                <table className="ds-table">
                  <thead>
                    <tr>
                      <th>Bosqich</th>
                      <th className="text-right">To‘g‘ri</th>
                      <th className="text-right">Ogohlantirish</th>
                      <th className="text-right">Buzilish</th>
                    </tr>
                  </thead>
                  <tbody>
                    {journal.map((j) => (
                      <tr key={j.step}>
                        <td>{j.step}-bosqich</td>
                        <td className="ds-num text-right text-ds-success">{j.green || '·'}</td>
                        <td className="ds-num text-right text-ds-warning">{j.yellow || '·'}</td>
                        <td className="ds-num text-right text-ds-danger">{j.red || '·'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Panel>
          </div>
        </div>
      )}

      {/* ============================ GURUH STATISTIKASI (NAMUNA) */}
      {tab === 'group' && (
        <div className="space-y-5">
          <div className="rounded-ds-md border border-ds-warning/40 bg-ds-warning/8 px-4 py-3 text-[14px] text-ds-fg flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 mt-0.5 text-ds-warning shrink-0" />
            <span>
              <b>NAMUNA MA’LUMOT.</b> Quyidagi ko‘rsatkichlar reytingdagi {INITIAL_LEADERBOARD.length} ta o‘ylab topilgan tinglovchidan hisoblangan. Bu
              haqiqiy guruh natijasi emas. Haqiqiy guruh statistikasi server ulangandan keyin shu ko‘rinishda chiqadi.
            </span>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Panel title="Guruhlar bo‘yicha o‘rtacha" sub="Har bir mezon 100 ballik. Umumiy ball — reyting bali." right={<Badge tone="warning">NAMUNA</Badge>}>
              <div className="overflow-x-auto -mx-1">
                <table className="ds-table min-w-[560px]">
                  <thead>
                    <tr>
                      <th>Guruh</th>
                      <th className="text-right">Tinglovchi</th>
                      <th className="text-right">Qoida</th>
                      <th className="text-right">Muddat</th>
                      <th className="text-right">Dalil</th>
                      <th className="text-right">Sud</th>
                      <th className="text-right">Umumiy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groups.map((g) => (
                      <tr key={g.group}>
                        <td className="font-semibold">{g.group}</td>
                        <td className="ds-num text-right">{g.n}</td>
                        <td className="ds-num text-right">{g.accuracy ?? '—'}</td>
                        <td className="ds-num text-right">{g.deadline ?? '—'}</td>
                        <td className="ds-num text-right">{g.evidence ?? '—'}</td>
                        <td className="ds-num text-right">{g.court ?? '—'}</td>
                        <td className="ds-num text-right font-bold">{g.total ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>

            <Panel title="Umumiy ball taqsimoti" sub="Nechta tinglovchi qaysi ball oralig‘ida." right={<Badge tone="warning">NAMUNA</Badge>}>
              <div className="h-[240px]" role="img" aria-label="Namuna tinglovchilarning umumiy ball taqsimoti">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hist} margin={{ top: 8, right: 8, bottom: 4, left: -20 }} barCategoryGap={2}>
                    <CartesianGrid stroke="var(--ds-border)" vertical={false} />
                    <XAxis dataKey="range" tick={{ fontSize: 11, fill: 'var(--ds-muted)' }} tickLine={false} axisLine={{ stroke: 'var(--ds-border)' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--ds-muted)' }} tickLine={false} axisLine={false} />
                    <Tooltip
                      cursor={{ fill: 'var(--ds-surface-2)' }}
                      content={<ChartTip render={(p) => <>{String(p.range)} ball: <b className="ds-mono">{String(p.n)}</b> tinglovchi</>} />}
                    />
                    <Bar dataKey="n" fill="var(--ds-chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </div>
        </div>
      )}

      {/* ============================ KAZUSLAR */}
      {tab === 'cases' && (
        <Panel
          title="Kafedra qo‘shgan kazuslar"
          sub="Kazusni simulyatorda ochish yoki yangisini qo‘shish."
          right={
            <button type="button" onClick={() => setModalOpen(true)} className="ds-btn ds-btn--sm ds-btn--secondary">
              <PlusCircle className="w-4 h-4" /> Qo‘shish
            </button>
          }
        >
          {state.customCases.length === 0 ? (
            <EmptyState icon={<Users className="w-5 h-5" />} title="Kazuslar yo‘q" text="«Yangi kazus qo‘shish» tugmasi bilan birinchi kazusni yarating." />
          ) : (
            <ul className="divide-y divide-ds-border">
              {state.customCases.map((c: CustomCase) => {
                const isActive = state.activeCaseId === c.id;
                return (
                  <li key={c.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-ds-muted">
                        <span className="ds-mono">{c.caseNumber}</span>
                        <span>·</span>
                        <span className="font-semibold text-ds-accent">{c.category}</span>
                        <span>·</span>
                        <span>{c.difficulty}</span>
                      </div>
                      <div className="text-[15px] font-semibold text-ds-fg">{c.title}</div>
                      <p className="text-[13px] text-ds-muted line-clamp-1">{c.summary102}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="ds-mono text-[12.5px] text-ds-muted">{c.createdAt}</span>
                      <button
                        type="button"
                        onClick={() => onActivateCase(c.id, true)}
                        className={`ds-btn ds-btn--sm ${isActive ? 'ds-btn--secondary' : 'ds-btn--primary'}`}
                      >
                        {isActive ? 'Faol · ochish' : 'Simulyatorda ochish'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      )}

      <Dialog
        open={modalOpen}
        title="Yangi o‘quv kazusi"
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="ds-btn ds-btn--secondary">
              Bekor qilish
            </button>
            <button type="submit" form="new-case-form" className="ds-btn ds-btn--primary">
              Kazusni qo‘shish
            </button>
          </>
        }
      >
        <form id="new-case-form" onSubmit={handleCreateCase} className="space-y-4">
          <div>
            <label htmlFor="nc-title" className="ds-label">Kazus nomi</label>
            <input id="nc-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Masalan: Kriptovalyuta birjasida firibgarlik" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="nc-cat" className="ds-label">Jinoyat turi</label>
              <select id="nc-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                <option value="Kiberfiribgarlik (JK 168-modda)">Kiberfiribgarlik (JK 168)</option>
                <option value="Iqtisodiy jinoyat (JK 167-modda)">Iqtisodiy talon-toroj (JK 167)</option>
                <option value="Mansabdorlik (JK 205-modda)">Mansabdorlik (JK 205)</option>
              </select>
            </div>
            <div>
              <label htmlFor="nc-diff" className="ds-label">Qiyinlik</label>
              <select id="nc-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value as "Boshlang'ich" | "O'rta" | 'Murakkab')} className={inputCls}>
                <option value="Boshlang'ich">Boshlang‘ich</option>
                <option value="O'rta">O‘rta</option>
                <option value="Murakkab">Murakkab</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="nc-sum" className="ds-label">102 xabari va holat mazmuni</label>
            <textarea id="nc-sum" required rows={3} value={summary102} onChange={(e) => setSummary102(e.target.value)} placeholder="Jabrlanuvchi murojaati va asosiy tafsilotlar" className={inputCls} />
          </div>
        </form>
      </Dialog>
    </div>
  );
};
