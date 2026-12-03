import React, { useState } from 'react';
import { Trophy, Award, Users, Swords, Crown, ArrowRight } from 'lucide-react';
import { INITIAL_LEADERBOARD } from '../data/caseData';
import { ComputedMetrics, SimulationState } from '../types/simulation';
import { CadetDuelModal } from './CadetDuelModal';
import { VISUAL_ASSETS } from '../assets/visuals';
import { Badge, EmptyState } from './ui';

interface LeaderboardViewProps {
  state: SimulationState;
  metrics: ComputedMetrics;
  onJoinDuel: () => void;
  onRecordDuelVictory?: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  state,
  metrics,
  onJoinDuel,
  onRecordDuelVictory,
}) => {
  const [duelModalOpen, setDuelModalOpen] = useState(false);
  const [duelImgFailed, setDuelImgFailed] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<string>('all');

  // Joriy foydalanuvchi: simulyatsiyada hali harakat bo'lmasa, mezonlar hisoblanmagan — «—» ko'rsatiladi
  const hasActivity = state.timeline.length > 0;
  const currentUserEntry = {
    id: 'current-user',
    name: state.studentName,
    group: state.studentGroup,
    rankTitle: metrics.rankTitle,
    proceduralAccuracy: metrics.proceduralAccuracy,
    deadlineCompliance: metrics.deadlineCompliance,
    evidenceStrength: metrics.evidenceStrength,
    cleanCourtRate: metrics.cleanCourtRate,
    totalScore: metrics.totalScore,
    casesCompleted: state.step6Completed ? 1 : 0,
    isCurrentUser: true,
  };

  const ranked = [...(hasActivity ? [currentUserEntry] : []), ...INITIAL_LEADERBOARD]
    .sort((a, b) => b.totalScore - a.totalScore)
    .map((e, i) => ({ ...e, rank: i + 1 }));
  const groups = [...new Set(INITIAL_LEADERBOARD.map((s) => s.group))].sort();
  const filtered = ranked.filter(
    (e) =>
      (group === 'all' || e.group === group) &&
      (!query.trim() || e.name.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const visible = showAll ? filtered : filtered.filter((e, i) => i < 15 || ('isCurrentUser' in e && e.isCurrentUser));
  const maxScore = Math.max(...ranked.map((e) => e.totalScore));

  const RANK_TONE: Record<string, 'gold' | 'accent' | 'neutral' | 'warning'> = {
    "O'ta muhim ishlar bo'yicha tergovchi": 'gold',
    'Katta tergovchi': 'accent',
    Tergovchi: 'neutral',
    Stajyor: 'warning',
  };

  const Crit: React.FC<{ v: number | null }> = ({ v }) =>
    v === null ? (
      <span className="text-ds-muted">—</span>
    ) : (
      <span className="inline-flex items-center justify-end gap-2 w-full">
        <span className="hidden min-[1700px]:block w-12 h-1.5 rounded-full bg-ds-surface-2 overflow-hidden" aria-hidden>
          <span className="block h-full rounded-full bg-ds-chart-1" style={{ width: `${v}%` }} />
        </span>
        <span className="ds-mono w-7 text-right">{v}</span>
      </span>
    );

  return (
    <div className="space-y-6">
      {/* Sarlavha */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-ds-caption font-semibold uppercase tracking-wider text-ds-accent">HMQA · reyting</div>
          <h1 className="text-ds-h1 font-bold text-ds-fg leading-tight flex flex-wrap items-center gap-3">
            Tinglovchilar reytingi <Badge tone="warning">NAMUNA MA’LUMOT</Badge>
          </h1>
          <p className="text-[14px] text-ds-muted mt-1 max-w-2xl">
            Ro‘yxatdagi {INITIAL_LEADERBOARD.length} ta tinglovchi — namuna. Sizning qatoringiz simulyatsiyadagi haqiqiy harakatlaringizdan hisoblanadi.
          </p>
        </div>
      </div>

      {/* Baholash mezonlari */}
      <section className="ds-card p-5" aria-labelledby="lb-criteria">
        <h2 id="lb-criteria" className="text-[16px] font-bold text-ds-fg mb-3">Baholash mezonlari</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { k: 'Qoida', t: 'Protsessual aniqlik', d: 'Qarorlar jurnalidagi to‘g‘ri, ogohlantirish va buzilishlar nisbati. Har bir buzilish qo‘shimcha ball kamaytiradi.' },
            { k: 'Muddat', t: 'Muddat intizomi', d: 'Simulyatsiyada sarflangan vaqt. 24 soatdan keyin pasayadi, 72 soatlik muddat o‘tsa keskin tushadi.' },
            { k: 'Dalil', t: 'Dalillar kuchi', d: 'Asosiy dalillar, idoralarga so‘rovlar, alibini fosh etish. Aloqasiz dalil ball kamaytiradi.' },
            { k: 'Sud', t: 'Sudda qaytmaslik', d: '40 % qoida, 20 % muddat, 30 % dalil va 10 % etika. Sud qarori natijani cheklaydi.' },
          ].map((c) => (
            <div key={c.k} className="rounded-ds-sm border border-ds-border bg-ds-surface-2/60 p-3">
              <div className="flex items-baseline gap-2">
                <span className="ds-mono text-[12px] font-semibold text-ds-accent">{c.k}</span>
                <span className="text-[14px] font-semibold text-ds-fg">{c.t}</span>
              </div>
              <p className="mt-1 text-[13px] text-ds-muted leading-snug">{c.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px] text-ds-muted">
          <b className="text-ds-fg">Umumiy ball</b> = 50 boshlang‘ich ball + jurnaldagi har bir harakat bali. Daraja: 75 dan — Tergovchi, 105 dan — Katta
          tergovchi, 130 dan — O‘ta muhim ishlar bo‘yicha tergovchi.
        </p>
      </section>

      {/* Mening holatim */}
      {!hasActivity && (
        <div className="ds-card px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[15px] font-semibold text-ds-fg">{state.studentName} · {state.studentGroup}</div>
            <div className="text-[13px] text-ds-muted">Hali natija yo‘q: simulyatsiyada birorta harakat qilinmagan, shuning uchun reytingga qo‘shilmagansiz.</div>
          </div>
          <Badge tone="neutral">Boshlanmagan</Badge>
        </div>
      )}

      {/* Jadval */}
      <section className="ds-card overflow-hidden" aria-labelledby="lb-table">
        <div className="px-5 py-3.5 border-b border-ds-border flex flex-wrap items-center gap-3">
          <h2 id="lb-table" className="text-[16px] font-bold text-ds-fg mr-auto flex items-center gap-2">
            <Trophy className="w-5 h-5 text-ds-gold" /> Reyting jadvali
          </h2>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ism bo‘yicha qidirish"
            aria-label="Tinglovchini ism bo‘yicha qidirish"
            className="h-9 w-[200px] rounded-ds-sm border border-ds-border-strong bg-ds-surface px-3 text-[14px] text-ds-fg focus:outline-none focus:ring-2 focus:ring-ds-accent"
          />
          <div className="ds-tabs" role="group" aria-label="Guruh bo‘yicha saralash">
            {['all', ...groups].map((g) => (
              <button key={g} type="button" className="ds-tab" aria-selected={group === g} onClick={() => setGroup(g)}>
                {g === 'all' ? 'Barchasi' : g}
              </button>
            ))}
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState title="Hech kim topilmadi" text="Qidiruv yoki guruh filtrini o‘zgartiring." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="ds-table min-w-[760px]">
              <thead>
                <tr>
                  <th className="w-14 text-right">O‘rin</th>
                  <th>Tinglovchi</th>
                  <th>Daraja</th>
                  <th className="text-right">Qoida</th>
                  <th className="text-right">Muddat</th>
                  <th className="text-right">Dalil</th>
                  <th className="text-right">Sud</th>
                  <th className="text-right">Ishlar</th>
                  <th className="text-right">Umumiy ball</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((e) => {
                  const me = 'isCurrentUser' in e && e.isCurrentUser;
                  return (
                    <tr key={e.id} className={me ? '[&>td]:bg-ds-gold/10' : undefined} aria-current={me ? 'true' : undefined}>
                      <td className="ds-num text-right">
                        {e.rank <= 3 ? (
                          <span className={`inline-flex w-7 h-7 items-center justify-center rounded-full font-bold ${e.rank === 1 ? 'bg-ds-gold text-ds-on-gold' : 'bg-ds-surface-2 text-ds-fg border border-ds-border-strong'}`}>
                            {e.rank}
                          </span>
                        ) : (
                          e.rank
                        )}
                      </td>
                      <td>
                        <div className="font-semibold text-ds-fg whitespace-nowrap">
                          {e.name}
                          {me && <span className="ml-2 text-[12px] font-semibold text-ds-gold-text">Siz</span>}
                        </div>
                        <div className="text-[12.5px] text-ds-muted">{e.group}</div>
                      </td>
                      <td>
                        <Badge tone={RANK_TONE[e.rankTitle] || 'neutral'} className="!text-[12px] !whitespace-normal !h-auto py-0.5">{e.rankTitle}</Badge>
                      </td>
                      <td className="text-right"><Crit v={e.proceduralAccuracy} /></td>
                      <td className="text-right"><Crit v={e.deadlineCompliance} /></td>
                      <td className="text-right"><Crit v={e.evidenceStrength} /></td>
                      <td className="text-right"><Crit v={e.cleanCourtRate} /></td>
                      <td className="ds-num text-right">{e.casesCompleted}</td>
                      <td className="text-right">
                        <span className="inline-flex items-center justify-end gap-2 w-full">
                          <span className="hidden lg:block w-12 h-2 rounded-full bg-ds-surface-2 overflow-hidden" aria-hidden>
                            <span className="block h-full rounded-full bg-ds-chart-2" style={{ width: `${(e.totalScore / maxScore) * 100}%` }} />
                          </span>
                          <span className="ds-mono font-bold text-ds-fg w-9 text-right">{e.totalScore}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {filtered.length > 15 && (
          <div className="px-5 py-3 border-t border-ds-border text-center">
            <button type="button" onClick={() => setShowAll(!showAll)} className="ds-btn ds-btn--sm ds-btn--ghost">
              {showAll ? 'Faqat birinchi 15 tasini ko‘rsatish' : `Hammasini ko‘rsatish (${filtered.length} ta)`}
            </button>
          </div>
        )}
      </section>

      <details className="group rounded-2xl border border-ds-border bg-ds-surface-2">
        <summary className="cursor-pointer select-none px-5 py-4 text-base font-semibold text-ds-fg flex items-center justify-between">
          <span>Qo‘shimcha: talabalar o‘rtasida bellashuv (duel)</span>
          <span className="text-sm font-normal text-ds-accent group-open:hidden">Ochish ▾</span>
          <span className="text-sm font-normal text-ds-accent hidden group-open:inline">Yopish ▴</span>
        </summary>
        <div className="p-4 pt-0">
      {/* Hero Highlight Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Weekly Duel Card with Editorial Academy Arena Backdrop */}
        <div className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-[#0B1221] text-white border border-slate-800 shadow-lg flex flex-col justify-between min-h-[260px]">
          {!duelImgFailed ? (
            <img
              src={VISUAL_ASSETS.academyDuel}
              alt="Akademiya talabalari o'rtasida tergov dueli zali"
              referrerPolicy="no-referrer"
              onError={() => setDuelImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#0B1221] to-[#1E293B]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1221]/95 via-[#0B1221]/82 to-[#0B1221]/60" />

          <div className="relative z-10 p-6 lg:p-7 flex flex-col justify-between flex-1 gap-6">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                <Swords className="w-3.5 h-3.5" />
                <span>Haftalik Guruhlararo Tergov Dueli</span>
                <span aria-hidden="true" className="text-ds-muted">·</span>
                <span className="font-mono text-slate-300">60 soniya blits</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                «Eng tezkor va aniq tergovchi» chempionati
              </h2>
              <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed max-w-xl">
                HMQA 3-kurs kadetlari o‘rtasida eng qisqa vaqt ichida protsessual xatolarsiz jinoyat ishini sudga oshirish bo‘yicha jonli JPK musobaqasi.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs">
                <div className="text-ds-muted">Joriy ishtirokchilar</div>
                <div className="font-semibold text-white font-mono tabular-nums mt-0.5">
                  48 nafar kadet · 4 ta guruh
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onJoinDuel();
                  setDuelModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B1221] bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{state.duelJoined ? 'Duel arenasiga kirish' : 'Duellarga qo‘shilish'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Multiplayer Preview Card */}
        <div className="lg:col-span-5 surface-card rounded-2xl p-6 lg:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-ds-warning">
              <Users className="w-3.5 h-3.5" />
              <span>Rolli Multiplayer Rejimi</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-ds-muted">3 ishtirokchi</span>
            </div>
            <h2 className="text-xl font-bold text-ds-fg leading-snug">
              Tergovchi – Prokuror – Advokat interaktiv stendi
            </h2>
            <p className="text-xs sm:text-sm text-ds-muted leading-relaxed">
              Bir vaqtning o‘zida 3 nafar talaba bitta kazus ustida hamkorlikda yoki raqobatbardosh rejimda — Tergovchi dalil to‘playdi, Prokuror nazorat qiladi, Advokat e’tiroz bildiradi — ishlash imkoniyati.
            </p>
          </div>

          <div className="pt-4 border-t border-ds-border flex items-center justify-between text-xs text-ds-muted">
            <span>Akademiya lokal tarmog‘i</span>
            <span className="font-semibold text-ds-accent">Navbatdagi relizga tayyor</span>
          </div>
        </div>
      </div>

        </div>
      </details>

      {/* Interactive Cadet Duel Modal */}
      {duelModalOpen && (
        <CadetDuelModal
          state={state}
          metrics={metrics}
          onClose={() => setDuelModalOpen(false)}
          onRecordVictory={() => {
            if (onRecordDuelVictory) {
              onRecordDuelVictory();
            }
          }}
        />
      )}
    </div>
  );
};
