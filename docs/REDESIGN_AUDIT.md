# E-Tergov Lab (E-Poligon) — Redesign Audit

**Maqsad:** loyihani «Hybrid Forensic Command Center» dizayn konsepsiyasiga tayyorlash.
**Holat:** faqat audit — kod o‘zgartirilmagan.
**Tekshirilgan versiya:** `virtual-amaliyot` branchi, commit `eddd061` (2026-12-03). Sayt: https://tergovlab.vercel.app
**Usul:** fayllarni o‘qish, `grep`/`wc` bilan sanash, `npm run build` natijasi, Playwright bilan 1440×900 va 390×844 o‘lchamdagi skrinshotlar.
Har bir xulosa yonida tegishli fayl ko‘rsatilgan. Raqamlar shu commit bo‘yicha.

Ustuvorlik: **Critical** — noto‘g‘ri ishlash yoki ma’lumot yo‘qolishi; **High** — foydalanuvchi adashadi yoki redizaynni to‘sadi; **Medium** — sifat/izchillik; **Low** — kosmetik.

---

## A. PROJECT ARCHITECTURE

### A1. Texnologiyalar (`package.json`)
| Qatlam | Texnologiya | Qayerda |
|---|---|---|
| Build | Vite 8, `@vitejs/plugin-react`, `vite-plugin-pwa` | `vite.config.ts` |
| UI | React 19, TypeScript 7 | `src/**` |
| Stil | Tailwind v4 (`@tailwindcss/vite`), CSS o‘zgaruvchilari (`--ds-*`) | `src/index.css` |
| Animatsiya | `motion` (motion/react) — 10 ta faylda | masalan `InvestigationWorkspace.tsx`, `steps/VirtualCourtroom.tsx` |
| 3D | `three` 0.187 + `PointerLockControls` | `ThreeDSceneViewer.tsx`, `scene/crimeSceneBuilder.ts`, `scene/evidenceCatalog.ts` |
| Grafiklar | `recharts` | `InstructorAnalyticsView.tsx` |
| Ikonkalar | `lucide-react` | hamma joyda |
| Server (lokal) | Express | `server.ts` |
| Server (Vercel) | Web `Request/Response` funksiya | `api/handler.ts` + `vercel.json` rewrite `/api/(.*) → /api/handler?route=$1` |
| AI | `@google/genai` (Gemini), `@anthropic-ai/sdk` (Claude), ElevenLabs (fetch) | `server/ai-core.ts` |

### A2. Papkalar
```
src/
  App.tsx                 — yagona holat (state) va barcha handlerlar, view almashtirish (1019 qator)
  components/             — sahifalar va UI (Layout, Dashboard, ...)
    steps/                — «Sudgacha ish yuritish» 6 qadami (Step1–6, StepDocument, VirtualCourtroom)
    practice/             — «Virtual amaliyot» (PracticeView, DocumentEditor, practiceStore, practiceUi)
    universal/            — «Istalgan jinoyat ishi» (UniversalInvestigation)
  data/                   — kazuslar, hujjat vazifalari, kutubxona
    cases/                — kiber + o‘g‘rilik kazuslari (DocCase), kiberExtra
    universal/            — 13 ta JK moddasi + 17 ta JPK harakati
  utils/                  — practiceEngine (hujjat tekshiruvi), scoring, progressReport, audioEffects
  scene/                  — Three.js sahna quruvchisi
  types/simulation.ts     — SimulationState, NavView
api/handler.ts, server/ai-core.ts — AI va TTS API
public/taqdimot/          — alohida HTML taqdimot slaydlari
docs/                     — vazifalar, huquqiy tekshiruv, ushbu audit
```

### A3. Routing (`src/App.tsx`, `src/types/simulation.ts`)
- **URL router yo‘q.** Sahifa `state.activeView` (`NavView`, 9 qiymat) bilan almashtiriladi: `App.tsx:921–1010` dagi `state.activeView === '…' && <View/>` bloklari.
- Kirish nuqtasi: `?view=<nom>` parametri (`App.tsx:70`, ruxsat etilgan 9 ta nom).
- «Orqaga» uchun brauzer tarixi qo‘lda boshqariladi: `history.pushState({epView})` va `popstate` (`Layout.tsx`, `fromPop`/`depth`).
- Lazy-load: 6 ta view `React.lazy` bilan (`App.tsx:13–18`).

### A4. State management
| Ombor | Kalit / mexanizm | Fayl |
|---|---|---|
| Asosiy simulyatsiya holati | `useState<SimulationState>` → `localStorage['e_poligon_sim_state_v2']` | `App.tsx:78–116` |
| Hujjatlar (barcha modullar) | `usePracticeStore()` → `localStorage['e_poligon_amaliyot_v1']`, nusxalar orasida `epoligon-practice-sync` hodisasi | `components/practice/practiceStore.ts` |
| Rol | `localStorage['e_poligon_role_v1']` | `Layout.tsx`, `DashboardView.tsx`, `utils/demoAccess.ts` |
| Tanlangan kazus (6 qadam) | `localStorage['e_poligon_doc_case_v1']` + `epoligon-doc-case` hodisasi, `useDocCase()` | `data/cases/index.ts` |
| Universal ish | `localStorage['e_poligon_uni_case_v1']` | `universal/UniversalInvestigation.tsx` |
| Server holati | yo‘q (login, baza yo‘q) | — |

### A5. Ma’lumot oqimi (hujjat yozish)
`data/*` (vazifa + tekshiruv qoidalari) → `DocumentEditor` (matn) → `practiceEngine.runChecks()` (lokal qoidalar) → ixtiyoriy `/api/practice/review` (AI) → `practiceStore.submit()` → `App.handleDocumentSubmitted()` `stepNCompleted` va timeline’ni yangilaydi → `VirtualCourtroom` saqlangan hujjatlardan sud ssenariysini quradi.

---

## B. PAGE INVENTORY

| # | View (`NavView`) | Menyu nomi | Asosiy komponent | Tema | Ma’lumot manbai |
|---|---|---|---|---|---|
| 1 | `dashboard` | Bosh sahifa | `DashboardView.tsx` (609) | light | `useDocCase`, `usePracticeStore`, `metrics` |
| 2 | `universal` | Istalgan jinoyat ishi | `universal/UniversalInvestigation.tsx` (395) | light | `data/universal/*` |
| 3 | `investigation` | Sudgacha ish yuritish | `InvestigationWorkspace.tsx` (710) + `steps/*` | light | `data/cases/*`, `SimulationState` |
| 4 | `practice` | Virtual amaliyot | `practice/PracticeView.tsx` (571) | light | `data/practiceData.ts` (22 vazifa) |
| 5 | `crime_scene_3d` | 3D hodisa joyi | `ThreeDSceneViewer.tsx` (1290) | light (sahna o‘zi qorong‘i) | `scene/*` |
| 6 | `leaderboard` | Reyting | `LeaderboardView.tsx` | light | statik NAMUNA ma’lumot |
| 7 | `analytics` | O‘qituvchi paneli | `InstructorAnalyticsView.tsx` | light | statik NAMUNA + recharts |
| 8 | `presentation` | Qisqa taqdimot | `PresentationTabletView.tsx` | light | iframe: `public/assets/aistudio/*.html` |
| 9 | `library` | Adabiyotlar | `LibraryView.tsx` | light | `data/libraryData.ts` (Google Drive) |
| — | Rol tanlash ekrani | — | `Layout.tsx` (gate) | o‘z qorong‘i foni | `e_poligon_role_v1` |
| — | Modallar | — | `AIExpertAssistantModal`, `CadetDuelModal`, `OfficialDocumentModal`, `PrintableProtocolCertificate` | — | — |

Rollar bo‘yicha menyu (`Layout.tsx`, `ROLES`): tergovchi 6 ta, prokuror 5 ta, o‘qituvchi va admin 9 ta bo‘lim.

---

## C. UI/UX AUDIT

| ID | Joy | Hozirgi holat | Sabab | Yechim | Ustuvorlik |
|---|---|---|---|---|---|
| C1 | Sudgacha ish yuritish, 6-qadam (kiber) | Virtual sud **ikki marta** chiqadi: asosiy oqimda va yopiq «Qo‘shimcha mashq» ichida (Playwright bitta sahifada 2 ta «Virtual sudni boshlash» tugmasini topdi). | `InvestigationWorkspace.tsx` `VirtualCourtroom`ni chiqaradi, eski `Step6VirtualCourt.tsx:113` ham uni chiqaradi. | Eski Step6 ichidan `VirtualCourtroom`ni olib tashlash yoki «Qo‘shimcha mashq»dan Step6ni chiqarish. | **Critical** |
| C2 | Qadam progressi | Ikki xil «bajarildi» manbai: qadamlar lentasi `state.stepNCompleted`ni o‘qiydi, bosh sahifa esa `practiceStore`dagi qabul qilingan hujjatlarni. Kazus almashganda `stepNCompleted` kazusga bog‘lanmagan. | `App.handleDocumentSubmitted` kazus id’sini saqlamaydi; `DashboardView` o‘z hisobini qiladi. | Progressni bitta selektorga keltirish: `progressFor(docCase)` (practiceStore asosida). | **High** |
| C3 | Axborot arxitekturasi | Hujjat yozishning 3 ta parallel oqimi: «Sudgacha ish yuritish» (2 kazus × 6 qadam), «Istalgan jinoyat ishi» (13 modda × 17 harakat), «Virtual amaliyot» (22 vazifa). Bosh sahifadagi «Nimadan boshlaysiz?» kartalari bento panelni takrorlaydi. | Modullar alohida-alohida qo‘shilgan. | Command Center’da bitta «Ish» kirish nuqtasi: kazus/modda tanlash → bir xil ish stoli; «Virtual amaliyot» — «Mashqlar» bo‘limi. | **High** |
| C4 | 3D hodisa joyi, mobil | Telefonda boshqarib bo‘lmaydi: faqat `PointerLockControls` + WASD, touch ishlovchi 0 ta. | `ThreeDSceneViewer.tsx:3,207` | Mobil uchun `OrbitControls` yoki ekrandagi joystik; kichik ekranda «faqat kompyuterda» ogohlantirishi. | **High** |
| C5 | Hujjat ish stoli | `DocumentEditor` 3 ustun faqat `xl` (≥1280px) da; undan kichikda Topshiriq → Varaq → Tekshiruv ketma-ket, varaqqa yetish uchun uzoq aylantirish. | `practice/DocumentEditor.tsx:230` | Planshet/mobil uchun tab’lar: «Topshiriq / Varaq / Tekshiruv»; varaq birinchi. | **High** |
| C6 | Sudgacha ish yuritish, qadam lentasi | `grid-cols-6 min-w-[760px]` — mobilda gorizontal aylantirish, nomlar «Xabarni ro‘yxa…» kabi kesiladi. | `InvestigationWorkspace.tsx:425` | Mobilda vertikal stepper yoki «3/6» + joriy qadam nomi. | Medium |
| C7 | Mobil menyu | Drawer sarlavhasida eski «Stajyor · HMQA-302» (unvon) qolgan, desktop’da esa unvon olib tashlangan. | `Layout.tsx` mobil drawer bloki (`metrics.rankTitle`) | Drawer sarlavhasini yuqori paneldagi foydalanuvchi bloki bilan bir xil qilish. | Low |
| C8 | Bosh sahifa | Salomlashuv → bento → «Nimadan boshlaysiz?» (3 rasmli karta) → «Batafsil» (eski KPI) — 4 qatlam, takror. | `DashboardView.tsx` | Command Center: bitta «missiya» paneli + tezkor harakatlar + so‘nggi faoliyat. Eski KPI’larni O‘qituvchi paneliga ko‘chirish. | Medium |
| C9 | Reyting / O‘qituvchi paneli | Statik NAMUNA ma’lumot; talabaning haqiqiy natijalari bu yerda ko‘rinmaydi (`utils/progressReport.ts` mavjud, lekin bu sahifalarda ishlatilmaydi). | `LeaderboardView.tsx:52`, `InstructorAnalyticsView.tsx:120` | Kamida «Mening natijam» kartasini `buildProgressReport()` dan ko‘rsatish. | Medium |
| C10 | O‘yin elementlari | `scoring.ts` unvon, ball, 72 soat taymerini hisoblaydi; yuqori paneldan yashirilgan, lekin bosh sahifada ball, drawer’da unvon qolgan. | `utils/scoring.ts`, `Layout.tsx` (`hidden` bloklar) | Bitta qaror: ball faqat «Natija» bo‘limida; yashirin bloklarni olib tashlash. | Low |
| C11 | Taqdimot | `PresentationTabletView` ichida AI Studio’dan olingan alohida HTML iframe; uslubi platformaga mos emas. | `PresentationTabletView.tsx:207,229`, `public/assets/aistudio/` | Taqdimotni `public/taqdimot/` bilan birlashtirish yoki yangi dizaynga o‘tkazish. | Low |
| C12 | Matn o‘lchamlari | Mayda shriftlar global `!important` bilan kattalashtiriladi; komponentdagi klass va ekrandagi o‘lcham mos emas. | `index.css:282–298` (`.simple-ui`) | Typografiya tokenlari (E2) va klasslarni to‘g‘ridan-to‘g‘ri tuzatish, keyin `.simple-ui` qoidalarini olib tashlash. | Medium |

---

## D. COMPONENT INVENTORY

### D1. Sahifa komponentlari
`DashboardView`, `UniversalInvestigation`, `InvestigationWorkspace`, `PracticeView`, `ThreeDSceneViewer`, `LeaderboardView`, `InstructorAnalyticsView`, `PresentationTabletView`, `LibraryView` — har biri 1 joydan (`App.tsx`) chaqiriladi.

### D2. Qayta ishlatiladigan komponentlar
| Komponent | Ishlatilish | Izoh |
|---|---|---|
| `practice/DocumentEditor.tsx` | 3 joy: `PracticeView`, `StepDocument`, `UniversalInvestigation` | Asosiy «ish stoli». Redizaynning markaziy komponenti. |
| `steps/VirtualCourtroom.tsx` | 2 joy: `InvestigationWorkspace`, `Step6VirtualCourt` | C1 takrorlanish shu yerdan. |
| `EPoligonLogo.tsx` | 6 joy | — |
| `DigitalCustodyPassport.tsx` | 3 joy | — |
| `OfficialDocumentModal.tsx`, `practice/practiceUi.tsx` | 2 joydan | — |
| `PWAInstallButton.tsx` | 1 (`Layout`) | — |

### D3. Ishlatilmaydigan yoki ikki tizimli
| Komponent | Holat | Asos |
|---|---|---|
| `CrimeSceneMap.tsx` (262 qator) | **Hech qayerda import qilinmagan** | `grep` 0 ta natija |
| `steps/Step1–Step6*` | Faqat kiber kazusida, yopiq «Qo‘shimcha mashq (ixtiyoriy)» ichida | `InvestigationWorkspace.tsx` (`docCase.id === 'kiber'`) |
| `STEP_GUIDE` (yo‘riqnoma) | Zaxira sifatida qolgan; amalda `poraGuide` ishlaydi (`isPora = true`) | `InvestigationWorkspace.tsx:93, 210, 531` |
| `STEP_DEFINITIONS` (kiber nomlari) | Qadam lentasi hali ham shundan quriladi, nomlar `stepName()` orqali almashtiriladi | `InvestigationWorkspace.tsx:190, 426` |

### D4. UI primitivlari
Umumiy `Button`, `Card`, `Badge`, `Tabs` komponentlari **yo‘q** — har bir sahifa tugma/kartani Tailwind klasslari bilan qaytadan yozadi (`src/components/ui/` papkasi mavjud emas).

---

## E. DESIGN SYSTEM AUDIT

| ID | Hozirgi holat | Sabab | Yechim | Ustuvorlik |
|---|---|---|---|---|
| E1 | Ranglar: `--ds-*` tokenlari 1586 marta ishlatilgan, lekin yana **391** ta to‘g‘ridan-to‘g‘ri palitra klassi (`slate/teal/amber/…`) va ko‘plab `[#hex]` klasslar bor (eng ko‘p: `ThreeDSceneViewer` 49, `Step6VirtualCourt` 43, `CyberTraceGraph` 27, `DashboardView` 21). | Dizayn bir necha marta qisman ko‘chirilgan. | Command Center palitrasini tokenlarga yozish; hex klasslarni bosqichma-bosqich tokenga almashtirish (linter qoidasi bilan). | High |
| E2 | Typografiya: 14 xil o‘lcham (`text-xs` 292, `text-[11px]` 97, `text-[10px]` 44, `text-[13px]`, `[14px]`, `[15px]`, `[16px]`, …), ustiga `.simple-ui` `!important` bilan o‘zgartiradi. | Shkala yo‘q. | 6 pog‘onali shkala: caption 13 / body 15 / body-lg 17 / h3 20 / h2 26 / h1 34. | High |
| E3 | Burchaklar: `rounded-xl` 160, `rounded-lg` 150, `rounded-2xl` 101, `rounded-[28px]` 4 + `index.css` da `.rounded-2xl.bg-ds-surface` ni 22px ga majburlovchi qoida. | Shkala yo‘q; global override. | `--radius-sm/md/lg/xl` tokenlari. | Medium |
| E4 | Ikki tema tokenlari (`:root` dark va `[data-theme="light"]`), lekin hozir barcha view `light` (`Layout.tsx` `VIEW_THEME`). Dark tokenlar ishlatilmaydi. | Oxirgi redizaynda hamma light qilingan. | Command Center’da qaysi ekran dark bo‘lishini aniq belgilash (masalan 3D, sud) yoki dark’ni olib tashlash. | Medium |
| E5 | Soyalar/kartalar: `.surface-card` va qo‘lda yozilgan `shadow-[…]` aralash. | — | `--shadow-card`, `--shadow-raised` tokenlari. | Low |
| E6 | Harakat: `MotionConfig reducedMotion="user"` faqat `InvestigationWorkspace`da; logo va CSS animatsiyalar `prefers-reduced-motion` bilan o‘chadi (`index.css:191, 255`). | Qisman qamrov. | `MotionConfig`ni `App` darajasiga ko‘chirish. | Low |
| E7 | Shrift: Plus Jakarta Sans (asosiy), IBM Plex Mono, Playfair Display (hujjat varag‘i) — `index.html` Google Fonts. | — | Saqlash; mono faqat raqamli dalillar uchun. | Low |

---

## F. FUNCTIONAL REGRESSION RISKS

Redizaynda buzilishi mumkin bo‘lgan, hozir **ishlayotgan** funksiyalar va ularni himoya qilish:

| ID | Funksiya | Bog‘liqlik (fayl) | Xavf | Himoya | Ustuvorlik |
|---|---|---|---|---|---|
| F1 | Hujjat tekshiruvi va qabul qilish | `practiceEngine.runChecks`, `data/**` `checks` | Tekshiruv matnni `norm` ko‘rinishida o‘qiydi; UI matnni o‘zgartirmasa xavf yo‘q. | Namunalar 100% / qoralamalar qaytarilishi testini (hozir `/tmp` skriptlar) `scripts/` ga ko‘chirish. | Critical |
| F2 | localStorage formati | 5 ta kalit (A4) | Kalit yoki tuzilma o‘zgarsa talabaning yozganlari yo‘qoladi. | Kalitlarni o‘zgartirmaslik; kerak bo‘lsa migratsiya. | Critical |
| F3 | JPK tartib qoidalari | `data/universal/actions.ts` `findViolations`, `within329`, `cases/index.ts` `swap23` | Ish stoli qayta yozilganda `submittedAt` tartibi yo‘qolsa, buzilishlar noto‘g‘ri chiqadi. | `UniversalInvestigation` mantiqini UI’dan ajratib, hook’ga chiqarish. | High |
| F4 | Virtual sud ssenariysi va ovoz | `VirtualCourtroom.tsx` (`firstMissing`, `guardRef`), `/api/tts` (GET + CDN kesh) | Taymer va ovoz navbati — nozik; ikki marta render bo‘lsa (C1) ovoz ikki marta ketadi. | C1 ni avval tuzatish. | High |
| F5 | Rollar va ko‘rinadigan bo‘limlar | `Layout.tsx` `ROLES`, `PracticeView` tab filtri, `demoAccess.ts` | Yangi navigatsiya rol filtrini chetlab o‘tsa, tinglovchi namuna tugmalarini ko‘radi. | `navItems` filtrini yangi menyuda qayta ishlatish. | High |
| F6 | «Orqaga» va brauzer tarixi | `Layout.tsx` (`pushState`/`popstate`) | Router qo‘shilsa ikki tizim to‘qnashadi. | Router qo‘shilsa — shu mantiqni o‘rniga qo‘yish. | Medium |
| F7 | Sticky yuqori panel | `index.css` va `Layout.tsx` da `overflow-x: clip` | `overflow-x: hidden`ga qaytilsa sticky buziladi (avval shunday bo‘lgan). | Izoh bilan belgilash. | Medium |
| F8 | Chop etish | `index.css:264` `@media print`, `.no-print` | Yangi qobiq `no-print` klassisiz bo‘lsa, chop etishda menyu chiqadi. | Qobiq elementlarida `no-print`. | Low |
| F9 | Hajm | `index` JS 801 KB, `ThreeDSceneViewer` 699 KB, `InstructorAnalyticsView` 450 KB (minify qilingan, gzip’siz) | Yangi animatsiya/kutubxonalar qo‘shilsa birinchi yuklanish sekinlashadi. | `data/practiceData.ts` (1919 qator) va katta data’ni lazy qilish. | Medium |

---

## G. REDESIGN ROADMAP

**0-bosqich — tuzatishlar (redizayndan oldin, 1 kun)**
1. C1: takror virtual sudni olib tashlash.
2. C2: progressning yagona manbai.
3. F1: hujjat namunalari testini `scripts/check-docs.ts` qilib repoga qo‘shish (CI’da `npm run test:docs`).
4. `CrimeSceneMap.tsx` ishlatilmaydi — o‘chirish yoki ulash bo‘yicha qaror.

**1-bosqich — dizayn tizimi (2–3 kun)**
1. Command Center tokenlari: rang, typografiya shkalasi (E2), radius, soya, harakat.
2. `src/components/ui/`: `Button`, `Card`, `Badge`, `Tabs`, `Stepper`, `StatusPill`, `EvidenceCard`, `Panel`.
3. `.simple-ui` `!important` qoidalarini olib tashlash (komponentlar tuzatilgandan keyin).

**2-bosqich — qobiq va axborot arxitekturasi (2 kun)**
1. Command Center qobig‘i: chap rail + yuqori «holat paneli» (joriy ish, qadam, ogohlantirishlar).
2. C3: «Ish» yagona kirish nuqtasi (kazus/modda tanlash), «Mashqlar», «Kutubxona», «Natija».
3. Mobil: drawer → pastki tab-bar (C7).

**3-bosqich — asosiy ekranlar (3–4 kun)**
1. Ish stoli (`DocumentEditor`): mobil tab’lar (C5), varaq markazda, tekshiruv yon panelda.
2. Ish jildi va JPK bosqich lentasi (C6).
3. Virtual sud: «sud zali» ko‘rinishi, ovoz holati.
4. Bosh sahifa: missiya paneli (C8).

**4-bosqich — qolganlari (2 kun)**
Reyting va O‘qituvchi paneli (C9), Adabiyotlar, Taqdimot (C11), 3D mobil rejimi (C4).

**Har bosqichdan keyin:** `npm run build`, hujjat testlari (F1), Playwright skrinshotlari 1440/768/390, rollar bo‘yicha menyu tekshiruvi (F5).

**Yangi modullar uchun eslatma:** rejalashtirilgan 5 ta «Tekshiruv moduli» (korrupsiya, ekologiya, sanitariya, ekspertiza, probatsiya) shu dizayn tizimi va `ui/` komponentlari ustiga qurilsa, keyin qayta ishlash kerak bo‘lmaydi — shuning uchun 1-bosqich ulardan oldin turadi.
