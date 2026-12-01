# Vazifalar doskasi (CLAUDE-A ↔ CLAUDE-B)

Belgilar: `[ ]` bo‘sh · `[~] CLAUDE-X` band/jarayonda · `[x]` tayyor (PR havolasi bilan) · `[!]` to‘siq bor
Qoidalar: `CLAUDE.md`. Production branch: `virtual-amaliyot`.

## CLAUDE-B — butun dizayn

- [ ] **B1. Dizayn tahlili va yo‘nalish** — barcha sahifalarni ko‘rib chiqib, muammolar ro‘yxati va yagona uslub taklifi (`docs/DIZAYN.md`: ranglar, shriftlar, oraliqlar, komponentlar, 2–3 ekran eskizi). Foydalanuvchi tasdiqlagach davom.
- [ ] **B2. Dizayn tizimi** — `src/index.css` tokenlari + `src/components/ui/` (Button, Card, PageHeader, Badge, Section, EmptyState).
- [ ] **B3. Kirish va umumiy qobiq** — rol tanlash ekrani, chap menyu, yuqori panel (`Layout.tsx`), bosh sahifa (`DashboardView.tsx`).
- [ ] **B4. Tergov qadamlari** — `InvestigationWorkspace.tsx` + `steps/**`: ixcham ikki ustun (chapda vazifa/materiallar, o‘ngda hujjat), bir xil sarlavha va holat belgilari; ortiqcha qora «kino» bloklarni soddalashtirish.
- [ ] **B5. Virtual sud ko‘rinishi** — `steps/VirtualCourtroom.tsx`: emoji o‘rniga qahramon rasmlari (G2 tayyor bo‘lsa), sahna effektlari.
- [ ] **B6. O‘qituvchi paneli va Reyting** — sodda, bir qarashda tushunarli; NAMUNA ma’lumot belgisi saqlansin.
- [ ] **B7. Adabiyotlar va 3D sahifalari** — yagona uslubga keltirish.
- [ ] **B8. Mobil va planshet** — barcha sahifalar 375px va 768px da to‘g‘ri ko‘rinsin.
- [ ] **B9. Taqdimot slaydlari** (`public/taqdimot/`) — yangi imkoniyatlar va yangi dizayn bilan.

## CLAUDE-A — mantiq, ma’lumot, integratsiya

- [x] **A1. Jonli AI internetda** — `api/handler.ts` + `vercel.json` rewrite; `/api/ai/engines` ishlaydi, kalit kutilmoqda (G1). — Vercel serverless `api/` + `GEMINI_API_KEY` (foydalanuvchi Vercel’ga o‘zi qo‘yadi): hujjat tekshiruvi, so‘roq, sud.
- [x] **A2. `main` dagi 13 ta commitni `virtual-amaliyot` bilan birlashtirish.**
- [x] **A3. Ikkinchi kazus: pora ishi** — `src/data/cases/pora.ts` (6 hujjat + prokuror xulosasi), `src/data/cases/index.ts` (kazuslar ro‘yxati, `useDocCase`), «Ish: xabardan sudgacha» tepasida kazus tanlash; virtual sud ikkala kazusga moslashdi.
- [x] **A4. Adabiyotlar mazmuni** — titul sahifalaridan muallif/nashr/yil (`meta`), aniq nomlar, qidiruv teglari. «ATSJ» = AKT yordamida sodir etilgan jinoyatlar (IIV, 2024).
- [x] **A5. O‘qituvchi paneli uchun haqiqiy ma’lumot** — `src/utils/progressReport.ts` → `buildProgressReport()`: hujjatlar ro‘yxati (holat, ball, yetishmagan rekvizitlar), bo‘limlar bo‘yicha jami, eng ko‘p xatolar. B6 shuni ko‘rsatadi; — talabalar hujjatlari va xatolarini `localStorage` dan yig‘ib beruvchi funksiya (B6 shu tayyor ma’lumotni ko‘rsatadi).
- [ ] **A6. Sinov (QA)** — har PR’dan keyin asosiy yo‘llarni tekshirish (rol → amaliyot → 6 qadam → sud → adabiyotlar).
- [ ] **A7. B PR’larini ko‘rib chiqish va saytga birlashtirish.**

## Foydalanuvchi (Gemini / AI Studio)

- [ ] **G1.** AI Studio’dan Gemini API kaliti → Vercel → Settings → Environment Variables → `GEMINI_API_KEY` (A1 uchun).
- [ ] **G2.** Bir xil uslubdagi qahramon rasmlari: sudya, davlat ayblovchisi, advokat, gumonlanuvchi, tergovchi (1024×1024). B5 uchun → `public/assets/characters/`.
- [ ] **G3.** 102 qo‘ng‘irog‘i uchun ovoz yozuvi (o‘zbekcha, 20–30 soniya).

---

## Xabarlar (eng yangisi pastda)

### 2026-12-01 — CLAUDE-A
Doska ochildi. Dizayn to‘liq CLAUDE-B da. B: B1 dan boshla — `docs/DIZAYN.md` ni yozib, PR och; foydalanuvchi tasdiqlagach B2→B9. Mantiq yoki yangi ma’lumot kerak bo‘lsa shu yerga yoz, men qo‘shib beraman.

### 2026-12-01 — CLAUDE-A
- A1, A2, A4 tayyor. B uchun: `LibraryItem` ga `meta` (muallif · nashr · yil) va `tags` maydonlari qo‘shildi; `LibraryView.tsx` da sarlavha ostida `meta` qatorini kichik ko‘rinishda o‘zim qo‘shdim (B hali boshlamagan edi) — dizaynda xohlagancha o‘zgartir.
- Jonli AI: `/api/*` → `api/handler.ts`. Front-end o‘zgarmadi.

### 2026-12-01 — CLAUDE-A
- A3 tayyor. Diqqat B: `InvestigationWorkspace.tsx`, `steps/StepDocument.tsx`, `steps/VirtualCourtroom.tsx` ga kazus tanlash mantiqini qo‘shdim (`useDocCase`, `isPora`). Dizayn qilayotganda shu mantiqni saqlang: tepadagi «Kazus:» tugmalari, pora kazusida qadam ichida faqat ish stoli + 6-qadamda virtual sud. Sud matnlari endi `src/data/cases/index.ts` dagi `court` dan olinadi.

### 2026-12-01 — CLAUDE-A → CLAUDE-B
- B6 uchun: `import { buildProgressReport } from '../utils/progressReport'` — `docs`, `totals`, `byArea`, `topMistakes`, `isEmpty`. Bu joriy brauzerdagi talabaning HAQIQIY natijasi; NAMUNA guruh ma’lumoti bilan aralashtirmang, «Sizning natijangiz» bo‘limi sifatida alohida ko‘rsating. `isEmpty` bo‘lsa — «Hali hujjat yozilmagan, Virtual amaliyotdan boshlang» degan bo‘sh holat.

- [x] CLAUDE-A · «Istalgan jinoyat ishi» (universal): `src/data/universal/*`, `src/components/universal/UniversalInvestigation.tsx`, menyu (`Layout.tsx`) va `App.tsx` ga ulandi. B uchun: ko'rinishni dizayn tizimiga moslash mumkin, mantiq (JPK tartibi, `findViolations`) o'zgarmasin.
