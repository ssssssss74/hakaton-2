import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, FileText, Gavel, Scale, Search } from 'lucide-react';
import { DocumentEditor } from '../practice/DocumentEditor';
import { usePracticeStore } from '../practice/practiceStore';
import type { PracticeMaterial } from '../../data/practiceData';
import { CRIME_PRESETS, CUSTOM_KEY, customCard, fab, type CrimeCard } from '../../data/universal/crimes';
import { ACTIONS, ACTION_BY_ID, GROUPS, GROUP_NOTE, draftFor, findViolations, taskIdFor, toTask, type ActionId, type UAction } from '../../data/universal/actions';

const CASE_KEY = 'e_poligon_uni_case_v1';

interface Saved {
  key: string;
  jk: number;
  title?: string;
  fabula?: string;
  action?: ActionId;
}

function loadSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(CASE_KEY);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}
function save(s: Saved | null) {
  try {
    if (s) window.localStorage.setItem(CASE_KEY, JSON.stringify(s));
    else window.localStorage.removeItem(CASE_KEY);
  } catch {
    /* ignore */
  }
}
function cardFrom(s: Saved | null): CrimeCard | null {
  if (!s) return null;
  if (s.key === CUSTOM_KEY) return customCard(s.jk, s.title || '', s.fabula || 'jinoyat sodir etgan');
  return CRIME_PRESETS.find((c) => c.key === s.key) || null;
}

const NEED_TEXT: Record<string, string> = {
  initiated: 'jinoyat ishi qo‘zg‘atilgandan keyin',
  detained: 'gumon qilinuvchi ushlangandan keyin',
  charged: 'ayblov e’lon qilingandan keyin',
};

interface Props {
  studentName: string;
  aiEngine: 'gemini' | 'claude';
}

export const UniversalInvestigation: React.FC<Props> = ({ studentName, aiEngine }) => {
  const [saved, setSaved] = useState<Saved | null>(() => loadSaved());
  const card = useMemo(() => cardFrom(saved), [saved]);
  const update = (s: Saved | null) => {
    setSaved(s);
    save(s);
  };

  if (!card) return <CrimePicker onPick={(s) => update(s)} />;
  return (
    <CaseDesk
      key={`${card.key}-${card.jk}`}
      card={card}
      action={saved?.action || 'raport'}
      onAction={(a) => update({ ...(saved as Saved), action: a })}
      onChangeCrime={() => update(null)}
      studentName={studentName}
      aiEngine={aiEngine}
    />
  );
};

/* ---------------- 1. Jinoyat turini tanlash ---------------- */

const CrimePicker: React.FC<{ onPick: (s: Saved) => void }> = ({ onPick }) => {
  const [q, setQ] = useState('');
  const [jk, setJk] = useState('');
  const [title, setTitle] = useState('');
  const [fabula, setFabula] = useState('');
  const list = CRIME_PRESETS.filter((c) => !q.trim() || `${c.jk} ${c.title}`.toLowerCase().includes(q.trim().toLowerCase()));
  const jkNum = parseInt(jk, 10);
  const canCustom = Number.isFinite(jkNum) && jkNum > 0 && jkNum < 400 && fabula.trim().length > 10;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-ds-border bg-ds-surface p-5 sm:p-6">
        <div className="text-[13px] font-bold uppercase tracking-wide text-ds-accent">Istalgan jinoyat ishi</div>
        <h1 className="mt-1 text-2xl font-bold text-ds-fg">Qaysi jinoyat bo‘yicha ish yuritasiz?</h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ds-muted">
          Jinoyat turi o‘zgaradi, JPK esa o‘zgarmaydi. Moddani tanlang — keyin qaysi protsessual harakatni qachon bajarishni o‘zingiz hal qilasiz. Tartibni buzsangiz, dastur buni ko‘rsatadi.
        </p>
        <div className="mt-4 relative max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ds-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Modda raqami yoki nomi: 169, firibgarlik…"
            className="w-full rounded-xl border border-ds-border-strong pl-9 pr-3 py-2.5 text-[15px] focus:outline-none focus:border-ds-accent"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {list.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => onPick({ key: c.key, jk: c.jk })}
            className="group text-left rounded-2xl border border-ds-border bg-ds-surface p-4 hover:border-ds-accent hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center rounded-lg bg-ds-primary px-2.5 py-1 text-[13px] font-bold text-white">JK {c.jk}-modda</span>
              <ChevronRight className="w-5 h-5 text-ds-muted group-hover:text-ds-accent group-hover:translate-x-0.5 transition-transform" />
            </div>
            <div className="mt-2.5 text-[17px] font-bold text-ds-fg leading-snug">{c.title}</div>
            <p className="mt-1 text-[14px] leading-relaxed text-ds-muted line-clamp-2">{fab(c, 'Gumon qilinuvchi').replace(/^./, (x) => x.toUpperCase())}.</p>
          </button>
        ))}
      </section>

      <section className="rounded-2xl border border-dashed border-ds-border-strong bg-ds-surface p-5">
        <div className="text-[17px] font-bold text-ds-fg">Boshqa modda</div>
        <p className="mt-1 text-[14px] text-ds-muted">Ro‘yxatda yo‘q bo‘lsa, moddani va voqeani o‘zingiz kiriting. Protsessual harakatlar baribir bir xil.</p>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-[140px_1fr] gap-3">
          <input value={jk} onChange={(e) => setJk(e.target.value.replace(/\D/g, ''))} placeholder="Modda: 186" className="rounded-xl border border-ds-border-strong px-3 py-2.5 text-[15px] focus:outline-none focus:border-ds-accent" />
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Modda nomi" className="rounded-xl border border-ds-border-strong px-3 py-2.5 text-[15px] focus:outline-none focus:border-ds-accent" />
        </div>
        <textarea
          value={fabula}
          onChange={(e) => setFabula(e.target.value)}
          rows={2}
          placeholder="Voqea qisqacha: nima qilgan (masalan: «do‘kondan tovarlarni yashirin olib chiqib ketgan»)"
          className="mt-3 w-full rounded-xl border border-ds-border-strong px-3 py-2.5 text-[15px] focus:outline-none focus:border-ds-accent"
        />
        <button
          type="button"
          disabled={!canCustom}
          onClick={() => onPick({ key: CUSTOM_KEY, jk: jkNum, title: title.trim(), fabula: fabula.trim() })}
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-ds-primary hover:bg-ds-primary-hover disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2.5 text-[15px] font-semibold text-white cursor-pointer"
        >
          Shu modda bo‘yicha ishni ochish <ChevronRight className="w-4 h-4" />
        </button>
      </section>
      <p className="text-[13px] text-ds-muted">O‘quv kazuslari: ismlar va joylar o‘ylab topilgan. Modda nomlari va hujjat talablarini o‘qituvchi tekshiradi.</p>
    </div>
  );
};

/* ---------------- 2. Ish stoli: harakatlar katalogi + hujjat ---------------- */

const CaseDesk: React.FC<{
  card: CrimeCard;
  action: ActionId;
  onAction: (a: ActionId) => void;
  onChangeCrime: () => void;
  studentName: string;
  aiEngine: 'gemini' | 'claude';
}> = ({ card, action, onAction, onChangeCrime, studentName, aiEngine }) => {
  const { store, saveText, saveReview, submit } = usePracticeStore();
  const [verdict, setVerdict] = useState(false);
  const actions = ACTIONS.filter((a) => !a.victimOnly || card.hasVictim);
  const current: UAction = ACTION_BY_ID[action] && (!ACTION_BY_ID[action].victimOnly || card.hasVictim) ? ACTION_BY_ID[action] : ACTION_BY_ID.raport;
  const task = useMemo(() => toTask(card, current), [card, current]);
  const docOf = (a: ActionId) => store.docs[taskIdFor(card, a)];

  const done = actions
    .map((a) => ({ id: a.id, at: docOf(a.id)?.accepted ? docOf(a.id)?.submittedAt || 0 : 0 }))
    .filter((d) => d.at > 0)
    .sort((x, y) => x.at - y.at);
  const has = (id: ActionId) => done.some((d) => d.id === id);
  const state = { initiated: has('qozgatish'), detained: has('ushlash'), charged: has('ayblov') };
  const missingNeeds = (a: UAction) => a.needs.filter((n) => !state[n]);
  const violations = findViolations(done);
  const curMissing = missingNeeds(current);
  const idx = actions.findIndex((a) => a.id === current.id);
  const prevA = idx > 0 ? actions[idx - 1] : null;
  const nextA = idx < actions.length - 1 ? actions[idx + 1] : null;
  const go = (a: ActionId) => {
    onAction(a);
    window.setTimeout(() => document.getElementById('uni-doc')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const materials: PracticeMaterial[] = [
    { id: 'u1', title: `Voqea · JK ${card.jk}-modda`, meta: `${card.date}, ${card.time} · ${card.place}`, text: `${fab(card, card.suspect.name).replace(/^./, (x) => x.toUpperCase())}.${card.harm ? ` Zarar: ${card.harm}.` : ''}` },
    { id: 'u2', title: `Arizachi (${card.reporterRole})`, meta: card.reporter.extra || 'murojaat qilgan shaxs', text: `${card.reporter.name}, ${card.reporter.born}-y.t., ${card.reporter.address}.${card.victimNote ? ' ' + card.victimNote : ''}` },
    { id: 'u3', title: 'Gumon qilinuvchi', meta: card.suspect.extra || 'shaxsi aniqlangan', text: `${card.suspect.name}, ${card.suspect.born}-y.t., ${card.suspect.address}. Advokat: ${card.advokat}.` },
    { id: 'u4', title: 'Guvoh', meta: card.witness.short, text: `${card.witness.name}, ${card.witness.born}-y.t.: «${card.witness.saw}».` },
    { id: 'u5', title: 'Iz va ashyolar', meta: 'hodisa joyi va tintuv', text: `Hodisa joyida: ${card.evidence}. Tintuvda topilishi mumkin: ${card.item}. Ekspertiza: ${card.expertType}.` },
  ];

  const finalOk = has('xulosa') && violations.length === 0;
  const required: ActionId[] = ['raport', 'qozgatish', 'ayblov', 'xulosa'];

  return (
    <div className="space-y-4">
      {/* Ish sarlavhasi */}
      <section className="rounded-2xl border border-ds-border bg-ds-surface p-4 sm:p-5 flex flex-wrap items-start gap-4">
        <div className="w-11 h-11 rounded-xl bg-ds-primary text-white grid place-items-center shrink-0">
          <Scale className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-[240px]">
          <div className="text-[13px] font-bold uppercase tracking-wide text-ds-accent">Jinoyat ishi · JK {card.jk}-modda</div>
          <div className="text-xl font-bold text-ds-fg">{card.title}</div>
          <p className="mt-1 text-[15px] leading-relaxed text-ds-muted">
            {card.date}, {card.place}: {fab(card, 'noma’lum shaxs')}.
          </p>
        </div>
        <button type="button" onClick={onChangeCrime} className="inline-flex items-center gap-2 rounded-xl border border-ds-border-strong bg-ds-surface hover:bg-ds-surface-2 px-3.5 py-2 text-[14px] font-semibold text-ds-fg/85 cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Moddalar ro‘yxatiga
        </button>
      </section>

      <div className="space-y-4">
        {/* Harakatlar katalogi */}
        <section className="rounded-2xl border border-ds-border bg-ds-surface p-3 sm:p-4">
          <div className="px-2 pt-1 pb-2">
            <div className="text-[16px] font-bold text-ds-fg">Keyingi harakatni tanlang</div>
            <div className="text-[13px] text-ds-muted">JPK bo‘yicha protsessual harakatlar</div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-x-3">
          {GROUPS.map((g) => {
            const items = actions.filter((a) => a.group === g);
            if (!items.length) return null;
            return (
              <div key={g} className="mt-2">
                <div className="px-2 py-1 text-[12px] font-bold uppercase tracking-wide text-ds-muted">{g}</div>
                {GROUP_NOTE[g] && <div className="px-2 pb-1.5 text-[12px] leading-snug text-ds-muted">{GROUP_NOTE[g]}</div>}
                {items.map((a) => {
                  const d = docOf(a.id);
                  const miss = missingNeeds(a);
                  const active = a.id === current.id;
                  const viol = violations.some((v) => v.action === a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => go(a.id)}
                      className={`w-full text-left rounded-xl px-2.5 py-2 mb-0.5 flex items-start gap-2.5 cursor-pointer transition-colors ${
                        active ? 'bg-ds-primary text-white' : 'hover:bg-ds-surface-2 text-ds-fg'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0">
                        {d?.accepted ? (
                          <CheckCircle2 className={`w-4 h-4 ${active ? 'text-white' : viol ? 'text-amber-600' : 'text-emerald-600'}`} />
                        ) : (
                          <FileText className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[14px] font-semibold leading-snug">{a.title}</span>
                        <span className={`block text-[12px] leading-snug ${active ? 'text-ds-on-primary/80' : miss.length && !d?.accepted ? 'text-amber-700' : 'text-slate-500'}`}>
                          {d?.accepted ? (viol ? 'Bajarildi · tartib buzilgan' : 'Bajarildi') : d?.submittedAt ? 'Qaytarildi — tuzating' : miss.length ? `Avval: ${NEED_TEXT[miss[0]]}` : ''}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
          </div>
        </section>

        {/* Hujjat */}
        <div className="space-y-4 min-w-0">
          {curMissing.length > 0 && !docOf(current.id)?.accepted && (
            <div className="rounded-2xl border border-ds-warning/30 bg-ds-warning/10 p-4 flex gap-3">
              <AlertTriangle className="w-5 h-5 text-ds-warning shrink-0 mt-0.5" />
              <div className="text-[15px] leading-relaxed text-ds-warning">
                <b>JPK tartibi:</b> «{current.title}» {curMissing.map((n) => NEED_TEXT[n]).join(' va ')} bajariladi. Hozir yozsangiz, ish jildida protsessual buzilish sifatida qayd etiladi va prokuror ishni qaytaradi.
              </div>
            </div>
          )}
          <section id="uni-doc" className="rounded-2xl border border-ds-border bg-ds-surface overflow-hidden scroll-mt-24">
            <div className="px-4 sm:px-5 py-3 border-b border-ds-border bg-ds-surface-2 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={!prevA}
                onClick={() => prevA && go(prevA.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-ds-border-strong bg-ds-surface hover:bg-ds-surface-2 disabled:opacity-40 disabled:cursor-not-allowed px-3.5 py-2 text-[14px] font-semibold text-ds-fg/85 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> {prevA ? prevA.title : 'Oldingi harakat'}
              </button>
              <span className="text-[13px] font-semibold text-ds-muted">
                {idx + 1} / {actions.length}
              </span>
              <button
                type="button"
                disabled={!nextA}
                onClick={() => nextA && go(nextA.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-ds-primary hover:bg-ds-primary-hover disabled:opacity-40 disabled:cursor-not-allowed px-3.5 py-2 text-[14px] font-semibold text-white cursor-pointer"
              >
                {nextA ? nextA.title : 'Keyingi harakat'} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="px-4 sm:px-5 py-3.5 border-b border-ds-border">
              <div className="text-[13px] font-bold uppercase tracking-wide text-ds-accent">Tergovchi · {current.group}</div>
              <div className="text-[18px] font-bold text-ds-fg">
                {current.docSubtitle} {current.docTitle.toLowerCase()}
              </div>
              <div className="text-[14px] text-ds-muted mt-0.5">{current.brief(card)}</div>
            </div>
            <div className="bg-ds-surface-2 p-3 sm:p-4">
              <DocumentEditor
                key={task.id}
                task={task}
                doc={store.docs[task.id]}
                materials={materials}
                studentName={studentName}
                aiEngine={aiEngine}
                caseSent={false}
                onChangeText={(x) => saveText(task.id, x)}
                onReview={(r) => saveReview(task.id, r)}
                onSubmit={(score, accepted) => {
                  submit(task.id, score, accepted);
                  setVerdict(false);
                }}
                onBack={() => undefined}
                hideBack
                paperMinHeight={460}
                orgOverride={card.org}
                demoDraft={draftFor(card, current)}
                fullSample={current.sample(card)}
              />
            </div>
          </section>

          {/* Ish jildi */}
          <section className="rounded-2xl border border-ds-border bg-ds-surface p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[17px] font-bold text-ds-fg">Ish jildi</div>
                <div className="text-[14px] text-ds-muted">Qabul qilingan hujjatlar bajarilgan tartibida</div>
              </div>
              <button
                type="button"
                onClick={() => setVerdict(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2.5 text-[15px] font-semibold text-slate-950 cursor-pointer"
              >
                <Gavel className="w-4 h-4" /> Ishni prokurorga yuborish
              </button>
            </div>
            {done.length === 0 ? (
              <p className="mt-3 text-[15px] text-ds-muted">Hali hujjat yo‘q. Odatda ish xabarni ro‘yxatga olishdan boshlanadi.</p>
            ) : (
              <ol className="mt-3 space-y-1.5">
                {done.map((d, i) => {
                  const v = violations.filter((x) => x.action === d.id);
                  return (
                    <li key={d.id} className="flex items-start gap-2.5 text-[15px]">
                      <span className={`mt-0.5 w-6 h-6 shrink-0 rounded-full grid place-items-center text-[12px] font-bold ${v.length ? 'bg-ds-warning/15 text-ds-warning' : 'bg-ds-success/15 text-ds-success'}`}>{i + 1}</span>
                      <span>
                        <button type="button" onClick={() => go(d.id)} className="font-semibold text-ds-fg hover:underline cursor-pointer">
                          {ACTION_BY_ID[d.id].title}
                        </button>
                        {v.map((x, k) => (
                          <span key={k} className="block text-[14px] text-ds-warning">⚠ {x.text}</span>
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
            {violations.filter((v) => !done.some((d) => d.id === v.action)).map((v, k) => (
              <p key={k} className="mt-2 text-[14px] text-ds-warning">⚠ {v.text}</p>
            ))}

            {verdict && (
              <div className={`mt-4 rounded-xl border p-4 ${finalOk ? 'border-ds-success/30 bg-ds-success/10' : 'border-ds-danger/30 bg-ds-danger/10'}`}>
                <div className={`text-[16px] font-bold ${finalOk ? 'text-emerald-900' : 'text-rose-900'}`}>
                  {finalOk ? 'Prokuror ayblov xulosasini tasdiqladi — ish sudga yuboriladi' : 'Prokuror ishni qo‘shimcha tergovga qaytardi'}
                </div>
                {!finalOk && (
                  <ul className="mt-2 space-y-1 text-[15px] text-ds-danger">
                    {required.filter((r) => !has(r)).map((r) => (
                      <li key={r}>• Ishda «{ACTION_BY_ID[r].title}» hujjati yo‘q yoki qabul qilinmagan.</li>
                    ))}
                    {violations.map((v, k) => (
                      <li key={`v${k}`}>• {v.text}</li>
                    ))}
                  </ul>
                )}
                {finalOk && <p className="mt-1 text-[15px] text-ds-success">Barcha hujjatlar JPK tartibida tuzilgan, dalillar maqbul. Ayblov JK {card.jk}-moddasi bo‘yicha qo‘llab-quvvatlanadi.</p>}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default UniversalInvestigation;
