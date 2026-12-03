// Kiber kazusi: ayblov xulosasidan oldin majburiy bo'lgan «ayblanuvchi tariqasida jalb qilish»
// (ayblov e'lon qilinmasdan ayblov xulosasi tuzilmaydi). 5-qadamda ayblov xulosasidan oldin turadi.
import type { PracticeTask } from '../practiceData';
import { art, common, every, facts, re } from '../../utils/practiceEngine';

export const KIBER_JALB_TASK: PracticeTask = {
  id: 'tg-5a-jalb',
  role: 'tergovchi',
  order: 5,
  action: 'Ayblanuvchi tariqasida jalb qilish',
  docKind: 'Qaror',
  docSubtitle: 'Ayblanuvchi tariqasida ishda ishtirok etishga jalb qilish to‘g‘risida',
  docTitle: 'QAROR',
  legalBasis: 'JPK (ayblanuvchi tariqasida jalb qilish va ayblov e’lon qilish); JK 168-modda 3-qismi',
  brief:
    'Ayblov xulosasidan oldin ayblov e’lon qilinishi shart. D.Tursunovni ayblanuvchi tariqasida jalb qilish haqida qaror yozing: ayblov mazmuni (vaqt, usul, summa), dalillar, JK moddasi va ayblov advokat ishtirokida e’lon qilinishi.',
  facts: [
    '19.11.2026, 14:15 — soxta «milliy-bank-verify[.]uz» havolasi orqali OTP kod olingan, 42 500 000 so‘m o‘tkazilgan.',
    'Dalillar: bank ko‘chirmasi, billing (IMEI 354892104491820), ATM #412 kamerasi.',
    'Advokat: N. Saidov (order № 214).',
  ],
  structure: ['Sana, joy, tuzuvchi', 'ANIQLADIM: ayblov mazmuni (vaqt, usul, summa)', 'Dalillar', 'QAROR QILDIM: jalb qilinsin, JK moddasi', 'Ayblov advokat ishtirokida e’lon qilinsin', 'Imzo'],
  checks: [
    common.date(),
    common.author(),
    common.aniqladim(),
    { id: 'kim', label: 'Kim: Tursunov Dilshod Alisherovich', norm: 'Ayblov', critical: true, test: facts(1, 'Tursunov') },
    { id: 'mazmun', label: 'Ayblov mazmuni: sana, usul va summa', norm: 'Ayblov aniq bo‘lishi kerak', critical: true, test: every(facts(1, '19.11.2026', '19-noyabr'), facts(1, '42 500 000', '42500000')) },
    { id: 'dalil', label: 'Dalillar ko‘rsatilgan', norm: 'Ayblov asoslanganligi', test: facts(2, 'billing', 'bank', 'kamera', 'imei') },
    { id: 'jk', label: 'Kvalifikatsiya: JK 168-modda', norm: 'JK 168-modda', critical: true, test: art(168) },
    common.qarorQildim(),
    { id: 'elon', label: 'Ayblov advokat ishtirokida e’lon qilinishi', norm: 'Ayblov e’lon qilish tartibi', critical: true, test: every(re('elon'), re('advokat', 'himoyachi')) },
    common.signatures(),
  ],
};

export const KIBER_JALB_DRAFT =
  '2026-yil 25-noyabr. Tursunov aybdor ekani aniq, chunki pul uning kartasiga tushgan. Uni ayblanuvchi qilish kerak, bu haqda keyin aytamiz. Qolgan tafsilotlar keyinroq aniqlanib, kerak bo‘lsa alohida hujjat bilan qo‘shimcha ravishda rasmiylashtiriladi deb hisoblayman. Hozircha shu yetarli.';

export const KIBER_JALB_SAMPLE = `Ayblanuvchi tariqasida ishda ishtirok etishga jalb qilish to‘g‘risida
QAROR

2026-yil 25-noyabr, Toshkent shahri, Chilonzor tumani.

Chilonzor tumani IIO FMB tergovchisi, leytenant Qodirov T., jinoyat ishi 102-2026/TSH-0418 materiallarini ko‘rib chiqib,

ANIQLADIM:
Tursunov Dilshod Alisherovich 19.11.2026 kuni soat 14:15 da bank xodimi nomidan Telegram orqali soxta «milliy-bank-verify[.]uz» havolasini yuborib, aldov yo‘li bilan J.Karimovning OTP kodini olgan va uning kartasidan 42 500 000 so‘mni o‘zining 8600****9104 kartasiga o‘tkazgan.

Bu bank ko‘chirmasi, billing ma’lumoti (IMEI 354892104491820) va ATM #412 kamerasi yozuvi bilan tasdiqlanadi.

QAROR QILDIM:
1. Tursunov Dilshod Alisherovich JK 168-moddasi 3-qismi (firibgarlik) bo‘yicha ayblanuvchi tariqasida ishda ishtirok etishga jalb qilinsin.
2. Ayblov advokat N. Saidov ishtirokida e’lon qilinsin, ayblanuvchiga huquqlari tushuntirilsin.

Tergovchi, leytenant Qodirov T.
Imzo: ________`;
