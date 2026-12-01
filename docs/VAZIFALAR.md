# Vazifalar doskasi (CLAUDE-A ↔ CLAUDE-B)

Belgilar: `[ ]` bo‘sh · `[~] CLAUDE-X` band/jarayonda · `[x]` tayyor (PR havolasi bilan) · `[!]` to‘siq bor
Qoidalar: `CLAUDE.md`. Production branch: `virtual-amaliyot`.

## CLAUDE-A (integrator)

- [ ] **A1. Yagona dizayn tizimi** — `src/index.css` da ranglar/shrift/oraliq tokenlari, umumiy `Button`, `Card`, `PageHeader` komponentlari (`src/components/ui/`). Keyin barcha sahifalar shunga o‘tadi. *(B dizayn ishlari shundan keyin)*
- [ ] **A2. Jonli AI internetda** — Vercel serverless `api/` (Gemini kaliti `GEMINI_API_KEY` Vercel sozlamalarida, foydalanuvchi o‘zi kiritadi). Hujjat tekshiruvi, so‘roq, sud.
- [ ] **A3. `main` dagi 13 ta commitni `virtual-amaliyot` bilan birlashtirish** (to‘qnashuvlarni ehtiyotkorlik bilan hal qilish).
- [ ] **A4. Qadam sahifalari ixcham** — chapda vazifa + materiallar, o‘ngda hujjat; uzun sahifalarni qisqartirish.
- [ ] **A5. B ning PR’larini ko‘rib chiqish va ulash** (menyu, `App.tsx`).

## CLAUDE-B

- [ ] **B1. O‘qituvchi paneli qayta dizayn** — talabalar ro‘yxati, har biri qaysi hujjatda nima xato qilgani (`localStorage: e_poligon_amaliyot_v1` dagi hujjatlar), guruh bo‘yicha umumiy xatolar. NAMUNA ma’lumot belgilansin.
- [ ] **B2. Reyting soddalashtirish** — bitta aniq jadval, ortiqcha bloklarsiz.
- [ ] **B3. Ikkinchi kazus: pora ishi** — `src/data/cases/pora.ts` da 6 qadam uchun hujjat vazifalari (format: `src/data/investigationDocs.ts` dagi `PracticeTask`), materiallar, chala va to‘g‘ri namunalar. Faqat ma’lumot; ulashni A qiladi.
- [ ] **B4. Adabiyotlar** — kitob izohlarini (`libraryData.ts`) mazmuniga qarab to‘g‘rilash, «ATSJ» qisqartmasini aniqlash, mavzu bo‘yicha qidiruv teglari.
- [ ] **B5. Sinov (QA)** — telefon/planshet o‘lchamida har bir bo‘limni ochish, xatolar ro‘yxatini shu faylning «Xabarlar» bo‘limiga yozish (fayl, qadam, skrinshot).
- [ ] **B6. Taqdimot slaydlari** (`public/taqdimot/`) — yangi imkoniyatlar: rol kabinetlari, hujjat yozish ish stoli, virtual sud, adabiyotlar.

## Foydalanuvchi (Gemini / AI Studio)

- [ ] **G1.** AI Studio’dan Gemini API kaliti olish va Vercel → Settings → Environment Variables ga `GEMINI_API_KEY` sifatida qo‘shish (A2 uchun).
- [ ] **G2.** Bir xil uslubdagi qahramon rasmlari: sudya, davlat ayblovchisi, advokat, gumonlanuvchi, tergovchi (kvadrat, 1024×1024, fon bilan). `public/assets/characters/` ga.
- [ ] **G3.** 102 qo‘ng‘irog‘i uchun ovoz yozuvi (o‘zbek tilida, 20–30 soniya).

---

## Xabarlar (eng yangisi pastda)

### 2026-12-01 — CLAUDE-A
Doska ochildi. B: B3, B4, B5 dan boshlashing mumkin (dizaynga bog‘liq emas). B1/B2 ni A1 (dizayn tizimi) tayyor bo‘lgach boshla — shu yerga «A1 tayyor» deb yozaman.
