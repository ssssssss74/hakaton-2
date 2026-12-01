import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileSignature,
  FolderOpen,
  Lock,
  Printer,
  RotateCcw,
  Scale,
  Search,
  Send,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  CASE_FILE_SUMMARY,
  DEMO_INITIATION_TEXT,
  FINAL_PROSECUTOR_TASK_ID,
  INSPECTION_FOLDER,
  PRACTICE_CASE,
  PRACTICE_TASKS,
  PracticeMaterial,
  PracticeRole,
  PracticeTask,
} from '../../data/practiceData';
import { printDocument } from '../../utils/practiceEngine';
import { DocumentEditor } from './DocumentEditor';
import { usePracticeStore } from './practiceStore';
import { ScoreRing, StatusChip, docStatus, formatDateTime } from './practiceUi';

interface PracticeViewProps {
  studentName: string;
  aiEngine: 'gemini' | 'claude';
}

type Tab = PracticeRole | 'jild';

export const PracticeView: React.FC<PracticeViewProps> = ({ studentName, aiEngine }) => {
  const { store, saveText, saveReview, submit, sendCase, unlockDemo, reset, exportCase, importCase } =
    usePracticeStore();
  // Kirishda tanlangan rol: tergovchi yoki prokuror yordamchisi faqat o'z kabinetini ko'radi
  const userRole = (() => {
    try {
      return window.localStorage.getItem('e_poligon_role_v1');
    } catch {
      return null;
    }
  })();
  const [tab, setTabRaw] = useState<Tab>(
    userRole === 'tergovchi' ? 'tergovchi' : userRole === 'prokuror' ? 'prokuror' : store.caseSentAt ? 'tergovchi' : 'prokuror',
  );
  useEffect(() => {
    if (userRole === 'tergovchi' && tab === 'prokuror') setTabRaw('tergovchi');
    if (userRole === 'prokuror' && tab === 'tergovchi') setTabRaw('prokuror');
  }, [userRole, tab]);
  const setTab = (t: Tab) => {
    if ((userRole === 'prokuror' && t === 'tergovchi') || (userRole === 'tergovchi' && t === 'prokuror')) return;
    setTabRaw(t);
  };
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const prosecutorTasks = PRACTICE_TASKS.filter((t) => t.role === 'prokuror');
  const investigatorTasks = PRACTICE_TASKS.filter((t) => t.role === 'tergovchi');
  const caseSent = Boolean(store.caseSentAt);
  // Rollar alohida kabinet: tergovchi bo‘limi prokurorga bog‘liq emas
  const invOpen = true;

  const accepted = (tasks: PracticeTask[]) => tasks.filter((t) => store.docs[t.id]?.accepted).length;
  const prosAccepted = accepted(prosecutorTasks);
  const invAccepted = accepted(investigatorTasks);
  const totalAccepted = prosAccepted + invAccepted;
  const overall = Math.round((totalAccepted / PRACTICE_TASKS.length) * 100);
  const finalDoc = store.docs[FINAL_PROSECUTOR_TASK_ID];

  const initiationMaterial: PracticeMaterial = useMemo(() => {
    const own = finalDoc?.accepted && finalDoc.text?.trim();
    return {
      id: 'c0',
      title: 'Jinoyat ishini qo‘zg‘atish haqida qaror',
      meta: own
        ? `Prokuror yordamchisi tayyorlagan · ${formatDateTime(finalDoc?.submittedAt)}`
        : store.sentBy
          ? `Yuborgan: ${store.sentBy}`
          : 'Namuna qaror (demo rejimi)',
      text: own ? (finalDoc!.text as string) : DEMO_INITIATION_TEXT,
    };
  }, [finalDoc, store.sentBy]);

  const activeTask = PRACTICE_TASKS.find((t) => t.id === activeTaskId) || null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTaskId]);

  const handleSendCase = () => {
    sendCase();
    setNotice(`Jinoyat ishi ${PRACTICE_CASE.caseNumber} dastlabki tergov uchun tergovchiga yuborildi.`);
  };

  if (activeTask) {
    const materials =
      activeTask.role === 'prokuror' ? INSPECTION_FOLDER : [initiationMaterial, ...CASE_FILE_SUMMARY];
    return (
      <DocumentEditor
        task={activeTask}
        doc={store.docs[activeTask.id]}
        materials={materials}
        studentName={studentName}
        aiEngine={aiEngine}
        caseSent={caseSent}
        onChangeText={(text) => saveText(activeTask.id, text)}
        onReview={(r) => saveReview(activeTask.id, r)}
        onSubmit={(score, ok) => submit(activeTask.id, score, ok)}
        onSendCase={() => {
          handleSendCase();
          setActiveTaskId(null);
          setTab('tergovchi');
        }}
        onBack={() => setActiveTaskId(null)}
      />
    );
  }

  const flow = [
    {
      n: 1,
      title: 'Nazorat obyektida tekshiruv',
      sub: '«Prokuratura to‘g‘risida»gi Qonun 20–22, 37–42-moddalar',
      done: prosecutorTasks.filter((t) => t.id !== FINAL_PROSECUTOR_TASK_ID).every((t) => store.docs[t.id]?.accepted),
      stat: `${accepted(prosecutorTasks.filter((t) => t.id !== FINAL_PROSECUTOR_TASK_ID))}/5 hujjat`,
      icon: Search,
    },
    {
      n: 2,
      title: 'Jinoyat ishini qo‘zg‘atish',
      sub: 'JPK 322, 331, 336-moddalar → tergovchiga',
      done: caseSent,
      stat: caseSent ? 'Yuborilgan' : finalDoc?.accepted ? 'Yuborishga tayyor' : 'Qaror kutilmoqda',
      icon: Send,
    },
    {
      n: 3,
      title: '16 ta tergov harakati',
      sub: 'JPK 11–24-boblar',
      done: invAccepted === investigatorTasks.length,
      stat: `${invAccepted}/16 hujjat`,
      icon: Scale,
    },
    {
      n: 4,
      title: 'Ish jildi',
      sub: 'Hujjatlar ro‘yxati, chop etish, eksport',
      done: totalAccepted === PRACTICE_TASKS.length,
      stat: `${totalAccepted}/${PRACTICE_TASKS.length} qabul qilingan`,
      icon: FolderOpen,
    },
  ];

  const renderTaskCard = (task: PracticeTask, locked = false) => {
    const doc = store.docs[task.id];
    const status = docStatus(doc);
    return (
      <button
        key={task.id}
        type="button"
        disabled={locked}
        onClick={() => setActiveTaskId(task.id)}
        className={`text-left surface-card-interactive rounded-2xl p-4 flex flex-col gap-2.5 min-h-[150px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${
          status === 'accepted' ? 'ring-1 ring-emerald-500/40' : status === 'returned' ? 'ring-1 ring-red-400/40' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="font-mono text-2xl font-bold text-slate-300 leading-none tabular-nums">
            {String(task.order).padStart(2, '0')}
          </span>
          <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-[#0F172A]/90 text-white">{task.docKind}</span>
        </div>
        <div className="text-[14px] font-bold text-ds-fg leading-snug">{task.action}</div>
        <div className="text-[11px] font-mono text-ds-muted leading-snug">{task.legalBasis}</div>
        <div className="mt-auto flex items-center justify-between gap-2">
          <StatusChip doc={doc} />
          {!locked && <ArrowRight className="w-4 h-4 text-ds-muted" />}
        </div>
      </button>
    );
  };

  const printAll = () => {
    const docs = PRACTICE_TASKS.filter((t) => store.docs[t.id]?.text?.trim());
    if (!docs.length) return;
    const text = docs
      .map(
        (t, i) =>
          `${i + 1}. ${t.docSubtitle} ${t.docTitle}\n(${t.role === 'prokuror' ? 'prokuror yordamchisi' : 'tergovchi'}; holati: ${
            store.docs[t.id]?.accepted ? 'qabul qilingan' : store.docs[t.id]?.submittedAt ? 'qaytarilgan' : 'qoralama'
          })\n\n${store.docs[t.id]!.text.trim()}\n\n────────────────────────────────────────`
      )
      .join('\n\n');
    printDocument({
      org: `${PRACTICE_CASE.prosecutorOffice} · ${PRACTICE_CASE.caseNumber}`,
      subtitle: PRACTICE_CASE.title,
      title: 'ISH JILDI',
      text,
      author: studentName,
    });
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative rounded-2xl overflow-hidden border border-[#1C4742] bg-[#0B2021] text-white shadow-lg">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(245,158,11,0.12),transparent_50%)]" />
        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-emerald-300">
              <FileSignature className="w-4 h-4" />
              <span>VIRTUAL AMALIYOT · HMQA</span>
              <span className="text-ds-muted">·</span>
              <span className="text-slate-300">{PRACTICE_CASE.caseNumber}</span>
            </div>
            <h1 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight">
              Har bir rol o‘z kabinetida — haqiqiy hujjat bilan
            </h1>
            <p className="text-sm text-ds-on-primary/80 leading-relaxed">
              Prokuror yordamchisi kabinetida talaba nazorat obyektida qonunlar ijrosini tekshiradi va nazorat hujjatlarini
              yozadi. Tergovchi kabinetida esa JPKdagi 16 ta tergov harakatining har biri bo‘yicha bayonnoma, qaror yoki
              iltimosnomani o‘zi tuzadi. Variant tanlanmaydi — hujjat yoziladi.
            </p>
            <div className="flex flex-wrap gap-2 text-[11.5px]">
              <span className="px-2.5 py-1 rounded-lg bg-[#091819]/80 border border-teal-500/35 text-ds-on-primary/80">
                Kazus: {PRACTICE_CASE.title}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#091819]/80 border border-teal-500/35 text-ds-on-primary/80">
                Obyekt: {PRACTICE_CASE.object}
              </span>
            </div>
            <p className="text-[11px] text-ds-on-primary/80">{PRACTICE_CASE.disclaimer}</p>
          </div>
          <div className="flex items-center gap-4 bg-[#071516]/85 border border-teal-500/35 rounded-2xl px-5 py-4 shrink-0">
            <ScoreRing value={overall} size={76} stroke={7} tone="dark" />
            <div className="space-y-1 text-xs">
              <div className="text-teal-300 font-mono uppercase tracking-wider text-[11px]">Qabul qilingan hujjatlar</div>
              <div className="text-slate-200">
                Prokuror: <b className="text-white">{prosAccepted}/6</b>
              </div>
              <div className="text-slate-200">
                Tergovchi: <b className="text-white">{invAccepted}/16</b>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Jarayon */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {flow.map((s) => (
          <div
            key={s.n}
            className={`surface-card rounded-2xl p-4 flex gap-3 items-start ${s.done ? 'border-emerald-400/60' : ''}`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                s.done ? 'bg-ds-success text-white' : 'bg-[#0F172A] text-white'
              }`}
            >
              {s.done ? <CheckCircle2 className="w-5 h-5" /> : <s.icon className="w-4.5 h-4.5" />}
            </div>
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold text-ds-fg leading-snug">
                {s.n}. {s.title}
              </div>
              <div className="text-[11px] text-ds-muted leading-snug">{s.sub}</div>
              <div className="text-[11.5px] font-semibold text-ds-accent mt-1">{s.stat}</div>
            </div>
          </div>
        ))}
      </section>

      {notice && (
        <div className="rounded-xl border border-ds-success/30 bg-ds-success/10 text-ds-success text-sm px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> {notice}
          </span>
          <button type="button" onClick={() => setNotice(null)} className="text-xs underline cursor-pointer">
            Yopish
          </button>
        </div>
      )}

      {/* Tablar */}
      <div className="flex flex-wrap gap-2" role="tablist">
        {(
          [
            ['prokuror', 'Prokuror yordamchisi', `${prosAccepted}/6`],
            ['tergovchi', 'Tergovchi', invOpen ? `${invAccepted}/16` : 'yopiq'],
            ['jild', 'Ish jildi', `${totalAccepted}/${PRACTICE_TASKS.length}`],
          ] as Array<[Tab, string, string]>
        )
          .filter(([id]) => !(userRole === 'tergovchi' && id === 'prokuror') && !(userRole === 'prokuror' && id === 'tergovchi'))
          .map(([id, label, badge]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border cursor-pointer transition-colors ${
              tab === id
                ? 'bg-[#0F172A] text-white border-[#0F172A]'
                : 'bg-ds-surface/70 text-ds-fg/85 border-ds-border-strong hover:bg-ds-surface'
            }`}
          >
            {id === 'tergovchi' && !invOpen && <Lock className="w-3.5 h-3.5" />}
            {label}
            <span className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${tab === id ? 'bg-white/15' : 'bg-slate-200'}`}>
              {badge}
            </span>
          </button>
        ))}
      </div>

      {tab === 'prokuror' && (
        <section className="space-y-4">
          <div className="surface-card rounded-2xl p-4 sm:p-5 text-[13px] text-ds-fg/85 leading-relaxed">
            <b className="text-ds-fg">Rolingiz:</b> {PRACTICE_CASE.prosecutorOffice} prokuror yordamchisi. Nazorat obyekti —{' '}
            {PRACTICE_CASE.object}. Tekshiruv papkasidagi hujjatlarni o‘rganing va prokuror nazorati hujjatlarining besh turini
            («Prokuratura to‘g‘risida»gi Qonun 37-moddasi) amalda qo‘llang: ma’lumotnoma, protest, taqdimnoma, ogohlantiruv va
            sudga ariza. Oxirida jinoyat ishini qo‘zg‘atish haqida qaror loyihasini tuzib, ishni tergovchiga yuboring.
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {prosecutorTasks.map((t) => renderTaskCard(t))}
          </div>
          <div
            className={`rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border ${
              caseSent
                ? 'bg-ds-success/10 border-ds-success/30'
                : finalDoc?.accepted
                  ? 'bg-ds-warning/10 border-ds-warning/30'
                  : 'bg-white/60 border-ds-border-strong'
            }`}
          >
            <div className="space-y-1">
              <div className="text-sm font-bold text-ds-fg flex items-center gap-2">
                <Send className="w-4 h-4" /> Ishni tergovchiga yuborish
              </div>
              <p className="text-[12.5px] text-ds-muted max-w-2xl">
                {caseSent
                  ? `Ish ${formatDateTime(store.caseSentAt)} da yuborilgan. Tergovchi bosqichi ochiq.`
                  : finalDoc?.accepted
                    ? 'Qaror qabul qilindi. Ishni dastlabki tergov uchun yuborishingiz mumkin (JPK 336-modda).'
                    : 'Jinoyat ishini qo‘zg‘atish haqidagi qaror (6-hujjat) qabul qilingandan keyin ochiladi.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!finalDoc?.accepted || caseSent}
                onClick={() => {
                  handleSendCase();
                  setTab('tergovchi');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-amber-500 hover:bg-amber-400 text-[#1F1300] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <Send className="w-4 h-4" /> {caseSent ? 'Yuborilgan' : 'Yuborish'}
              </button>
              {caseSent && (
                <button
                  type="button"
                  onClick={() => exportCase(studentName)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-ds-surface border border-ds-border-strong text-ds-fg/85 hover:bg-ds-surface-2 cursor-pointer"
                  title="Boshqa qurilmadagi tergovchi talaba uchun"
                >
                  <Download className="w-4 h-4" /> Ish jildini yuklab olish
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {tab === 'tergovchi' && !invOpen && (
        <section className="surface-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-start">
          <div className="w-12 h-12 rounded-2xl bg-[#0F172A] text-white flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-3 flex-1">
            <h2 className="text-lg font-bold text-ds-fg">Ish hali tergovchiga yuborilmagan</h2>
            <p className="text-[13px] text-ds-muted leading-relaxed max-w-2xl">
              Tergov jinoyat ishi qo‘zg‘atilgandan keyin boshlanadi. Prokuror yordamchisi qarorni tayyorlab, ishni yuborishi
              kerak. Boshqa qurilmadagi talaba yuborgan ish jildini ochishingiz ham mumkin.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab('prokuror')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-ds-primary hover:bg-ds-primary-hover text-white cursor-pointer"
              >
                Prokuror bosqichiga o‘tish <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-ds-surface border border-ds-border-strong text-ds-fg/85 hover:bg-ds-surface-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" /> Ish jildini ochish (.json)
              </button>
              <button
                type="button"
                onClick={() => {
                  unlockDemo();
                  setNotice('Demo rejimi: ish namuna qaror bilan tergovchiga yuborildi.');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-ds-surface border border-dashed border-ds-border-strong text-ds-muted hover:bg-ds-surface-2 cursor-pointer"
              >
                Demo: namuna qaror bilan ochish
              </button>
            </div>
          </div>
        </section>
      )}

      {tab === 'tergovchi' && invOpen && (
        <section className="space-y-4">
          <div className="surface-card rounded-2xl p-4 sm:p-5 text-[13px] text-ds-fg/85 leading-relaxed">
            <b className="text-ds-fg">Rolingiz:</b> {PRACTICE_CASE.prosecutorOffice} tergovchisi. Jinoyat ishi{' '}
            {PRACTICE_CASE.caseNumber} ({PRACTICE_CASE.jk}) yurituvingizda. Har bir tergov harakati uchun tegishli protsessual
            hujjatni tuzing: bayonnoma, qaror yoki sud ruxsatini talab qiladigan harakatlar uchun iltimosnoma qo‘zg‘atish haqida
            qaror.
            {store.demoUnlocked && !finalDoc?.accepted && (
              <span className="block mt-1 text-[12px] text-ds-warning">Demo rejimi: ish namuna qaror bilan ochilgan.</span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {investigatorTasks.map((t) => renderTaskCard(t))}
          </div>
        </section>
      )}

      {tab === 'jild' && (
        <section className="space-y-4">
          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-ds-border flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-ds-fg">Jinoyat ishi {PRACTICE_CASE.caseNumber} — hujjatlar ro‘yxati</h2>
                <p className="text-xs text-ds-muted">{PRACTICE_CASE.title}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={printAll}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-ds-surface border border-ds-border-strong text-ds-fg/85 hover:bg-ds-surface-2 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Jildni chop etish
                </button>
                <button
                  type="button"
                  onClick={() => exportCase(studentName)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-ds-surface border border-ds-border-strong text-ds-fg/85 hover:bg-ds-surface-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Yuklab olish (.json)
                </button>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-ds-surface border border-ds-border-strong text-ds-fg/85 hover:bg-ds-surface-2 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Ish jildini ochish
                </button>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-ds-surface border border-ds-danger/30 text-ds-danger hover:bg-red-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Tozalash
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-2 text-xs">
                    <span className="text-ds-danger">Barcha hujjatlar o‘chiriladi.</span>
                    <button
                      type="button"
                      onClick={() => {
                        reset();
                        setConfirmReset(false);
                        setTab('prokuror');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-ds-danger text-white font-semibold cursor-pointer"
                    >
                      Ha, tozalash
                    </button>
                    <button type="button" onClick={() => setConfirmReset(false)} className="underline cursor-pointer">
                      Bekor
                    </button>
                  </span>
                )}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[12.5px]">
                <thead className="bg-slate-100/80 text-ds-muted text-left">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold w-10">№</th>
                    <th className="px-4 py-2.5 font-semibold">Hujjat</th>
                    <th className="px-4 py-2.5 font-semibold">Tuzuvchi</th>
                    <th className="px-4 py-2.5 font-semibold">Holati</th>
                    <th className="px-4 py-2.5 font-semibold">Topshirilgan</th>
                    <th className="px-4 py-2.5 font-semibold" />
                  </tr>
                </thead>
                <tbody>
                  {PRACTICE_TASKS.map((t, i) => {
                    const doc = store.docs[t.id];
                    const locked = t.role === 'tergovchi' && !invOpen;
                    return (
                      <tr key={t.id} className="border-t border-ds-border">
                        <td className="px-4 py-2.5 font-mono text-ds-muted">{i + 1}</td>
                        <td className="px-4 py-2.5">
                          <div className="font-semibold text-ds-fg">
                            {t.docSubtitle} {t.docTitle.toLowerCase()}
                          </div>
                          <div className="text-[11px] font-mono text-ds-muted">{t.legalBasis}</div>
                        </td>
                        <td className="px-4 py-2.5 text-ds-muted">
                          {t.role === 'prokuror' ? 'Prokuror yordamchisi' : 'Tergovchi'}
                        </td>
                        <td className="px-4 py-2.5">
                          <StatusChip doc={doc} />
                        </td>
                        <td className="px-4 py-2.5 font-mono text-ds-muted">{formatDateTime(doc?.submittedAt)}</td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            disabled={locked}
                            onClick={() => setActiveTaskId(t.id)}
                            className="text-[12px] font-semibold text-ds-link hover:underline disabled:text-slate-400 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                          >
                            {docStatus(doc) === 'empty' ? 'Yozish' : 'Ochish'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          const err = await importCase(file);
          setNotice(err || 'Ish jildi ochildi: hujjatlar va ish holati yuklandi.');
          if (!err) setTab('tergovchi');
        }}
      />
    </div>
  );
};
