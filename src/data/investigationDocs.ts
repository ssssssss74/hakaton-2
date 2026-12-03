// «Ish: xabardan sudgacha» bo'limi uchun: har bir qadamda talaba hujjatni O'ZI yozadi.
// Tekshiruv «Virtual amaliyot» bo'limidagi dvigatel bilan bir xil (rekvizitlar + izoh).
// Kazus o'quv maqsadida tuzilgan; huquqiy tafsilotlar o'qituvchi tomonidan tekshiriladi.

import type { PracticeMaterial, PracticeTask } from './practiceData';
import { art, common, every, facts, re, some, times, within329 } from '../utils/practiceEngine';

export const INVESTIGATION_ORG = 'Chilonzor tumani IIO FMB tergov bo‘limi · Jinoyat ishi 102-2026/TSH-0418';

export const INVESTIGATION_MATERIALS: PracticeMaterial[] = [
  {
    id: 'i1',
    title: '102 xabari (jabrlanuvchi so‘zi)',
    meta: '19.11.2026, 14:42 · Chilonzor tumani IIO FMB',
    text:
      'Karimov Jasur Bahromovich (1987-y.t.): «Menga Telegram orqali bank logotipi tushirilgan akkauntdan xabar keldi. Kartam bloklanishini aytib, tezkor tasdiqlash havolasini ochishimni so‘rashdi. Men bir martalik SMS kodni kiritganimdan 3 daqiqa o‘tib, hisobimdan 42 500 000 so‘m boshqa kartaga o‘tib ketdi.»',
  },
  {
    id: 'i2',
    title: 'Bank ko‘chirmasi',
    meta: '«TuronPay» · 19.11.2026',
    text:
      '14:15:38 — 8600 14** **** 3320 (J.Karimov) kartasidan 8600 57** **** 9104 (D.Tursunov) kartasiga 42 500 000 so‘m o‘tkazilgan. 14:19:11 — 9104 kartadan Yunusobod tumani, 4-mavze, ATM #412 orqali 15 000 000 so‘m naqd yechilgan.',
  },
  {
    id: 'i3',
    title: 'Telegram yozishma va havola',
    meta: 'Jabrlanuvchi telefonidan',
    text:
      '«@orion_verify_bot» akkaunti «milliy-bank-verify[.]uz» soxta havolasini yuborgan. Havola orqali 6 xonali bir martalik SMS (OTP) kod qo‘lga kiritilgan.',
  },
  {
    id: 'i4',
    title: 'Aloqa billingi',
    meta: 'Mobil operator javobi',
    text:
      '19.11.2026 soat 14:15 da IMEI 354892104491820 qurilmasi va IP 185.139.137.44 manzili Yunusobod tumanidagi BS-TSH-104 tayanch stansiyasida qayd etilgan. Qurilma D.Tursunov nomidagi SIM-karta bilan ishlagan.',
  },
  {
    id: 'i5',
    title: 'Gumon qilinuvchi haqida',
    meta: 'IIV tezkor-qidiruv xizmati',
    text:
      'Tursunov Dilshod Alisherovich, 1998-y.t., Toshkent shahri, Yunusobod tumani, 4-mavze, 17-uy, 9-xonadonda yashaydi, vaqtincha ishsiz. ATM #412 kamerasida 14:19 da qora kurtkali shaxs (biometrik moslik 96%) qayd etilgan.',
  },
];

const OPEN = 'Jinoyat ishi 102-2026/TSH-0418';

export const INVESTIGATION_TASKS: Record<number, PracticeTask> = {
  1: {
    id: 'tg-1-raport',
    role: 'tergovchi',
    order: 1,
    action: 'Xabarni ro‘yxatga olish',
    docKind: 'Raport',
    docSubtitle: 'Jinoyat haqidagi xabarni ro‘yxatga olish to‘g‘risida',
    docTitle: 'RAPORT',
    legalBasis: 'JPK 322, 329-moddalar (jinoyat haqidagi xabar va uni tekshirish)',
    brief:
      '102 ga kelgan xabar asosida boshliqqa raport yozing: kim, qachon, qanday usulda, qancha zarar ko‘rgani, xabar qayd daftariga ro‘yxatga olingani va qanday tekshiruv o‘tkazishni taklif qilishingiz.',
    facts: [
      '19.11.2026, soat 14:42 — 102 xabari, Chilonzor tumani IIO FMB.',
      'Arizachi: Karimov Jasur Bahromovich, 1987-y.t.',
      'Usul: Telegram orqali soxta bank havolasi, SMS kod; zarar 42 500 000 so‘m.',
    ],
    structure: [
      'Kimga: tergov bo‘limi boshlig‘iga',
      'Sana, vaqt, joy',
      'Arizachining F.I.Sh. va tug‘ilgan yili',
      'Voqea mazmuni: usul (Telegram, havola, SMS kod) va zarar miqdori',
      'Xabar ro‘yxatga olingani (qayd raqami)',
      'Taklif: tergovga qadar tekshiruv o‘tkazish',
      'Lavozim, unvon, F.I.Sh., imzo',
    ],
    checks: [
      common.date(),
      { id: 'vaqt1', label: 'Xabar kelgan vaqt (soat, daqiqa)', norm: 'Hujjat talabi', test: times(1) },
      common.author(),
      {
        id: 'arizachi',
        label: 'Arizachi: F.I.Sh. va tug‘ilgan yili',
        norm: 'JPK 322-modda',
        critical: true,
        test: every(facts(1, 'Karimov'), re('1987')),
      },
      {
        id: 'usul',
        label: 'Jinoyat usuli: Telegram, soxta havola, SMS kod',
        norm: 'Voqea mazmuni',
        test: facts(2, 'telegram', 'havola', 'sms', 'kod'),
      },
      {
        id: 'zarar',
        label: 'Zarar miqdori: 42 500 000 so‘m',
        norm: 'Voqea mazmuni',
        critical: true,
        test: facts(1, '42 500 000', '42500000', '42,5 mln', '42.5 mln'),
      },
      {
        id: 'royxat',
        label: 'Xabar ro‘yxatga olingani qayd etilgan',
        norm: 'JPK 329-modda',
        critical: true,
        test: re('royxatga ol', 'qayd etil', 'qayd daftar', 'royxatga kirit'),
      },
      {
        id: 'taklif',
        label: 'Taklif: tergovga qadar tekshiruv o‘tkazish',
        norm: 'JPK 329-modda',
        test: re('tergovga qadar tekshiruv', 'tekshiruv otkaz', 'tekshiruv boshla'),
      },
      common.signatures(),
    ],
  },
  2: {
    id: 'tg-2-dalil',
    role: 'tergovchi',
    order: 2,
    action: 'Raqamli dalillarni ishga qo‘shish',
    docKind: 'Qaror',
    docSubtitle: 'Raqamli dalillarni ashyoviy dalil sifatida ishga qo‘shish to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK 81-modda (raqamli va ashyoviy dalillar)',
    brief:
      'Ishga aloqador 3 ta asosiy raqamli dalilni (bank o‘tkazmasi, soxta havola va OTP, billing) ishga qo‘shish haqida qaror yozing. Ishga aloqasi yo‘q ma’lumotni (supermarket xaridi, Sergeli qo‘ng‘irog‘i) qo‘shmang.',
    facts: [
      '14:15:38 — 42 500 000 so‘m 8600****9104 kartasiga o‘tgan.',
      '«milliy-bank-verify[.]uz» havolasi, 6 xonali OTP kod.',
      'IMEI 354892104491820, IP 185.139.137.44, BS-TSH-104.',
    ],
    structure: [
      'Sana, joy, tuzuvchi',
      'ANIQLADIM: qaysi dalillar, qayerdan va qanday olingan',
      'Har bir dalilning ish uchun ahamiyati',
      'QAROR QILDIM: dalillarni ishga qo‘shish, saqlash joyi',
      'Imzo',
    ],
    checks: [
      common.date(),
      common.author(),
      common.aniqladim(),
      {
        id: 'bank',
        label: 'Dalil 1: bank o‘tkazmasi (summa va karta)',
        norm: 'JPK 81-modda',
        critical: true,
        test: every(facts(1, '42 500 000', '42500000'), facts(1, '9104', 'karta')),
      },
      {
        id: 'havola',
        label: 'Dalil 2: soxta havola va OTP kod',
        norm: 'JPK 81-modda',
        test: facts(1, 'milliy-bank-verify', 'havola', 'otp'),
      },
      {
        id: 'billing',
        label: 'Dalil 3: billing (IMEI, IP, tayanch stansiya)',
        norm: 'JPK 81-modda',
        test: facts(1, '354892104491820', '185.139.137.44', 'imei', 'bs-tsh-104'),
      },
      {
        id: 'ortiqcha',
        label: 'Ishga aloqasi yo‘q ma’lumot dalil qilinmagan',
        norm: 'Dalilning aloqadorligi',
        test: (d) => !/supermarket|sergeli/.test(d.norm),
      },
      common.qarorQildim(),
      { id: 'saqlash', label: 'Dalillarni saqlash tartibi ko‘rsatilgan', norm: 'JPK 81-modda', test: re('saqla') },
      common.signatures(),
    ],
  },
  3: {
    id: 'tg-3-qozgatish',
    role: 'tergovchi',
    order: 3,
    action: 'Jinoyat ishini qo‘zg‘atish',
    docKind: 'Qaror',
    docSubtitle: 'Jinoyat ishini qo‘zg‘atish to‘g‘risida',
    docTitle: 'QAROR',
    legalBasis: 'JPK 321, 322, 329-moddalar; JK 168-modda 3-qismi',
    brief:
      'To‘plangan ma’lumotlar asosida jinoyat ishini qo‘zg‘atish haqida qaror yozing. Voqeani, jinoyat belgilarini, moddani (JK 168-modda 3-qism) va qaror nusxasi prokurorga 24 soat ichida yuborilishini ko‘rsating.',
    facts: [
      '19.11.2026, 14:15 — J.Karimov hisobidan 42 500 000 so‘m firibgarlik yo‘li bilan o‘zlashtirilgan.',
      'Pul D.Tursunov nomidagi 8600****9104 kartasiga o‘tgan.',
    ],
    structure: [
      'Sana, joy, tuzuvchi',
      'ANIQLADIM: voqea, usul, zarar',
      'Jinoyat belgilari va asos (JPK moddalari)',
      'QAROR QILDIM: JK 168-modda 3-qismi bilan ish qo‘zg‘atish, ishni o‘z ish yuritishiga olish',
      'Nusxani 24 soat ichida prokurorga yuborish',
      'Imzo',
    ],
    checks: [
      within329('19.11.2026'),
      common.date(),
      common.place(),
      common.author(),
      common.aniqladim(),
      {
        id: 'fakt',
        label: 'Voqea: jabrlanuvchi, sana, zarar miqdori',
        norm: 'JPK 322-modda',
        critical: true,
        test: every(facts(1, 'Karimov'), facts(1, '42 500 000', '42500000')),
      },
      {
        id: 'jk',
        label: 'Kvalifikatsiya: JK 168-modda 3-qismi',
        norm: 'JK 168-modda',
        critical: true,
        test: every(art(168), re('3-qism', '3 qism', 'uchinchi qism')),
      },
      { id: 'jpk', label: 'Protsessual asos (JPK moddalari)', norm: 'JPK 321, 322, 329', test: art(321, 322, 329, 331) },
      common.qarorQildim(),
      {
        id: 'prokuror',
        label: 'Qaror nusxasini 24 soat ichida prokurorga yuborish',
        norm: 'Prokuror nazorati',
        critical: true,
        test: every(re('prokuror'), re('24 soat')),
      },
      common.signatures(),
    ],
  },
  4: {
    id: 'tg-4-soroq',
    role: 'tergovchi',
    order: 4,
    action: 'Gumon qilinuvchini so‘roq qilish',
    docKind: 'Bayonnoma',
    docSubtitle: 'Gumon qilinuvchini so‘roq qilish',
    docTitle: 'BAYONNOMA',
    legalBasis: 'JPK 48-modda (himoyaga bo‘lgan huquq), 90, 92-moddalar',
    brief:
      'D.Tursunovni so‘roq qilish bayonnomasini yozing: shaxsini aniqlang, huquqlarini tushuntiring, advokat ishtirokini qayd eting, savollarni dalillarga (billing, bank, ATM kamera) tayanib bering. Bosim va ishora qiluvchi savollar bo‘lmasin.',
    facts: [
      'Tursunov Dilshod Alisherovich, 1998-y.t., Yunusobod tumani, 4-mavze, 17-uy, 9-xonadon.',
      'Advokat: N. Saidov (order № 214).',
      'U 14:15 da Sergelida bo‘lganini aytmoqda — billing Yunusobodni ko‘rsatadi.',
    ],
    structure: [
      'Sana, joy, boshlangan va tugagan vaqt',
      'So‘roq qiluvchi, ishtirokchilar (advokat)',
      'Shaxsini aniqlash: F.I.Sh., tug‘ilgan yili, yashash joyi',
      'Huquqlari tushuntirildi (advokat, ko‘rsatuv bermaslik huquqi)',
      'Erkin hikoya, so‘ng dalilga tayangan savol-javoblar',
      'Bayonnoma o‘qib berildi, arz va mulohazalar, imzolar',
    ],
    checks: [
      common.date(),
      common.timeRange(),
      common.author(),
      {
        id: 'shaxs',
        label: 'Shaxsi aniqlangan: F.I.Sh., tug‘ilgan yili, yashash joyi',
        norm: 'JPK 90-modda',
        critical: true,
        test: every(facts(1, 'Tursunov'), re('1998'), re('yasha')),
      },
      common.rights('JPK 48-modda'),
      {
        id: 'advokat',
        label: 'Advokat (himoyachi) ishtirok etgani',
        norm: 'JPK 48-modda',
        critical: true,
        test: re('advokat', 'himoyachi'),
      },
      {
        id: 'savol',
        label: 'Savol-javob shaklida yozilgan',
        norm: 'So‘roq tartibi',
        test: every(re('savol'), re('javob')),
      },
      {
        id: 'dalil-savol',
        label: 'Savollar dalillarga tayangan (billing, bank, ATM)',
        norm: 'So‘roq taktikasi',
        test: facts(1, '354892104491820', '185.139.137.44', 'imei', 'atm', '9104', 'billing'),
      },
      {
        id: 'bosimsiz',
        label: 'Bosim yoki qo‘rqitish yo‘q',
        norm: 'JPK: zo‘rlik va tahdid taqiqlanadi',
        critical: true,
        test: (d) => !/tan ol|qamalasan|qamab|aks holda|majbur qil/.test(d.norm),
      },
      common.readBack(),
      common.signatures(),
    ],
  },
  5: {
    id: 'tg-5-ayblov',
    role: 'tergovchi',
    order: 5,
    action: 'Ayblov xulosasi',
    docKind: 'Ayblov xulosasi',
    docSubtitle: 'Jinoyat ishi bo‘yicha',
    docTitle: 'AYBLOV XULOSASI',
    legalBasis: 'JPK (ayblov xulosasini tuzish talablari); JK 168-modda 3-qismi',
    brief:
      'Prokurorga yuboriladigan ayblov xulosasini yozing: ayblanuvchi, aybning mazmuni, dalillar ro‘yxati, kvalifikatsiya, zararni qoplash va ishni sudga yuborish taklifi.',
    facts: [
      'Ayblanuvchi: Tursunov Dilshod Alisherovich, 1998-y.t.',
      'Zarar 42 500 000 so‘m; 27 500 000 so‘m kartada muzlatilgan.',
      'Dalillar: bank ko‘chirmasi, Telegram yozishma, billing, ATM kamera yozuvi, kompyuter-texnik ekspertiza.',
    ],
    structure: [
      'Ayblanuvchi haqida ma’lumot',
      'Aybning mazmuni: vaqt, joy, usul, zarar',
      'Ayblovni tasdiqlovchi dalillar ro‘yxati',
      'Kvalifikatsiya: JK 168-modda 3-qismi',
      'Zararni qoplash choralari',
      'Ishni sudga yuborish taklifi, sana, imzo',
    ],
    checks: [
      common.date(),
      common.author(),
      {
        id: 'ayblanuvchi',
        label: 'Ayblanuvchi: F.I.Sh. va tug‘ilgan yili',
        norm: 'Ayblov xulosasi tarkibi',
        critical: true,
        test: every(facts(1, 'Tursunov'), re('1998')),
      },
      {
        id: 'mazmun',
        label: 'Aybning mazmuni: vaqt va zarar miqdori',
        norm: 'Ayblov xulosasi tarkibi',
        critical: true,
        test: every(times(1), facts(1, '42 500 000', '42500000')),
      },
      {
        id: 'dalillar',
        label: 'Dalillar ro‘yxati (kamida 3 tasi)',
        norm: 'Ayblov xulosasi tarkibi',
        critical: true,
        test: facts(3, 'bank', 'billing', 'telegram', 'kamera', 'ekspertiza', 'imei', 'havola'),
      },
      {
        id: 'jk',
        label: 'Kvalifikatsiya: JK 168-modda 3-qismi',
        norm: 'JK 168-modda',
        critical: true,
        test: every(art(168), re('3-qism', '3 qism', 'uchinchi qism')),
      },
      { id: 'zarar', label: 'Zararni qoplash choralari', norm: 'Zararni qoplash', test: some(re('muzlat'), re('qopla'), re('undir')) },
      { id: 'sud', label: 'Ishni sudga yuborish taklifi', norm: 'Ayblov xulosasi tarkibi', critical: true, test: re('sudga') },
      common.signatures(),
    ],
  },
  6: {
    id: 'tg-6-nutq',
    role: 'prokuror',
    order: 6,
    action: 'Sudda ayblovni asoslash',
    docKind: 'Nutq',
    docSubtitle: 'Sud muzokarasida ayblovni asoslash',
    docTitle: 'NUTQ',
    legalBasis: 'Sud muzokarasi; JK 168-modda 3-qismi',
    brief:
      'Endi siz prokurorsiz — davlat ayblovchisi (sudda ayblovni tergovchi emas, prokuror asoslaydi). Sudda qisqa nutq yozing: ayb nima, uni qaysi dalillar isbotlaydi, dalillar qonuniy olingani (bayonnoma, advokat ishtirokida so‘roq), kvalifikatsiya va jazo hamda zararni undirish bo‘yicha taklif.',
    facts: [
      'Billing alibini rad etadi: 14:15 da qurilma Yunusobodda bo‘lgan.',
      'ATM #412 kamerasi: 14:19 da pul yechgan shaxs.',
      'So‘roq advokat ishtirokida o‘tkazilgan.',
    ],
    structure: [
      'Murojaat: «Hurmatli sud!»',
      'Aybning qisqa mazmuni',
      'Dalillar va ular nimani isbotlaydi',
      'Dalillar qonuniy olingani',
      'Kvalifikatsiya, jazo va zararni undirish bo‘yicha taklif',
    ],
    checks: [
      { id: 'murojaat', label: 'Sudga murojaat', norm: 'Nutq tuzilishi', test: re('hurmatli sud', 'raislik', 'sudya') },
      {
        id: 'ayb',
        label: 'Aybning mazmuni: kim va qancha zarar',
        norm: 'Nutq tuzilishi',
        critical: true,
        test: every(facts(1, 'Tursunov'), facts(1, '42 500 000', '42500000', '42,5')),
      },
      {
        id: 'dalillar',
        label: 'Kamida 3 ta dalil va ular nimani isbotlashi',
        norm: 'Dalillarni baholash',
        critical: true,
        test: facts(3, 'bank', 'billing', 'telegram', 'kamera', 'ekspertiza', 'imei', 'havola', 'atm'),
      },
      {
        id: 'qonuniy',
        label: 'Dalillar qonuniy olingani (bayonnoma, advokat)',
        norm: 'Dalilning maqbulligi',
        critical: true,
        test: every(re('qonuniy', 'bayonnoma'), re('advokat', 'himoyachi')),
      },
      {
        id: 'jk',
        label: 'Kvalifikatsiya: JK 168-modda 3-qismi',
        norm: 'JK 168-modda',
        critical: true,
        test: art(168),
      },
      { id: 'jazo', label: 'Jazo bo‘yicha taklif', norm: 'Nutq tuzilishi', test: re('jazo', 'tayinla') },
      { id: 'undirish', label: 'Zararni undirish bo‘yicha taklif', norm: 'Zararni qoplash', test: re('undir', 'qopla') },
      common.length(80),
    ],
  },
};

/** Demo uchun: chala (qabul qilinmaydigan) qoralama — xatoni ko'rsatish uchun */
export const INVESTIGATION_DRAFTS: Record<number, string> = {
  1: '2026-yil 19-noyabr. Bugun bir fuqaro qo‘ng‘iroq qilib, kartasidan pul yechib olinganini aytdi. Telegramda kimdir unga yozgan. Voqea bo‘yicha tegishli chora ko‘rish kerak deb hisoblayman. Hozircha rasmiylashtirmasdan o‘zim gaplashib ko‘raman, keyin qaror qilamiz.',
  2: '2026-yil 20-noyabr. Ish bo‘yicha bir qancha ma’lumotlar to‘plandi: bank ko‘chirmasi, supermarketdagi xarid va Sergelidan qilingan qo‘ng‘iroq. Bularning barchasi ishga kerak bo‘lishi mumkin, shuning uchun hammasini ishga qo‘shish lozim deb hisoblayman.',
  3: '2026-yil 20-noyabr, Toshkent shahri. Fuqaro Karimovning kartasidan pul o‘g‘irlangan. Bu jinoyat, shuning uchun ish ochish kerak. Gumonlanuvchi Tursunov bo‘lishi mumkin. Ish bo‘yicha tergov boshlanadi va natijasi keyin ma’lum qilinadi. Kerakli hujjatlar keyinroq tayyorlanadi.',
  4: '2026-yil 21-noyabr. Tursunov so‘roq qilindi. Unga tan olsang yengil bo‘ladi, aks holda qamalasan deb aytildi. U o‘zini aybsiz deb aytdi va Sergelida bo‘lganini da’vo qildi. Savollarga to‘liq javob bermadi. Keyingi safar yana so‘roq qilinadi.',
  5: '2026-yil 25-noyabr. Tursunov Dilshod fuqaro Karimovni aldab, uning pulini olgan. Bu firibgarlik. Uning aybi isbotlangan deb hisoblayman va ish bo‘yicha tegishli qaror qabul qilinishini so‘rayman. Barcha to‘plangan materiallar ham ilova qilinadi.',
  6: 'Hurmatli sud! Tursunov aybdor, chunki hamma narsa shuni ko‘rsatmoqda. Uning o‘zi ham ko‘p narsani aytmadi, demak yashirmoqda. Uni qattiq jazolashingizni so‘rayman, chunki bunday odamlar jamiyat uchun xavfli. Boshqa aytadigan gapim yo‘q.',
};

/** Demo uchun: to'liq namuna (qabul qilinadigan) — o'qituvchi taqqoslashi uchun */
export const INVESTIGATION_SAMPLES: Record<number, string> = {
  1: `Chilonzor tumani IIO FMB tergov bo‘limi boshlig‘iga

R A P O R T

2026-yil 19-noyabr, Toshkent shahri, Chilonzor tumani.

Ma’lum qilamanki, 19.11.2026 soat 14:42 da 102 navbatchilik qismiga fuqaro Karimov Jasur Bahromovich (1987-y.t.) murojaat qildi. Uning so‘ziga ko‘ra, Telegram orqali bank logotipi tushirilgan akkauntdan «kartangiz bloklanadi» degan xabar kelgan, u yuborilgan soxta havolani ochib, bir martalik SMS kodni kiritgan. Shundan so‘ng uning hisobidan 42 500 000 so‘m boshqa kartaga o‘tkazilgan.

Xabar jinoyatlar to‘g‘risidagi xabarlarni qayd etish daftariga 418-raqam bilan ro‘yxatga olindi.

Yuqoridagilarga asosan tergovga qadar tekshiruv o‘tkazishni, bank va mobil operatordan ma’lumot so‘rashni taklif qilaman.

Tergovchi, leytenant Qodirov T.
Imzo: ________`,
  2: `Raqamli dalillarni ashyoviy dalil sifatida ishga qo‘shish to‘g‘risida
QAROR

2026-yil 20-noyabr, Toshkent shahri.

Chilonzor tumani IIO FMB tergovchisi, leytenant Qodirov T., jinoyat ishi 102-2026/TSH-0418 materiallarini ko‘rib chiqib,

ANIQLADIM:
1. Bank ko‘chirmasiga ko‘ra, 19.11.2026 soat 14:15:38 da J.Karimov kartasidan 42 500 000 so‘m D.Tursunov nomidagi 8600****9104 kartasiga o‘tkazilgan. Bu pul qayerga ketganini isbotlaydi.
2. Jabrlanuvchi telefonidagi Telegram yozishmada «milliy-bank-verify[.]uz» soxta havolasi orqali 6 xonali OTP kod qo‘lga kiritilgani qayd etilgan. Bu aldash usulini isbotlaydi.
3. Aloqa billingiga ko‘ra, soat 14:15 da IMEI 354892104491820 qurilmasi va IP 185.139.137.44 Yunusobod BS-TSH-104 tayanch stansiyasida qayd etilgan. Bu gumon qilinuvchining joylashuvini isbotlaydi.

JPK 81-moddasiga asoslanib,

QAROR QILDIM:
1. Yuqoridagi uchta raqamli ma’lumotni ashyoviy dalil sifatida ishga qo‘shish.
2. Elektron nusxalarni muhrlangan disk va xesh-qiymati bilan tergov bo‘limida saqlash.

Tergovchi, leytenant Qodirov T.
Imzo: ________`,
  3: `Jinoyat ishini qo‘zg‘atish to‘g‘risida
QAROR

2026-yil 20-noyabr, Toshkent shahri, Chilonzor tumani.

Chilonzor tumani IIO FMB tergovchisi, leytenant Qodirov T., fuqaro J.Karimovning arizasi bo‘yicha tergovga qadar tekshiruv materiallarini ko‘rib chiqib,

ANIQLADIM:
19.11.2026 soat 14:15 da noma’lum shaxs Telegram orqali o‘zini bank xodimi deb tanishtirib, fuqaro Karimov Jasur Bahromovichga soxta havola yuborgan va SMS kodni qo‘lga kiritib, uning kartasidan 42 500 000 so‘mni D.Tursunov nomidagi 8600****9104 kartasiga o‘tkazgan. Bu harakatlarda axborot texnologiyalaridan foydalanib, ko‘p miqdorda firibgarlik belgilari mavjud.

JPK 321, 322 va 329-moddalariga asoslanib,

QAROR QILDIM:
1. JK 168-moddasi 3-qismi belgilari bo‘yicha jinoyat ishi qo‘zg‘atilsin va o‘z ish yuritishimga qabul qilinsin.
2. Ushbu qaror nusxasi 24 soat ichida Chilonzor tumani prokuroriga yuborilsin.

Tergovchi, leytenant Qodirov T.
Imzo: ________`,
  4: `Gumon qilinuvchini so‘roq qilish
BAYONNOMA

2026-yil 21-noyabr, Toshkent shahri, Chilonzor tumani IIO FMB, 14-xona.
So‘roq boshlandi: 10:05. So‘roq tamom bo‘ldi: 11:20.

Tergovchi, leytenant Qodirov T., jinoyat ishi 102-2026/TSH-0418 bo‘yicha himoyachi — advokat N. Saidov (order № 214) ishtirokida gumon qilinuvchini so‘roq qildi.

Shaxsi: Tursunov Dilshod Alisherovich, 1998-yil tug‘ilgan, Toshkent shahri, Yunusobod tumani, 4-mavze, 17-uy, 9-xonadonda yashaydi, o‘zbek tilida ko‘rsatuv beradi.

Gumon qilinuvchiga uning huquqlari tushuntirildi: himoyachiga ega bo‘lish, ko‘rsatuv berishdan bosh tortish, ona tilida ko‘rsatuv berish huquqi. Huquqlarim tushuntirildi, advokatim ishtirok etmoqda: ________ (imzo)

Erkin hikoya: 19-noyabr kuni Sergeli tumanidagi avtoustaxonada bo‘lganman, bank kartamni bir tanishim so‘rab olgan edi.

Savol: 19.11.2026 soat 14:15 da IMEI 354892104491820 qurilmangiz va IP 185.139.137.44 Yunusobod BS-TSH-104 stansiyasida qayd etilgan. Buni qanday izohlaysiz?
Javob: Izoh bera olmayman.

Savol: Soat 14:19 da ATM #412 kamerasida 8600****9104 kartangizdan pul yechayotgan shaxs kim?
Javob: Advokatim bilan maslahatlashib, keyin javob beraman.

Bayonnoma o‘qib berildi, arz va mulohazalar yo‘q.
Gumon qilinuvchi: ________ (imzo)   Advokat: ________ (imzo)
Tergovchi, leytenant Qodirov T.: ________ (imzo)`,
  5: `Jinoyat ishi 102-2026/TSH-0418 bo‘yicha
AYBLOV XULOSASI

2026-yil 28-noyabr, Toshkent shahri.

Ayblanuvchi: Tursunov Dilshod Alisherovich, 1998-yil tug‘ilgan, Toshkent shahri, Yunusobod tumanida yashaydi.

Aybning mazmuni: Tursunov D.A. 19.11.2026 soat 14:15 da Telegramdagi «@orion_verify_bot» akkaunti orqali soxta bank havolasini yuborib, fuqaro J.Karimovdan SMS kodni qo‘lga kiritgan va uning kartasidan 42 500 000 so‘mni o‘z nomidagi 8600****9104 kartasiga o‘tkazib, soat 14:19 da ATM #412 orqali 15 000 000 so‘mni naqd yechgan.

Ayblovni tasdiqlovchi dalillar: bank ko‘chirmasi; Telegram yozishmasi va soxta havola; aloqa billingi (IMEI 354892104491820); ATM #412 kamera yozuvi; kompyuter-texnik ekspertiza xulosasi; jabrlanuvchi va guvohlar ko‘rsatuvlari.

Kvalifikatsiya: JK 168-moddasi 3-qismi — axborot texnologiyalaridan foydalanib, ko‘p miqdorda firibgarlik.

Zararni qoplash: ayblanuvchi kartasidagi 27 500 000 so‘m muzlatilgan, qolgan qismini undirish so‘raladi.

Jinoyat ishi sudga yuborish uchun prokurorga taqdim etiladi.

Tergovchi, leytenant Qodirov T.
Imzo: ________`,
  6: `Hurmatli sud!

Sudlanuvchi Tursunov Dilshod Alisherovich 19.11.2026 kuni fuqaro J.Karimovni Telegram orqali aldab, 42 500 000 so‘mni o‘zlashtirgan.

Buni quyidagi dalillar isbotlaydi. Bank ko‘chirmasi pul aynan sudlanuvchining 8600****9104 kartasiga o‘tganini ko‘rsatadi. Aloqa billingi soat 14:15 da uning qurilmasi (IMEI 354892104491820) Yunusobodda bo‘lganini tasdiqlaydi va «Sergelida edim» degan alibini rad etadi. ATM #412 kamerasi 14:19 da pul yechgan shaxsni qayd etgan. Telegram yozishmasidagi soxta havola aldash usulini ko‘rsatadi.

Barcha dalillar qonuniy olingan: olib qo‘yish bayonnoma bilan rasmiylashtirilgan, so‘roq advokat ishtirokida, huquqlar tushuntirilgan holda o‘tkazilgan.

Sudlanuvchining harakatlari JK 168-moddasi 3-qismi bilan to‘g‘ri kvalifikatsiya qilingan. Unga qonunda belgilangan doirada jazo tayinlashni va jabrlanuvchiga yetkazilgan zararni to‘liq undirishni so‘rayman.`,
};

// ------------------------------------------------------------------ prokuror nazorati (5-qadam, qo'shimcha)
// «Virtual amaliyot»dagi prokuror yordamchisi kabi: tergovchi yozgan ayblov xulosasini prokuror tekshiradi
// va asoslangan qaror chiqaradi (tasdiqlash yoki qo'shimcha tergovga qaytarish).

export const PROSECUTOR_ORG = 'Chilonzor tumani prokuraturasi';

export const PROSECUTOR_TASK: PracticeTask = {
  id: 'tg-5p-prokuror',
  role: 'prokuror',
  order: 5,
  action: 'Prokuror nazorati',
  docKind: 'Rezolyutsiya',
  docSubtitle: 'Ayblov xulosasi bo‘yicha prokuror',
  docTitle: 'XULOSASI',
  legalBasis: '«Prokuratura to‘g‘risida»gi Qonun; JPK (prokuror nazorati)',
  brief:
    'Siz endi prokurorsiz. Tergovchi yozgan ayblov xulosasini (chapdagi birinchi material) o‘qing: dalillar yetarlimi, qonuniy olinganmi (so‘roq advokat bilan o‘tganmi), modda to‘g‘ri tanlanganmi. So‘ng qaror yozing: tasdiqlab sudga yuborish yoki kamchiliklarni ko‘rsatib qo‘shimcha tergovga qaytarish.',
  facts: [
    'Ayblanuvchi: Tursunov D.A., JK 168-modda 3-qismi.',
    'Dalillar: bank ko‘chirmasi, billing, Telegram yozishma, ATM kamera, ekspertiza.',
    'So‘roq advokat ishtirokida o‘tkazilganmi — tekshiring.',
  ],
  structure: [
    'Prokurorning lavozimi, unvoni, F.I.Sh., sana',
    'Nima tekshirildi: ayblov xulosasi va ish materiallari',
    'Dalillarning yetarliligi va qonuniyligi bo‘yicha xulosa',
    'Kvalifikatsiya (JK 168-modda 3-qism) to‘g‘rimi',
    'Ayblanuvchining himoyaga bo‘lgan huquqi ta’minlanganmi',
    'Qaror: tasdiqlash va sudga yuborish YOKI qo‘shimcha tergovga qaytarish (sababi bilan)',
    'Imzo',
  ],
  checks: [
    common.date(),
    common.author('prokuror'),
    {
      id: 'organildi',
      label: 'Nima tekshirilgani: ayblov xulosasi va ish materiallari',
      norm: 'Prokuror nazorati',
      critical: true,
      test: every(re('ayblov xulosa'), re('organ', 'tekshir', 'korib chiq')),
    },
    {
      id: 'dalil',
      label: 'Dalillarning yetarliligi va qonuniyligi baholangan',
      norm: 'Dalillarni baholash',
      critical: true,
      test: every(re('dalil'), re('yetarli', 'qonuniy', 'maqbul')),
    },
    {
      id: 'jk',
      label: 'Kvalifikatsiya tekshirilgan: JK 168-modda',
      norm: 'JK 168-modda',
      test: art(168),
    },
    {
      id: 'himoya',
      label: 'Himoyaga bo‘lgan huquq (advokat) tekshirilgan',
      norm: 'JPK 48-modda',
      test: re('advokat', 'himoya'),
    },
    {
      id: 'qaror',
      label: 'Aniq qaror: tasdiqlash va sudga yuborish YOKI qo‘shimcha tergovga qaytarish',
      norm: 'Prokuror nazorati',
      critical: true,
      test: some(every(re('tasdiqla'), re('sudga')), every(re('qaytar'), re('qoshimcha tergov'))),
    },
    common.signatures(),
  ],
};

export const PROSECUTOR_DRAFT =
  '2026-yil 29-noyabr. Ayblov xulosasi keldi. Menimcha hammasi joyida, tergovchi juda yaxshi ishlagan va hech qanday muammo ko‘rinmaydi. Ishni ko‘rib chiqish uchun yuboramiz, sudda o‘zi aniq bo‘ladi. Qo‘shimcha savollar bo‘lsa, ular keyinroq alohida hal qilinadi.';

export const PROSECUTOR_SAMPLE = `Ayblov xulosasi bo‘yicha prokuror
XULOSASI

2026-yil 29-noyabr, Toshkent shahri.

Chilonzor tumani prokurori yordamchisi, adliya kichik maslahatchisi Qodirov T., jinoyat ishi 102-2026/TSH-0418 bo‘yicha tergovchi tomonidan tuzilgan ayblov xulosasini va ish materiallarini o‘rganib chiqdi.

Aniqlandi: ayblanuvchi Tursunov D.A.ning aybi bank ko‘chirmasi, aloqa billingi (IMEI 354892104491820), Telegram yozishmasi, ATM #412 kamera yozuvi va kompyuter-texnik ekspertiza xulosasi bilan tasdiqlanadi. Dalillar yetarli va qonuniy tartibda — bayonnomalar bilan rasmiylashtirilgan holda olingan. Gumon qilinuvchi advokat ishtirokida so‘roq qilingan, himoyaga bo‘lgan huquqi ta’minlangan. Harakatlar JK 168-moddasi 3-qismi bilan to‘g‘ri kvalifikatsiya qilingan.

Qaror: ayblov xulosasi tasdiqlansin va jinoyat ishi ko‘rib chiqish uchun sudga yuborilsin.

Prokuror yordamchisi Qodirov T.
Imzo: ________`;
