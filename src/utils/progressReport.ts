// O'qituvchi paneli uchun HAQIQIY natijalar: talaba shu brauzerda yozgan hujjatlardan yig'iladi.
// (Bir nechta talaba ma'lumoti uchun server kerak bo'ladi — hozircha joriy foydalanuvchi.)

import { PRACTICE_TASKS, type PracticeTask } from '../data/practiceData';
import { DOC_CASES } from '../data/cases';
import { runChecks } from './practiceEngine';

const STORE_KEY = 'e_poligon_amaliyot_v1';

export type ProgressArea = 'Virtual amaliyot' | 'Ish: kiberfiribgarlik' | 'Ish: o‘g‘rilik';

export interface ProgressDoc {
  taskId: string;
  title: string;
  area: ProgressArea;
  role: 'prokuror' | 'tergovchi';
  status: 'qoralama' | 'qabul' | 'qaytarildi';
  score: number; // 0-100 (topshirilmagan bo'lsa joriy matn bo'yicha)
  attempts: number;
  updatedAt: number;
  missing: string[]; // bajarilmagan rekvizitlar
  missingCritical: string[];
}

export interface ProgressReport {
  docs: ProgressDoc[];
  totals: { written: number; submitted: number; accepted: number; returned: number; avgScore: number };
  byArea: Record<ProgressArea, { written: number; accepted: number }>;
  /** Eng ko'p uchragan kamchiliklar (barcha hujjatlar bo'yicha) */
  topMistakes: Array<{ label: string; count: number; critical: boolean }>;
  /** Bo'sh bo'lsa — talaba hali hech narsa yozmagan */
  isEmpty: boolean;
}

interface Entry {
  task: PracticeTask;
  area: ProgressArea;
}

function registry(): Map<string, Entry> {
  const m = new Map<string, Entry>();
  PRACTICE_TASKS.forEach((task) => m.set(task.id, { task, area: 'Virtual amaliyot' }));
  for (const c of Object.values(DOC_CASES)) {
    const area: ProgressArea = c.id === 'ogrilik' ? 'Ish: o‘g‘rilik' : 'Ish: kiberfiribgarlik';
    Object.values(c.tasks).forEach((task) => m.set(task.id, { task, area }));
    m.set(c.prosecutorTask.id, { task: c.prosecutorTask, area });
  }
  return m;
}

export function buildProgressReport(): ProgressReport {
  let raw: { docs?: Record<string, { text?: string; updatedAt?: number; submittedAt?: number; score?: number; accepted?: boolean; attempts?: number }> } = {};
  try {
    raw = JSON.parse(window.localStorage.getItem(STORE_KEY) || '{}');
  } catch {
    raw = {};
  }
  const reg = registry();
  const docs: ProgressDoc[] = [];
  const mistakes = new Map<string, { count: number; critical: boolean }>();

  for (const [id, d] of Object.entries(raw.docs || {})) {
    const entry = reg.get(id);
    if (!entry || !d?.text?.trim()) continue;
    const rep = runChecks(d.text, entry.task.checks);
    const missing = rep.outcomes.filter((o) => !o.passed);
    missing.forEach((o) => {
      const prev = mistakes.get(o.label) || { count: 0, critical: Boolean(o.critical) };
      mistakes.set(o.label, { count: prev.count + 1, critical: prev.critical || Boolean(o.critical) });
    });
    docs.push({
      taskId: id,
      title: `${entry.task.docSubtitle} ${entry.task.docTitle.toLowerCase()}`.trim(),
      area: entry.area,
      role: entry.task.role,
      status: d.submittedAt ? (d.accepted ? 'qabul' : 'qaytarildi') : 'qoralama',
      score: d.submittedAt && typeof d.score === 'number' ? d.score : rep.score,
      attempts: d.attempts || (d.submittedAt ? 1 : 0),
      updatedAt: d.updatedAt || 0,
      missing: missing.map((o) => o.label),
      missingCritical: missing.filter((o) => o.critical).map((o) => o.label),
    });
  }

  docs.sort((a, b) => b.updatedAt - a.updatedAt);
  const submitted = docs.filter((d) => d.status !== 'qoralama');
  const byArea = {
    'Virtual amaliyot': { written: 0, accepted: 0 },
    'Ish: kiberfiribgarlik': { written: 0, accepted: 0 },
    'Ish: o‘g‘rilik': { written: 0, accepted: 0 },
  } as ProgressReport['byArea'];
  docs.forEach((d) => {
    byArea[d.area].written++;
    if (d.status === 'qabul') byArea[d.area].accepted++;
  });

  return {
    docs,
    totals: {
      written: docs.length,
      submitted: submitted.length,
      accepted: docs.filter((d) => d.status === 'qabul').length,
      returned: docs.filter((d) => d.status === 'qaytarildi').length,
      avgScore: submitted.length ? Math.round(submitted.reduce((s, d) => s + d.score, 0) / submitted.length) : 0,
    },
    byArea,
    topMistakes: [...mistakes.entries()]
      .map(([label, v]) => ({ label, ...v }))
      .sort((a, b) => Number(b.critical) - Number(a.critical) || b.count - a.count)
      .slice(0, 8),
    isEmpty: docs.length === 0,
  };
}
