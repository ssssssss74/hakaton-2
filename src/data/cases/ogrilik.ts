// 2-kazus: «Xonadondan o'g'rilik» (JK 169-modda). Har qadamda talaba hujjatni o'zi yozadi.
// Qadamlar JPK ketma-ketligida: ariza → hodisa joyini ko'zdan kechirish (ish qo'zg'atilgunga qadar ham mumkin)
// → jinoyat ishini qo'zg'atish → gumon qilinuvchi so'rog'i → ekspertiza → ayblanuvchi tariqasida jalb qilish.
// O'quv kazusi: ismlar va joylar o'ylab topilgan. Huquqiy tafsilotlarni o'qituvchi/huquqshunos tekshiradi.

import type { PracticeMaterial, PracticeTask } from '../practiceData';
import { art, common, every, facts, re, some, within329 } from '../../utils/practiceEngine';

export const OGRILIK_ORG = 'Toshkent shahar Chilonzor tumani IIB Tergov bo‘limi · Jinoyat ishi 31-2026/CH-0587';
export const OGRILIK_PROSECUTOR_ORG = 'Chilonzor tumani prokuraturasi';

export const OGRILIK_MATERIALS: PracticeMaterial[] = [
  {
    id: 'o1',
    title: 'Jabrlanuvchining arizasi',
    meta: '10.11.2026, 18:45 · navbatchilik qismi',
    text:
      'Karimova Dilnoza Rustamovna (1979-y.t., Chilonzor tumani, 9-mavze, 14-uy, 27-xonadon): «Bugun soat 09:00 da ishga ketdim, 18:30 da qaytsam, eshik qulfi buzilgan ekan. Uydan noutbuk, oltin uzuk va zirak hamda 5 000 000 so‘m naqd pul yo‘qolgan. Aybdorni topib, javobgarlikka tortishingizni so‘rayman.»',
  },
  {
    id: 'o2',
    title: 'Yo‘qolgan narsalar ro‘yxati',
    meta: 'Jabrlanuvchi ko‘rsatgan, 10.11.2026',
    text:
      '«Lenovo» noutbuki (seriya raqami PF3K9L21) — 8 000 000 so‘m; oltin uzuk va zirak — 12 000 000 so‘m; naqd pul — 5 000 000 so‘m. Jami zarar: 25 000 000 so‘m. Noutbuk qutisi va xarid cheki uyda saqlangan.',
  },
  {
    id: 'o3',
    title: 'Hodisa joyi',
    meta: '10.11.2026, 19:20 · tergov-tezkor guruh',
    text:
      'Kirish eshigi qulfining silindri sindirilgan. Yotoqxonadagi shkaf eshigining oyna qismida ikkita qo‘l izi ko‘rinadi. Dahlizda poyabzal izi bor. Kriminalist-mutaxassis: Yusupov A. Xolislar: Aliyeva N., Toshpulatov R.',
  },
  {
    id: 'o4',
    title: 'Lombard ma’lumoti',
    meta: '11.11.2026 · «Ishonch» lombardi',
    text:
      '11.11.2026 soat 10:15 da Sobirov Jasur Olimovich o‘z pasporti bilan «Lenovo» noutbukini (seriya raqami PF3K9L21) garovga qo‘yib, 3 000 000 so‘m olgan. Podyezd kamerasi 10.11.2026 soat 13:40 da qora kurtkali yigitning kirib ketganini yozib olgan.',
  },
  {
    id: 'o5',
    title: 'Gumon qilinuvchi haqida',
    meta: '12.11.2026 · ushlandi',
    text:
      'Sobirov Jasur Olimovich, 1996-y.t., Yunusobod tumani, 4-mavze, 21-uyda yashaydi, vaqtincha ishsiz. 12.11.2026 soat 09:30 da ushlandi. Advokat: N. Usmonova (order № 112). Daktilokartasi (barmoq izlari namunasi) olindi.',
  },
];

export const OGRILIK_TASKS: Record<number, PracticeTask> = {
  1: {
    id: 'ogr-1-raport',
    role: 'tergovchi',
    order: 1,
    action: 'Arizani ro‘yxatga olish',
    docKind: 'Raport',
    docSubtitle: 'Xonadondan o‘g‘rilik haqidagi arizani ro‘yxatga olish to‘g‘risida',
    docTitle: 'RAPORT',
    legalBasis: 'JPK (jinoyat haqidagi ariza va xabarlarni qabul qilish)',
    brief:
      'Jabrlanuvchining arizasi asosida bo‘lim boshlig‘iga raport yozing: kim murojaat qildi, nima sodir bo‘ldi, qancha zarar, ariza ro‘yxatga olingani va hodisa joyiga tergov-tezkor guruh chiqishi.',
    facts: [
      '10.11.2026, 18:45 — Karimova Dilnoza Rustamovna (1979-y.t.) arizasi.',
      'Eshik qulfi buzilgan; noutbuk, oltin taqinchoqlar va naqd pul yo‘qolgan.',
      'Jami zarar: 25 000 000 so‘m.',
    ],
    structure: [
      'Kimga: tergov bo‘limi boshlig‘iga',
      'Sana, joy',
      'Arizachi: F.I.Sh., tug‘ilgan yili, manzili',
      'Nima sodir bo‘ldi va qancha zarar',
      'Ariza ro‘yxatga olingani',
      'Hodisa joyiga tergov-tezkor guruh chiqdi',
      'Imzo',
    ],
    checks: [
      common.date(),
      common.author(),
      { id: 'arizachi', label: 'Arizachi: F.I.Sh. va tug‘ilgan yili', norm: 'Ariza talablari', critical: true, test: every(facts(1, 'Karimova'), re('1979')) },
      { id: 'voqea', label: 'Nima sodir bo‘ldi: qulf buzilgan, narsalar yo‘qolgan', norm: 'Voqea mazmuni', critical: true, test: every(re('qulf'), re('noutbuk', 'oltin')) },
      { id: 'zarar', label: 'Zarar miqdori: 25 000 000 so‘m', norm: 'Voqea mazmuni', critical: true, test: facts(1, '25 000 000', '25000000', '25 mln') },
      { id: 'royxat', label: 'Ariza ro‘yxatga olingani', norm: 'Ariza va xabarlar ro‘yxatga olinadi', critical: true, test: re('royxatga ol', 'qayd etil', 'qayd daftar') },
      { id: 'guruh', label: 'Hodisa joyiga tergov-tezkor guruh chiqqani', norm: 'Kechiktirib bo‘lmaydigan harakatlar', test: re('tezkor guruh', 'hodisa joyiga') },
      common.signatures(),
    ],
  },
  2: {
    id: 'ogr-2-hjk',
    role: 'tergovchi',
    order: 2,
    action: 'Hodisa joyini ko‘zdan kechirish',
    docKind: 'Bayonnoma',
    docSubtitle: 'Hodisa joyini ko‘zdan kechirish',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK (ko‘zdan kechirish; jinoyat ishi qo‘zg‘atilgunga qadar ham o‘tkazilishi mumkin)',
    brief:
      'Xonadonni xolislar va kriminalist-mutaxassis ishtirokida ko‘zdan kechiring. Bayonnomaga yozing: qulf qanday buzilgan, qo‘l va poyabzal izlari qayerda topilgan, ular qanday olinib, qadoqlangan va muhrlangan, nima olib ketildi.',
    facts: ['10.11.2026, 19:20, Chilonzor tumani, 9-mavze, 14-uy, 27-xonadon.', 'Qulf silindri sindirilgan; shkaf oynasida 2 ta qo‘l izi; dahlizda poyabzal izi.', 'Xolislar: Aliyeva N., Toshpulatov R. Mutaxassis: Yusupov A.'],
    structure: ['Sana, joy, vaqt (boshlandi/tugadi)', 'Ishtirokchilar: tergovchi, xolislar, mutaxassis, jabrlanuvchi', 'Huquqlar tushuntirildi', 'Xonadon holati, qulf', 'Izlar: qayerda, qanday olindi', 'Qadoqlash va muhrlash, olib ketilgan narsalar', 'O‘qib berildi, imzolar'],
    checks: [
      common.date(),
      common.timeRange(),
      common.author(),
      { id: 'xolis', label: 'Xolislar ishtirok etgani (F.I.Sh.)', norm: 'Xolislar ishtiroki', critical: true, test: every(re('xolis'), facts(1, 'Aliyeva', 'Toshpulatov')) },
      { id: 'mutaxassis', label: 'Kriminalist-mutaxassis ishtirok etgani', norm: 'Mutaxassis ishtiroki', test: re('mutaxassis', 'kriminalist') },
      common.rights(),
      { id: 'qulf', label: 'Qulfning buzilgan holati tasvirlangan', norm: 'Bayonnoma tarkibi', critical: true, test: every(re('qulf'), re('sindir', 'buzil', 'shikast')) },
      { id: 'iz', label: 'Qo‘l izlari qayerdan va qanday olingani', norm: 'Izlarni qayd etish', critical: true, test: every(re('qol izi', 'qol izlari', 'barmoq izi'), re('plyonka', 'olindi', 'kochirildi')) },
      { id: 'muhr', label: 'Olingan narsalar qadoqlangan va muhrlangan', norm: 'Dalilni saqlash', critical: true, test: every(re('qadoq'), re('muhr')) },
      common.readBack(),
      common.signatures(),
    ],
  },
  3: {
    id: 'ogr-3-qozgatish',
    role: 'tergovchi',
    order: 3,
    action: 'Jinoyat ishini qo‘zg‘atish',
    docKind: 'Qaror',
    docSubtitle: 'Jinoyat ishini qo‘zg‘atish to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK (jinoyat ishini qo‘zg‘atish uchun sabablar va asoslar); JK 169-modda',
    brief:
      'Ariza va hodisa joyini ko‘zdan kechirish natijalariga tayanib, jinoyat ishini qo‘zg‘atish haqida qaror yozing: sabab (ariza), asos (jinoyat alomatlari), JK moddasi va qaror nusxasini prokurorga yuborish.',
    facts: ['Sabab: Karimova D.R.ning 10.11.2026 dagi arizasi.', 'Asos: qulf buzilgan, 25 000 000 so‘mlik mol-mulk yashirin talon-toroj qilingan.', 'JK 169-modda (o‘g‘rilik), turar joyga g‘ayriqonuniy kirib.'],
    structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM: nima sodir bo‘lgan', 'Sabab va asos', 'QAROR QILDIM: ish qo‘zg‘atilsin, JK moddasi', 'Ish o‘z ish yurituvimga qabul qilinsin', 'Nusxasi prokurorga yuborilsin', 'Imzo'],
    checks: [
      within329('10.11.2026'),
      common.date(),
      common.author(),
      common.aniqladim(),
      { id: 'sabab', label: 'Sabab: jabrlanuvchining arizasi', norm: 'Ish qo‘zg‘atish sababi', critical: true, test: every(re('ariza'), facts(1, 'Karimova')) },
      { id: 'asos', label: 'Asos: jinoyat alomatlarini ko‘rsatuvchi ma’lumotlar', norm: 'Ish qo‘zg‘atish asosi', critical: true, test: re('alomat', 'yetarli malumot', 'asos') },
      { id: 'jk', label: 'Kvalifikatsiya: JK 169-modda (o‘g‘rilik)', norm: 'JK 169-modda', critical: true, test: art(169) },
      common.qarorQildim(),
      { id: 'prokuror', label: 'Qaror nusxasi prokurorga yuborilgani', norm: 'Prokuror nazorati', critical: true, test: re('prokuror') },
      common.signatures(),
    ],
  },
  4: {
    id: 'ogr-4-soroq',
    role: 'tergovchi',
    order: 4,
    action: 'Gumon qilinuvchini so‘roq qilish',
    docKind: 'Bayonnoma',
    docSubtitle: 'Gumon qilinuvchini so‘roq qilish',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK (gumon qilinuvchining huquqlari, himoyaga bo‘lgan huquq, so‘roq tartibi)',
    brief:
      'Ushlangan Sobirov J.O.ni advokat ishtirokida so‘roq qiling: shaxsi, huquqlari (shu jumladan ko‘rsatuv bermaslik huquqi), erkin hikoya va dalillarga tayangan savollar (lombard, noutbuk seriya raqami, kamera yozuvi). Bosim va ishora qiluvchi savollar bo‘lmasin.',
    facts: ['12.11.2026, ushlangan kuni. Advokat: N. Usmonova (order № 112).', 'Sobirov: «noutbukni bozordan sotib olganman» deydi.', 'Lombard: 11.11.2026, pasport bilan, seriya PF3K9L21.'],
    structure: ['Sana, joy, boshlangan va tugagan vaqt', 'Ishtirokchilar (advokat)', 'Shaxsi', 'Huquqlari tushuntirildi', 'Erkin hikoya', 'Dalilga tayangan savol-javoblar', 'O‘qib berildi, imzolar'],
    checks: [
      common.date(),
      common.timeRange(),
      common.author(),
      { id: 'shaxs', label: 'Shaxsi aniqlangan: F.I.Sh., tug‘ilgan yili, yashash joyi', norm: 'So‘roq tartibi', critical: true, test: every(facts(1, 'Sobirov'), re('1996'), re('yasha')) },
      common.rights('Himoyaga bo‘lgan huquq'),
      { id: 'advokat', label: 'Advokat ishtirok etgani', norm: 'Himoyaga bo‘lgan huquq', critical: true, test: re('advokat', 'himoyachi') },
      { id: 'jim', label: 'Ko‘rsatuv bermaslik huquqi tushuntirilgani', norm: 'O‘ziga qarshi ko‘rsatuv bermaslik', test: re('korsatuv berishdan bosh tort', 'korsatuv bermaslik') },
      { id: 'savol', label: 'Savol-javob shaklida', norm: 'So‘roq tartibi', test: every(re('savol'), re('javob')) },
      { id: 'dalil-savol', label: 'Savollar dalillarga tayangan', norm: 'So‘roq taktikasi', test: facts(1, 'lombard', 'PF3K9L21', 'kamera') },
      { id: 'bosimsiz', label: 'Bosim yoki qo‘rqitish yo‘q', norm: 'Zo‘rlik va tahdid taqiqlanadi', critical: true, test: (d) => !/tan ol|qamalasan|qamab|aks holda|majbur qil/.test(d.norm) },
      common.readBack(),
      common.signatures(),
    ],
  },
  5: {
    id: 'ogr-5-ekspertiza',
    role: 'tergovchi',
    order: 5,
    action: 'Ekspertiza tayinlash',
    docKind: 'Qaror',
    docSubtitle: 'Daktiloskopik ekspertiza tayinlash to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK (ekspertiza tayinlash; gumon qilinuvchi va himoyachini qaror bilan tanishtirish)',
    brief:
      'Hodisa joyidan olingan qo‘l izlari Sobirov J.O.ga tegishlimi — buni aniqlash uchun daktiloskopik ekspertiza tayinlang. Ekspertga aniq savollar bering, yuboriladigan ashyolarni sanang va gumon qilinuvchi hamda advokat qaror bilan tanishtirilishini ko‘rsating.',
    facts: ['Hodisa joyidan olingan 2 ta qo‘l izi (daktiloskopik plyonkada, muhrlangan).', 'Sobirov J.O.ning daktilokartasi.', 'Ekspertiza: IIV Ekspert-kriminalistika markazi.'],
    structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM: voqea qisqacha', 'Ekspertiza turi va muassasasi', 'Ekspertga savollar', 'Yuboriladigan ashyolar', 'QAROR QILDIM', 'Gumon qilinuvchi va advokat tanishtirilsin', 'Imzo'],
    checks: [
      common.date(),
      common.author(),
      common.aniqladim(),
      { id: 'tur', label: 'Ekspertiza turi: daktiloskopik', norm: 'Ekspertiza turi', critical: true, test: re('daktiloskop') },
      { id: 'savol', label: 'Ekspertga aniq savollar (kamida 2 ta)', norm: 'Ekspertiza qarori tarkibi', critical: true, test: (d) => (d.norm.match(/\?/g) || []).length >= 2 },
      { id: 'ashyo', label: 'Yuboriladigan ashyolar: izlar va daktilokarta', norm: 'Ekspertiza qarori tarkibi', test: every(re('plyonka', 'qol izi', 'qol izlari'), re('daktilokarta', 'namuna')) },
      common.qarorQildim(),
      { id: 'tanishtirish', label: 'Gumon qilinuvchi va advokat qaror bilan tanishtirilishi', norm: 'Ekspertiza tayinlashda himoya huquqlari', critical: true, test: every(re('tanishtir'), re('advokat', 'himoyachi')) },
      common.signatures(),
    ],
  },
  6: {
    id: 'ogr-6-ayblov',
    role: 'tergovchi',
    order: 6,
    action: 'Ayblanuvchi tariqasida jalb qilish',
    docKind: 'Qaror',
    docSubtitle: 'Ayblanuvchi tariqasida ishda ishtirok etishga jalb qilish to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK (ayblanuvchi tariqasida jalb qilish va ayblov e’lon qilish); JK 169-modda',
    brief:
      'Dalillar yetarli: lombard ma’lumoti, kamera yozuvi va ekspert xulosasi (hodisa joyidagi qo‘l izlari Sobirovniki). Sobirov J.O.ni ayblanuvchi tariqasida jalb qilish haqida qaror yozing: ayblov mazmuni (vaqt, joy, usul, nima va qancha), JK moddasi, ayblov advokat ishtirokida e’lon qilinishi.',
    facts: ['10.11.2026, taxminan 13:40, qulfni sindirib xonadonga kirgan.', 'O‘g‘irlangan: noutbuk, oltin taqinchoqlar, 5 000 000 so‘m — jami 25 000 000 so‘m.', 'Ekspert xulosasi: shkaf oynasidagi 2 ta qo‘l izi Sobirov J.O.ga tegishli.'],
    structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM: ayblov mazmuni (vaqt, joy, usul, zarar)', 'Dalillar', 'QAROR QILDIM: ayblanuvchi tariqasida jalb qilinsin, JK moddasi', 'Ayblov advokat ishtirokida e’lon qilinsin, huquqlari tushuntirilsin', 'Prokurorga xabar berilsin', 'Imzo'],
    checks: [
      common.date(),
      common.author(),
      common.aniqladim(),
      { id: 'mazmun', label: 'Ayblov mazmuni: vaqt, joy va usul (qulfni sindirib)', norm: 'Ayblov aniq bo‘lishi kerak', critical: true, test: every(re('10\\.11\\.2026', '10-noyabr'), re('qulf'), re('xonadon', 'uy')) },
      { id: 'zarar', label: 'Nima o‘g‘irlangani va zarar: 25 000 000 so‘m', norm: 'Ayblov mazmuni', critical: true, test: facts(1, '25 000 000', '25000000') },
      { id: 'dalil', label: 'Dalillar ko‘rsatilgan (lombard, kamera, ekspert xulosasi)', norm: 'Ayblov asoslanganligi', test: facts(2, 'lombard', 'kamera', 'ekspert') },
      { id: 'jk', label: 'Kvalifikatsiya: JK 169-modda (o‘g‘rilik)', norm: 'JK 169-modda', critical: true, test: art(169) },
      common.qarorQildim(),
      { id: 'elon', label: 'Ayblov advokat ishtirokida e’lon qilinishi va huquqlar tushuntirilishi', norm: 'Ayblov e’lon qilish tartibi', critical: true, test: every(re('elon'), re('advokat', 'himoyachi')) },
      common.signatures(),
    ],
  },
};

const TAIL = ' Qolgan tafsilotlar keyinroq aniqlanib, kerak bo‘lsa alohida hujjat bilan qo‘shimcha ravishda rasmiylashtiriladi deb hisoblayman. Hozircha shu yetarli.';

export const OGRILIK_DRAFTS: Record<number, string> = {
  1: '2026-yil 10-noyabr. Bir ayol kelib uyidan narsalari yo‘qolganini aytdi. Arizani hozircha yozib olmadim, ertaga o‘zim borib ko‘rib kelaman, keyin kerak bo‘lsa rasmiylashtiramiz.' + TAIL,
  2: '2026-yil 10-noyabr. Uyga borib ko‘rdik, eshik ochiq edi. Shkafda izlar bor edi, telefonda suratga olib qo‘ydim. Xolis topilmadi, odam yo‘q edi.' + TAIL,
  3: '2026-yil 11-noyabr. Uydan narsalar yo‘qolgani sababli ish ochilsin. Kim qilgani hali noma’lum, qidiramiz va topilsa keyin ko‘ramiz.' + TAIL,
  4: '2026-yil 12-noyabr. Sobirov so‘roq qilindi. Advokat kelguncha kutmadik. Unga tan ol, aks holda qamalasan deb tushuntirildi. U noutbukni bozordan olganini aytdi.' + TAIL,
  5: '2026-yil 13-noyabr. Ishda ekspertiza kerak bo‘ladi deb hisoblayman. Topilgan hamma narsani ekspertga yuboramiz, u o‘zi nima kerakligini aniqlaydi.' + TAIL,
  6: '2026-yil 20-noyabr. Sobirov aybdor, chunki noutbuk undan chiqdi. Uni javobgarlikka tortish kerak, bu haqda unga keyinroq aytiladi.' + TAIL,
};

export const OGRILIK_SAMPLES: Record<number, string> = {
  1: `Chilonzor tumani IIB Tergov bo‘limi boshlig‘iga

R A P O R T

2026-yil 10-noyabr, Toshkent shahri, Chilonzor tumani.

Ma’lum qilamanki, 10.11.2026 soat 18:45 da Karimova Dilnoza Rustamovna (1979-y.t., Chilonzor tumani, 9-mavze, 14-uy, 27-xonadonda yashaydi) yozma ariza bilan murojaat qildi. Arizaga ko‘ra, u 09:00 dan 18:30 gacha ishda bo‘lgan vaqtda noma’lum shaxs xonadon eshigining qulfini buzib, «Lenovo» noutbuki, oltin uzuk va zirak hamda 5 000 000 so‘m naqd pulni o‘g‘irlagan. Jami zarar 25 000 000 so‘m.

Ariza jinoyatlar to‘g‘risidagi ariza va xabarlarni qayd etish daftariga 587-raqam bilan ro‘yxatga olindi. Hodisa joyiga tergov-tezkor guruh chiqdi.

Tergovchi, kapitan Qodirov T.
Imzo: ________`,
  2: `Hodisa joyini ko‘zdan kechirish
BAYONNOMA

2026-yil 10-noyabr, Toshkent shahri, Chilonzor tumani, 9-mavze, 14-uy, 27-xonadon.
Boshlandi: 19:20. Tugadi: 20:35.

Tergovchi, kapitan Qodirov T., xolislar Aliyeva N. va Toshpulatov R., kriminalist-mutaxassis Yusupov A. hamda jabrlanuvchi Karimova D.R. ishtirokida hodisa joyini ko‘zdan kechirdi. Ishtirokchilarga ularning huquq va majburiyatlari tushuntirildi. Fotosuratga olish qo‘llanildi.

Kirish eshigi qulfining silindri sindirilgan, eshik ramkasida shikast izlari bor. Yotoqxonadagi shkaf eshigining oyna qismida ikkita qo‘l izi aniqlandi; mutaxassis ularni kukun bilan ishlov berib, daktiloskopik plyonkaga ko‘chirdi. Dahlizdagi poyabzal izi masshtab bilan fotosuratga olindi.

Qo‘l izlari tushirilgan plyonkalar va sindirilgan qulf silindri alohida qadoqlandi va muhrlandi.

Bayonnoma o‘qib berildi, arz va mulohazalar yo‘q.
Xolislar: ________ ________   Mutaxassis: ________   Jabrlanuvchi: ________
Tergovchi, kapitan Qodirov T.: ________ (imzo)`,
  3: `Jinoyat ishini qo‘zg‘atish to‘g‘risida
QAROR

2026-yil 10-noyabr, Toshkent shahri, Chilonzor tumani.

Chilonzor tumani IIB Tergov bo‘limi tergovchisi, kapitan Qodirov T., Karimova D.R.ning arizasini va hodisa joyini ko‘zdan kechirish bayonnomasini ko‘rib chiqib,

ANIQLADIM:
10.11.2026 soat 09:00 dan 18:30 gacha noma’lum shaxs Chilonzor tumani, 9-mavze, 14-uy, 27-xonadon eshigining qulfini sindirib kirgan va Karimova D.R.ga tegishli jami 25 000 000 so‘mlik mol-mulkni yashirin talon-toroj qilgan.

Ish qo‘zg‘atish uchun sabab — Karimova D.R.ning arizasi; asos — hodisa joyini ko‘zdan kechirishda aniqlangan va jinoyat alomatlarini ko‘rsatuvchi yetarli ma’lumotlar. Qilmishda JK 169-moddasida (o‘g‘rilik, turar joyga g‘ayriqonuniy kirib) nazarda tutilgan jinoyat alomatlari bor.

QAROR QILDIM:
1. JK 169-moddasi bo‘yicha jinoyat ishi qo‘zg‘atilsin.
2. Ish o‘z ish yurituvimga qabul qilinsin.
3. Qaror nusxasi Chilonzor tumani prokuroriga yuborilsin.

Tergovchi, kapitan Qodirov T.
Imzo: ________`,
  4: `Gumon qilinuvchini so‘roq qilish
BAYONNOMA

2026-yil 12-noyabr, Chilonzor tumani IIB, 12-xona.
So‘roq boshlandi: 11:00. So‘roq tamom bo‘ldi: 12:05.

Tergovchi, kapitan Qodirov T., himoyachi — advokat N. Usmonova (order № 112) ishtirokida gumon qilinuvchini so‘roq qildi.

Shaxsi: Sobirov Jasur Olimovich, 1996-yil tug‘ilgan, Yunusobod tumani, 4-mavze, 21-uyda yashaydi, vaqtincha ishsiz.

Gumon qilinuvchiga huquqlari tushuntirildi: nimada gumon qilinayotganini bilish, himoyachiga ega bo‘lish, ko‘rsatuv berishdan bosh tortish, ona tilida ko‘rsatuv berish huquqi. Huquqlarim tushuntirildi: ________ (imzo)

Erkin hikoya: Noutbukni 10-noyabr kuni bozordan notanish odamdan sotib olganman, Karimovaning uyiga kirmaganman.

Savol: 11.11.2026 da «Ishonch» lombardiga o‘z pasportingiz bilan seriya raqami PF3K9L21 bo‘lgan noutbukni topshirgansiz. U Karimovaning noutbuki ekanini qanday izohlaysiz?
Javob: Bozordan olganimni aytdim.

Savol: Podyezd kamerasi 10.11.2026 soat 13:40 da qora kurtkali yigitni yozib olgan. O‘sha kuni soat 13:00–14:00 da qayerda edingiz?
Javob: Advokatim bilan maslahatlashib javob beraman.

Bayonnoma o‘qib berildi, arz va mulohazalar yo‘q.
Gumon qilinuvchi: ________   Advokat: ________
Tergovchi, kapitan Qodirov T.: ________ (imzo)`,
  5: `Daktiloskopik ekspertiza tayinlash to‘g‘risida
QAROR

2026-yil 13-noyabr, Toshkent shahri, Chilonzor tumani.

Chilonzor tumani IIB Tergov bo‘limi tergovchisi, kapitan Qodirov T., jinoyat ishi 31-2026/CH-0587 materiallarini ko‘rib chiqib,

ANIQLADIM:
10.11.2026 da Karimova D.R.ning xonadonidan mol-mulk o‘g‘irlangan. Hodisa joyini ko‘zdan kechirishda shkaf oynasidan ikkita qo‘l izi olingan. Gumon qilinuvchi Sobirov J.O.dan daktilokarta olingan.

Ish uchun ahamiyatli holatlarni aniqlash maqsadida,

QAROR QILDIM:
1. Daktiloskopik ekspertiza tayinlansin, o‘tkazish IIV Ekspert-kriminalistika markaziga topshirilsin.
2. Ekspertga savollar: Plyonkalardagi qo‘l izlari shaxsni aniqlash uchun yaroqlimi? Agar yaroqli bo‘lsa, ular Sobirov J.O.ning daktilokartasidagi izlar bilan bir shaxsga tegishlimi?
3. Ekspertga qo‘l izlari tushirilgan 2 ta muhrlangan plyonka va Sobirov J.O.ning daktilokartasi yuborilsin.
4. Gumon qilinuvchi Sobirov J.O. va advokat N. Usmonova ushbu qaror bilan tanishtirilsin, ularga ekspertiza bo‘yicha huquqlari tushuntirilsin.

Tergovchi, kapitan Qodirov T.
Imzo: ________`,
  6: `Ayblanuvchi tariqasida ishda ishtirok etishga jalb qilish to‘g‘risida
QAROR

2026-yil 20-noyabr, Toshkent shahri, Chilonzor tumani.

Chilonzor tumani IIB Tergov bo‘limi tergovchisi, kapitan Qodirov T., jinoyat ishi 31-2026/CH-0587 materiallarini ko‘rib chiqib,

ANIQLADIM:
Sobirov Jasur Olimovich 10.11.2026 kuni taxminan soat 13:40 da Chilonzor tumani, 9-mavze, 14-uy, 27-xonadonga eshik qulfini sindirib, g‘ayriqonuniy kirgan va Karimova D.R.ga tegishli «Lenovo» noutbuki, oltin uzuk va zirak hamda 5 000 000 so‘m naqd pulni yashirin talon-toroj qilgan. Jabrlanuvchiga jami 25 000 000 so‘m zarar yetkazilgan.

Bu «Ishonch» lombardi ma’lumoti, podyezd kamerasi yozuvi va hodisa joyidagi qo‘l izlari Sobirov J.O.ga tegishli ekani haqidagi ekspert xulosasi bilan tasdiqlanadi.

QAROR QILDIM:
1. Sobirov Jasur Olimovich JK 169-moddasi (o‘g‘rilik, turar joyga g‘ayriqonuniy kirib) bo‘yicha ayblanuvchi tariqasida ishda ishtirok etishga jalb qilinsin.
2. Ayblov advokat N. Usmonova ishtirokida e’lon qilinsin, ayblanuvchiga huquqlari tushuntirilsin.
3. Bu haqda Chilonzor tumani prokuroriga xabar berilsin.

Tergovchi, kapitan Qodirov T.
Imzo: ________`,
};

/** Prokuror nazorati (5-qadamga qo'shimcha): tergovchi hujjatlarini prokuror tekshiradi */
export const OGRILIK_PROSECUTOR_TASK: PracticeTask = {
  id: 'ogr-5p-prokuror',
  role: 'prokuror',
  order: 5,
  action: 'Prokuror nazorati',
  docKind: 'Xulosa',
  docSubtitle: 'O‘g‘rilik ishi materiallari bo‘yicha prokuror',
  docTitle: 'XULOSASI',
  legalBasis: '«Prokuratura to‘g‘risida»gi Qonun; JPK (prokuror nazorati)',
  brief:
    'Siz prokurorsiz. Tergovchining hujjatlarini tekshiring: ish qonuniy sabab va asos bilan qo‘zg‘atilganmi, hodisa joyi xolislar bilan ko‘zdan kechirilib izlar muhrlanganmi, so‘roq advokat bilan o‘tganmi. So‘ng qaror yozing: ishni davom ettirishga ruxsat yoki kamchiliklarni bartaraf etish talabi.',
  facts: ['JK 169-modda (o‘g‘rilik).', 'Raport, hodisa joyini ko‘zdan kechirish bayonnomasi, ish qo‘zg‘atish qarori, so‘roq bayonnomasi, ekspertiza qarori.'],
  structure: ['Prokuror, sana', 'Nima tekshirildi', 'Dalillar qonuniy olinganmi (xolislar, muhr, advokat)', 'Kvalifikatsiya', 'Qaror'],
  checks: [
    common.date(),
    common.author('prokuror'),
    { id: 'tekshirildi', label: 'Nima tekshirilgani: bayonnomalar va qarorlar', norm: 'Prokuror nazorati', critical: true, test: every(re('bayonnoma'), re('organ', 'tekshir', 'korib chiq')) },
    { id: 'qonuniy', label: 'Dalillar qonuniyligi: xolislar, advokat', norm: 'Dalilning maqbulligi', critical: true, test: every(re('xolis'), re('advokat', 'himoya')) },
    { id: 'jk', label: 'Kvalifikatsiya: JK 169-modda', norm: 'JK 169-modda', test: art(169) },
    { id: 'qaror', label: 'Aniq qaror: davom ettirish yoki kamchiliklarni bartaraf etish', norm: 'Prokuror nazorati', critical: true, test: some(re('ruxsat', 'tasdiqla', 'sudga'), re('bartaraf', 'qaytar')) },
    common.signatures(),
  ],
};

export const OGRILIK_PROSECUTOR_DRAFT =
  '2026-yil 14-noyabr. Materiallar keldi, ko‘rinishidan hammasi yaxshi. Tergovchi tajribali, shuning uchun alohida tekshirib o‘tirmadim. Ish davom etaversin, savollar bo‘lsa keyin aniqlaymiz. Qolgan tafsilotlar va savollar keyinroq alohida ko‘rib chiqiladi, hozircha qo‘shimcha talab yo‘q.';

export const OGRILIK_PROSECUTOR_SAMPLE = `O‘g‘rilik ishi materiallari bo‘yicha prokuror
XULOSASI

2026-yil 14-noyabr, Toshkent shahri, Chilonzor tumani.

Chilonzor tumani prokurori yordamchisi, adliya maslahatchisi Qodirov T., jinoyat ishi 31-2026/CH-0587 materiallarini, jumladan raport, hodisa joyini ko‘zdan kechirish bayonnomasi, ish qo‘zg‘atish qarori, so‘roq bayonnomasi va ekspertiza tayinlash qarorini o‘rganib chiqdi.

Aniqlandi: ish jabrlanuvchining arizasi va yetarli asos bilan qo‘zg‘atilgan; hodisa joyi xolislar va mutaxassis ishtirokida ko‘zdan kechirilib, qo‘l izlari qadoqlangan va muhrlangan; gumon qilinuvchi advokat ishtirokida, huquqlari tushuntirilgan holda so‘roq qilingan; ekspertiza tayinlash qarori bilan gumon qilinuvchi va advokat tanishtirilgan. Dalillar qonuniy olingan. Qilmish JK 169-moddasi bilan to‘g‘ri kvalifikatsiya qilingan.

Qaror: tergovni davom ettirishga ruxsat berilsin, ekspert xulosasi olingach ayblov e’lon qilinsin.

Prokuror yordamchisi Qodirov T.
Imzo: ________`;
