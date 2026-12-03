// Hujjat yozish ish stoli va virtual sud uchun kazuslar ro'yxati.
// Yangi kazus qo'shish: shu yerga DocCase obyektini qo'shing.

import { useEffect, useState } from 'react';
import type { PracticeMaterial, PracticeTask } from '../practiceData';
import {
  INVESTIGATION_DRAFTS,
  INVESTIGATION_MATERIALS,
  INVESTIGATION_ORG,
  INVESTIGATION_SAMPLES,
  INVESTIGATION_TASKS,
  PROSECUTOR_DRAFT,
  PROSECUTOR_ORG,
  PROSECUTOR_SAMPLE,
  PROSECUTOR_TASK,
} from '../investigationDocs';
import {
  OGRILIK_DRAFTS,
  OGRILIK_MATERIALS,
  OGRILIK_ORG,
  OGRILIK_PROSECUTOR_DRAFT,
  OGRILIK_PROSECUTOR_ORG,
  OGRILIK_PROSECUTOR_SAMPLE,
  OGRILIK_PROSECUTOR_TASK,
  OGRILIK_SAMPLES,
  OGRILIK_TASKS,
} from './ogrilik';

export type DocCaseId = 'kiber' | 'ogrilik';

export interface CourtScript {
  defendantShort: string; // o'rindiqdagi qisqa ism
  opening: string; // sudyaning ochilish so'zi
  evidence: Array<{ step: number; name: string; short: string; objection: string }>;
  alibi: string; // sudlanuvchining himoya so'zi
  rebuttalStep: number; // shu qadam hujjati qabul qilingan bo'lsa ayblovchi rad etadi
  rebuttal: string;
  noRebuttal: string;
  guilty: string;
}

export interface DocCase {
  id: DocCaseId;
  title: string;
  sub: string;
  org: string;
  prosecutorOrg: string;
  tasks: Record<number, PracticeTask>;
  materials: PracticeMaterial[];
  drafts: Record<number, string>;
  samples: Record<number, string>;
  prosecutorTask: PracticeTask;
  prosecutorDraft: string;
  prosecutorSample: string;
  stepTitles: string[]; // 6 ta qadam nomi
  stepPhases: string[]; // har qadam qaysi JPK bosqichiga tegishli
  /** Xabar (ariza) kelgan sana — JPK 329 tekshiruv muddati shundan hisoblanadi */
  reportDate: string;
  /** Asosiy hujjatdan oldin shu qadamda yoziladigan qo'shimcha tergovchi hujjatlari */
  extra?: Record<number, { task: PracticeTask; draft: string; sample: string }[]>;
  /** Shu qadam hujjatini kim yozadi (standart: tergovchi) */
  stepRole?: Record<number, { label: string; org: string }>;
  court: CourtScript;
}

function swap23<T>(r: Record<number, T>, fixOrder = false): Record<number, T> {
  const o = { ...r, 2: r[3], 3: r[2] };
  if (fixOrder) {
    (o as Record<number, unknown>)[2] = { ...(r[3] as object), order: 2 };
    (o as Record<number, unknown>)[3] = { ...(r[2] as object), order: 3 };
  }
  return o;
}

import { KIBER_JALB_DRAFT, KIBER_JALB_SAMPLE, KIBER_JALB_TASK } from './kiberExtra';

export const DOC_CASES: Record<DocCaseId, DocCase> = {
  kiber: {
    id: 'kiber',
    title: 'Kiberfiribgarlik',
    sub: 'Bank kartasidan 42,5 mln so‘m · JK 168-modda',
    org: INVESTIGATION_ORG,
    prosecutorOrg: PROSECUTOR_ORG,
    // JPK 329: ish qo'zg'atilgunga qadar dalilni «ishga qo'shib» bo'lmaydi — shuning uchun
    // ish qo'zg'atish (2) dalillarni ishga qo'shishdan (3) oldin turadi.
    tasks: swap23(INVESTIGATION_TASKS, true),
    materials: INVESTIGATION_MATERIALS,
    drafts: swap23(INVESTIGATION_DRAFTS),
    samples: swap23(INVESTIGATION_SAMPLES),
    prosecutorTask: PROSECUTOR_TASK,
    prosecutorDraft: PROSECUTOR_DRAFT,
    prosecutorSample: PROSECUTOR_SAMPLE,
    stepTitles: ['Xabarni ro‘yxatga olish', 'Ish qo‘zg‘atish', 'Dalillarni ishga qo‘shish', 'So‘roq', 'Ayblov va ayblov xulosasi', 'Sud: davlat ayblovchisi nutqi'],
    stepPhases: ['Tergovga qadar tekshiruv', 'Ish qo‘zg‘atish', 'Dastlabki tergov', 'Dastlabki tergov', 'Dastlabki tergov → prokuror', 'Sud (prokuror roli)'],
    reportDate: '19.11.2026',
    extra: { 5: [{ task: KIBER_JALB_TASK, draft: KIBER_JALB_DRAFT, sample: KIBER_JALB_SAMPLE }] },
    stepRole: { 6: { label: 'Prokuror (davlat ayblovchisi)', org: 'Chilonzor tumani prokuraturasi · Jinoyat ishi 102-2026/TSH-0418' } },
    court: {
      defendantShort: 'D. Tursunov',
      opening:
        'Sud majlisi ochiq deb e’lon qilinadi. Jinoyat ishi 102-2026/TSH-0418: sudlanuvchi Tursunov Dilshod Alisherovich, JK 168-moddasi 3-qismi.',
      evidence: [
        { step: 1, name: 'Xabarni ro‘yxatga olish raporti', short: 'Raport', objection: 'Xabar qonun tartibida ro‘yxatga olinmagan. Shundan keyingi barcha harakatlarning qonuniy asosi yo‘q.' },
        { step: 2, name: 'Jinoyat ishini qo‘zg‘atish qarori', short: 'Ish qo‘zg‘atish', objection: 'Ish qo‘zg‘atish qarorida asos yoki modda to‘liq ko‘rsatilmagan. Shundan keyingi tergov harakatlari shubha ostida.' },
        { step: 3, name: 'Raqamli dalillarni ishga qo‘shish qarori', short: 'Raqamli dalillar', objection: 'Raqamli dalillar ishga belgilangan tartibda qo‘shilmagan. Bank va billing ma’lumotlari dalil sifatida maqbul emas.' },
        { step: 4, name: 'Gumon qilinuvchini so‘roq qilish bayonnomasi', short: 'So‘roq', objection: 'So‘roq talabga javob bermaydi — himoyaga bo‘lgan huquq yoki tartib buzilgan. Bu ko‘rsatuv dalil bo‘la olmaydi.' },
        { step: 5, name: 'Ayblov xulosasi', short: 'Ayblov xulosasi', objection: 'Ayblov xulosasida dalillar va aybning mazmuni yetarli bayon qilinmagan.' },
      ],
      alibi: 'Men aybsizman. 19-noyabr soat 14:15 da Sergelidagi avtoustaxonada edim, kartamni tanishim so‘rab olgan.',
      rebuttalStep: 3,
      rebuttal:
        'Billing ma’lumotiga ko‘ra, aynan shu vaqtda sudlanuvchining qurilmasi (IMEI 354892104491820) Yunusobodda bo‘lgan. ATM #412 kamerasi uni 14:19 da qayd etgan. Alibi rad etiladi.',
      noRebuttal: 'Ayblovda sudlanuvchining alibisini rad etadigan maqbul dalil yo‘q.',
      guilty: 'Tursunov D.A. JK 168-moddasi 3-qismi bo‘yicha aybli deb topildi. Jabrlanuvchiga yetkazilgan zarar undirilsin.',
    },
  },
  ogrilik: {
    id: 'ogrilik',
    title: 'Xonadondan o‘g‘rilik',
    sub: 'Qulf buzilgan, 25 mln so‘m zarar · JK 169-modda',
    org: OGRILIK_ORG,
    prosecutorOrg: OGRILIK_PROSECUTOR_ORG,
    tasks: OGRILIK_TASKS,
    materials: OGRILIK_MATERIALS,
    drafts: OGRILIK_DRAFTS,
    samples: OGRILIK_SAMPLES,
    prosecutorTask: OGRILIK_PROSECUTOR_TASK,
    prosecutorDraft: OGRILIK_PROSECUTOR_DRAFT,
    prosecutorSample: OGRILIK_PROSECUTOR_SAMPLE,
    stepTitles: ['Arizani ro‘yxatga olish', 'Hodisa joyini ko‘zdan kechirish', 'Ish qo‘zg‘atish', 'Gumon qilinuvchi so‘rog‘i', 'Ekspertiza', 'Ayblov'],
    stepPhases: ['Tergovga qadar tekshiruv', 'Tergovga qadar tekshiruv', 'Ish qo‘zg‘atish', 'Dastlabki tergov', 'Dastlabki tergov', 'Dastlabki tergov'],
    reportDate: '10.11.2026',
    court: {
      defendantShort: 'J. Sobirov',
      opening:
        'Sud majlisi ochiq deb e’lon qilinadi. Jinoyat ishi 31-2026/CH-0587: sudlanuvchi Sobirov Jasur Olimovich, JK 169-moddasi (o‘g‘rilik).',
      evidence: [
        { step: 1, name: 'Arizani ro‘yxatga olish raporti', short: 'Raport', objection: 'Ariza qonun tartibida ro‘yxatga olinmagan. Keyingi harakatlarning qonuniy asosi yo‘q.' },
        { step: 2, name: 'Hodisa joyini ko‘zdan kechirish bayonnomasi', short: 'Hodisa joyi', objection: 'Hodisa joyi xolislarsiz ko‘zdan kechirilgan, qo‘l izlari qadoqlanmagan va muhrlanmagan. Izlar aynan shu xonadondan olingani isbotlanmaydi.' },
        { step: 3, name: 'Jinoyat ishini qo‘zg‘atish qarori', short: 'Ish qo‘zg‘atish', objection: 'Ish qo‘zg‘atish qarorida sabab, asos yoki JK moddasi ko‘rsatilmagan. Shundan keyingi tergov harakatlari shubha ostida.' },
        { step: 4, name: 'Gumon qilinuvchini so‘roq qilish bayonnomasi', short: 'So‘roq', objection: 'So‘roq advokatsiz yoki bosim ostida o‘tkazilgan. Bu ko‘rsatuv dalil bo‘la olmaydi.' },
        { step: 5, name: 'Daktiloskopik ekspertiza tayinlash qarori', short: 'Ekspertiza', objection: 'Ekspertga aniq savollar berilmagan, himoya qaror bilan tanishtirilmagan. Ekspert xulosasi dalil sifatida shubhali.' },
      ],
      alibi: 'Men u xonadonga kirmaganman. Noutbukni bozordan notanish odamdan sotib olganman.',
      rebuttalStep: 2,
      rebuttal:
        'Xolislar ishtirokida hodisa joyidan olinib, muhrlangan qo‘l izlari ekspert xulosasiga ko‘ra Sobirovga tegishli. Noutbukni lombardga o‘zi topshirgan, kamera uni o‘sha kuni podyezdda yozib olgan. «Bozordan olganman» degan gap rad etiladi.',
      noRebuttal: 'Ayblovda sudlanuvchi xonadonga kirganini isbotlaydigan maqbul dalil yo‘q: noutbuk unda bo‘lgani o‘g‘irlaganini anglatmaydi.',
      guilty: 'Sobirov J.O. JK 169-moddasi bo‘yicha aybli deb topildi. Jabrlanuvchiga yetkazilgan 25 000 000 so‘m zarar undirilsin.',
    },
  },
};

const KEY = 'e_poligon_doc_case_v1';
const EVT = 'epoligon-doc-case';

export function getDocCaseId(): DocCaseId {
  try {
    return window.localStorage.getItem(KEY) === 'ogrilik' ? 'ogrilik' : 'kiber';
  } catch {
    return 'kiber';
  }
}

export function setDocCaseId(id: DocCaseId) {
  try {
    window.localStorage.setItem(KEY, id);
  } catch {
    /* e'tiborsiz */
  }
  window.dispatchEvent(new Event(EVT));
}

/** Tanlangan kazus (sahifadagi barcha joylar bir xil kazusni ko'radi) */
export function useDocCase(): DocCase {
  const [id, setId] = useState<DocCaseId>(() => getDocCaseId());
  useEffect(() => {
    const on = () => setId(getDocCaseId());
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  return DOC_CASES[id];
}
