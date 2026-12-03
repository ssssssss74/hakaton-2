// Universal JPK harakatlari katalogi. Jinoyat turi (JK moddasi) qanday bo'lmasin, protsessual
// harakatlar va hujjatlar talablari bir xil. Talaba keyingi harakatni o'zi tanlaydi; tartib buzilsa,
// dastur buni «JPK buzilishi» deb ko'rsatadi (taqiqlamaydi — real ishdagidek oqibatini ko'radi).
// Huquqiy tafsilotlarni huquqshunos tekshiradi; modda raqamlari ataylab ko'rsatilmagan.

import type { PracticeTask } from '../practiceData';
import type { RequisiteCheck } from '../../utils/practiceEngine';
import { art, common, every, facts, re, times, within329 } from '../../utils/practiceEngine';
import { fab, type CrimeCard } from './crimes';

export type ActionId =
  | 'raport'
  | 'tushuntirish'
  | 'hjk'
  | 'qozgatish'
  | 'rad'
  | 'jabrlanuvchi'
  | 'guvoh'
  | 'ushlash'
  | 'gumon'
  | 'tintuv'
  | 'olib'
  | 'yuborish'
  | 'ekspertiza'
  | 'ayblov'
  | 'ayblanuvchi'
  | 'ehtiyot'
  | 'xulosa';

export type Need = 'initiated' | 'detained' | 'charged';

export interface UAction {
  id: ActionId;
  group: string;
  title: string;
  hint: string;
  needs: Need[];
  docKind: string;
  docSubtitle: string;
  docTitle: string;
  legalBasis: string;
  victimOnly?: boolean;
  brief: (c: CrimeCard) => string;
  structure: string[];
  checks: (c: CrimeCard) => RequisiteCheck[];
  sample: (c: CrimeCard) => string;
}

// JPK bosqichlari: tergovga qadar tekshiruv (329-modda, 10 sutka, prokuror 1 oygacha uzaytiradi) →
// tekshiruv natijasi bo'yicha bitta qaror (330-modda) → dastlabki tergov (350-modda) → yakun.
export const GROUPS = ['Tergovga qadar tekshiruv', 'Tekshiruv natijasi: qaror', 'Ushlash va gumon qilinuvchi', 'Dastlabki tergov: tergov harakatlari', 'Ayblov', 'Yakun'];
export const GROUP_NOTE: Record<string, string> = {
  'Tergovga qadar tekshiruv': 'JPK 329: 10 sutka. Hujjat va tushuntirish olish, hodisa joyini ko‘zdan kechirish, ekspertiza, olib qo‘yish, ushlash mumkin; boshqa tergov harakatlari mumkin emas.',
  'Tekshiruv natijasi: qaror': 'JPK 330: uchtadan faqat bittasi — ish qo‘zg‘atish, rad etish yoki tergovga qarashliligi bo‘yicha yuborish.',
  'Ushlash va gumon qilinuvchi': 'Ushlash ish qo‘zg‘atilgunga qadar ham mumkin; so‘roq esa faqat ish qo‘zg‘atilgandan keyin.',
  'Dastlabki tergov: tergov harakatlari': 'JPK 350: ish ish yurituvga qabul qilingandan keyin.',
};

const T = 'Tergovchi, kapitan Qodirov T.';
const tail = (c: CrimeCard) => `${c.dateLong}, ${c.district}.`;
const head = (c: CrimeCard, what: string) =>
  `${c.org} tergovchisi, kapitan Qodirov T., jinoyat ishi materiallarini (JK ${c.jk}-moddasi, ${c.title.toLowerCase()}) ko‘rib chiqib, ${what}`;
const S = (c: CrimeCard) => c.suspect;
const victimLine = (c: CrimeCard) => (c.harm ? ` Yetkazilgan zarar: ${c.harm}.` : '');

const name = (p: { name: string; short: string }) => [p.name.split(' ')[0]];

export const ACTIONS: UAction[] = [
  {
    id: 'raport',
    group: 'Tergovga qadar tekshiruv',
    title: 'Xabarni ro‘yxatga olish (raport)',
    hint: 'Ish shu bilan boshlanadi: ariza qayd etiladi',
    needs: [],
    docKind: 'Raport',
    docSubtitle: 'Jinoyat haqidagi ariza (xabar)ni ro‘yxatga olish to‘g‘risida',
    docTitle: 'RAPORT',
    legalBasis: 'JPK: jinoyat haqidagi ariza va xabarlarni qabul qilish va ro‘yxatga olish',
    brief: (c) => `${c.reporter.short} murojaati asosida boshliqqa raport yozing: kim murojaat qildi, nima sodir bo‘ldi, ariza ro‘yxatga olingani va hodisa joyiga chiqilgani.`,
    structure: ['Kimga: tergov bo‘limi boshlig‘iga', 'Sana, joy', 'Arizachi: F.I.Sh., tug‘ilgan yili', 'Nima sodir bo‘ldi', 'Ariza ro‘yxatga olingani', 'Hodisa joyiga tergov-tezkor guruh chiqdi', 'Imzo'],
    checks: (c) => [
      common.date(),
      common.author(),
      { id: 'arizachi', label: `Arizachi: ${c.reporter.short}, tug‘ilgan yili`, norm: 'Ariza talablari', critical: true, test: every(facts(1, ...name(c.reporter)), re(c.reporter.born)) },
      { id: 'royxat', label: 'Ariza ro‘yxatga olingani', norm: 'Ariza va xabarlar ro‘yxatga olinadi', critical: true, test: re('royxatga ol', 'qayd etil', 'qayd daftar') },
      { id: 'guruh', label: 'Hodisa joyiga chiqilgani', norm: 'Kechiktirib bo‘lmaydigan harakatlar', test: re('tezkor guruh', 'hodisa joyiga') },
      common.signatures(),
    ],
    sample: (c) => `Tergov bo‘limi boshlig‘iga

R A P O R T

${tail(c)}

Ma’lum qilamanki, ${c.date} soat 18:45 da ${c.reporter.name} (${c.reporter.born}-y.t., ${c.reporter.address}) yozma ariza bilan murojaat qildi. Arizaga ko‘ra, ${c.date} kuni ${c.place} manzilida ${fab(c, 'noma’lum shaxs')}.${victimLine(c)}

Ariza jinoyatlar to‘g‘risidagi ariza va xabarlarni qayd etish daftariga 587-raqam bilan ro‘yxatga olindi. Hodisa joyiga tergov-tezkor guruh chiqdi.

${T}
Imzo: ________`,
  },
  {
    id: 'tushuntirish',
    group: 'Tergovga qadar tekshiruv',
    title: 'Tushuntirish olish',
    hint: 'Tergovga qadar tekshiruvda',
    needs: [],
    docKind: 'Tushuntirish',
    docSubtitle: 'Tergovga qadar tekshiruvda olingan',
    docTitle: 'TUSHUNTIRISH',
    legalBasis: 'JPK: tergovga qadar tekshiruv',
    brief: (c) => `Ish hali qo‘zg‘atilmagan. Guvoh ${c.witness.short}dan tushuntirish oling: kim, qayerda, nimani ko‘rgan. O‘ziga qarshi ko‘rsatuv bermaslik huquqini tushuntiring.`,
    structure: ['Sana, joy, kim oldi', 'Tushuntirish beruvchi: F.I.Sh., tug‘ilgan yili, manzili', 'Huquqi tushuntirildi', 'Nimani ko‘rgan', 'O‘qib chiqdim, imzo'],
    checks: (c) => [
      common.date(),
      common.author(),
      { id: 'kim', label: `Kimdan: ${c.witness.short}, tug‘ilgan yili`, norm: 'Shaxsni aniqlash', critical: true, test: every(facts(1, ...name(c.witness)), re(c.witness.born)) },
      common.rights(),
      { id: 'mazmun', label: 'Nimani ko‘rgani (vaqt, joy)', norm: 'Tushuntirish mazmuni', critical: true, test: every(re('korgan', 'kordim'), times(1)) },
      common.readBack(),
      common.signatures(),
    ],
    sample: (c) => `T U S H U N T I R I S H

${tail(c)}

${T} ${c.witness.name}dan (${c.witness.born}-y.t., ${c.witness.address}) tushuntirish oldi. Unga o‘ziga va yaqin qarindoshlariga qarshi ko‘rsatuv bermaslik huquqi tushuntirildi.

Mazmuni: ${c.date} kuni soat ${c.time} atrofida ${c.place} yonida edim. ${c.witness.saw}. Uni ko‘rsatsangiz, taniy olaman deb o‘ylayman.

Tushuntirish men bilan o‘qib chiqildi, arz va mulohazalarim yo‘q.
Tushuntirish beruvchi: ________ (imzo)
${T}: ________ (imzo)`,
  },
  {
    id: 'hjk',
    group: 'Tergovga qadar tekshiruv',
    title: 'Hodisa joyini ko‘zdan kechirish',
    hint: 'Ish qo‘zg‘atilgunga qadar ham mumkin',
    needs: [],
    docKind: 'Bayonnoma',
    docSubtitle: 'Hodisa joyini ko‘zdan kechirish',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK: ko‘zdan kechirish (ish qo‘zg‘atilgunga qadar ham o‘tkazilishi mumkin)',
    brief: (c) => `Hodisa joyini xolislar va mutaxassis ishtirokida ko‘zdan kechiring. Topilgan ${c.evidence} qanday qayd etilgani, olingani, qadoqlanib muhrlanganini yozing.`,
    structure: ['Sana, joy, vaqt (boshlandi/tugadi)', 'Ishtirokchilar: xolislar, mutaxassis', 'Huquqlar tushuntirildi', 'Joy holati', 'Nima topildi, qanday olindi', 'Qadoqlash va muhrlash', 'O‘qib berildi, imzolar'],
    checks: (c) => [
      common.date(),
      common.timeRange(),
      common.author(),
      { id: 'xolis', label: 'Xolislar ishtirok etgani', norm: 'Xolislar ishtiroki', critical: true, test: re('xolis') },
      common.rights(),
      { id: 'topildi', label: `Topilgan iz/ashyo: ${c.evidence}`, norm: 'Bayonnoma tarkibi', critical: true, test: re(c.evidenceToken) },
      { id: 'muhr', label: 'Olingan narsalar qadoqlangan va muhrlangan', norm: 'Dalilni saqlash', critical: true, test: every(re('qadoq'), re('muhr')) },
      common.readBack(),
      common.signatures(),
    ],
    sample: (c) => `Hodisa joyini ko‘zdan kechirish
BAYONNOMA

${c.dateLong}, ${c.place}.
Boshlandi: 19:20. Tugadi: 20:35.

${T}, xolislar Aliyeva N. va Toshpulatov R., kriminalist-mutaxassis Yusupov A. hamda ${c.reporter.short} ishtirokida hodisa joyini ko‘zdan kechirdi. Ishtirokchilarga ularning huquq va majburiyatlari tushuntirildi. Fotosuratga olish qo‘llanildi.

Ko‘zdan kechirishda ${c.evidence} aniqlandi. Ular joylashgan o‘rni o‘lchab, fotosuratga olindi va mutaxassis tomonidan olindi.

Olingan narsalar alohida qadoqlandi va xolislar imzosi bilan muhrlandi.

Bayonnoma o‘qib berildi, arz va mulohazalar yo‘q.
Xolislar: ________ ________   Mutaxassis: ________
${T}: ________ (imzo)`,
  },
  {
    id: 'qozgatish',
    group: 'Tekshiruv natijasi: qaror',
    title: 'Jinoyat ishini qo‘zg‘atish',
    hint: 'Sabab + asos + JK moddasi',
    needs: [],
    docKind: 'Qaror',
    docSubtitle: 'Jinoyat ishini qo‘zg‘atish to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK: jinoyat ishini qo‘zg‘atish uchun sabablar va asoslar',
    brief: (c) => `Ariza va tekshiruv natijasiga tayanib, JK ${c.jk}-moddasi (${c.title.toLowerCase()}) bo‘yicha ish qo‘zg‘atish haqida qaror yozing: sabab, asos, modda, nusxasi prokurorga. Qaror xabar kelgan ${c.date} dan 10 sutka ichida chiqarilishi kerak.${c.entrepreneur ? ' Gumon qilinuvchi tadbirkor — prokuror roziligi shart (JPK 331).' : ''}`,
    structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM: nima sodir bo‘lgan', 'Sabab va asos', 'QAROR QILDIM: ish qo‘zg‘atilsin, JK moddasi', 'Ish yurituvga qabul qilinsin', 'Nusxasi prokurorga', 'Imzo'],
    checks: (c) => [
      within329(c.date),
      common.date(),
      common.author(),
      common.aniqladim(),
      { id: 'sabab', label: 'Sabab: ariza yoki xabar', norm: 'Ish qo‘zg‘atish sababi', critical: true, test: re('ariza', 'xabar', 'raport') },
      { id: 'asos', label: 'Asos: jinoyat alomatlarini ko‘rsatuvchi yetarli ma’lumotlar', norm: 'Ish qo‘zg‘atish asosi', critical: true, test: re('alomat', 'yetarli malumot') },
      { id: 'jk', label: `Kvalifikatsiya: JK ${c.jk}-modda`, norm: `JK ${c.jk}-modda`, critical: true, test: art(c.jk) },
      common.qarorQildim(),
      { id: 'prokuror', label: 'Nusxasi prokurorga yuborilgani', norm: 'Prokuror nazorati', critical: true, test: re('prokuror', 'prokuratura') },
      ...(c.entrepreneur
        ? [{ id: 'rozilik', label: 'Tadbirkorga nisbatan: prokurorning ish qo‘zg‘atishga roziligi', norm: 'JPK 331-modda', critical: true, test: every(re('rozilig'), re('prokuror')) } as RequisiteCheck]
        : []),
      common.signatures(),
    ],
    sample: (c) => `Jinoyat ishini qo‘zg‘atish to‘g‘risida
QAROR

${tail(c)}

${head(c, '')}

ANIQLADIM:
${c.date} kuni ${c.place} manzilida ${fab(c, 'noma’lum shaxs')}.${victimLine(c)}

Ish qo‘zg‘atish uchun sabab — ${c.reporter.short}ning arizasi; asos — tekshiruvda to‘plangan va jinoyat alomatlarini ko‘rsatuvchi yetarli ma’lumotlar. Qilmishda JK ${c.jk}-moddasida nazarda tutilgan jinoyat alomatlari bor.${c.entrepreneur ? `\n\n${c.suspect.short} tadbirkorlik subyekti bo‘lgani va qilmish uning faoliyati bilan bog‘liq bo‘lgani uchun ish qo‘zg‘atishga ${c.prosecutor} prokurorining yozma roziligi olindi.` : ''}

QAROR QILDIM:
1. JK ${c.jk}-moddasi bo‘yicha jinoyat ishi qo‘zg‘atilsin.
2. Ish o‘z ish yurituvimga qabul qilinsin.
3. Qaror nusxasi ${c.prosecutor}ga yuborilsin.

${T}
Imzo: ________`,
  },
  {
    id: 'rad',
    group: 'Tekshiruv natijasi: qaror',
    title: 'Ish qo‘zg‘atishni rad etish',
    hint: 'Faqat jinoyat alomati bo‘lmasa',
    needs: [],
    docKind: 'Qaror',
    docSubtitle: 'Jinoyat ishini qo‘zg‘atishni rad etish to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK: ish qo‘zg‘atishni rad etish asoslari',
    brief: () => 'Agar tekshiruvda jinoyat alomati topilmasa, rad etish qarorini yozing: nima tekshirildi, nima uchun jinoyat yo‘q, arizachiga va prokurorga xabar. Diqqat: alomat bor bo‘lsa, bu qaror noqonuniy.',
    structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM: nima tekshirildi', 'Nega jinoyat tarkibi yo‘q', 'QAROR QILDIM', 'Arizachiga shikoyat qilish huquqi, prokurorga nusxa', 'Imzo'],
    checks: (c) => [
      within329(c.date),
      common.date(),
      common.author(),
      common.aniqladim(),
      { id: 'asos', label: 'Rad etish asosi: jinoyat tarkibi yoki voqeasi yo‘qligi', norm: 'Rad etish asoslari', critical: true, test: re('tarkibi yoq', 'voqeasi yoq', 'alomati yoq', 'alomatlari yoq') },
      common.qarorQildim(),
      { id: 'xabar', label: 'Arizachiga shikoyat huquqi va prokurorga xabar', norm: 'Ariza beruvchining huquqi', critical: true, test: every(re('arizachi', 'shikoyat'), re('prokuror')) },
      common.signatures(),
    ],
    sample: (c) => `Jinoyat ishini qo‘zg‘atishni rad etish to‘g‘risida
QAROR

${tail(c)}

${head(c, '').replace('jinoyat ishi materiallarini', 'tekshiruv materiallarini')}

ANIQLADIM:
${c.reporter.short}ning arizasi bo‘yicha tergovga qadar tekshiruv o‘tkazildi. (Faraz qilinsin:) to‘plangan ma’lumotlarga ko‘ra qilmishda jinoyat tarkibi yo‘q.

QAROR QILDIM:
1. Jinoyat ishini qo‘zg‘atish rad etilsin.
2. Qaror ustidan shikoyat qilish huquqi arizachi ${c.reporter.short}ga tushuntirilsin, nusxasi prokurorga yuborilsin.

${T}
Imzo: ________`,
  },
  {
    id: 'olib',
    group: 'Tergovga qadar tekshiruv',
    title: 'Olib qo‘yish',
    hint: 'Tekshiruvda ham mumkin (JPK 329)',
    needs: [],
    docKind: 'Bayonnoma',
    docSubtitle: 'Olib qo‘yish',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK: olib qo‘yish (tergovga qadar tekshiruvda ham — 329-modda)',
    brief: (c) => `Ish uchun ahamiyatli narsa yoki hujjatni (${c.item}) olib qo‘ying: asos, xolislar, avval ixtiyoriy topshirish taklifi, nima olindi, qadoqlash va muhrlash.`,
    structure: ['Sana, joy, vaqt (boshlandi/tugadi)', 'Asos', 'Xolislar, ishtirokchilar, huquqlar', 'Ixtiyoriy topshirish taklifi', 'Nima olib qo‘yildi', 'Qadoqlash va muhrlash', 'Imzolar'],
    checks: (c) => [
      common.date(),
      common.timeRange(),
      common.author(),
      { id: 'xolis', label: 'Xolislar ishtirok etgani', norm: 'Xolislar ishtiroki', critical: true, test: re('xolis') },
      { id: 'ixtiyoriy', label: 'Ixtiyoriy topshirish taklif qilingani', norm: 'Olib qo‘yish tartibi', critical: true, test: re('ixtiyoriy') },
      { id: 'nima', label: `Olib qo‘yilgan narsa: ${c.item}`, norm: 'Bayonnoma tarkibi', critical: true, test: re(c.itemToken) },
      { id: 'muhr', label: 'Qadoqlangan va muhrlangan', norm: 'Dalilni saqlash', critical: true, test: every(re('qadoq'), re('muhr')) },
      common.signatures(),
    ],
    sample: (c) => `Olib qo‘yish
BAYONNOMA

${c.dateLong}, ${c.district}.
Boshlandi: 16:00. Tugadi: 16:40.

${T} ${c.reporter.short}ning arizasi bo‘yicha tergovga qadar tekshiruv doirasida, xolislar Aliyeva N. va Toshpulatov R. ishtirokida olib qo‘yish o‘tkazdi. Ishtirokchilarga huquqlari tushuntirildi.

Olib qo‘yishdan oldin ${c.item}ni ixtiyoriy topshirish taklif qilindi; ixtiyoriy topshirildi.

Olib qo‘yilgan narsa: ${c.item}. U qadoqlandi va xolislar imzosi bilan muhrlandi.

Bayonnoma o‘qib berildi, arz va mulohazalar yo‘q.
Xolislar: ________ ________
${T}: ________ (imzo)`,
  },
  {
    id: 'yuborish',
    group: 'Tekshiruv natijasi: qaror',
    title: 'Tergovga qarashliligi bo‘yicha yuborish',
    hint: 'Ish boshqa organ yoki hududga tegishli bo‘lsa',
    needs: [],
    docKind: 'Qaror',
    docSubtitle: 'Ariza (xabar)ni tergovga qarashliligi bo‘yicha yuborish to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK 330, 335-moddalar',
    brief: () => 'Agar jinoyat boshqa hududda sodir etilgan yoki boshqa organ tergoviga tegishli bo‘lsa, arizani tegishli organga yuborish haqida qaror yozing: nima uchun, qaysi organga, arizachiga va prokurorga xabar.',
    structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM: ariza mazmuni', 'Nega boshqa organga tegishli', 'QAROR QILDIM: qaysi organga yuborilsin', 'Arizachiga va prokurorga xabar', 'Imzo'],
    checks: (c) => [
      within329(c.date),
      common.date(),
      common.author(),
      common.aniqladim(),
      { id: 'sabab', label: 'Nega boshqa organ yoki hududga tegishli', norm: 'Tergovga qarashlilik', critical: true, test: re('tergovga qarashli', 'hududida sodir', 'tegishli organ') },
      common.qarorQildim(),
      { id: 'xabar', label: 'Arizachiga va prokurorga xabar', norm: 'Ariza beruvchining huquqi', critical: true, test: every(re('arizachi'), re('prokuror', 'prokuratura')) },
      common.signatures(),
    ],
    sample: (c) => `Ariza (xabar)ni tergovga qarashliligi bo‘yicha yuborish to‘g‘risida
QAROR

${tail(c)}

${T} ${c.reporter.short}ning arizasini ko‘rib chiqib,

ANIQLADIM:
(Faraz qilinsin:) arizada ko‘rsatilgan qilmish Samarqand shahri hududida sodir etilgan va tekshiruv harakatlarini o‘sha joyda o‘tkazish zarur. Ariza tergovga qarashliligi bo‘yicha tegishli organga tegishli.

QAROR QILDIM:
1. Ariza materiallari Samarqand shahar IIB Tergov bo‘limiga tergovga qarashliligi bo‘yicha yuborilsin.
2. Bu haqda arizachi ${c.reporter.short}ga va prokurorga xabar berilsin.

${T}
Imzo: ________`,
  },
  {
    id: 'jabrlanuvchi',
    group: 'Dastlabki tergov: tergov harakatlari',
    title: 'Jabrlanuvchi deb topish',
    hint: 'Zarar ko‘rgan shaxs huquq oladi',
    needs: ['initiated'],
    victimOnly: true,
    docKind: 'Qaror',
    docSubtitle: 'Jabrlanuvchi deb topish to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK: jabrlanuvchi va uning huquqlari',
    brief: (c) => `${c.reporter.short}ni jabrlanuvchi deb topish haqida qaror yozing: qanday zarar yetkazilgani va unga huquqlari tushuntirilishi.${c.victimNote ? ' ' + c.victimNote : ''}`,
    structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM: qanday zarar', 'QAROR QILDIM: jabrlanuvchi deb topilsin', 'Huquqlari tushuntirilsin', 'Imzo'],
    checks: (c) => [
      common.date(),
      common.author(),
      common.aniqladim(),
      { id: 'kim', label: `Kim: ${c.reporter.short}`, norm: 'Jabrlanuvchi', critical: true, test: facts(1, ...name(c.reporter)) },
      { id: 'zarar', label: 'Qanday zarar yetkazilgani (moddiy, ma’naviy yoki jismoniy)', norm: 'Jabrlanuvchi deb topish asosi', critical: true, test: re('zarar', 'ziyon', 'shikast', 'jarohat') },
      common.qarorQildim(),
      common.rights('Jabrlanuvchining huquqlari'),
      common.signatures(),
    ],
    sample: (c) => `Jabrlanuvchi deb topish to‘g‘risida
QAROR

${tail(c)}

${head(c, '')}

ANIQLADIM:
${c.date} kuni ${fab(c, 'noma’lum shaxs')}. Jinoyat natijasida ${c.reporter.short}ga ${c.harm ? c.harm + ' miqdorida moddiy zarar' : 'jismoniy va ma’naviy zarar'} yetkazilgan.${c.victimNote ? ' ' + c.victimNote : ''}

QAROR QILDIM:
1. ${c.reporter.name} jabrlanuvchi deb topilsin.
2. Unga jabrlanuvchining huquq va majburiyatlari tushuntirilsin.

Huquqlarim tushuntirildi: ________ (imzo)
${T}
Imzo: ________`,
  },
  {
    id: 'guvoh',
    group: 'Dastlabki tergov: tergov harakatlari',
    title: 'Guvohni so‘roq qilish',
    hint: 'Yolg‘on ko‘rsatuv uchun javobgarlik',
    needs: ['initiated'],
    docKind: 'Bayonnoma',
    docSubtitle: 'Guvohni so‘roq qilish',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK: guvohning huquq va majburiyatlari, so‘roq tartibi',
    brief: (c) => `Guvoh ${c.witness.short}ni so‘roq qiling: shaxsi, huquq va majburiyatlari, bila turib yolg‘on ko‘rsatuv berish va ko‘rsatuvdan bosh tortish uchun javobgarlik haqida ogohlantirish, erkin hikoya, savol-javob.`,
    structure: ['Sana, joy, boshlangan va tugagan vaqt', 'Shaxsi', 'Huquqlari tushuntirildi, javobgarlik haqida ogohlantirildi', 'Erkin hikoya', 'Savol-javob', 'O‘qib berildi, imzolar'],
    checks: (c) => [
      common.date(),
      common.timeRange(),
      common.author(),
      { id: 'shaxs', label: `Shaxsi: ${c.witness.short}, tug‘ilgan yili`, norm: 'So‘roq tartibi', critical: true, test: every(facts(1, ...name(c.witness)), re(c.witness.born)) },
      common.rights(),
      { id: 'ogoh', label: 'Yolg‘on ko‘rsatuv uchun javobgarlik haqida ogohlantirilgani', norm: 'Guvohning majburiyatlari', critical: true, test: every(re('yolgon'), re('javobgar', 'ogohlantir')) },
      { id: 'savol', label: 'Savol-javob shaklida', norm: 'So‘roq tartibi', test: every(re('savol'), re('javob')) },
      common.readBack(),
      common.signatures(),
    ],
    sample: (c) => `Guvohni so‘roq qilish
BAYONNOMA

${c.dateLong}, ${c.district} IIB, 12-xona.
So‘roq boshlandi: 10:00. So‘roq tamom bo‘ldi: 10:40.

${T} guvohni so‘roq qildi.
Shaxsi: ${c.witness.name}, ${c.witness.born}-yil tug‘ilgan, ${c.witness.address}da yashaydi.

Guvohga uning huquq va majburiyatlari tushuntirildi. U bila turib yolg‘on ko‘rsatuv berganlik va ko‘rsatuv berishdan bosh tortganlik uchun javobgarlik haqida ogohlantirildi. ________ (imzo)

Erkin hikoya: ${c.date} kuni soat ${c.time} atrofida ${c.place} yonida edim. ${c.witness.saw}.

Savol: O‘sha shaxsni ko‘rsatsangiz, taniy olasizmi?
Javob: Ha, yuzini aniq ko‘rganman.

Bayonnoma o‘qib berildi, arz va mulohazalar yo‘q.
Guvoh: ________
${T}: ________ (imzo)`,
  },
  {
    id: 'ushlash',
    group: 'Ushlash va gumon qilinuvchi',
    title: 'Gumon qilinuvchini ushlash',
    hint: 'Asos, soat, huquqlar, prokurorga xabar',
    needs: [],
    docKind: 'Bayonnoma',
    docSubtitle: 'Gumon qilinuvchini ushlash',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK: gumon qilinuvchini ushlash (ish qo‘zg‘atilgunga qadar ham — 222, 224, 329-moddalar)',
    brief: (c) => `${c.suspect.short}ni ushlash bayonnomasini tuzing: ushlash asosi (${c.detainGround}), aniq vaqti, huquqlari va himoyachi, prokurorga va qarindoshlariga xabar berilishi.`,
    structure: ['Sana, joy, ushlangan vaqti (soat, daqiqa)', 'Ushlangan shaxs', 'Ushlash asosi', 'Huquqlari tushuntirildi, himoyachi', 'Shaxsiy tintuv natijasi', 'Prokurorga va qarindoshlariga xabar', 'Imzolar'],
    checks: (c) => [
      common.date(),
      common.author(),
      { id: 'vaqt', label: 'Ushlangan aniq vaqti (soat, daqiqa)', norm: 'Ushlash tartibi', critical: true, test: times(1) },
      { id: 'kim', label: `Ushlangan: ${c.suspect.short}`, norm: 'Ushlash tartibi', critical: true, test: facts(1, ...name(c.suspect)) },
      { id: 'asos', label: 'Ushlash asosi ko‘rsatilgan', norm: 'Ushlash asoslari', critical: true, test: every(re('ushla'), re('asos')) },
      common.rights('Gumon qilinuvchining huquqlari'),
      { id: 'advokat', label: 'Himoyachi taklif etilgani', norm: 'Himoyaga bo‘lgan huquq', critical: true, test: re('advokat', 'himoyachi') },
      { id: 'prokuror', label: 'Prokurorga xabar berilgani', norm: 'Prokuror nazorati', critical: true, test: re('prokuror', 'prokuratura') },
      { id: 'qarindosh', label: 'Qarindoshlariga xabar berilgani', norm: 'Ushlash tartibi', test: re('qarindosh', 'oila') },
      common.signatures(),
    ],
    sample: (c) => `Gumon qilinuvchini ushlash
BAYONNOMA

${c.dateLong}, ${c.district} IIB.
Ushlangan vaqti: 09:30.

${T} JK ${c.jk}-moddasida nazarda tutilgan jinoyat yuzasidan ${c.suspect.name}ni (${c.suspect.born}-y.t., ${c.suspect.address}) gumon qilinuvchi sifatida ushladi.

Ushlash asosi: ${c.detainGround}.

Ushlanganga uning huquqlari, shu jumladan nimada gumon qilinayotganini bilish, himoyachiga ega bo‘lish va ko‘rsatuv berishdan bosh tortish huquqlari tushuntirildi. Himoyachi — advokat ${c.advokat} taklif etildi.

Ushlanganlik haqida ${c.prosecutor}ga yozma xabar yuborildi, qarindoshlariga xabar berildi.

Ushlangan: ________   Advokat: ________
${T}: ________ (imzo)`,
  },
  {
    id: 'gumon',
    group: 'Ushlash va gumon qilinuvchi',
    title: 'Gumon qilinuvchini so‘roq qilish',
    hint: 'Faqat advokat bilan, bosimsiz',
    needs: ['initiated', 'detained'],
    docKind: 'Bayonnoma',
    docSubtitle: 'Gumon qilinuvchini so‘roq qilish',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK: gumon qilinuvchining huquqlari, himoyaga bo‘lgan huquq, so‘roq tartibi',
    brief: (c) => `${c.suspect.short}ni advokat ishtirokida so‘roq qiling: shaxsi, huquqlari (ko‘rsatuv bermaslik huquqi ham), erkin hikoya va dalilga tayangan savollar. Bosim yoki «tan ol» degan gap bo‘lmasin.`,
    structure: ['Sana, joy, boshlangan va tugagan vaqt', 'Advokat', 'Shaxsi', 'Huquqlari tushuntirildi', 'Erkin hikoya', 'Savol-javob', 'O‘qib berildi, imzolar'],
    checks: (c) => [
      common.date(),
      common.timeRange(),
      common.author(),
      { id: 'shaxs', label: `Shaxsi: ${c.suspect.short}, tug‘ilgan yili, yashash joyi`, norm: 'So‘roq tartibi', critical: true, test: every(facts(1, ...name(c.suspect)), re(c.suspect.born), re('yasha')) },
      common.rights('Himoyaga bo‘lgan huquq'),
      { id: 'advokat', label: 'Advokat ishtirok etgani', norm: 'Himoyaga bo‘lgan huquq', critical: true, test: re('advokat', 'himoyachi') },
      { id: 'savol', label: 'Savol-javob shaklida', norm: 'So‘roq tartibi', test: every(re('savol'), re('javob')) },
      { id: 'bosimsiz', label: 'Bosim yoki qo‘rqitish yo‘q', norm: 'Zo‘rlik va tahdid taqiqlanadi', critical: true, test: (d) => !/tan ol|qamalasan|qamab|aks holda|majbur qil/.test(d.norm) },
      common.readBack(),
      common.signatures(),
    ],
    sample: (c) => `Gumon qilinuvchini so‘roq qilish
BAYONNOMA

${c.dateLong}, ${c.district} IIB, 12-xona.
So‘roq boshlandi: 11:00. So‘roq tamom bo‘ldi: 12:05.

${T}, himoyachi — advokat ${c.advokat} ishtirokida gumon qilinuvchini so‘roq qildi.

Shaxsi: ${c.suspect.name}, ${c.suspect.born}-yil tug‘ilgan, ${c.suspect.address}da yashaydi${c.suspect.extra ? ', ' + c.suspect.extra : ''}.

Gumon qilinuvchiga huquqlari tushuntirildi: nimada gumon qilinayotganini bilish, himoyachiga ega bo‘lish, ko‘rsatuv berishdan bosh tortish, ona tilida ko‘rsatuv berish huquqi. ________ (imzo)

Erkin hikoya: Men bu ishga aloqador emasman.

Savol: Hodisa joyida ${c.evidence} topildi. Bu haqda nima deysiz?
Javob: Advokatim bilan maslahatlashib javob beraman.

Bayonnoma o‘qib berildi, arz va mulohazalar yo‘q.
Gumon qilinuvchi: ________   Advokat: ________
${T}: ________ (imzo)`,
  },
  {
    id: 'tintuv',
    group: 'Dastlabki tergov: tergov harakatlari',
    title: 'Tintuv',
    hint: 'Qaror asosida, xolislar bilan',
    needs: ['initiated'],
    docKind: 'Bayonnoma',
    docSubtitle: 'Tintuv o‘tkazish',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK: tintuv asoslari va tartibi (qaror, xolislar, ixtiyoriy topshirish taklifi)',
    brief: (c) => `${c.suspect.short}ning yashash joyida tintuv o‘tkazing: qaror asosida, xolislar ishtirokida, avval ixtiyoriy topshirish taklif qilinadi. Topilgan ${c.item} qayd etilib, muhrlansin.`,
    structure: ['Sana, joy, vaqt (boshlandi/tugadi)', 'Qaysi qaror asosida', 'Xolislar, ishtirokchilar, huquqlar', 'Ixtiyoriy topshirish taklifi', 'Nima, qayerdan topildi', 'Qadoqlash va muhrlash', 'Imzolar'],
    checks: (c) => [
      common.date(),
      common.timeRange(),
      common.author(),
      { id: 'qaror', label: 'Tintuv qaror asosida o‘tkazilgani', norm: 'Tintuv asoslari', critical: true, test: re('qaror') },
      { id: 'xolis', label: 'Xolislar ishtirok etgani', norm: 'Xolislar ishtiroki', critical: true, test: re('xolis') },
      { id: 'ixtiyoriy', label: 'Ixtiyoriy topshirish taklif qilingani', norm: 'Tintuv tartibi', test: re('ixtiyoriy') },
      { id: 'topildi', label: `Topilgan ashyo: ${c.item}`, norm: 'Bayonnoma tarkibi', critical: true, test: re(c.itemToken) },
      { id: 'muhr', label: 'Qadoqlangan va muhrlangan', norm: 'Dalilni saqlash', critical: true, test: every(re('qadoq'), re('muhr')) },
      common.signatures(),
    ],
    sample: (c) => `Tintuv o‘tkazish
BAYONNOMA

${c.dateLong}, ${c.suspect.address}.
Boshlandi: 14:00. Tugadi: 15:10.

${T} ${c.dateLong}dagi tintuv o‘tkazish to‘g‘risidagi qaror asosida, xolislar Aliyeva N. va Toshpulatov R., ${c.suspect.short} va advokat ${c.advokat} ishtirokida tintuv o‘tkazdi. Ishtirokchilarga huquqlari tushuntirildi.

Tintuvdan oldin ${c.suspect.short}ga ishga aloqador narsalarni ixtiyoriy topshirish taklif qilindi; u rad etdi.

Tintuvda yotoqxonadagi shkafdan ${c.item} topildi va olib qo‘yildi. Topilgan narsalar qadoqlandi va xolislar imzosi bilan muhrlandi.

Bayonnoma o‘qib berildi, arz va mulohazalar yo‘q.
Xolislar: ________ ________   ${c.suspect.short}: ________
${T}: ________ (imzo)`,
  },
  {
    id: 'ekspertiza',
    group: 'Tergovga qadar tekshiruv',
    title: 'Ekspertiza tayinlash',
    hint: 'Tekshiruvda ham mumkin (JPK 329)',
    needs: [],
    docKind: 'Qaror',
    docSubtitle: 'Ekspertiza tayinlash to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK: ekspertiza tayinlash; gumon qilinuvchi va himoyachini qaror bilan tanishtirish',
    brief: (c) => `${c.expertType} ekspertiza tayinlang: ekspertga kamida 2 ta aniq savol, yuboriladigan ashyolar (${c.expertObjects}) va gumon qilinuvchi hamda advokat qaror bilan tanishtirilishi.`,
    structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM', 'Ekspertiza turi', 'Ekspertga savollar', 'Yuboriladigan ashyolar', 'QAROR QILDIM', 'Himoyani tanishtirish', 'Imzo'],
    checks: (c) => [
      common.date(),
      common.author(),
      common.aniqladim(),
      { id: 'tur', label: `Ekspertiza turi: ${c.expertType}`, norm: 'Ekspertiza turi', critical: true, test: re(c.expertToken) },
      { id: 'savol', label: 'Ekspertga aniq savollar (kamida 2 ta)', norm: 'Ekspertiza qarori tarkibi', critical: true, test: (d) => (d.norm.match(/\?/g) || []).length >= 2 },
      { id: 'ashyo', label: 'Yuboriladigan ashyolar', norm: 'Ekspertiza qarori tarkibi', test: re('yuborilsin', 'yuboriladi', 'taqdim etilsin') },
      common.qarorQildim(),
      { id: 'tanishtir', label: 'Gumon qilinuvchi va advokat qaror bilan tanishtirilishi', norm: 'Ekspertiza tayinlashda himoya huquqlari', critical: true, test: every(re('tanishtir'), re('advokat', 'himoyachi')) },
      common.signatures(),
    ],
    sample: (c) => `Ekspertiza tayinlash to‘g‘risida
QAROR

${tail(c)}

${head(c, '')}

ANIQLADIM:
${c.date} kuni ${c.place} manzilida ${fab(c, 'noma’lum shaxs')}. Ishda ${c.evidence} mavjud. Ish uchun ahamiyatli holatlarni aniqlash uchun maxsus bilim talab etiladi.

QAROR QILDIM:
1. ${c.expertType} ekspertiza tayinlansin.
2. Ekspertga savollar: ${c.expertQ[0]} ${c.expertQ[1]}
3. Ekspertga ${c.expertObjects} yuborilsin.
4. Gumon qilinuvchi ${c.suspect.short} va advokat ${c.advokat} ushbu qaror bilan tanishtirilsin, ularga ekspertiza bo‘yicha huquqlari tushuntirilsin.

${T}
Imzo: ________`,
  },
  {
    id: 'ayblov',
    group: 'Ayblov',
    title: 'Ayblanuvchi tariqasida jalb qilish',
    hint: 'Dalil yetarli bo‘lganda; ayblov e’lon qilinadi',
    needs: ['initiated'],
    docKind: 'Qaror',
    docSubtitle: 'Ayblanuvchi tariqasida ishda ishtirok etishga jalb qilish to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK: ayblanuvchi tariqasida jalb qilish va ayblov e’lon qilish',
    brief: (c) => `${c.suspect.short}ga ayblov qarorini yozing: vaqt, joy, usul, oqibat, JK ${c.jk}-modda; ayblov advokat ishtirokida e’lon qilinadi.`,
    structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM: ayblov mazmuni (vaqt, joy, usul, oqibat)', 'Dalillar', 'QAROR QILDIM: jalb qilinsin, JK moddasi', 'Ayblov advokat ishtirokida e’lon qilinsin', 'Imzo'],
    checks: (c) => [
      common.date(),
      common.author(),
      common.aniqladim(),
      { id: 'kim', label: `Kim: ${c.suspect.short}`, norm: 'Ayblov', critical: true, test: facts(1, ...name(c.suspect)) },
      { id: 'mazmun', label: 'Ayblov mazmuni: sana va joy', norm: 'Ayblov aniq bo‘lishi kerak', critical: true, test: every(facts(1, c.date), re(c.district.split(' ')[0].toLowerCase())) },
      { id: 'dalil', label: 'Dalillar ko‘rsatilgan', norm: 'Ayblov asoslanganligi', test: re('dalil', 'tasdiqlanadi', 'xulosa') },
      { id: 'jk', label: `Kvalifikatsiya: JK ${c.jk}-modda`, norm: `JK ${c.jk}-modda`, critical: true, test: art(c.jk) },
      common.qarorQildim(),
      { id: 'elon', label: 'Ayblov advokat ishtirokida e’lon qilinishi', norm: 'Ayblov e’lon qilish tartibi', critical: true, test: every(re('elon'), re('advokat', 'himoyachi')) },
      common.signatures(),
    ],
    sample: (c) => `Ayblanuvchi tariqasida ishda ishtirok etishga jalb qilish to‘g‘risida
QAROR

${tail(c)}

${head(c, '')}

ANIQLADIM:
${c.suspect.name} ${c.date} kuni taxminan soat ${c.time} da ${c.place} manzilida ${fab(c, '').trim()}.${victimLine(c)}

Bu guvoh ${c.witness.short}ning ko‘rsatuvi, hodisa joyida topilgan ${c.evidence} va ekspert xulosasi bilan tasdiqlanadi.

QAROR QILDIM:
1. ${c.suspect.name} JK ${c.jk}-moddasi (${c.title.toLowerCase()}) bo‘yicha ayblanuvchi tariqasida ishda ishtirok etishga jalb qilinsin.
2. Ayblov advokat ${c.advokat} ishtirokida e’lon qilinsin, ayblanuvchiga huquqlari tushuntirilsin.

${T}
Imzo: ________`,
  },
  {
    id: 'ayblanuvchi',
    group: 'Ayblov',
    title: 'Ayblanuvchini so‘roq qilish',
    hint: 'Ayblov e’lon qilingandan keyin',
    needs: ['initiated', 'charged'],
    docKind: 'Bayonnoma',
    docSubtitle: 'Ayblanuvchini so‘roq qilish',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK: ayblanuvchining huquqlari, so‘roq tartibi',
    brief: (c) => `Ayblov e’lon qilingandan keyin ${c.suspect.short}ni advokat ishtirokida so‘roq qiling: ayblov mazmuni tushuntirildi, aybga iqrormi, huquqlari, savol-javob, bosimsiz.`,
    structure: ['Sana, joy, boshlangan va tugagan vaqt', 'Advokat', 'Ayblov tushuntirildi', 'Huquqlari', 'Aybga munosabati', 'Savol-javob', 'Imzolar'],
    checks: (c) => [
      common.date(),
      common.timeRange(),
      common.author(),
      { id: 'kim', label: `Ayblanuvchi: ${c.suspect.short}`, norm: 'So‘roq tartibi', critical: true, test: facts(1, ...name(c.suspect)) },
      { id: 'ayblov', label: 'Ayblov mazmuni tushuntirilgani va aybga munosabati', norm: 'Ayblanuvchining huquqlari', critical: true, test: every(re('ayblov'), re('aybga', 'iqror', 'tan olmay', 'tan olaman')) },
      common.rights('Himoyaga bo‘lgan huquq'),
      { id: 'advokat', label: 'Advokat ishtirok etgani', norm: 'Himoyaga bo‘lgan huquq', critical: true, test: re('advokat', 'himoyachi') },
      { id: 'bosimsiz', label: 'Bosim yo‘q', norm: 'Zo‘rlik va tahdid taqiqlanadi', critical: true, test: (d) => !/qamalasan|qamab|aks holda|majbur qil/.test(d.norm) },
      common.readBack(),
      common.signatures(),
    ],
    sample: (c) => `Ayblanuvchini so‘roq qilish
BAYONNOMA

${c.dateLong}, ${c.district} IIB, 12-xona.
So‘roq boshlandi: 15:00. So‘roq tamom bo‘ldi: 15:45.

${T}, advokat ${c.advokat} ishtirokida ayblanuvchi ${c.suspect.name}ni so‘roq qildi.

Ayblanuvchiga JK ${c.jk}-moddasi bo‘yicha e’lon qilingan ayblov mazmuni tushuntirildi. Unga huquqlari, shu jumladan ko‘rsatuv berishdan bosh tortish huquqi tushuntirildi. ________ (imzo)

Aybga munosabati: aybga iqror emasman.

Savol: Ekspert xulosasi va guvoh ko‘rsatuvi haqida nima deysiz?
Javob: Advokatim bilan maslahatlashib, keyin ko‘rsatuv beraman.

Bayonnoma o‘qib berildi, arz va mulohazalar yo‘q.
Ayblanuvchi: ________   Advokat: ________
${T}: ________ (imzo)`,
  },
  {
    id: 'ehtiyot',
    group: 'Ayblov',
    title: 'Ehtiyot chorasi: sudga iltimosnoma',
    hint: 'Qamoqqa olishni sud hal qiladi',
    needs: ['initiated', 'charged'],
    docKind: 'Iltimosnoma',
    docSubtitle: 'Ehtiyot chorasi sifatida qamoqqa olishni qo‘llash to‘g‘risida',
    docTitle: 'ILTIMOSNOMA',
    legalBasis: 'JPK: ehtiyot choralari; qamoqqa olish sud tomonidan qo‘llaniladi',
    brief: (c) => `${c.suspect.short}ga nisbatan qamoqqa olish ehtiyot chorasini qo‘llash uchun sudga iltimosnoma yozing: ayblov, nima uchun zarur (yashirinishi, guvohga ta’sir qilishi, jinoyatni davom ettirishi mumkin), prokuror roziligi.`,
    structure: ['Kimga: sudga', 'Sana, tuzuvchi', 'Ayblov, JK moddasi', 'Nima uchun zarur', 'So‘raladigan chora', 'Prokuror roziligi', 'Imzo'],
    checks: (c) => [
      common.date(),
      common.author(),
      { id: 'sud', label: 'Sudga yo‘llangani', norm: 'Qamoqqa olishni sud qo‘llaydi', critical: true, test: re('sud') },
      { id: 'jk', label: `Ayblov: JK ${c.jk}-modda`, norm: `JK ${c.jk}-modda`, critical: true, test: art(c.jk) },
      { id: 'asos', label: 'Asoslar: yashirinish, ta’sir o‘tkazish, jinoyatni davom ettirish xavfi', norm: 'Ehtiyot chorasini tanlash asoslari', critical: true, test: re('yashirin', 'qoch', 'tasir', 'davom ettir') },
      { id: 'prokuror', label: 'Prokuror roziligi', norm: 'Prokuror nazorati', critical: true, test: re('prokuror', 'prokuratura') },
      common.signatures(),
    ],
    sample: (c) => `${c.district} jinoyat ishlari bo‘yicha sudiga

Ehtiyot chorasi sifatida qamoqqa olishni qo‘llash to‘g‘risida
ILTIMOSNOMA

${tail(c)}

${T} ${c.suspect.name}ga JK ${c.jk}-moddasi (${c.title.toLowerCase()}) bo‘yicha ayblov e’lon qilinganini ma’lum qiladi.

Ayblanuvchi doimiy ish joyiga ega emas, ishda guvohlar bor; erkinlikda qolsa, tergovdan yashirinishi va guvohlarga ta’sir o‘tkazishi mumkin.

Shu sababli ${c.suspect.short}ga nisbatan ehtiyot chorasi sifatida qamoqqa olishni qo‘llashni so‘rayman.

Iltimosnoma ${c.prosecutor} prokurori bilan kelishilgan, prokuror roziligi olingan.

${T}
Imzo: ________`,
  },
  {
    id: 'xulosa',
    group: 'Yakun',
    title: 'Ayblov xulosasi',
    hint: 'Ish prokurorga, so‘ng sudga',
    needs: ['initiated', 'charged'],
    docKind: 'Xulosa',
    docSubtitle: 'Jinoyat ishi bo‘yicha',
    docTitle: 'AYBLOV XULOSASI',
    legalBasis: 'JPK: dastlabki tergovni tugatish va ayblov xulosasi',
    brief: (c) => `Tergov yakunlandi. Ayblov xulosasini yozing: ayblanuvchi, ayblov mazmuni, JK ${c.jk}-modda, dalillar ro‘yxati${c.harm ? ', zarar (' + c.harm + ')' : ''}, ish prokurorga yuboriladi.`,
    structure: ['Ish raqami, ayblanuvchi', 'Ayblov mazmuni', 'Dalillar', 'Kvalifikatsiya', 'Ish prokurorga yuborilsin', 'Imzo'],
    checks: (c) => [
      common.date(),
      common.author(),
      { id: 'kim', label: `Ayblanuvchi: ${c.suspect.short}`, norm: 'Ayblov xulosasi tarkibi', critical: true, test: facts(1, ...name(c.suspect)) },
      { id: 'jk', label: `Kvalifikatsiya: JK ${c.jk}-modda`, norm: `JK ${c.jk}-modda`, critical: true, test: art(c.jk) },
      { id: 'dalil', label: 'Dalillar ro‘yxati', norm: 'Ayblov xulosasi tarkibi', critical: true, test: every(re('dalil'), re('bayonnoma', 'xulosa', 'korsatuv')) },
      { id: 'prokuror', label: 'Ish prokurorga yuborilishi', norm: 'Prokuror nazorati', critical: true, test: re('prokuror', 'prokuratura') },
      common.signatures(),
    ],
    sample: (c) => `Jinoyat ishi bo‘yicha
AYBLOV XULOSASI

${tail(c)}

Ayblanuvchi: ${c.suspect.name}, ${c.suspect.born}-yil tug‘ilgan, ${c.suspect.address}da yashaydi.

Ayblov mazmuni: ${c.suspect.short} ${c.date} kuni ${c.place} manzilida ${fab(c, '').trim()}.${victimLine(c)}

Ayblovni tasdiqlovchi dalillar: ${c.reporter.short}ning arizasi va ko‘rsatuvi; guvoh ${c.witness.short}ning ko‘rsatuvi; hodisa joyini ko‘zdan kechirish bayonnomasi (${c.evidence}); tintuv bayonnomasi; ekspert xulosasi.

Qilmish JK ${c.jk}-moddasi (${c.title.toLowerCase()}) bilan to‘g‘ri kvalifikatsiya qilingan.

Jinoyat ishi ayblov xulosasi bilan birga ${c.prosecutor}ga yuborilsin.

${T}
Imzo: ________`,
  },
];

export const ACTION_BY_ID = Object.fromEntries(ACTIONS.map((a) => [a.id, a])) as Record<ActionId, UAction>;

export const taskIdFor = (c: CrimeCard, a: ActionId) => `uni-${c.key}-${c.jk}-${a}`;

export function toTask(c: CrimeCard, a: UAction): PracticeTask {
  return {
    id: taskIdFor(c, a.id),
    role: 'tergovchi',
    order: ACTIONS.indexOf(a) + 1,
    action: a.title,
    docKind: a.docKind,
    docSubtitle: a.docSubtitle,
    docTitle: a.docTitle,
    legalBasis: a.legalBasis,
    brief: a.brief(c),
    facts: [`JK ${c.jk}-modda: ${c.title}.`, `Gumon qilinuvchi: ${c.suspect.name}, ${c.suspect.born}-y.t.`, `Arizachi: ${c.reporter.name} (${c.reporterRole}).`],
    structure: a.structure,
    checks: a.checks(c),
  };
}

export const draftFor = (c: CrimeCard, a: UAction) =>
  `${c.dateLong}. ${a.title} bo‘yicha hujjat. Voqea bo‘yicha hamma narsa ma’lum, keyin to‘ldiramiz. Ishtirokchilar bor edi, kimligini keyin yozamiz. Qolgan tafsilotlar keyinroq aniqlanib, kerak bo‘lsa alohida hujjat bilan qo‘shimcha ravishda rasmiylashtiriladi deb hisoblayman. Hozircha shu yetarli.`;

/** Topshirilgan (qabul qilingan) hujjatlar tartibiga qarab JPK buzilishlarini aniqlaydi */
export interface Violation {
  action: ActionId;
  text: string;
}

export function findViolations(done: { id: ActionId; at: number }[]): Violation[] {
  const at = (id: ActionId) => done.find((d) => d.id === id)?.at;
  const out: Violation[] = [];
  const init = at('qozgatish');
  const det = at('ushlash');
  const chg = at('ayblov');
  for (const d of done) {
    const a = ACTION_BY_ID[d.id];
    if (a.needs.includes('initiated') && (!init || d.at < init))
      out.push({ action: d.id, text: `«${a.title}» jinoyat ishi qo‘zg‘atilmasdan bajarilgan. Tergovga qadar tekshiruvda bu harakat mumkin emas (JPK 329) — dalil maqbul bo‘lmaydi.` });
    if (a.needs.includes('detained') && (!det || d.at < det))
      out.push({ action: d.id, text: `«${a.title}»: shaxs gumon qilinuvchi sifatida rasmiylashtirilmagan (ushlash bayonnomasi yo‘q).` });
    if (a.needs.includes('charged') && (!chg || d.at < chg))
      out.push({ action: d.id, text: `«${a.title}» ayblov e’lon qilinmasdan bajarilgan.` });
  }
  if (init && !at('raport')) out.push({ action: 'qozgatish', text: 'Ish qo‘zg‘atilgan, lekin uning sababi — ariza/xabar ro‘yxatga olinmagan (raport yo‘q).' });
  if (init && at('rad')) out.push({ action: 'rad', text: 'Bir xabar bo‘yicha ham ish qo‘zg‘atish, ham rad etish qarori bor — JPK 330 bo‘yicha faqat bitta qaror qabul qilinadi.' });
  if (at('yuborish') && (init || at('rad'))) out.push({ action: 'yuborish', text: 'Ariza boshqa organga yuborilgan, lekin shu xabar bo‘yicha o‘zingiz ham qaror qabul qilgansiz — JPK 330 ga zid.' });
  return out;
}
