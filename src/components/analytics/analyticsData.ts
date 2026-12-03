// O'qituvchi paneli, reyting va taqdimot uchun hisob-kitoblar.
// Qoida: faqat mavjud ma'lumotdan hisoblanadi; hisoblab bo'lmaydigan qiymat `null` bo'ladi
// va ekranda «—» yoki bo'sh holat sifatida ko'rsatiladi (0 % deb emas).
import { DOC_CASES, type DocCase } from '../../data/cases';
import { INITIAL_LEADERBOARD } from '../../data/caseData';
import type { PracticeStore } from '../practice/practiceStore';
import type { SimulationState, StudentLeaderboardEntry } from '../../types/simulation';

export type StepStatus = 'qabul' | 'qaytarildi' | 'qoralama' | 'yoq';

export interface StepResult {
  step: number;
  title: string;
  phase: string;
  status: StepStatus;
  /** Faqat topshirilgan hujjat uchun */
  score: number | null;
  attempts: number;
}

export function caseStepResults(dc: DocCase, store: PracticeStore): StepResult[] {
  return [1, 2, 3, 4, 5, 6].map((n) => {
    const d = store.docs[dc.tasks[n]?.id];
    const status: StepStatus = d?.submittedAt ? (d.accepted ? 'qabul' : 'qaytarildi') : d?.text?.trim() ? 'qoralama' : 'yoq';
    return {
      step: n,
      title: dc.stepTitles[n - 1],
      phase: dc.stepPhases[n - 1],
      status,
      score: d?.submittedAt && typeof d.score === 'number' ? d.score : null,
      attempts: d?.attempts || 0,
    };
  });
}

export const allCaseResults = (store: PracticeStore) =>
  Object.values(DOC_CASES).map((dc) => ({ dc, steps: caseStepResults(dc, store) }));

/** Har bir hujjatning oxirgi topshirilishi (vaqt bo'yicha). Saqlama faqat oxirgisini eslab qoladi. */
export function submissionsOverTime(store: PracticeStore, titleOf: (id: string) => string | null) {
  return Object.entries(store.docs)
    .filter(([, d]) => d.submittedAt && typeof d.score === 'number')
    .map(([id, d]) => ({ id, title: titleOf(id) || id, at: d.submittedAt as number, score: d.score as number, accepted: Boolean(d.accepted) }))
    .filter((x) => x.title)
    .sort((a, b) => a.at - b.at);
}

/** Simulyatsiya jurnali bosqichlar kesimida (yashil / sariq / qizil qarorlar soni) */
export function timelineByStep(state: SimulationState) {
  return [1, 2, 3, 4, 5, 6].map((step) => {
    const ev = state.timeline.filter((t) => t.step === step);
    return {
      step,
      green: ev.filter((t) => t.status === 'green').length,
      yellow: ev.filter((t) => t.status === 'yellow').length,
      red: ev.filter((t) => t.status === 'red').length,
    };
  });
}

// ---------------------------------------------------------------- NAMUNA guruh statistikasi

const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : null);

export function sampleGroupStats(list: StudentLeaderboardEntry[] = INITIAL_LEADERBOARD) {
  const groups = [...new Set(list.map((s) => s.group))].sort();
  return groups.map((g) => {
    const xs = list.filter((s) => s.group === g);
    return {
      group: g,
      n: xs.length,
      total: avg(xs.map((s) => s.totalScore)),
      accuracy: avg(xs.map((s) => s.proceduralAccuracy)),
      deadline: avg(xs.map((s) => s.deadlineCompliance)),
      evidence: avg(xs.map((s) => s.evidenceStrength)),
      court: avg(xs.map((s) => s.cleanCourtRate)),
    };
  });
}

/** Umumiy ball taqsimoti: 20 ballik oraliqlar */
export function sampleScoreHistogram(list: StudentLeaderboardEntry[] = INITIAL_LEADERBOARD) {
  const min = Math.floor(Math.min(...list.map((s) => s.totalScore)) / 20) * 20;
  const max = Math.ceil((Math.max(...list.map((s) => s.totalScore)) + 1) / 20) * 20;
  const bins: { range: string; from: number; n: number }[] = [];
  for (let a = min; a < max; a += 20) {
    bins.push({ range: `${a}–${a + 19}`, from: a, n: list.filter((s) => s.totalScore >= a && s.totalScore < a + 20).length });
  }
  return bins;
}

export const STATUS_TEXT: Record<StepStatus, string> = {
  qabul: 'Qabul qilindi',
  qaytarildi: 'Qaytarildi',
  qoralama: 'Qoralama',
  yoq: 'Yozilmagan',
};
