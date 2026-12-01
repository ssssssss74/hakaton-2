import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  FolderOpen,
  Loader2,
  Printer,
  Send,
  Sparkles,
  ListChecks,
  Gavel,
} from 'lucide-react';
import { PRACTICE_CASE, PracticeMaterial, PracticeTask } from '../../data/practiceData';
import {
  ReviewResult,
  localReview,
  printDocument,
  runChecks,
} from '../../utils/practiceEngine';
import type { PracticeDocState } from './practiceStore';
import { canUseDemo } from '../../utils/demoAccess';
import { ScoreRing, formatDateTime } from './practiceUi';

interface DocumentEditorProps {
  task: PracticeTask;
  doc?: PracticeDocState;
  materials: PracticeMaterial[];
  studentName: string;
  aiEngine: 'gemini' | 'claude';
  caseSent: boolean;
  onChangeText: (text: string) => void;
  onReview: (review: ReviewResult) => void;
  onSubmit: (score: number, accepted: boolean) => void;
  onSendCase?: () => void;
  onBack: () => void;
  /** Ixtiyoriy (boshqa bo'limlar uchun): tashkilot nomi, orqaga tugmasi, demo matnlar */
  orgOverride?: string;
  backLabel?: string;
  demoDraft?: string;
  fullSample?: string;
  hideBack?: boolean;
  paperMinHeight?: number;
}

const MIN_WORDS_FOR_ACTIONS = 30;

function clampScore(v: unknown): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({
  task,
  doc,
  materials,
  studentName,
  aiEngine,
  caseSent,
  onChangeText,
  onReview,
  onSubmit,
  onSendCase,
  onBack,
  orgOverride,
  backLabel,
  demoDraft,
  fullSample,
  hideBack,
  paperMinHeight = 720,
}) => {
  const showDemo = canUseDemo();
  const [text, setText] = useState(doc?.text || '');
  const [openMaterial, setOpenMaterial] = useState<string | null>(materials[0]?.id || null);
  const [showStructure, setShowStructure] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimer = useRef<number | null>(null);

  // vazifa almashganda matnni qayta yuklaymiz
  useEffect(() => {
    setText(doc?.text || '');
    setFlash(null);
    setOpenMaterial(materials[0]?.id || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task.id]);

  // avtosaqlash (debounce)
  useEffect(() => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    if (text === (doc?.text || '')) return;
    saveTimer.current = window.setTimeout(() => onChangeText(text), 450);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  // textarea balandligini matnga moslash
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(paperMinHeight, el.scrollHeight)}px`;
  }, [text, task.id]);

  const report = useMemo(() => runChecks(text, task.checks), [text, task.checks]);
  const enoughText = report.words >= MIN_WORDS_FOR_ACTIONS;
  const org = orgOverride ? orgOverride :
    task.role === 'prokuror'
      ? PRACTICE_CASE.prosecutorOffice
      : `${PRACTICE_CASE.prosecutorOffice} · Jinoyat ishi ${PRACTICE_CASE.caseNumber}`;

  const flushSave = () => {
    if (text !== (doc?.text || '')) onChangeText(text);
  };

  const requestReview = async () => {
    flushSave();
    setReviewing(true);
    let result: ReviewResult;
    try {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch('/api/practice/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          engine: aiEngine,
          role: task.role,
          docTitle: `${task.docSubtitle} ${task.docTitle}`,
          legalBasis: task.legalBasis,
          brief: task.brief,
          facts: task.facts,
          text,
          missing: report.outcomes.filter((o) => !o.passed).map((o) => `${o.label} (${o.norm})`),
        }),
      });
      window.clearTimeout(timer);
      const data = await res.json();
      if (!res.ok || data.useFallback) throw new Error('fallback');
      const errorsRaw: unknown = data.errors;
      const errors = (Array.isArray(errorsRaw) ? errorsRaw.map(String) : String(errorsRaw || '').split(/\n+/))
        .map((s) => s.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, '').trim())
        .filter(Boolean)
        .slice(0, 5);
      result = {
        score: clampScore(data.score),
        verdict: String(data.verdict || ''),
        strengths: String(data.strengths || ''),
        errors,
        advice: String(data.advice || ''),
        source: data.source === 'gemini' ? 'gemini' : 'claude',
      };
    } catch {
      result = localReview(report);
    }
    onReview(result);
    setReviewing(false);
  };

  const handleSubmit = () => {
    flushSave();
    onSubmit(report.score, report.accepted);
    setFlash(
      report.accepted
        ? 'Nazoratchi prokuror hujjatni qabul qildi.'
        : `Hujjat qayta ishlashga qaytarildi: ${
            report.criticalMissing.length
              ? `${report.criticalMissing.length} ta majburiy rekvizit yetishmaydi`
              : `rekvizitlar ${report.score}% — kamida 70% kerak`
          }.`
    );
  };

  const handlePrint = () => {
    flushSave();
    const ok = printDocument({
      org,
      subtitle: task.docSubtitle,
      title: task.docTitle,
      text,
      author: studentName,
    });
    if (!ok) setFlash('Brauzer chop etish oynasini to‘sib qo‘ydi — qalqib chiquvchi oynalarga ruxsat bering.');
  };

  const review = doc?.review;
  const isFinalProsecutorDoc = task.id === 'p6-qaror';

  return (
    <div className="space-y-5">
      {/* Yuqori panel */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        {!hideBack && (
        <button
          type="button"
          onClick={() => {
            flushSave();
            onBack();
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-xl bg-white/80 hover:bg-white border border-slate-300 text-slate-700 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {backLabel || 'Vazifalar ro‘yxati'}
        </button>
        )}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`px-2.5 py-1 rounded-lg font-semibold ${
              task.role === 'prokuror' ? 'bg-[#0B2021] text-emerald-200' : 'bg-[#0F172A] text-sky-200'
            }`}
          >
            {task.role === 'prokuror' ? 'Prokuror yordamchisi' : 'Tergovchi'} · {task.order}-hujjat
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-slate-300 text-slate-700 font-mono">
            {task.legalBasis}
          </span>
          <span className="text-slate-500">
            {doc?.updatedAt ? `Saqlandi: ${formatDateTime(doc.updatedAt)}` : 'Avtomatik saqlanadi'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[300px_minmax(0,1fr)_320px] gap-5 items-start">
        {/* Chap: topshiriq va materiallar */}
        <aside className="space-y-4 xl:sticky xl:top-4">
          <section className="surface-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-teal-800">
              <Gavel className="w-4 h-4" /> Topshiriq
            </div>
            <h2 className="text-base font-bold text-[#0F172A] leading-snug">{task.action}</h2>
            <p className="text-[13px] leading-relaxed text-slate-700">{task.brief}</p>
            <ul className="space-y-1.5">
              {task.facts.map((f, i) => (
                <li key={i} className="text-[12.5px] leading-relaxed text-slate-700 pl-3 border-l-2 border-teal-600/40">
                  {f}
                </li>
              ))}
            </ul>
          </section>

          <section className="surface-card rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-teal-800">
              <FolderOpen className="w-4 h-4" />
              {task.role === 'prokuror' ? 'Tekshiruv papkasi' : 'Ish materiallari'}
            </div>
            <div className="space-y-1.5">
              {materials.map((m) => {
                const open = openMaterial === m.id;
                return (
                  <div key={m.id} className="rounded-xl border border-slate-200 bg-white/70">
                    <button
                      type="button"
                      onClick={() => setOpenMaterial(open ? null : m.id)}
                      className="w-full flex items-start justify-between gap-2 px-3 py-2 text-left cursor-pointer"
                    >
                      <span>
                        <span className="block text-[12.5px] font-semibold text-[#0F172A] leading-snug">{m.title}</span>
                        <span className="block text-[11px] text-slate-500">{m.meta}</span>
                      </span>
                      <ChevronDown className={`w-4 h-4 mt-0.5 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
                    </button>
                    {open && (
                      <p className="px-3 pb-3 text-[12.5px] leading-relaxed text-slate-700 whitespace-pre-line">{m.text}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </aside>

        {/* Markaz: A4 varaq */}
        <section className="min-w-0">
          <div className="mx-auto max-w-[820px] bg-white rounded-sm shadow-[0_18px_40px_-18px_rgba(15,23,42,0.35)] border border-slate-200 px-6 sm:px-14 pt-10 pb-12">
            <div className="text-right text-[12px] text-slate-500 font-serif">{org}</div>
            <div className="text-center mt-6 font-serif text-[17px] text-slate-900">{task.docSubtitle}</div>
            <div className="text-center font-serif font-bold text-[20px] tracking-[0.35em] text-slate-900 mb-6">
              {task.docTitle}
            </div>
            <textarea
              ref={areaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onBlur={flushSave}
              spellCheck={false}
              aria-label={`${task.docSubtitle} ${task.docTitle} matni`}
              placeholder={
                'Hujjat matnini shu yerga o‘zingiz yozing — lotin yoki kirill yozuvida.\n\n' +
                'Sana, joy, tuzuvchi, kirish qismi, asosiy qism, xulosa va imzolar…\n' +
                'O‘ng tomondagi «Hujjat tuzilmasi» namunalar to‘plamidagi tartibni eslatadi, ammo matnni siz yozasiz.'
              }
              className="w-full resize-none border-0 outline-none bg-transparent font-serif text-[16px] leading-[1.7] text-slate-900 placeholder:text-slate-400"
              style={{ fontFamily: '"Times New Roman", Times, serif' }}
            />
          </div>
          <div className="mx-auto max-w-[820px] mt-2 flex justify-between text-[11px] text-slate-500 font-mono">
            <span>{report.words} so‘z</span>
            <span>O‘quv simulyatori hujjati — rasmiy kuchga ega emas</span>
          </div>
        </section>

        {/* O‘ng: rekvizitlar va tekshiruv */}
        <aside className="space-y-4 xl:sticky xl:top-4">
          <section className="surface-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <ScoreRing value={report.score} />
              <div className="space-y-0.5">
                <div className="text-sm font-bold text-[#0F172A]">Rekvizitlar: {report.passed}/{report.total}</div>
                <div className={`text-xs ${report.criticalMissing.length ? 'text-red-700' : 'text-emerald-700'}`}>
                  {report.criticalMissing.length
                    ? `Majburiy yetishmaydi: ${report.criticalMissing.length}`
                    : 'Majburiy rekvizitlar joyida'}
                </div>
                <div className="text-[11px] text-slate-500">Qabul uchun: kamida 70% va barcha majburiylar</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {showDemo && !text.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    const draft = demoDraft ||
                      `2026-yil 29-noyabr, Oqtepa tumani.\n\n${task.docSubtitle} ${task.docTitle.toLowerCase()}.\n\n` +
                      'Men, ish materiallari bilan tanishib, quyidagilarni aniqladim: Oqtepa tuman tibbiyot birlashmasida dori vositalari xaridida qonun buzilishi holatlari bor. ' +
                      'Mas’ul shaxslar tushuntirish berdi, hujjatlar o‘rganildi. Shu sababli tegishli chora ko‘rish zarur deb hisoblayman.';
                    setText(draft);
                    onChangeText(draft);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 cursor-pointer"
                >
                  Demo: chala hujjat namunasini qo‘yish
                </button>
              )}
              {showDemo && fullSample && (
                <button
                  type="button"
                  onClick={() => {
                    setText(fullSample);
                    onChangeText(fullSample);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 cursor-pointer"
                >
                  Demo: to‘g‘ri yozilgan namunani qo‘yish
                </button>
              )}
              <button
                type="button"
                disabled={!enoughText || reviewing}
                onClick={requestReview}
                className="inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {reviewing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {reviewing ? 'Nazoratchi o‘qimoqda…' : 'AI nazoratchi prokuror tekshiruvi'}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!enoughText}
                  onClick={handleSubmit}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Send className="w-4 h-4" /> Topshirish
                </button>
                <button
                  type="button"
                  disabled={!text.trim()}
                  onClick={handlePrint}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-semibold rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Chop etish
                </button>
              </div>
              {!enoughText && (
                <p className="text-[11px] text-slate-500">Tekshiruv va topshirish {MIN_WORDS_FOR_ACTIONS} so‘zdan keyin ochiladi.</p>
              )}
            </div>

            {flash && (
              <div
                className={`text-xs rounded-lg p-2.5 border ${
                  flash.startsWith('Nazoratchi prokuror hujjatni qabul')
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {flash}
              </div>
            )}
            {!flash && doc?.submittedAt && (
              <div
                className={`text-xs rounded-lg p-2.5 border ${
                  doc.accepted ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {doc.accepted ? 'Qabul qilingan' : 'Qaytarilgan'} · {doc.score}% · {doc.attempts || 1}-urinish ·{' '}
                {formatDateTime(doc.submittedAt)}
              </div>
            )}

            {isFinalProsecutorDoc && doc?.accepted && onSendCase && (
              <button
                type="button"
                onClick={onSendCase}
                disabled={caseSent}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-3 text-sm font-bold rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1F1300] disabled:opacity-60 disabled:cursor-default cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {caseSent ? 'Ish tergovchiga yuborilgan' : 'Ishni tergovchiga yuborish'}
              </button>
            )}
          </section>

          {review && (
            <section className="surface-card rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-mono uppercase tracking-wider text-[#1D4ED8]">
                  Nazoratchi izohi · {review.source === 'local' ? 'oflayn' : review.source === 'claude' ? 'Claude' : 'Gemini'}
                </div>
                <span className="font-mono text-sm font-bold text-[#0F172A]">{review.score}/100</span>
              </div>
              <div
                className={`text-sm font-semibold ${
                  /qabul/i.test(review.verdict) && !/qaytar/i.test(review.verdict) ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {review.verdict}
              </div>
              {review.strengths && <p className="text-[12.5px] text-slate-700 leading-relaxed">{review.strengths}</p>}
              {review.errors.length > 0 && (
                <ul className="space-y-1.5">
                  {review.errors.map((e, i) => (
                    <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed text-slate-800">
                      <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600" />
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              )}
              {review.advice && (
                <p className="text-[12.5px] leading-relaxed text-slate-600 border-t border-slate-200 pt-2">{review.advice}</p>
              )}
            </section>
          )}

          <section className="surface-card rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-teal-800">
              <ListChecks className="w-4 h-4" /> Majburiy qismlar
            </div>
            <ul className="space-y-1.5">
              {report.outcomes.map((o) => {
                const warn = !o.passed && o.critical && enoughText;
                return (
                  <li key={o.id} className="flex gap-2">
                    {o.passed ? (
                      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
                    ) : warn ? (
                      <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-red-600" />
                    ) : (
                      <Circle className="w-4 h-4 mt-0.5 shrink-0 text-slate-400" />
                    )}
                    <span className="min-w-0">
                      <span className={`block text-[12.5px] leading-snug ${o.passed ? 'text-slate-500' : 'text-slate-800'}`}>
                        {o.label}
                        {o.critical && !o.passed && <span className="text-red-600"> *</span>}
                      </span>
                      <span className="block text-[10.5px] font-mono text-slate-500">{o.norm}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="text-[10.5px] text-slate-500 pt-1">* — majburiy. Tekshiruv faqat qism bor-yo‘qligini ko‘radi; mazmun sifatini AI nazoratchi baholaydi.</p>
          </section>

          <section className="surface-card rounded-2xl p-4 space-y-2">
            <button
              type="button"
              onClick={() => setShowStructure((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-mono uppercase tracking-wider text-teal-800 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Hujjat tuzilmasi (namuna)
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showStructure ? 'rotate-180' : ''}`} />
            </button>
            {showStructure && (
              <ol className="space-y-1.5 list-decimal pl-4">
                {task.structure.map((s, i) => (
                  <li key={i} className="text-[12.5px] leading-relaxed text-slate-700">
                    {s}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};
