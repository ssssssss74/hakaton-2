// 2-kazus: «Bojxona postidagi pora» — har qadamda talaba hujjatni o'zi yozadi.
// O'quv kazusi: ismlar va joylar o'ylab topilgan. Huquqiy tafsilotlarni o'qituvchi tekshiradi.

import type { PracticeMaterial, PracticeTask } from '../practiceData';
import { art, common, every, facts, re, some } from '../../utils/practiceEngine';

export const PORA_ORG = 'Toshkent viloyati IIB Tergov boshqarmasi · Jinoyat ishi 77-2026/TV-0211';
export const PORA_PROSECUTOR_ORG = 'Toshkent viloyati prokuraturasi';

export const PORA_MATERIALS: PracticeMaterial[] = [
  {
    id: 'p1',
    title: 'Tadbirkorning arizasi',
    meta: '03.11.2026, 10:20 · navbatchilik qismi',
    text:
      'Rahimov Sardor Baxtiyorovich (1985-y.t., «Sardor Trans» MChJ rahbari): «“Yangiobod” bojxona postining inspektori Nazarov Akmal Rustamovich yukimni o‘tkazib yuborish uchun 30 000 000 so‘m talab qilmoqda. Pulni 05.11.2026 kuni soat 18:00 da post yonidagi “Navro‘z” kafesida berishimni aytdi. Telefondagi suhbatni yozib olganman.»',
  },
  {
    id: 'p2',
    title: 'Telefon suhbati yozuvi',
    meta: 'Arizachi taqdim etgan, 02.11.2026',
    text:
      'Audiofayl (4 daq. 12 son.): inspektor «o‘ttizta bo‘lsa, yuk ertaga o‘tadi, bo‘lmasa tekshiruvga qo‘yaman» deydi. Fayl flesh-xotirada muhrlangan holda qabul qilindi.',
  },
  {
    id: 'p3',
    title: 'Pul mablag‘lari',
    meta: '05.11.2026, 15:30 · xolislar ishtirokida',
    text:
      '100 000 so‘mlik 300 ta banknota (jami 30 000 000 so‘m). Seriya raqamlari ro‘yxati ilova qilingan (AA 1204451 – AA 1204750). Banknotalarga maxsus lyuminessent kukun surtilgan, namunasi alohida konvertda saqlanmoqda. Xolislar: Qodirova M., Ergashev B.',
  },
  {
    id: 'p4',
    title: 'Ushlash va olib qo‘yish',
    meta: '05.11.2026, 18:07 · «Navro‘z» kafesi',
    text:
      'Inspektor Nazarov A.R. pulni olib, chap ichki cho‘ntagiga solgan. Xolislar va video yozuv ostida 300 ta banknota olib qo‘yildi, seriya raqamlari ro‘yxat bilan mos keldi. UB nurida qo‘llarida kukun izlari ko‘rindi. Qo‘l yuvindisi namunalari olindi.',
  },
  {
    id: 'p5',
    title: 'Gumon qilinuvchi haqida',
    meta: 'Bojxona qo‘mitasi kadrlar bo‘limi',
    text:
      'Nazarov Akmal Rustamovich, 1990-y.t., «Yangiobod» bojxona posti katta inspektori, Toshkent viloyati, Zangiota tumani, Bog‘bon MFY, 14-uyda yashaydi. Ilgari sudlanmagan. Advokat: D. Hamroyev (order № 57).',
  },
];

export const PORA_TASKS: Record<number, PracticeTask> = {
  1: {
    id: 'pora-1-raport',
    role: 'tergovchi',
    order: 1,
    action: 'Arizani ro‘yxatga olish',
    docKind: 'Raport',
    docSubtitle: 'Pora talab qilinayotgani haqidagi arizani ro‘yxatga olish to‘g‘risida',
    docTitle: 'RAPORT',
    legalBasis: 'JPK (jinoyat haqidagi ariza va uni tekshirish)',
    brief:
      'Tadbirkorning arizasi asosida boshliqqa raport yozing: kim, qachon, kimga qarshi, qancha pul talab qilinmoqda, ariza ro‘yxatga olingani va qanday tekshiruv o‘tkazishni taklif qilishingiz.',
    facts: [
      '03.11.2026, 10:20 — Rahimov Sardor Baxtiyorovich (1985-y.t.) arizasi.',
      'Inspektor Nazarov A.R. 30 000 000 so‘m talab qilmoqda.',
      'Telefon suhbati yozuvi bor.',
    ],
    structure: [
      'Kimga: tergov boshqarmasi boshlig‘iga',
      'Sana, joy',
      'Arizachi: F.I.Sh., tug‘ilgan yili',
      'Kimga qarshi, qancha va qachon talab qilinmoqda',
      'Ariza ro‘yxatga olingani',
      'Taklif: tergovga qadar tekshiruv, pulni nazorat ostida topshirish',
      'Imzo',
    ],
    checks: [
      common.date(),
      common.author(),
      { id: 'arizachi', label: 'Arizachi: F.I.Sh. va tug‘ilgan yili', norm: 'Ariza talablari', critical: true, test: every(facts(1, 'Rahimov'), re('1985')) },
      { id: 'kim', label: 'Kimga qarshi: inspektor Nazarov', norm: 'Voqea mazmuni', critical: true, test: facts(1, 'Nazarov') },
      { id: 'summa', label: 'Talab qilingan summa: 30 000 000 so‘m', norm: 'Voqea mazmuni', critical: true, test: facts(1, '30 000 000', '30000000', '30 mln') },
      { id: 'royxat', label: 'Ariza ro‘yxatga olingani', norm: 'JPK: ariza ro‘yxatga olinadi', critical: true, test: re('royxatga ol', 'qayd etil', 'qayd daftar') },
      { id: 'taklif', label: 'Taklif: tergovga qadar tekshiruv', norm: 'Tekshiruv tartibi', test: re('tergovga qadar tekshiruv', 'tekshiruv otkaz') },
      common.signatures(),
    ],
  },
  2: {
    id: 'pora-2-pul',
    role: 'tergovchi',
    order: 2,
    action: 'Pulni ko‘zdan kechirish va belgilash',
    docKind: 'Bayonnoma',
    docSubtitle: 'Pul mablag‘larini ko‘zdan kechirish va belgilash',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK (ko‘zdan kechirish, xolislar ishtiroki)',
    brief:
      'Tadbirkor topshiradigan pulni xolislar ishtirokida ko‘zdan kechirib, seriya raqamlari va maxsus kukun bilan belgilanganini bayonnomaga yozing. Keyin aynan shu pul inspektordan topilishi kerak.',
    facts: ['100 000 so‘mlik 300 ta banknota, jami 30 000 000 so‘m.', 'Seriya: AA 1204451 – AA 1204750.', 'Xolislar: Qodirova M., Ergashev B.'],
    structure: ['Sana, joy, vaqt (boshlandi/tugadi)', 'Ishtirokchilar: tergovchi, xolislar, arizachi', 'Xolislarga huquqlari tushuntirildi', 'Pul: soni, qiymati, seriya raqamlari', 'Belgilash: maxsus kukun, namunasi', 'Bayonnoma o‘qib berildi, imzolar'],
    checks: [
      common.date(),
      common.timeRange(),
      common.author(),
      { id: 'xolis', label: 'Xolislar ishtirok etgani (F.I.Sh.)', norm: 'Xolislar ishtiroki', critical: true, test: every(re('xolis'), facts(1, 'Qodirova', 'Ergashev')) },
      { id: 'pul', label: 'Pul: soni va jami summa', norm: 'Bayonnoma tarkibi', critical: true, test: every(facts(1, '300 ta', '300 dona'), facts(1, '30 000 000', '30000000')) },
      { id: 'seriya', label: 'Seriya raqamlari ko‘rsatilgan', norm: 'Dalilni aniqlash', critical: true, test: re('seriya', 'aa 1204') },
      { id: 'belgi', label: 'Maxsus kukun bilan belgilangani va namunasi', norm: 'Dalilni aniqlash', test: every(re('kukun', 'modda'), re('namuna')) },
      common.readBack(),
      common.signatures(),
    ],
  },
  3: {
    id: 'pora-3-olib',
    role: 'tergovchi',
    order: 3,
    action: 'Pulni olib qo‘yish',
    docKind: 'Bayonnoma',
    docSubtitle: 'Hodisa joyini ko‘zdan kechirish va ashyolarni olib qo‘yish',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK (ko‘zdan kechirish, olib qo‘yish, xolislar, videoyozuv)',
    brief:
      'Inspektor pulni olgandan keyin «Navro‘z» kafesida joyida yozilgan bayonnomani tuzing: kim ishtirok etdi, pul qayerdan topildi, seriya raqamlari mos keldimi, qo‘llardagi kukun izlari va namunalar, video yozuv.',
    facts: ['05.11.2026, 18:07, «Navro‘z» kafesi.', 'Pul chap ichki cho‘ntakdan, 300 ta banknota.', 'Qo‘llarda UB nurida kukun izlari, yuvindi namunalari olindi.'],
    structure: ['Sana, joy, vaqt', 'Ishtirokchilar, xolislar, video', 'Huquqlar tushuntirildi', 'Nima, qayerdan topildi', 'Seriya raqamlari tekshirildi', 'Namunalar olindi, qadoqlandi, muhrlandi', 'Arz va mulohazalar, imzolar'],
    checks: [
      common.date(),
      common.timeRange(),
      common.author(),
      { id: 'joy', label: 'Joy: «Navro‘z» kafesi', norm: 'Bayonnoma tarkibi', test: re('navroz') },
      { id: 'xolis', label: 'Xolislar va video yozuv', norm: 'Xolislar ishtiroki', critical: true, test: every(re('xolis'), re('video')) },
      { id: 'qayerdan', label: 'Pul qayerdan topilgani', norm: 'Dalilning kelib chiqishi', critical: true, test: re('cho‘ntag', 'chontag') },
      { id: 'mos', label: 'Seriya raqamlari ro‘yxat bilan solishtirilgani', norm: 'Dalilni aniqlash', critical: true, test: every(re('seriya'), re('mos', 'solishtir')) },
      { id: 'namuna', label: 'Qo‘l yuvindisi namunalari olingani va muhrlangani', norm: 'Namunalar olish', test: every(re('namuna'), re('muhr', 'qadoq')) },
      { id: 'huquq', label: 'Ushlanganga huquqlari tushuntirilgani', norm: 'Himoya huquqi', critical: true, test: re('huquq') },
      common.signatures(),
    ],
  },
  4: {
    id: 'pora-4-ekspertiza',
    role: 'tergovchi',
    order: 4,
    action: 'Ekspertiza tayinlash',
    docKind: 'Qaror',
    docSubtitle: 'Ekspertiza tayinlash to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK (ekspertiza tayinlash)',
    brief:
      'Kimyoviy (kukun izlari) va fonoskopik (ovoz yozuvi) ekspertiza tayinlash haqida qaror yozing: nima uchun kerak, ekspertga qaysi savollar beriladi, qaysi ashyolar yuboriladi.',
    facts: ['Qo‘l yuvindisi namunalari va kukun namunasi.', 'Telefon suhbati yozuvi (4 daq. 12 son.).', 'Nazarov A.R. ovoz namunasi.'],
    structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM: voqea qisqacha', 'Ekspertiza turi va muassasasi', 'Ekspertga savollar', 'Yuboriladigan ashyolar', 'QAROR QILDIM', 'Imzo'],
    checks: [
      common.date(),
      common.author(),
      common.aniqladim(),
      { id: 'tur', label: 'Ekspertiza turi: kimyoviy va fonoskopik (ovoz)', norm: 'Ekspertiza turi', critical: true, test: every(re('kimyo'), re('fonoskop', 'ovoz')) },
      { id: 'savol', label: 'Ekspertga aniq savollar (kamida 2 ta)', norm: 'Ekspertiza qarori tarkibi', critical: true, test: (d) => (d.norm.match(/\?/g) || []).length >= 2 },
      { id: 'ashyo', label: 'Yuboriladigan ashyolar: namunalar, yozuv', norm: 'Ekspertiza qarori tarkibi', test: every(re('namuna'), re('yozuv', 'audio', 'fayl')) },
      common.qarorQildim(),
      common.signatures(),
    ],
  },
  5: {
    id: 'pora-5-soroq',
    role: 'tergovchi',
    order: 5,
    action: 'Gumon qilinuvchini so‘roq qilish',
    docKind: 'Bayonnoma',
    docSubtitle: 'Gumon qilinuvchini so‘roq qilish',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK (himoyaga bo‘lgan huquq, so‘roq tartibi)',
    brief:
      'Nazarov A.R.ni advokat ishtirokida so‘roq qiling: shaxsi, huquqlari, erkin hikoya va dalillarga tayangan savollar (seriya raqamlari, kukun izlari, suhbat yozuvi). Bosim va ishora qiluvchi savollar bo‘lmasin.',
    facts: ['Advokat: D. Hamroyev (order № 57).', 'Nazarov: «pulni qarz qaytarish uchun oldim» deydi.', 'Seriya raqamlari mos, qo‘llarda kukun izlari.'],
    structure: ['Sana, joy, boshlangan va tugagan vaqt', 'Ishtirokchilar (advokat)', 'Shaxsi', 'Huquqlari tushuntirildi', 'Erkin hikoya', 'Dalilga tayangan savol-javoblar', 'O‘qib berildi, imzolar'],
    checks: [
      common.date(),
      common.timeRange(),
      common.author(),
      { id: 'shaxs', label: 'Shaxsi aniqlangan: F.I.Sh., tug‘ilgan yili, yashash joyi', norm: 'So‘roq tartibi', critical: true, test: every(facts(1, 'Nazarov'), re('1990'), re('yasha')) },
      common.rights('Himoyaga bo‘lgan huquq'),
      { id: 'advokat', label: 'Advokat ishtirok etgani', norm: 'Himoyaga bo‘lgan huquq', critical: true, test: re('advokat', 'himoyachi') },
      { id: 'savol', label: 'Savol-javob shaklida', norm: 'So‘roq tartibi', test: every(re('savol'), re('javob')) },
      { id: 'dalil-savol', label: 'Savollar dalillarga tayangan', norm: 'So‘roq taktikasi', test: facts(1, 'seriya', 'kukun', 'yozuv', '30 000 000') },
      { id: 'bosimsiz', label: 'Bosim yoki qo‘rqitish yo‘q', norm: 'Zo‘rlik va tahdid taqiqlanadi', critical: true, test: (d) => !/tan ol|qamalasan|qamab|aks holda|majbur qil/.test(d.norm) },
      common.readBack(),
      common.signatures(),
    ],
  },
  6: {
    id: 'pora-6-chetlatish',
    role: 'tergovchi',
    order: 6,
    action: 'Lavozimdan chetlatish',
    docKind: 'Qaror',
    docSubtitle: 'Ayblanuvchini lavozimdan vaqtincha chetlatish to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK (protsessual majburlov choralari); JK 210-modda',
    brief:
      'Nazarov A.R. lavozimida qolsa, guvohlarga ta’sir qilishi yoki dalillarni yo‘q qilishi mumkin. Uni hukm chiqqunga qadar lavozimdan vaqtincha chetlatish haqida asoslangan qaror yozing va prokurorga yuborishni ko‘rsating.',
    facts: ['Ayblov: JK 210-modda (pora olish).', 'Nazarov postda bo‘ysunuvchilari bor inspektorlarga rahbarlik qiladi.', 'Guvohlar — post xodimlari.'],
    structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM: ayblov va nima uchun chetlatish zarur', 'QAROR QILDIM: lavozimdan vaqtincha chetlatish', 'Ish joyiga (Bojxona qo‘mitasiga) ijro uchun yuborish', 'Prokurorga xabar berish', 'Imzo'],
    checks: [
      common.date(),
      common.author(),
      common.aniqladim(),
      { id: 'jk', label: 'Ayblov: JK 210-modda (pora olish)', norm: 'JK 210-modda', critical: true, test: art(210) },
      { id: 'asos', label: 'Nima uchun zarur: guvohlarga ta’sir, dalillarni yo‘q qilish xavfi', norm: 'Asoslash', critical: true, test: re('guvoh', 'dalil', 'ta’sir', 'tasir') },
      common.qarorQildim(),
      { id: 'vaqtincha', label: 'Chetlatish vaqtincha — hukm chiqqunga qadar', norm: 'Majburlov chorasi', test: re('vaqtincha', 'hukm chiqqunga', 'ish yakunlanguncha') },
      { id: 'ijro', label: 'Ish joyiga ijro uchun va prokurorga yuborish', norm: 'Ijro va nazorat', critical: true, test: every(re('bojxona'), re('prokuror')) },
      common.signatures(),
    ],
  },
};

export const PORA_DRAFTS: Record<number, string> = {
  1: '2026-yil 3-noyabr. Bir tadbirkor kelib bojxonachi pul so‘rayotganini aytdi. Hozircha yozma ariza olmadim, avval o‘zim postga borib vaziyatni ko‘rib kelaman, keyin kerak bo‘lsa rasmiylashtiramiz. Qolgan tafsilotlar keyinroq aniqlanib, kerak bo‘lsa alohida hujjat bilan qo‘shimcha ravishda rasmiylashtiriladi deb hisoblayman. Hozircha shu yetarli.',
  2: '2026-yil 5-noyabr. Tadbirkor pulni olib keldi, pul joyida. Uni sanab o‘tirmadik, vaqt yo‘q edi. Telefonda suratga olib qo‘ydim, keyin kerak bo‘lsa ko‘rsataman. Qolgan tafsilotlar keyinroq aniqlanib, kerak bo‘lsa alohida hujjat bilan qo‘shimcha ravishda rasmiylashtiriladi deb hisoblayman. Hozircha shu yetarli.',
  3: '2026-yil 5-noyabr. Inspektor pulni olgandan keyin uni ushladik va pulni oldik. Bayonnomani bo‘limga qaytib, ertasi kuni yozamiz, chunki kafeda odam ko‘p edi va xolis topilmadi. Qolgan tafsilotlar keyinroq aniqlanib, kerak bo‘lsa alohida hujjat bilan qo‘shimcha ravishda rasmiylashtiriladi deb hisoblayman. Hozircha shu yetarli.',
  4: '2026-yil 6-noyabr. Ishda ekspertiza kerak bo‘ladi deb hisoblayman. Barcha narsalarni ekspertga yuboramiz, u o‘zi nima kerakligini aniqlaydi va xulosa beradi. Qolgan tafsilotlar keyinroq aniqlanib, kerak bo‘lsa alohida hujjat bilan qo‘shimcha ravishda rasmiylashtiriladi deb hisoblayman. Hozircha shu yetarli.',
  5: '2026-yil 6-noyabr. Nazarov so‘roq qilindi. Advokat kelguncha kutmadik. Unga tan ol, aks holda qamalasan deb tushuntirildi. U pulni qarz deb aytdi. Qolgan tafsilotlar keyinroq aniqlanib, kerak bo‘lsa alohida hujjat bilan qo‘shimcha ravishda rasmiylashtiriladi deb hisoblayman. Hozircha shu yetarli.',
  6: '2026-yil 7-noyabr. Nazarov ishdan olinsin. Uning ishlashi to‘g‘ri emas deb hisoblayman. Bu haqda keyinroq rahbariyatga aytiladi. Qolgan tafsilotlar keyinroq aniqlanib, kerak bo‘lsa alohida hujjat bilan qo‘shimcha ravishda rasmiylashtiriladi deb hisoblayman. Hozircha shu yetarli.',
};

export const PORA_SAMPLES: Record<number, string> = {
  1: `Toshkent viloyati IIB Tergov boshqarmasi boshlig‘iga

R A P O R T

2026-yil 3-noyabr, Toshkent viloyati.

Ma’lum qilamanki, 03.11.2026 soat 10:20 da «Sardor Trans» MChJ rahbari Rahimov Sardor Baxtiyorovich (1985-y.t.) yozma ariza bilan murojaat qildi. Arizaga ko‘ra, «Yangiobod» bojxona posti katta inspektori Nazarov Akmal Rustamovich yukni o‘tkazib yuborish uchun undan 30 000 000 so‘m talab qilmoqda va pulni 05.11.2026 kuni «Navro‘z» kafesida berishni aytgan. Arizachi telefon suhbati yozuvini taqdim etdi.

Ariza jinoyatlar to‘g‘risidagi ariza va xabarlarni qayd etish daftariga 211-raqam bilan ro‘yxatga olindi.

Tergovga qadar tekshiruv o‘tkazishni, pulni xolislar ishtirokida belgilab, nazorat ostida topshirishni tashkil etishni taklif qilaman.

Tergovchi, kapitan Qodirov T.
Imzo: ________`,
  2: `Pul mablag‘larini ko‘zdan kechirish va belgilash
BAYONNOMA

2026-yil 5-noyabr, Toshkent viloyati IIB, 12-xona.
Boshlandi: 15:30. Tugadi: 16:25.

Tergovchi, kapitan Qodirov T., xolislar Qodirova M. va Ergashev B. hamda arizachi Rahimov S.B. ishtirokida pul mablag‘larini ko‘zdan kechirdi. Xolislarga ularning huquq va majburiyatlari tushuntirildi.

Arizachi 100 000 so‘mlik 300 ta banknota, jami 30 000 000 so‘m taqdim etdi. Banknotalarning seriya raqamlari (AA 1204451 – AA 1204750) ro‘yxati ushbu bayonnomaga ilova qilindi.

Barcha banknotalarga maxsus lyuminessent kukun surtildi; kukun namunasi alohida konvertga solinib, muhrlandi. Pul arizachiga topshirildi.

Bayonnoma o‘qib berildi, arz va mulohazalar yo‘q.
Xolislar: ________ ________   Arizachi: ________
Tergovchi, kapitan Qodirov T.: ________ (imzo)`,
  3: `Hodisa joyini ko‘zdan kechirish va ashyolarni olib qo‘yish
BAYONNOMA

2026-yil 5-noyabr, Zangiota tumani, «Navro‘z» kafesi.
Boshlandi: 18:07. Tugadi: 19:15.

Tergovchi, kapitan Qodirov T., xolislar Qodirova M. va Ergashev B. ishtirokida, video yozuv olib borilgan holda ko‘zdan kechirishni o‘tkazdi. Nazarov A.R.ga uning huquqlari, shu jumladan himoyachiga ega bo‘lish huquqi tushuntirildi.

Nazarov A.R. kiygan kurtkaning chap ichki cho‘ntagidan 100 000 so‘mlik 300 ta banknota topildi. Seriya raqamlari 05.11.2026 dagi belgilash bayonnomasiga ilova qilingan ro‘yxat bilan solishtirildi va to‘liq mos keldi.

UB nurida Nazarov A.R.ning ikkala qo‘lida lyuminessent kukun izlari ko‘rindi. Qo‘l yuvindisi namunalari olinib, alohida qadoqlandi va muhrlandi. Pul ham qadoqlanib, muhrlandi.

Nazarov A.R.ning arzi: «Pul qarz qaytarish uchun berilgan».
Bayonnoma o‘qib berildi. Xolislar: ________ ________   Nazarov A.R.: ________
Tergovchi, kapitan Qodirov T.: ________ (imzo)`,
  4: `Ekspertiza tayinlash to‘g‘risida
QAROR

2026-yil 6-noyabr, Toshkent viloyati.

Toshkent viloyati IIB Tergov boshqarmasi tergovchisi, kapitan Qodirov T., jinoyat ishi 77-2026/TV-0211 materiallarini ko‘rib chiqib,

ANIQLADIM:
05.11.2026 da «Yangiobod» bojxona posti inspektori Nazarov A.R. «Navro‘z» kafesida Rahimov S.B.dan 30 000 000 so‘m olgan paytda ushlangan. Uning qo‘llaridan yuvindi namunalari olingan, arizachi esa telefon suhbati yozuvini taqdim etgan.

Ish uchun ahamiyatli holatlarni aniqlash maqsadida,

QAROR QILDIM:
1. Kimyoviy ekspertiza tayinlansin. Ekspertga savollar: Qo‘l yuvindisi namunalarida lyuminessent kukun bormi? U banknotalarga surtilgan kukun namunasi bilan bir xil tarkibdami?
2. Fonoskopik (ovoz) ekspertiza tayinlansin. Ekspertga savollar: Audio yozuvdagi ovoz Nazarov A.R.ning ovoz namunasiga tegishlimi? Yozuvda montaj belgilari bormi?
3. Ekspertga qo‘l yuvindisi namunalari, kukun namunasi, audio yozuv saqlangan muhrlangan flesh-xotira va ovoz namunasi yuborilsin.

Tergovchi, kapitan Qodirov T.
Imzo: ________`,
  5: `Gumon qilinuvchini so‘roq qilish
BAYONNOMA

2026-yil 6-noyabr, Toshkent viloyati IIB, 12-xona.
So‘roq boshlandi: 11:00. So‘roq tamom bo‘ldi: 12:10.

Tergovchi, kapitan Qodirov T., himoyachi — advokat D. Hamroyev (order № 57) ishtirokida gumon qilinuvchini so‘roq qildi.

Shaxsi: Nazarov Akmal Rustamovich, 1990-yil tug‘ilgan, Zangiota tumani, Bog‘bon MFY, 14-uyda yashaydi, «Yangiobod» bojxona posti katta inspektori.

Gumon qilinuvchiga huquqlari tushuntirildi: himoyachiga ega bo‘lish, ko‘rsatuv berishdan bosh tortish, ona tilida ko‘rsatuv berish huquqi. Huquqlarim tushuntirildi: ________ (imzo)

Erkin hikoya: Rahimov menga ilgari olgan qarzini qaytardi, pora so‘ramaganman.

Savol: Sizdan topilgan banknotalarning seriya raqamlari belgilash bayonnomasidagi ro‘yxat bilan to‘liq mos keldi. Buni qanday izohlaysiz?
Javob: Izoh bermayman.

Savol: 02.11.2026 dagi telefon suhbati yozuvida «o‘ttizta bo‘lsa, yuk ertaga o‘tadi» degan so‘zlar bor. Bu sizning ovozingizmi?
Javob: Advokatim bilan maslahatlashib javob beraman.

Bayonnoma o‘qib berildi, arz va mulohazalar yo‘q.
Gumon qilinuvchi: ________   Advokat: ________
Tergovchi, kapitan Qodirov T.: ________ (imzo)`,
  6: `Ayblanuvchini lavozimdan vaqtincha chetlatish to‘g‘risida
QAROR

2026-yil 7-noyabr, Toshkent viloyati.

Toshkent viloyati IIB Tergov boshqarmasi tergovchisi, kapitan Qodirov T., jinoyat ishi 77-2026/TV-0211 materiallarini ko‘rib chiqib,

ANIQLADIM:
Nazarov A.R.ga JK 210-moddasi (pora olish) bo‘yicha ayblov e’lon qilingan. U «Yangiobod» postida rahbarlik lavozimida ishlaydi va ishda guvoh sifatida so‘roq qilinadigan post xodimlari unga bo‘ysunadi. Lavozimida qolsa, guvohlarga ta’sir o‘tkazishi va post hujjatlaridagi dalillarni yo‘q qilishi mumkin.

QAROR QILDIM:
1. Nazarov Akmal Rustamovich hukm chiqqunga qadar egallab turgan lavozimidan vaqtincha chetlatilsin.
2. Qaror ijro uchun O‘zbekiston Respublikasi Bojxona qo‘mitasiga yuborilsin.
3. Qaror haqida 24 soat ichida prokurorga xabar berilsin.

Tergovchi, kapitan Qodirov T.
Imzo: ________`,
};

/** Prokuror nazorati (5-qadamga qo'shimcha): tergovchi hujjatlarini prokuror tekshiradi */
export const PORA_PROSECUTOR_TASK: PracticeTask = {
  id: 'pora-5p-prokuror',
  role: 'prokuror',
  order: 5,
  action: 'Prokuror nazorati',
  docKind: 'Xulosa',
  docSubtitle: 'Pora ishi materiallari bo‘yicha prokuror',
  docTitle: 'XULOSASI',
  legalBasis: '«Prokuratura to‘g‘risida»gi Qonun; JPK (prokuror nazorati)',
  brief:
    'Siz prokurorsiz. Tergovchining bayonnomalarini tekshiring: pul xolislar bilan belgilanganmi, olib qo‘yish joyida va video bilan rasmiylashtirilganmi, so‘roq advokat bilan o‘tganmi. So‘ng qaror yozing: ishni davom ettirishga ruxsat yoki kamchiliklarni bartaraf etish talabi.',
  facts: ['Ayblov: JK 210-modda.', 'Belgilash va olib qo‘yish bayonnomalari, ekspertiza qarori, so‘roq bayonnomasi.'],
  structure: ['Prokuror, sana', 'Nima tekshirildi', 'Dalillar qonuniy olinganmi (xolislar, video, advokat)', 'Kvalifikatsiya', 'Qaror'],
  checks: [
    common.date(),
    common.author('prokuror'),
    { id: 'tekshirildi', label: 'Nima tekshirilgani: bayonnomalar va ish materiallari', norm: 'Prokuror nazorati', critical: true, test: every(re('bayonnoma'), re('organ', 'tekshir', 'korib chiq')) },
    { id: 'qonuniy', label: 'Dalillar qonuniyligi: xolislar, video, advokat', norm: 'Dalilning maqbulligi', critical: true, test: every(re('xolis'), re('advokat', 'himoya')) },
    { id: 'jk', label: 'Kvalifikatsiya: JK 210-modda', norm: 'JK 210-modda', test: art(210) },
    { id: 'qaror', label: 'Aniq qaror: davom ettirish yoki kamchiliklarni bartaraf etish', norm: 'Prokuror nazorati', critical: true, test: some(re('ruxsat', 'tasdiqla', 'sudga'), re('bartaraf', 'qaytar')) },
    common.signatures(),
  ],
};

export const PORA_PROSECUTOR_DRAFT =
  '2026-yil 8-noyabr. Materiallar keldi, ko‘rinishidan hammasi yaxshi. Tergovchi tajribali, shuning uchun alohida tekshirib o‘tirmadim. Ish davom etaversin, savollar bo‘lsa keyin aniqlaymiz. Qolgan tafsilotlar va savollar keyinroq alohida ko‘rib chiqiladi, hozircha qo‘shimcha talab yo‘q.';

export const PORA_PROSECUTOR_SAMPLE = `Pora ishi materiallari bo‘yicha prokuror
XULOSASI

2026-yil 8-noyabr, Toshkent viloyati.

Toshkent viloyati prokurori yordamchisi, adliya maslahatchisi Qodirov T., jinoyat ishi 77-2026/TV-0211 materiallarini, jumladan pulni belgilash, olib qo‘yish va so‘roq bayonnomalarini o‘rganib chiqdi.

Aniqlandi: pul mablag‘lari xolislar ishtirokida ko‘zdan kechirilib, seriya raqamlari qayd etilgan va belgilangan; olib qo‘yish joyida, xolislar va video yozuv ostida rasmiylashtirilgan; gumon qilinuvchi advokat ishtirokida, huquqlari tushuntirilgan holda so‘roq qilingan. Dalillar qonuniy olingan. Harakatlar JK 210-moddasi bilan to‘g‘ri kvalifikatsiya qilingan.

Qaror: tergovni davom ettirishga ruxsat berilsin, ekspertiza xulosalari olingach ish sudga yuborilsin.

Prokuror yordamchisi Qodirov T.
Imzo: ________`;
