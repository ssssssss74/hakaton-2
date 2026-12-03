import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Gavel, Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { usePracticeStore, PracticeDocState } from '../practice/practiceStore';
import { useDocCase } from '../../data/cases';
import type { PracticeTask } from '../../data/practiceData';
import { runChecks } from '../../utils/practiceEngine';
import { playGavelSound, speakUzbekText, stopSpeaking } from '../../utils/audioEffects';
import type { SimulationState } from '../../types/simulation';

/**
 * Virtual sud majlisi: talaba 1–6 qadamlarda O'ZI yozgan hujjatlar sudda dalil sifatida
 * taqdim etiladi. Qabul qilinmagan hujjatga himoyachi e'tiroz bildiradi, sudya uni
 * dalillar qatoridan chiqaradi. Oxirida hukm shu hujjatlarga qarab chiqadi.
 * (O'quv simulyatsiyasi — haqiqiy sud tartibining soddalashtirilgan ko'rinishi.)
 */

type Speaker = 'sudya' | 'ayblovchi' | 'himoyachi' | 'sudlanuvchi';

interface Line {
  who: Speaker;
  text: string;
  tone?: 'ok' | 'bad' | 'neutral';
}

const SEATS: Record<Speaker, { name: string; sub: string; emoji: string; color: string }> = {
  sudya: { name: 'Sudya', sub: 'Raislik qiluvchi', emoji: '⚖️', color: 'from-amber-500 to-amber-700' },
  ayblovchi: { name: 'Davlat ayblovchisi', sub: 'Siz — prokuror', emoji: '🧑‍⚖️', color: 'from-ds-primary to-teal-800' },
  himoyachi: { name: 'Himoyachi', sub: 'Advokat N. Saidov', emoji: '👔', color: 'from-slate-600 to-slate-800' },
  sudlanuvchi: { name: 'Sudlanuvchi', sub: '', emoji: '🧍', color: 'from-rose-700 to-rose-900' },
};

function firstMissing(doc: PracticeDocState | undefined, task: PracticeTask | undefined): string | null {
  if (!doc?.text || !task) return null;
  const rep = runChecks(doc.text, task.checks);
  const PRIORITY = ['bosimsiz', 'advokat', 'ortiqcha', 'jk', 'prokuror', 'royxat', 'dalillar'];
  const failed = rep.outcomes.filter((o) => !o.passed);
  const ranked = failed.filter((o) => PRIORITY.includes(o.id)).sort((a, b) => PRIORITY.indexOf(a.id) - PRIORITY.indexOf(b.id));
  const miss = ranked[0] || rep.criticalMissing[0] || failed[0];
  return miss ? miss.label : null;
}

function excerpt(t: string, n = 420): string {
  const clean = t.replace(/\s+/g, ' ').trim();
  return clean.length > n ? `${clean.slice(0, n).replace(/\s\S*$/, '')}…` : clean;
}

export const VirtualCourtroom: React.FC<{ state: SimulationState }> = ({ state }) => {
  const { store } = usePracticeStore();
  const dc = useDocCase();
  const C = dc.court;
  const EVIDENCE = C.evidence;
  const tasks = dc.tasks;
  const [idx, setIdx] = useState(-1);
  const [auto, setAuto] = useState(false);
  const [voice, setVoice] = useState(false); // ovoz standart o'chiq
  const spokenRef = useRef(-1);
  const guardRef = useRef<number | null>(null);
  const autoRef = useRef(false);
  autoRef.current = auto;
  const timer = useRef<number | null>(null);

  const { lines, verdict, admitted, decisions } = useMemo(() => {
    const L: Line[] = [];
    const D: Array<{ step: number; at: number; accepted: boolean }> = [];
    const doc = (s: number) => store.docs[tasks[s].id];
    const ok = (s: number) => Boolean(doc(s)?.accepted);

    L.push({ who: 'sudya', text: C.opening });
    L.push({ who: 'sudya', text: 'Tomonlarga huquqlari tushuntirildi. Davlat ayblovchisi, dalillarni taqdim eting.' });

    const informal = dc.id === 'kiber' && state.step1ChoiceId === 'informal_call';
    let count = 0;
    const admittedSteps: number[] = [];
    for (const ev of EVIDENCE) {
      L.push({ who: 'ayblovchi', text: `Sudga taqdim etiladi: «${ev.name}».` });
      const good = ok(ev.step) && !(ev.step === 1 && informal);
      if (good) {
        count++;
        admittedSteps.push(ev.step);
        L.push({ who: 'himoyachi', text: 'Bu hujjat bo‘yicha e’tirozimiz yo‘q.' });
        L.push({ who: 'sudya', text: 'Hujjat dalil sifatida maqbul deb topildi.', tone: 'ok' });
        D.push({ step: ev.step, at: L.length - 1, accepted: true });
      } else {
        const d = doc(ev.step);
        const why = !d?.text
          ? 'Bunday hujjat ishda umuman yo‘q — tergovchi uni tuzmagan.'
          : ev.step === 1 && informal
            ? 'Tergovchi xabarni rasmiylashtirmasdan, gumonlanuvchiga norasmiy qo‘ng‘iroq qilgan.'
            : `${ev.objection}${firstMissing(d, tasks[ev.step]) ? ` Masalan, hujjatda yo‘q: «${firstMissing(d, tasks[ev.step])}».` : ''}`;
        L.push({ who: 'himoyachi', text: `E’tiroz! ${why}` });
        L.push({ who: 'sudya', text: 'E’tiroz qanoatlantirildi. Hujjat dalillar qatoridan chiqarildi.', tone: 'bad' });
        D.push({ step: ev.step, at: L.length - 1, accepted: false });
      }
    }

    const pros = store.docs[dc.prosecutorTask.id];
    if (pros?.accepted) {
      L.push({ who: 'ayblovchi', text: 'Ayblov xulosasi prokuror tomonidan tekshirilib, asoslangan qaror bilan tasdiqlangan.', tone: 'ok' });
    } else {
      L.push({ who: 'himoyachi', text: 'Ayblov xulosasi prokuror tomonidan lozim darajada tekshirilmagan.', tone: 'bad' });
    }

    L.push({ who: 'sudlanuvchi', text: C.alibi });
    if (admittedSteps.includes(C.rebuttalStep)) {
      L.push({ who: 'ayblovchi', text: C.rebuttal, tone: 'ok' });
    } else {
      L.push({ who: 'himoyachi', text: C.noRebuttal, tone: 'bad' });
    }

    const speech = dc.id === 'kiber' ? store.docs[tasks[6].id] : undefined;
    if (speech?.text && speech.text.trim().length > 40) {
      L.push({ who: 'ayblovchi', text: excerpt(speech.text), tone: speech.accepted ? 'ok' : 'neutral' });
    } else {
      L.push({
        who: 'ayblovchi',
        text: dc.id === 'kiber' ? '(Ayblovchi nutqi tayyorlanmagan — 6-qadamda nutqni yozing.)' : `Ayblov ${count} ta maqbul dalil bilan asoslandi. Sudlanuvchiga qonunda belgilangan jazo tayinlashni so‘rayman.`,
        tone: dc.id === 'kiber' ? 'bad' : 'neutral',
      });
    }
    L.push({ who: 'himoyachi', text: count >= 4 ? 'Himoya sudlanuvchiga yengilroq jazo tayinlashni so‘raydi.' : 'Ayblov qonuniy dalillar bilan isbotlanmagan. Himoya sudlanuvchini oqlashni so‘raydi.' });

    const key = dc.id === 'kiber' ? admittedSteps.includes(2) && admittedSteps.includes(4) : admittedSteps.includes(2) && admittedSteps.includes(3);
    const v =
      count >= 4 && key && pros?.accepted
        ? { kind: 'guilty' as const, title: 'AYBLOV HUKMI', text: C.guilty }
        : count >= 2
          ? { kind: 'back' as const, title: 'QO‘SHIMCHA TERGOVGA QAYTARILDI', text: 'Dalillarning bir qismi qonunga zid tuzilgani sababli ish qo‘shimcha tergovga qaytarildi. Haqiqiy hayotda bu oylab kechikish demakdir.' }
          : { kind: 'acquit' as const, title: 'OQLOV HUKMI', text: 'Maqbul dalillar yetarli emas. Sudlanuvchi oqlandi — jinoyatchi jazosiz qolishi mumkin, jabrlanuvchi pulini qaytara olmaydi.' };
    L.push({ who: 'sudya', text: `Sud maslahatxonadan qaytdi. ${v.title}: ${v.text}`, tone: v.kind === 'guilty' ? 'ok' : 'bad' });
    return { lines: L, verdict: v, admitted: count, decisions: D };
  }, [store, state.step1ChoiceId, dc]);

  const done = idx >= lines.length - 1;
  const cur = idx >= 0 ? lines[idx] : null;

  // Ovoz yoqilgan bo'lsa: har bir gap o'z ovozida o'qiladi, tugagach keyingisiga o'tadi
  useEffect(() => {
    if (!voice || idx < 0 || spokenRef.current === idx) return;
    spokenRef.current = idx;
    const line = lines[idx];
    if (!line) return;
    let advanced = false;
    const next = () => {
      if (advanced) return;
      advanced = true;
      if (spokenRef.current === idx && autoRef.current && idx < lines.length - 1) setIdx((i) => i + 1);
    };
    // Ovoz kelmasa ham sud to'xtab qolmasin: matn uzunligiga qarab zaxira taymer
    if (guardRef.current) window.clearTimeout(guardRef.current);
    guardRef.current = window.setTimeout(next, 3000 + line.text.length * 75);
    const started = Date.now();
    speakUzbekText(
      line.text,
      () => {
        if (guardRef.current) window.clearTimeout(guardRef.current);
        // ovoz juda tez tugasa ham (yoki xato bersa) gap kamida 2,2 soniya ko'rinib tursin
        window.setTimeout(next, Math.max(0, 2200 - (Date.now() - started)));
      },
      line.who
    );
  }, [voice, idx, lines]);
  useEffect(() => () => { stopSpeaking(); if (guardRef.current) window.clearTimeout(guardRef.current); }, []);

  useEffect(() => {
    if (!auto || done || (voice && idx >= 0)) return;
    timer.current = window.setTimeout(() => setIdx((i) => i + 1), idx < 0 ? 300 : 2600);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [auto, idx, done, voice]);

  useEffect(() => {
    if (done && idx >= 0) {
      playGavelSound();
      setAuto(false);
    }
  }, [done, idx]);

  const shown = lines.slice(0, idx + 1);

  return (
    <section className="rounded-2xl overflow-hidden border border-amber-500/30 bg-[#151F30] text-slate-100 shadow-xl">
      <div className="px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#1B2A20] via-[#14211F] to-[#0E1A1B]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-ds-warning/20 border border-ds-warning/50 flex items-center justify-center">
            <Gavel className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="text-lg font-bold">Virtual sud majlisi</div>
            <div className="text-[14px] text-slate-300">
              Sudda siz yozgan hujjatlar dalil sifatida ko‘riladi. Xato yozilgan hujjat — himoyachining e’tirozi.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (voice) stopSpeaking();
              spokenRef.current = voice ? spokenRef.current : idx - 1;
              setVoice(!voice);
            }}
            title="Ishtirokchilar ovozi (ElevenLabs)"
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold cursor-pointer ${voice ? 'bg-amber-500 text-slate-950' : 'bg-white/10 hover:bg-white/20'}`}
          >
            {voice ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />} Ovoz
          </button>
          {idx < 0 ? (
            <button type="button" onClick={() => { setIdx(0); setAuto(true); }} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer">
              <Play className="w-4 h-4" /> Virtual sudni boshlash
            </button>
          ) : (
            <>
              {!done && (
                <button type="button" onClick={() => setAuto(!auto)} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 font-semibold cursor-pointer">
                  {auto ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />} {auto ? 'To‘xtatish' : 'Davom'}
                </button>
              )}
              {!done && (
                <button type="button" onClick={() => { setAuto(false); stopSpeaking(); setIdx((i) => Math.min(lines.length - 1, i + 1)); }} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 font-semibold cursor-pointer">
                  <SkipForward className="w-4 h-4" /> Keyingi
                </button>
              )}
              <button type="button" onClick={() => { setAuto(false); stopSpeaking(); spokenRef.current = -1; setIdx(-1); }} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 font-semibold cursor-pointer">
                <RotateCcw className="w-4 h-4" /> Qayta
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sud zali */}
      <div className="relative px-5 sm:px-8 pt-6 pb-5 bg-[radial-gradient(ellipse_at_top,rgba(217,119,6,0.18),transparent_60%)]">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {(['ayblovchi', 'sudya', 'himoyachi', 'sudlanuvchi'] as Speaker[]).map((who) => {
            const seat = SEATS[who];
            const active = cur?.who === who;
            return (
              <motion.div
                key={who}
                animate={{ scale: active ? 1.04 : 1, opacity: idx < 0 || active ? 1 : 0.55 }}
                transition={{ duration: 0.25 }}
                className={`rounded-2xl p-4 text-center border ${active ? 'border-ds-warning/30 bg-white/10 shadow-[0_0_0_3px_rgba(251,191,36,0.35)]' : 'border-white/10 bg-white/5'} ${who === 'sudya' ? 'lg:-translate-y-2' : ''}`}
              >
                <div className={`mx-auto w-16 h-16 rounded-full bg-gradient-to-br ${seat.color} flex items-center justify-center text-3xl shadow-lg`}>{seat.emoji}</div>
                <div className="mt-2.5 font-bold text-[16px]">{seat.name}</div>
                <div className="text-[13px] text-slate-300">{who === 'sudlanuvchi' ? C.defendantShort : seat.sub}</div>
                {active && (
                  <div className="mt-2 flex justify-center gap-1" aria-hidden="true">
                    {[0, 1, 2].map((k) => (
                      <motion.span key={k} className="w-1.5 h-1.5 rounded-full bg-amber-300" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 0.9, repeat: Infinity, delay: k * 0.15 }} />
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Hozirgi nutq */}
        <div className="mt-5 min-h-[112px]">
          <AnimatePresence mode="wait">
            {cur ? (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className={`rounded-2xl px-5 py-4 border text-[17px] leading-relaxed ${
                  cur.tone === 'ok'
                    ? 'bg-ds-success/15 border-ds-success/40'
                    : cur.tone === 'bad'
                      ? 'bg-red-500/15 border-red-400/40'
                      : 'bg-white/8 border-white/15'
                }`}
              >
                <div className="text-[13px] font-semibold uppercase tracking-wide text-amber-300 mb-1">{SEATS[cur.who].name}</div>
                {cur.text}
              </motion.div>
            ) : (
              <div className="rounded-2xl px-5 py-4 border border-dashed border-white/20 text-slate-300 text-[16px]">
                «Virtual sudni boshlash»ni bosing. Sud 1–6 qadamlarda siz yozgan hujjatlarni birma-bir ko‘rib chiqadi.
                Yozilmagan yoki qaytarilgan hujjatga himoyachi e’tiroz bildiradi.
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Dalillar hisobi */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[14px]">
          <span className="text-slate-300">Dalillar:</span>
          {EVIDENCE.map((ev) => {
            const dec = decisions.find((d) => d.step === ev.step);
            const said = Boolean(dec && idx >= dec.at);
            const accepted = Boolean(dec?.accepted);
            return (
              <span key={ev.step} className={`px-2.5 py-1 rounded-lg border ${!said ? 'border-white/15 text-ds-muted' : accepted ? 'border-emerald-400/50 bg-ds-success/15 text-emerald-200' : 'border-red-400/50 bg-red-500/15 text-red-200'}`}>
                {ev.step}. {ev.short} {said ? (accepted ? '✓' : '✗') : ''}
              </span>
            );
          })}
        </div>
      </div>

      {/* Hukm */}
      <AnimatePresence>
        {done && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`mx-5 sm:mx-8 mb-5 rounded-2xl p-5 border-2 ${
              verdict.kind === 'guilty' ? 'border-emerald-400 bg-ds-success/15' : verdict.kind === 'back' ? 'border-ds-warning/60 bg-amber-500/15' : 'border-ds-danger/60 bg-red-500/15'
            }`}
          >
            <div className="text-[13px] font-semibold uppercase tracking-wide text-slate-300">Hukm · maqbul dalillar: {admitted} / 5</div>
            <div className="text-2xl font-bold mt-1">{verdict.title}</div>
            <div className="text-[16px] mt-1 text-slate-100">{verdict.text}</div>
            {verdict.kind !== 'guilty' && (
              <div className="text-[14px] mt-2 text-slate-300">
                Qaysi qadamdagi hujjat dalillar qatoridan chiqarilganini yuqorida ko‘ring, o‘sha qadamga qaytib hujjatni tuzating va sudni qayta boshlang.
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bayonnoma (transkript) */}
      {shown.length > 0 && (
        <details className="border-t border-white/10">
          <summary className="cursor-pointer px-6 py-3 text-[15px] font-semibold text-slate-200">Sud majlisi bayonnomasi ({shown.length} ta yozuv)</summary>
          <ol className="px-6 pb-4 space-y-1.5 text-[14px] text-slate-300">
            {shown.map((l, k) => (
              <li key={k}><b className="text-slate-100">{SEATS[l.who].name}:</b> {l.text}</li>
            ))}
          </ol>
        </details>
      )}
      <div className="px-6 py-2 text-[12px] text-ds-muted border-t border-white/10">O‘quv simulyatsiyasi: sud tartibi soddalashtirilgan ko‘rinishda.</div>
    </section>
  );
};
