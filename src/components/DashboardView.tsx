import React, { useState } from 'react';
import {
  ArrowRight,
  Scale,
  AlertTriangle,
  CheckCircle2,
  Presentation,
  Box,
  ShieldCheck,
  RotateCcw,
  FileSignature,
} from 'lucide-react';
import { STEP_DEFINITIONS, resolveActiveCaseMeta } from '../data/caseData';
import { ComputedMetrics, NavView, SimulationState } from '../types/simulation';
import { VISUAL_ASSETS } from '../assets/visuals';
import { EPoligonLogo } from './EPoligonLogo';
import { useDocCase } from '../data/cases';
import { usePracticeStore } from './practice/practiceStore';

interface DashboardViewProps {
  state: SimulationState;
  metrics: ComputedMetrics;
  onStartInvestigation: (step?: number) => void;
  onNavigate: (view: NavView) => void;
  onActivateCase: (caseId: string, navigateToInvestigation?: boolean) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  metrics,
  onStartInvestigation,
  onNavigate,
  onActivateCase,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [sceneImgFailed, setSceneImgFailed] = useState(false);
  const activeCase = resolveActiveCaseMeta(state.activeCaseId, state.customCases);
  const dc = useDocCase();
  const { store } = usePracticeStore();

  const completedSteps = [
    state.step1Completed,
    state.step2Completed,
    state.step3Completed,
    state.step4Completed,
    state.step5Completed,
    state.step6Completed,
  ].filter(Boolean).length;

  const kpiCards = [
    {
      label: 'Qoidaga to‘g‘ri',
      value: `${metrics.proceduralAccuracy}%`,
      percent: metrics.proceduralAccuracy,
      sub: 'Qonun talabiga mos harakatlar',
      barColor: 'bg-[#1D4ED8]',
      textColor: 'text-[#0F172A]',
    },
    {
      label: 'Vaqtida bajarildi',
      value: `${metrics.deadlineCompliance}%`,
      percent: metrics.deadlineCompliance,
      sub: `Sarflandi: ${state.hoursUsed} / ${state.totalHoursBudget} soat`,
      barColor: metrics.isOverdue ? 'bg-ds-surface-2' : 'bg-[#059669]',
      textColor: metrics.isOverdue ? 'text-[#DC2626]' : 'text-[#0F172A]',
    },
    {
      label: 'Dalillar kuchi',
      value: `${metrics.evidenceStrength}%`,
      percent: metrics.evidenceStrength,
      sub: `Doskada: ${state.pinnedClueIds.length} ta dalil`,
      barColor: 'bg-ds-surface-2',
      textColor: 'text-[#0F172A]',
    },
    {
      label: 'Sudda qaytmaydi',
      value: `${metrics.cleanCourtRate}%`,
      percent: metrics.cleanCourtRate,
      sub: `Odob-axloq: ${state.ethicsIndex}%`,
      barColor: 'bg-[#0F172A]',
      textColor: 'text-[#1D4ED8]',
    },
  ];

  return (
    <div className="space-y-7">
      {/* Salomlashuv va «bento» panel (epoligon.netlify.app uslubi) */}
      {(() => {
        const h = new Date().getHours();
        const hello = h < 5 ? 'Xayrli tun' : h < 11 ? 'Xayrli tong' : h < 17 ? 'Xayrli kun' : h < 22 ? 'Xayrli kech' : 'Xayrli tun';
        const first = state.studentName.replace(/\(.*?\)/g, '').trim().split(/\s+/)[1] || state.studentName.split(' ')[0];
        const ids: string[] = [];
        for (const n of [1, 2, 3, 4, 5, 6]) {
          for (const x of dc.extra?.[n] || []) ids.push(x.task.id);
          if (dc.tasks[n]) ids.push(dc.tasks[n].id);
        }
        ids.push(dc.prosecutorTask.id);
        const accepted = ids.filter((id) => store.docs[id]?.accepted).length;
        const returned = ids.filter((id) => store.docs[id]?.submittedAt && !store.docs[id]?.accepted).length;
        const stepDone = (n: number) => Boolean(dc.tasks[n] && store.docs[dc.tasks[n].id]?.accepted);
        const doneSteps = [1, 2, 3, 4, 5, 6].filter(stepDone).length;
        const current = [1, 2, 3, 4, 5, 6].find((n) => !stepDone(n)) || 6;
        const jk = (dc.sub.match(/JK\s*\d+/) || ['JK'])[0];
        const caseNo = (dc.org.split('·')[1] || '').replace('Jinoyat ishi', '').trim();
        return (
          <>
            <section className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-3xl sm:text-[34px] font-bold tracking-tight text-ds-fg">
                  {hello}, {first}
                </h1>
                <p className="mt-1 text-[15px] text-ds-muted">Haqiqiy ishni xavfsiz poligonda yuriting: bitta jinoyat ishi — xabardan sud hukmigacha.</p>
              </div>
              <div className="inline-flex items-center gap-2 text-[14px] font-medium text-ds-success">
                <CheckCircle2 className="w-4 h-4" /> Har bir xato JPK moddasi bilan ko‘rsatiladi
              </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] xl:grid-cols-[1fr_1.25fr_0.85fr] gap-5">
              {/* Ish yo'li */}
              <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1E40AF] text-white p-6 shadow-xl shadow-blue-600/25">
                <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full border border-white/20" />
                <div className="relative flex items-center justify-between text-[14px] font-semibold">
                  <span>Ish yo‘li</span>
                  <span className="text-white/80">№ {caseNo}</span>
                </div>
                <div className="relative mt-5 flex items-end gap-2">
                  <span className="text-[64px] leading-none font-extrabold tracking-tight">{metrics.totalScore}</span>
                  <span className="mb-2 text-[16px] text-white/85">ball</span>
                </div>
                <div className="relative mt-3 text-[16px] font-bold">{jk}-modda — {dc.title}</div>
                <div className="relative text-[14px] text-white/80">{doneSteps === 0 ? 'Hali boshlanmagan' : doneSteps === 6 ? 'Ish sudga yetdi' : `${current}-qadamda: ${dc.stepTitles[current - 1]}`}</div>
                <div className="relative mt-5 grid grid-cols-3 gap-2.5">
                  {[
                    { v: `${doneSteps}/6`, l: 'qadam', I: CheckCircle2 },
                    { v: `${accepted}/${ids.length}`, l: 'hujjat', I: FileSignature },
                    { v: `${returned}`, l: 'qaytarilgan', I: AlertTriangle },
                  ].map(({ v, l, I }) => (
                    <div key={l} className="rounded-2xl bg-white/15 backdrop-blur-sm py-3 text-center">
                      <I className="w-4 h-4 mx-auto text-white/85" />
                      <div className="mt-1 text-[18px] font-bold">{v}</div>
                      <div className="text-[12px] text-white/80">{l}</div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('investigation')}
                  className="relative mt-5 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-[#1D4ED8] font-semibold py-3 text-[15px] hover:bg-blue-50 cursor-pointer"
                >
                  {doneSteps === 0 ? 'Tergovni boshlash' : 'Tergovni davom ettirish'} <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Ish bosqichlari */}
              <div className="rounded-[28px] bg-ds-surface p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_28px_rgba(15,23,42,0.06)]">
                <div className="flex items-center justify-between">
                  <h2 className="text-[17px] font-bold text-ds-fg">Ish bosqichlari</h2>
                  <span className="text-[13px] text-ds-muted">{doneSteps} / 6 yakunlandi</span>
                </div>
                <ol className="mt-4 space-y-1.5">
                  {dc.stepTitles.map((t, i) => {
                    const n = i + 1;
                    const done = stepDone(n);
                    const now = n === current && !done;
                    return (
                      <li key={n}>
                        <button
                          type="button"
                          onClick={() => onStartInvestigation(n)}
                          className={`w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left cursor-pointer transition-colors ${
                            now ? 'bg-ds-primary text-white shadow-md shadow-blue-600/25' : 'hover:bg-ds-surface-2 text-ds-fg'
                          }`}
                        >
                          <span className={`w-7 h-7 shrink-0 rounded-full grid place-items-center text-[13px] font-bold ${now ? 'bg-white/20' : done ? 'bg-green-100 text-green-700' : 'bg-ds-surface-2 text-ds-muted'}`}>
                            {done ? '✓' : n}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-[14px] font-semibold truncate">{t}</span>
                            <span className={`block text-[12px] truncate ${now ? 'text-white/80' : 'text-ds-muted'}`}>{dc.stepPhases[i]}</span>
                          </span>
                          {now && <span className="text-[12px] font-semibold rounded-full bg-white/20 px-2.5 py-0.5">hozir</span>}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Voqea joyi */}
              <div className="relative overflow-hidden rounded-[28px] min-h-[300px] lg:col-span-2 xl:col-span-1 bg-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_28px_rgba(15,23,42,0.06)]">
                {!sceneImgFailed ? (
                  <img src={VISUAL_ASSETS.crimeSceneLab} alt="Voqea joyi" referrerPolicy="no-referrer" onError={() => setSceneImgFailed(true)} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-300" />
                )}
                <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/90 backdrop-blur p-4">
                  <div className="text-[12px] text-slate-500">Kazus</div>
                  <div className="text-[15px] font-bold text-slate-900">{dc.title}</div>
                  <div className="text-[13px] text-slate-600">{dc.sub}</div>
                  <button type="button" onClick={() => onNavigate('universal')} className="mt-2 text-[13px] font-semibold text-[#2563EB] hover:underline cursor-pointer">
                    Boshqa jinoyat turini tanlash →
                  </button>
                </div>
              </div>
            </section>
          </>
        );
      })()}

      {/* Uchta asosiy yo'l: kirgan odam darhol nima qilishni ko'radi */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-ds-fg">Nimadan boshlaysiz?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              n: '1',
              title: 'Sudgacha ish yuritish',
              text: 'Bitta jinoyat ishini xabar kelgandan sudga qadar yuritasiz. Har qadamda hujjatni o‘zingiz yozasiz — xato qilsangiz, sud uni ko‘rsatadi.',
              btn: completedSteps === 0 ? 'Tergovni boshlash' : `${state.currentStep}-qadamdan davom etish`,
              img: VISUAL_ASSETS.dispatch102,
              go: () => onStartInvestigation(state.currentStep),
              accent: 'bg-ds-primary hover:bg-ds-primary-hover text-white',
            },
            {
              n: '2',
              title: 'Virtual amaliyot',
              text: 'Prokuror yordamchisi yoki tergovchi sifatida haqiqiy hujjatlarni o‘zingiz yozasiz. Dastur kamchilikni ko‘rsatadi.',
              btn: 'Amaliyotni boshlash',
              img: VISUAL_ASSETS.prosecutorDesk,
              go: () => onNavigate('practice'),
              accent: 'bg-amber-500 hover:bg-amber-600 text-slate-950',
            },
            {
              n: '3',
              title: '3D hodisa joyi',
              text: 'Hodisa joyini kompyuterda aylanib chiqasiz va dalillarni o‘zingiz topasiz.',
              btn: '3D joyga kirish',
              img: VISUAL_ASSETS.crimeSceneLab,
              go: () => onNavigate('crime_scene_3d'),
              accent: 'bg-slate-900 hover:bg-slate-800 text-white',
              only: ['tergovchi'],
            },
            {
              n: '3',
              title: 'Adabiyotlar',
              text: 'Darsliklar, JPK sharhlari va protsessual hujjat namunalari — hujjat yozishda tayanch.',
              btn: 'Kutubxonani ochish',
              img: VISUAL_ASSETS.courtroomGavel,
              go: () => onNavigate('library'),
              accent: 'bg-slate-900 hover:bg-slate-800 text-white',
              only: ['prokuror'],
            },
            {
              n: '3',
              title: 'O‘qituvchi paneli',
              text: 'Har bir talabaning qaysi qadamda xato qilganini ko‘rasiz va yangi vazifa berasiz.',
              btn: 'Panelni ochish',
              img: VISUAL_ASSETS.academyDuel,
              go: () => onNavigate('analytics'),
              accent: 'bg-slate-900 hover:bg-slate-800 text-white',
              only: ['oqituvchi', 'admin', 'none'],
            },
          ]
            .filter((c) => {
              const only = (c as { only?: string[] }).only;
              if (!only) return true;
              let r = 'none';
              try {
                r = window.localStorage.getItem('e_poligon_role_v1') || 'none';
              } catch {
                /* e'tiborsiz */
              }
              return only.includes(r);
            })
            .map((c) => (
            <button
              key={c.n}
              type="button"
              onClick={c.go}
              className="group text-left rounded-2xl overflow-hidden bg-ds-surface border border-ds-border shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col"
            >
              <div className="relative h-36 overflow-hidden bg-slate-800">
                <img src={c.img} alt="" className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500" />
                <span className="absolute top-3 left-3 w-9 h-9 rounded-full bg-ds-surface text-ds-fg font-bold text-lg flex items-center justify-center shadow">{c.n}</span>
              </div>
              <div className="p-5 flex flex-col gap-3 flex-1">
                <div className="text-lg font-bold text-ds-fg">{c.title}</div>
                <p className="text-[15px] leading-relaxed text-ds-muted flex-1">{c.text}</p>
                <span className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-[15px] ${c.accent}`}>
                  {c.btn} <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Qolgan tafsilotlar yig'ilgan */}
      <details className="group rounded-2xl border border-ds-border bg-ds-surface-2">
        <summary className="cursor-pointer select-none px-5 py-4 text-base font-semibold text-ds-fg flex items-center justify-between">
          <span>Batafsil: joriy ish, ko‘rsatkichlar va boshqa kazuslar</span>
          <span className="text-sm font-normal text-ds-accent group-open:hidden">Ochish ▾</span>
          <span className="text-sm font-normal text-ds-accent hidden group-open:inline">Yopish ▴</span>
        </summary>
        <div className="space-y-7 p-4 pt-0">
      {/* Virtual amaliyot: prokuror yordamchisi → tergovchi */}
      <section className="relative rounded-2xl overflow-hidden border border-[#1C4742] bg-[#0B2021] text-white shadow-md">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_right,rgba(245,158,11,0.16),transparent_55%)]" />
        <div className="relative z-10 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-300">
              <FileSignature className="w-4 h-4" /> YANGI · VIRTUAL AMALIYOT
            </div>
            <h2 className="text-lg sm:text-xl font-bold leading-snug">
              Prokuror yordamchisi ish qo‘zg‘atadi — tergovchi 16 ta tergov harakatini hujjat bilan o‘tkazadi
            </h2>
            <p className="text-[13px] text-ds-on-primary/80 leading-relaxed">
              Protest, taqdimnoma, ogohlantiruv, sudga ariza, ish qo‘zg‘atish qarori, so‘ng JPKdagi har bir tergov harakati
              uchun bayonnoma va qarorlar — talaba ularni o‘zi yozadi, tizim rekvizitlarni tekshiradi, AI nazoratchi izoh beradi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-[#1F1300] bg-amber-500 hover:bg-amber-400 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Amaliyotni boshlash <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4-Column Executive KPI Strip with Visual Meters */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <div key={kpi.label} className="surface-card rounded-xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-ds-muted">{kpi.label}</span>
              <span className={`text-xl font-bold font-mono tabular-nums ${kpi.textColor}`}>
                {kpi.value}
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="h-1.5 w-full bg-ds-surface-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${kpi.barColor}`}
                  style={{ width: `${Math.max(4, Math.min(100, kpi.percent))}%` }}
                />
              </div>
              <div className="text-xs text-ds-muted font-mono tabular-nums">
                {kpi.sub}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Active 102 Dispatch Dossier + 3D Forensic Room Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Active 102 Dispatch Card */}
        <section className="lg:col-span-8 surface-card rounded-2xl p-6 lg:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-ds-border">
              <div className="flex flex-wrap items-center gap-2 text-xs text-ds-muted font-mono tabular-nums">
                <span className="font-semibold text-ds-danger">Shoshilinch 102 xabari</span>
                <span aria-hidden="true">·</span>
                <span>Ish: {activeCase.caseNumber}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeCase.receivedDate}, {activeCase.receivedTime}
                </span>
              </div>
              <div className="text-xs font-medium text-ds-muted">
                {activeCase.district}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-xl font-bold text-ds-fg leading-snug">
                {activeCase.title}
              </h2>
              <p className="text-sm text-ds-fg/85 leading-relaxed">
                {activeCase.summary102}
              </p>
              <div className="bg-ds-surface-2 border border-ds-border/80 rounded-xl p-4">
                <div className="text-xs font-semibold text-ds-muted">
                  Jabrlanuvchi / murojaat qiluvchining 102 operatoriga bergan dastlabki bayonoti
                </div>
                <p className="mt-1.5 text-sm text-ds-fg italic leading-relaxed">
                  {activeCase.victimStatement}
                </p>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-ds-border text-xs">
            <div>
              <dt className="text-ds-muted">Jabrlanuvchi</dt>
              <dd className="mt-1 font-semibold text-ds-fg">{activeCase.victimName}</dd>
            </div>
            <div>
              <dt className="text-ds-muted">Zarar / Ob’ekt</dt>
              <dd className="mt-1 font-mono font-semibold text-ds-danger tabular-nums">
                {activeCase.damageAmount}
              </dd>
            </div>
            <div>
              <dt className="text-ds-muted">Dastlabki toifa</dt>
              <dd className="mt-1 font-semibold text-ds-fg">{activeCase.shortCategory}</dd>
            </div>
            <div>
              <dt className="text-ds-muted">Protsessual holat</dt>
              <dd className="mt-1 font-semibold text-ds-link font-mono tabular-nums">
                {completedSteps} / 6 bosqich
              </dd>
            </div>
          </dl>
        </section>

        {/* Right: 3D Crime Scene Visual Spotlight */}
        <section className="lg:col-span-4 relative rounded-2xl overflow-hidden bg-[#0B1221] text-white border border-slate-800 flex flex-col justify-end min-h-[300px] shadow-md group">
          {!sceneImgFailed ? (
            <img
              src={VISUAL_ASSETS.crimeSceneLab}
              alt="3D hodisa joyi kriminalistika stoli va dalil raqamlari"
              referrerPolicy="no-referrer"
              onError={() => setSceneImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950/60" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1221] via-[#0B1221]/75 to-transparent" />

          <div className="relative z-10 p-6 space-y-3">
            <div className="text-xs font-mono text-amber-300">
              Interaktiv WebGL · 5 ta sud ekspertizasi
            </div>
            <h3 className="text-lg font-bold text-white leading-snug">
              3D Hodisa joyini ko‘zdan kechirish
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              W, A, S, D tugmalari bilan xona bo‘ylab erkin yuring, <span className="font-mono text-amber-200">3D xona</span> muhitida 5 ta dalilni fonar bilan tekshiring va rasmiy ekspertiza xulosasini oching.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('crime_scene_3d')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B1221] bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
            >
              <Box className="w-4 h-4 shrink-0" />
              <span>3D Xonaga kirish</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </section>
      </div>

      {/* 6-Step Investigation Route Map & Academy Case Bank */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-ds-border">
            <div>
              <h3 className="text-base font-bold text-ds-fg">
                Tergov bosqichlari xaritasi (102 dan Sudgacha)
              </h3>
              <p className="text-xs text-ds-muted mt-0.5">
                Hamma 6 qadam ochiq
              </p>
            </div>
            <span className="text-xs font-mono font-semibold tabular-nums text-ds-link">
              {completedSteps} / 6 bajarildi
            </span>
          </div>
          <div className="divide-y divide-ds-border">
            {STEP_DEFINITIONS.map((step) => {
              const isCompleted =
                (step.id === 1 && state.step1Completed) ||
                (step.id === 2 && state.step2Completed) ||
                (step.id === 3 && state.step3Completed) ||
                (step.id === 4 && state.step4Completed) ||
                (step.id === 5 && state.step5Completed) ||
                (step.id === 6 && state.step6Completed);
              const isCurrent = step.id === state.currentStep;

              return (
                <div
                  key={step.id}
                  className="py-3 flex items-center justify-between gap-4 hover:bg-slate-50/70 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 transition-colors ${
                        isCompleted
                          ? 'bg-ds-success/10 text-ds-success border border-ds-success/30'
                          : isCurrent
                            ? 'bg-ds-primary text-white'
                            : 'bg-ds-surface-2 text-ds-fg/85 border border-ds-border'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step.id}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-ds-fg truncate">
                        {step.fullTitle}
                      </div>
                      <div className="text-xs text-ds-muted">
                        {isCompleted
                          ? 'Yakunlangan'
                          : isCurrent
                            ? 'Joriy faol bosqich'
                            : 'Kirish uchun ochiq'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartInvestigation(step.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg text-ds-link hover:bg-blue-50 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <span>{isCompleted ? 'Ko‘rish' : 'Kirish'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 surface-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-ds-border">
              <div>
                <h3 className="text-base font-bold text-ds-fg">
                  Akademiya kazuslar banki
                </h3>
                <p className="text-xs text-ds-muted mt-0.5">
                  O‘quv mashg‘ulotlari uchun tasdiqlangan ishlar
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="text-xs font-semibold text-ds-link hover:underline whitespace-nowrap cursor-pointer"
              >
                + Yangi kazus
              </button>
            </div>

            <div className="divide-y divide-ds-border">
              {state.customCases.map((c) => {
                const isSelectedCase = activeCase.id === c.id;
                return (
                  <div key={c.id} className="py-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-ds-muted font-mono tabular-nums">
                      <span className="font-semibold text-ds-link">{c.caseNumber}</span>
                      <span>{c.difficulty}</span>
                    </div>
                    <div className="text-sm font-semibold text-ds-fg leading-snug">
                      {c.title}
                    </div>
                    <div className="text-xs text-ds-muted line-clamp-2 leading-relaxed">
                      {c.summary102}
                    </div>
                    <div className="pt-1 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-ds-muted truncate">
                        {c.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => onActivateCase(c.id, true)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelectedCase
                            ? 'bg-ds-success/10 text-ds-success border border-ds-success/30 hover:bg-ds-success/10'
                            : 'bg-blue-50 text-ds-link hover:bg-[#1D4ED8] hover:text-white'
                        }`}
                      >
                        <span>{isSelectedCase ? 'Faol — davom etish →' : 'Tergovga olish →'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-ds-border flex items-center justify-between text-xs text-ds-muted">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Scale className="w-4 h-4 text-ds-link" />
              <span>Xato narxi tizimi faol</span>
            </span>
            {metrics.redViolationsCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-ds-danger">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{metrics.redViolationsCount} ta qizil xato</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-semibold text-ds-success">
                <ShieldCheck className="w-4 h-4" />
                <span>Buzilishlar yo‘q</span>
              </span>
            )}
          </div>
        </section>
      </div>
        </div>
      </details>
    </div>
  );
};
