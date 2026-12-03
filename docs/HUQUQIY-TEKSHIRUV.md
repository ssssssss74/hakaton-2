# Huquqshunos uchun tekshirish ro‘yxati (JPK bo‘yicha)

Platformadagi bosqichlar JPK 329, 330, 331, 333, 335, 350-moddalariga (lex.uz, rus tilidagi matn) moslab qayta tuzildi.
Quyidagilarni amaldagi tahrir bo‘yicha huquqshunos tasdiqlashi kerak. Har bandga ✓ yoki izoh yozing.

## 1. Bosqichlar ketma-ketligi
- [ ] Tergovga qadar tekshiruv: 10 sutka, prokuror istisno hollarda 1 oygacha uzaytiradi (JPK 329).
- [ ] Tekshiruvda ruxsat etilgan harakatlar: hujjat va tushuntirish olish, ushlash, shaxsiy tintuv, olib qo‘yish,
      hodisa joyini ko‘zdan kechirish, ekspertiza, taftish, tezkor-qidiruv topshiriqlari. Boshqalari — faqat ish qo‘zg‘atilgandan keyin.
- [ ] Tekshiruv natijasida bitta qaror: ish qo‘zg‘atish / rad etish / tergovga qarashliligi bo‘yicha yuborish (JPK 330, 333, 335).
- [ ] Dastlabki tergov ish yurituvga qabul qilingandan boshlanadi (JPK 350).
- [ ] Tadbirkorlik subyektiga uning faoliyati bo‘yicha ish qo‘zg‘atish — prokuror roziligi bilan (JPK 331). Qaysi darajadagi prokuror?
- [ ] Gumon qilinuvchi so‘rog‘i ish qo‘zg‘atilgandan keyin; ushlash esa undan oldin ham mumkin (JPK 222, 224).
- [ ] Ayblov xulosasidan oldin ayblanuvchi tariqasida jalb qilish va ayblov e’lon qilish majburiy.
- [ ] Sudda ayblovni prokuror (davlat ayblovchisi) asoslaydi, tergovchi emas.

## 2. Fayllar (hujjat namunalari va tekshiruv qoidalari)
| Fayl | Nima bor |
|---|---|
| `src/data/investigationDocs.ts` | Kiberfiribgarlik kazusi (JK 168): raport, ish qo‘zg‘atish, dalillarni ishga qo‘shish, so‘roq, ayblov xulosasi, prokuror xulosasi, sud nutqi |
| `src/data/cases/kiberExtra.ts` | Kiber kazusi: ayblanuvchi tariqasida jalb qilish qarori |
| `src/data/cases/ogrilik.ts` | O‘g‘rilik kazusi (JK 169): 6 qadam + prokuror nazorati |
| `src/data/cases/index.ts` | Qadamlar tartibi, bosqich nomlari, virtual sud matni |
| `src/data/universal/crimes.ts` | «Istalgan jinoyat ishi»: 13 ta JK moddasi va kazus ma’lumotlari — modda nomlarini tekshiring |
| `src/data/universal/actions.ts` | 17 ta JPK harakati, har birining majburiy rekvizitlari va tartib buzilishi qoidalari (`findViolations`) |
| `src/utils/practiceEngine.ts` | Umumiy rekvizitlar (sana, tuzuvchi, huquqlar, imzolar), JPK 329 muddat tekshiruvi (`within329`) |
| `src/data/practiceData.ts` | Virtual amaliyot: 6 ta prokuror va 16 ta tergovchi vazifasi |

## 3. Alohida tekshirish kerak
- [ ] JK moddalari nomlari: 97, 104, 164, 165, 166, 167, 168, 169, 184, 210, 266, 273, 277.
- [ ] JK 184 bo‘yicha ish tergovi qaysi organga tegishli (hozir: Bosh prokuratura huzuridagi Departament deb yozilgan).
- [ ] JK 210 bo‘yicha tergovga qarashlilik (hozir: prokuratura).
- [ ] Xolislar qaysi harakatlarda majburiy va qachon videoyozuv bilan almashtiriladi.
- [ ] Qamoqqa olish — sud qarori bilan, tergovchi iltimosnomasi prokuror roziligi bilan.

O‘quv trenajyori: barcha ismlar, manzillar va raqamlar o‘ylab topilgan.
