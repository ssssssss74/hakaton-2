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
  PORA_DRAFTS,
  PORA_MATERIALS,
  PORA_ORG,
  PORA_PROSECUTOR_DRAFT,
  PORA_PROSECUTOR_ORG,
  PORA_PROSECUTOR_SAMPLE,
  PORA_PROSECUTOR_TASK,
  PORA_SAMPLES,
  PORA_TASKS,
} from './pora';

export type DocCaseId = 'kiber' | 'pora';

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
  court: CourtScript;
}

export const DOC_CASES: Record<DocCaseId, DocCase> = {
  kiber: {
    id: 'kiber',
    title: 'Kiberfiribgarlik',
    sub: 'Bank kartasidan 42,5 mln so‘m · JK 168-modda',
    org: INVESTIGATION_ORG,
    prosecutorOrg: PROSECUTOR_ORG,
    tasks: INVESTIGATION_TASKS,
    materials: INVESTIGATION_MATERIALS,
    drafts: INVESTIGATION_DRAFTS,
    samples: INVESTIGATION_SAMPLES,
    prosecutorTask: PROSECUTOR_TASK,
    prosecutorDraft: PROSECUTOR_DRAFT,
    prosecutorSample: PROSECUTOR_SAMPLE,
    stepTitles: ['Xabar keldi', 'Dalil yig‘ish', 'Ish ochish', 'So‘roq', 'Prokuror tekshiradi', 'Natija: ish sudda'],
    court: {
      defendantShort: 'D. Tursunov',
      opening:
        'Sud majlisi ochiq deb e’lon qilinadi. Jinoyat ishi 102-2026/TSH-0418: sudlanuvchi Tursunov Dilshod Alisherovich, JK 168-moddasi 3-qismi.',
      evidence: [
        { step: 1, name: 'Xabarni ro‘yxatga olish raporti', short: 'Raport', objection: 'Xabar qonun tartibida ro‘yxatga olinmagan. Shundan keyingi barcha harakatlarning qonuniy asosi yo‘q.' },
        { step: 2, name: 'Raqamli dalillarni ishga qo‘shish qarori', short: 'Raqamli dalillar', objection: 'Raqamli dalillar ishga belgilangan tartibda qo‘shilmagan. Bank va billing ma’lumotlari dalil sifatida maqbul emas.' },
        { step: 3, name: 'Jinoyat ishini qo‘zg‘atish qarori', short: 'Ish qo‘zg‘atish', objection: 'Ish qo‘zg‘atish qarorida asos yoki modda to‘liq ko‘rsatilmagan.' },
        { step: 4, name: 'Gumon qilinuvchini so‘roq qilish bayonnomasi', short: 'So‘roq', objection: 'So‘roq talabga javob bermaydi — himoyaga bo‘lgan huquq yoki tartib buzilgan. Bu ko‘rsatuv dalil bo‘la olmaydi.' },
        { step: 5, name: 'Ayblov xulosasi', short: 'Ayblov xulosasi', objection: 'Ayblov xulosasida dalillar va aybning mazmuni yetarli bayon qilinmagan.' },
      ],
      alibi: 'Men aybsizman. 19-noyabr soat 14:15 da Sergelidagi avtoustaxonada edim, kartamni tanishim so‘rab olgan.',
      rebuttalStep: 2,
      rebuttal:
        'Billing ma’lumotiga ko‘ra, aynan shu vaqtda sudlanuvchining qurilmasi (IMEI 354892104491820) Yunusobodda bo‘lgan. ATM #412 kamerasi uni 14:19 da qayd etgan. Alibi rad etiladi.',
      noRebuttal: 'Ayblovda sudlanuvchining alibisini rad etadigan maqbul dalil yo‘q.',
      guilty: 'Tursunov D.A. JK 168-moddasi 3-qismi bo‘yicha aybli deb topildi. Jabrlanuvchiga yetkazilgan zarar undirilsin.',
    },
  },
  pora: {
    id: 'pora',
    title: 'Bojxona postidagi pora',
    sub: '30 mln so‘m talab qilingan · JK 210-modda',
    org: PORA_ORG,
    prosecutorOrg: PORA_PROSECUTOR_ORG,
    tasks: PORA_TASKS,
    materials: PORA_MATERIALS,
    drafts: PORA_DRAFTS,
    samples: PORA_SAMPLES,
    prosecutorTask: PORA_PROSECUTOR_TASK,
    prosecutorDraft: PORA_PROSECUTOR_DRAFT,
    prosecutorSample: PORA_PROSECUTOR_SAMPLE,
    stepTitles: ['Ariza', 'Pulni belgilash', 'Olib qo‘yish', 'Ekspertiza', 'So‘roq', 'Lavozimdan chetlatish'],
    court: {
      defendantShort: 'A. Nazarov',
      opening:
        'Sud majlisi ochiq deb e’lon qilinadi. Jinoyat ishi 77-2026/TV-0211: sudlanuvchi Nazarov Akmal Rustamovich, JK 210-moddasi (pora olish).',
      evidence: [
        { step: 1, name: 'Arizani ro‘yxatga olish raporti', short: 'Raport', objection: 'Ariza qonun tartibida ro‘yxatga olinmagan. Keyingi barcha harakatlarning qonuniy asosi yo‘q.' },
        { step: 2, name: 'Pulni ko‘zdan kechirish va belgilash bayonnomasi', short: 'Pulni belgilash', objection: 'Pul xolislar ishtirokida belgilanmagan, seriya raqamlari yozilmagan. Topilgan pul aynan arizachiniki ekanini isbotlab bo‘lmaydi.' },
        { step: 3, name: 'Olib qo‘yish bayonnomasi', short: 'Olib qo‘yish', objection: 'Pul joyida, xolislar va video ostida olib qo‘yilmagan. Himoya «pulni keyin qo‘yishgan» deydi.' },
        { step: 4, name: 'Ekspertiza tayinlash qarori', short: 'Ekspertiza', objection: 'Ekspertiza to‘g‘ri tayinlanmagan, ekspertga aniq savollar berilmagan — xulosa dalil bo‘la olmaydi.' },
        { step: 5, name: 'Gumon qilinuvchini so‘roq qilish bayonnomasi', short: 'So‘roq', objection: 'So‘roq advokatsiz yoki bosim ostida o‘tkazilgan. Bu ko‘rsatuv dalil bo‘la olmaydi.' },
      ],
      alibi: 'Men pora olmaganman. Rahimov menga ilgari olgan qarzini qaytardi, xolos.',
      rebuttalStep: 2,
      rebuttal:
        'Topilgan 300 ta banknotaning seriya raqamlari xolislar ishtirokida tuzilgan belgilash bayonnomasidagi ro‘yxat bilan to‘liq mos keldi, qo‘llarida maxsus kukun izlari bor. «Qarz» haqidagi gap rad etiladi.',
      noRebuttal: 'Ayblovda pul aynan arizachi bergan pul ekanini isbotlaydigan maqbul dalil yo‘q.',
      guilty: 'Nazarov A.R. JK 210-moddasi bo‘yicha aybli deb topildi. Pora predmeti davlat daromadiga o‘tkazilsin.',
    },
  },
};

const KEY = 'e_poligon_doc_case_v1';
const EVT = 'epoligon-doc-case';

export function getDocCaseId(): DocCaseId {
  try {
    return window.localStorage.getItem(KEY) === 'pora' ? 'pora' : 'kiber';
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
