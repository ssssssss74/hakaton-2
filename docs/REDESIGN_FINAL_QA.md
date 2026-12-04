# E-Tergov Lab — Hybrid Forensic Command Center redesign: yakuniy QA hisoboti

Sana: 04.12.2026 · Tekshirilgan versiya: `virtual-amaliyot` branchi (shu hisobot bilan birga yuklangan commit)
PR #1 («Kirish va bosh sahifani soddalashtirish», 04.12.2026) birlashtirilgandan keyingi holat ham qayta tekshirildi.
Usul: production build (`npm run build` → `dist/`) lokal serverda, Playwright (Chromium), axe-core 4, qo‘lda ko‘rib chiqish.

> Bu hisobotda faqat **haqiqatda bajarilgan** tekshiruvlar «o‘tdi» deb belgilangan. Bajarilmaganlari «Tekshirilmagan» bo‘limida alohida yozilgan.

---

## 1. Qisqa xulosa

| Yo‘nalish | Natija |
|---|---|
| Funksional QA (9 bo‘lim, navigatsiya, formalar, saqlash, 3D, PWA/offline) | **O‘tdi** |
| Vizual QA (5 o‘lcham × 9 bo‘lim × light/dark = 90 holat) | **O‘tdi** (2 ta major topildi va tuzatildi) |
| Accessibility (axe-core, 18 holat + rol tanlash sahifasi 2 o‘lchamda) | Avval: **121 ta buzilish** (10 critical) → hozir: **0** |
| Performance | Boshlang‘ich JS **−37 %**, SW keshi **≈ −50 %**, xotira oqishi yo‘q |
| Regression (oldingi 17 ta avtotest + yangi QA skriptlar) | **O‘tdi** |
| AI integratsiyasi (jonli saytda) | ⚠ **Gemini va Claude ulanmagan** — matnli AI modullar oflayn zaxira rejimida |

**Critical muammo qolmadi.** Bitta **yuqori darajadagi konfiguratsiya muammosi** bor (6-bo‘lim, Q-1): jonli saytda matnli AI kalitlari yo‘q. Kod tomondan hammasi ishlaydi, lekin «AI» deb ko‘rsatilayotgan modullar hozir haqiqiy AI emas, mahalliy tekshiruv bilan javob beradi. Kalit qo‘shilmaguncha AI imkoniyatlarini hakamlarga «jonli AI» deb ko‘rsatmaslik kerak.

---

## 2. Aniqlangan va tuzatilgan muammolar

| # | Daraja | Muammo | Qayerda | Tuzatish | Qayta tekshiruv |
|---|---|---|---|---|---|
| T-1 | Major | To‘q mavzuda «Virtual amaliyot» bannerida tavsif, kazus/obyekt yorliqlari va izoh deyarli ko‘rinmas edi (to‘q fon ustida to‘q matn: `text-ds-on-primary` qattiq to‘q fonda) | `practice/PracticeView.tsx` | Doim to‘q bo‘lgan fonda `text-white/80` | Skrinshot — o‘qiladi; axe — 0 |
| T-2 | Major | Xuddi shu xato yana 4 joyda: bosh sahifadagi «Batafsil» banneri, 102 qo‘ng‘iroq banneri, so‘roq xonasi sarlavhasi, prokuror nazorati banneri | `DashboardView`, `Step1Dispatch`, `Step4Interrogation`, `Step5ProsecutorReview` | Xuddi shunday | axe — 0 |
| T-3 | Major | To‘q mavzuda «Prokuror yordamchisi / Tergovchi / Ish jildi» tab hisoblagichlari: oq fon ustida oq matn | `PracticeView.tsx` | Token ranglari (`bg-ds-surface-2 text-ds-fg`) | Skrinshot |
| T-4 | Serious (a11y) | Rang kontrasti 4.5:1 dan past — 61 element: light’da `warning`, `muted`, `accent`, `success` tokenlari rangli fonda; dark’da teal `bg-ds-primary` ustida oq matn (2.5:1); kutubxona chiplari (`rose-100`, `sky-100`); hujjat ish stolidagi rol belgisi | `index.css` tokenlari va 4 komponent | Tokenlar to‘qlashtirildi (5.0–6.7:1), dark’da primary ustidagi matn `on-primary` (7.4:1), qattiq ranglar tokenlarga | axe color-contrast — 0 |
| T-5 | Critical (a11y) | Reyting filtri tugmalarida `aria-selected` (bu atribut tugmaga ruxsat etilmagan) — ekran o‘quvchi holatni o‘qimaydi | `LeaderboardView.tsx` | `aria-pressed` + CSS | axe — 0 |
| T-6 | Serious (a11y) | Ko‘rinadigan matn tugma nomiga kirmagan (foydalanuvchi menyusi — har sahifada; kutubxona kartalari — 15 ta) | `Layout.tsx`, `LibraryView.tsx` | `aria-label` o‘rniga ko‘rinadigan matn + `sr-only` qism | axe — 0 |
| T-7 | Moderate (a11y) | Ikkita nomsiz `aside` landmark; o‘qituvchi panelida sarlavha darajasi h1 → h3 | `Layout`, `InvestigationWorkspace`, `InstructorAnalyticsView` | `aria-label`, h2 | axe — 0 |
| T-8 | Moderate (a11y) | «Asosiy kontentga o‘tish» havolasi yo‘q edi — klaviatura foydalanuvchisi har safar 12+ menyu bandidan o‘tadi | `Layout.tsx` | Skip link (birinchi Tab), `main#asosiy-kontent` | Tab → havola ko‘rinadi, Enter → fokus `main`da |
| T-9 | Minor (responsive) | 390 px da kutubxona statistikasi qatori ekrandan 36 px chiqib ketgan | `LibraryView.tsx` | `flex-wrap` | Overflow skaneri — toza |
| T-10 | Performance | Asosiy JS bo‘lagi 830 KB (gzip 243 KB): tergov va amaliyot bo‘limlari bosh sahifaga ham yuklanardi | `App.tsx` | `React.lazy` + `Suspense` + `ErrorBoundary` | 525 KB (gzip 163 KB); offline’da ham ochiladi |
| T-11 | Performance | Service Worker 8.6 MB oldindan keshlardi: `dist/src/**` dagi takroriy rasmlar va 1.4 MB ovozli stend | `vite.config.ts` | Ular precache’dan chiqarildi, stend — birinchi ochilganda (CacheFirst) | Precache: 50 fayl, 4.2 MB |
| T-12 | Serious (a11y) | Rol tanlash sahifasida (04.12 da birlashtirilgan PR #1) «O‘qituvchi»/«Admin» tugmalarining nomi ekrandagi matnga mos emas edi | `RoleSelection.tsx` | `aria-label` olib tashlandi — nom ko‘rinadigan sarlavhadan, tavsif `aria-describedby` dan | axe — 0 (1440 va 390) |
| T-13 | Serious (a11y) | To‘q mavzuda bosh sahifadagi asosiy tugma («Tergovni boshlash»): teal fonda oq matn 2.5:1. Sabab — `[data-theme="light"] .ds-btn--accent` qoidasi ichki dark konteynerda ham ishlagan | `index.css` | Qoida olib tashlandi: `on-primary` har mavzuda to‘g‘ri rang beradi (light 6.5:1, dark 7.4:1) | axe — 0 |

Avvalgi bosqichlarda (redesign davomida) tuzatilganlar: hujjat matni bosqich almashganda yo‘qolishi (debounce), 6-bosqichda virtual sud ikki marta chiqishi, 1920 px da o‘ng panel chiqmasligi, AI sud natijasi «AYBLOV TASDIQLANDI» rasmiy qaror kabi ko‘rsatilishi, reytingda harakatsiz foydalanuvchiga soxta 85 % qiymatlari, o‘qituvchi panelidagi hisoblanmagan foizlar.

---

## 3. Qolgan muammolar

| # | Daraja | Muammo | Tavsiya |
|---|---|---|---|
| Q-1 | **Yuqori (konfiguratsiya)** | Jonli saytda `GET /api/ai/engines` → `{"gemini":false,"claude":false,"elevenlabs":true}`. AI-so‘roq, AI nazoratchi prokuror va AI sud **mahalliy zaxira** bilan ishlaydi (interfeysda «oflayn tekshiruv» deb to‘g‘ri yoziladi). | Vercel → Environment Variables: `GEMINI_API_KEY` yoki `ANTHROPIC_API_KEY` qo‘shing, so‘ng redeploy. Kalitni chatga yozmang. |
| Q-2 | Minor | 3D sahnadagi dalillar ikki kazusdan: 1–2 (0419, qotillik), 3–5 (0418, kiberfiribgarlik), sarlavhada esa 0419. | Kataloglarni kazus bo‘yicha ajratish (ma’lumot qatlami). |
| Q-3 | Minor | Reyting namunasida takroriy ismlar bor (masalan, «Mirzayev Aziz» ikki marta). | Namuna generatorini tuzatish (`caseData.ts`). |
| Q-4 | Minor | «AI ekspert yordamchisi» oynasi kodda bor, lekin saytda uni ochadigan tugma yo‘q. | Ulash yoki olib tashlash. |
| Q-5 | Minor | Eski qadam komponentlarida (`Step1…Step6` «qo‘shimcha mashq») hali qattiq yozilgan ranglar ko‘p; axe xato topmadi, lekin to‘q mavzuda uyg‘unlik to‘liq emas. | Bosqichma-bosqich tokenlarga o‘tkazish. |
| Q-6 | Minor | Taqdimot rejimi telefonda (390 px) juda kichik ko‘rinadi — u katta ekran uchun mo‘ljallangan. | Telefonda «gorizontal buring» eslatmasi. |
| Q-7 | Info | `three.js` bo‘lagi 694 KB, `recharts` bo‘lagi 453 KB — faqat 3D va o‘qituvchi paneli ochilganda yuklanadi. | Hozircha maqbul. |
| Q-8 | Info | Build plagini `src/assets` ni `dist/src` ga nusxalaydi (eski havolalar uchun), `visuals.ts` manba fayli ham chiqadi. | Eski havolalar yo‘qligiga ishonch hosil qilib, plaginni olib tashlash. |

---

## 4. Funksional regression natijalari

Barchasi production build ustida, Chromium’da, haqiqatda ishga tushirilgan.

| Tekshiruv | Natija |
|---|---|
| Rol tanlash oynasi (birinchi kirish) | O‘tdi |
| Menyu orqali 9 bo‘limning har biri ochiladi, sarlavha mos | O‘tdi (9/9) |
| «Orqaga» tugmasi, brauzer «orqaga» | O‘tdi |
| Qidiruv: yozib Enter → bo‘lim ochiladi | O‘tdi |
| Bildirishnomalar va profil menyusi: Esc / tashqarini bosish bilan yopiladi | O‘tdi |
| «Qayta boshlash» dialogi: fokus «Bekor qilish»da, Esc yopadi | O‘tdi |
| Sidebar yig‘ish holati va mavzu tanlovi saqlanadi | O‘tdi |
| Hujjat matni: avtosaqlash, 450 ms ichida bosqich almashsa ham, sahifa qayta yuklansa ham saqlanadi | O‘tdi |
| Hujjat topshirish: qaytarildi / qabul qilindi xabarlari, «Keyingi bosqich» | O‘tdi |
| Tergov ish maydoni: 2 kazus × 6 bosqich, har birida ish stoli (5-bosqichda 3 va 2 hujjat) | O‘tdi (12/12) |
| O‘g‘rilik kazusi 6/6 → virtual sud «aybli» hukmi (5/5 maqbul dalil) | O‘tdi |
| Virtual sud ovoz bilan oldinga siljiydi | O‘tdi |
| Istalgan jinoyat ishi: JPK 329 buzilishlari aniqlanadi | O‘tdi |
| Kiber 5-bosqich: jalb qilish hujjati; 6-bosqich prokuror roli | O‘tdi |
| Demo tugmalari faqat o‘qituvchi/admin uchun | O‘tdi |
| Hujjat namunalari 100 ball, qoralamalar qaytariladi (28 holat) | O‘tdi (bad 0) |
| 3D: reestrdan tanlash, kamera yaqinlashishi, ishga biriktirish, to‘liq ekran (Fullscreen API) kirish/chiqish | O‘tdi |
| AI nazoratchi prokuror / AI-so‘roq / AI sud — natija turlari (javob, manba, tavsiya, baho) ajratilgan | O‘tdi (oflayn zaxira bilan) |
| O‘qituvchi paneli: bo‘sh holat, ma’lumotli holat, NAMUNA tab, kazus qo‘shish | O‘tdi |
| Reyting: qidiruv, guruh filtri, joriy foydalanuvchi qatori | O‘tdi |
| Taqdimot: 7 slayd, klaviatura/pult, F to‘liq ekran, N eslatma | O‘tdi |
| **PWA / offline:** SW faollashadi va sahifani boshqaradi; internetsiz qayta yuklash; internetsiz 7 bo‘lim ochiladi; AI oflayn zaxiraga o‘tadi | O‘tdi |
| Konsol / JS xatolari (barcha skriptlar davomida) | 0 |

Ma’lum test eslatmasi: «Virtual amaliyot» ro‘yxatida vazifa izohidagi «Bosqich:» matni ro‘yxat sahifasida ko‘rinmaydi — redesign’dan **oldingi** build’da ham shunday (taqqoslab tekshirilgan), ya’ni regressiya emas.

---

## 5. Responsive va vizual natijalar

Har bir holatda: gorizontal overflow (sahifa darajasida va ekrandan chiqqan elementlar), kesilgan matn, konsol xatolari avtomatik tekshirildi; skrinshotlar qo‘lda ko‘rib chiqildi.

| O‘lcham | Light | Dark | Izoh |
|---|---|---|---|
| 1920×1080 | O‘tdi | O‘tdi | Tergov maydonida 3 panel, 3D da reestr + tafsilot paneli |
| 1440×900 | O‘tdi | O‘tdi (T-1…T-3 tuzatilgach) | |
| 1024×768 | O‘tdi | O‘tdi | Sidebar drawer’ga o‘tadi |
| 768×1024 | O‘tdi | O‘tdi | |
| 390×844 | O‘tdi (T-9 tuzatilgach) | O‘tdi | Taqdimot kichik (Q-6) |

Modal va dropdownlar: «Qayta boshlash» dialogi, kazus qo‘shish dialogi, bildirishnomalar, profil menyusi, tergov maydonidagi «Ish ma’lumotlari» drawer’i, 3D dalil paneli, taqdimot ovozli stendi — ochilish/yopilish va Esc tekshirildi.

Detektor ishonchliligi: overflow skaneri ataylab qo‘shilgan 900 px element bilan sinaldi (birinchi versiya uni topmadi — tuzatildi). Qolgan ikki signal noto‘g‘ri ijobiy: logodagi dekorativ yorug‘lik (`overflow-visible` SVG) va ekran o‘quvchi uchun `sr-only` matn.

---

## 6. Accessibility natijalari

| Tekshiruv | Natija |
|---|---|
| axe-core 4 (WCAG 2.x AA qoidalari), 9 bo‘lim × light/dark | Avval 121 buzilish (critical 10, serious 107, moderate 4) → **0** |
| Klaviatura: Tab ketma-ketligi mantiqiy (skip link → menyu → kontent) | O‘tdi |
| Fokus ko‘rinishi: 25 ta Tab qadamining 24 tasida ko‘rinadigan halqa (1 tasi — sahifa ildizi) | O‘tdi |
| Esc bilan oynalar/menyular yopilishi | O‘tdi |
| Reduced motion: `prefers-reduced-motion` da CSS animatsiyalari 0.01 ms, motion komponentlari `MotionConfig reducedMotion="user"` | O‘tdi |
| ARIA: `aria-current` (menyu, bosqichlar), `aria-pressed` (filtrlar), `role="toolbar"` (3D, taqdimot), `aria-live` (saqlash holati, slayd raqami) | Tekshirildi |

---

## 7. Performance natijalari

Lokal server (siqishsiz), Chromium, dasturiy GPU (SwiftShader). Raqamlar nisbiy taqqoslash uchun; haqiqiy qurilma natijasi farq qiladi.

| Ko‘rsatkich | Avval | Hozir |
|---|---|---|
| Asosiy JS bo‘lagi | 830.8 KB (gzip 242.5 KB) | 524.6 KB (gzip 162.9 KB) |
| Bosh sahifada yuklanadigan JS (4 fayl) | — | 594 KB (siqishsiz) |
| CSS | 137.8 KB (gzip 22.2 KB) | ≈ shu |
| First Contentful Paint (lokal) | — | 308 ms |
| DOMContentLoaded (lokal) | — | 233 ms |
| Bo‘limlar almashganda uzun vazifalar (>50 ms) | — | 0 |
| 3D sahna FPS (dasturiy GPU) | — | 46 |
| 3D ga 5 marta kirib-chiqish: qolgan canvas | — | 0 (renderer to‘liq tozalanadi) |
| 3D ga 5 marta kirib-chiqish: JS heap | — | 19.5 → 12.3 MB (o‘smaydi) |
| SW precache | 55 fayl, ≈ 8.6 MB | 50 fayl, 4.2 MB |

Re-render: kod tahlili (React Profiler bilan o‘lchanmagan) — bildirishnomalar va hisobotlar `useMemo` bilan, faqat saqlama o‘zgarganda (450 ms debounce) qayta hisoblanadi; 3D kadr siklida React holati yangilanmaydi (ref orqali), tanlangan dalil yoritilishi faqat tanlov o‘zgarganda qayta hisoblanadi.

Loading holatlari: lazy bo‘limlar uchun `LoadingState`, 3D va taqdimotdagi 3D uchun alohida yuklanish matni, xatoda `ErrorBoundary` («Bu bo‘limda xatolik yuz berdi» + qayta urinish).

---

## 8. Tekshirilmagan (o‘tdi deb hisoblanmaydi)

- **Jonli AI javob sifati** (Gemini/Claude) — kalitlar ulanmagan (Q-1). Faqat oflayn zaxira yo‘li sinaldi.
- **ElevenLabs ovozi** bu QA’da qayta sinalmadi (oldingi bosqichda jonli saytda sinalgan edi; hozir `elevenlabs:true`).
- **Haqiqiy GPU’da 3D FPS** va proyektor/TV’da taqdimot.
- **Safari (iOS/macOS) va Firefox** — faqat Chromium ishlatildi.
- **Ekran o‘quvchi** (NVDA, VoiceOver) bilan qo‘lda sinov.
- **PWA’ni qurilmaga o‘rnatish** (install prompt) — faqat SW va offline ishlashi sinaldi.
- **Sekin tarmoq** (3G throttling) va Lighthouse bali.

---

## 9. Yakuniy sifat bahosi

| Mezon | Baho (10 dan) |
|---|---|
| Funksionallik va regressiya | 9 |
| Vizual sifat va responsive | 8.5 |
| Accessibility | 8.5 (avtomatik 0 xato; qo‘lda ekran o‘quvchi sinovi yo‘q) |
| Performance | 8 |
| AI integratsiyasi (jonli) | 5 — kod tayyor, kalit yo‘q |
| **Umumiy** | **8 / 10** |

**Holat:** critical muammo yo‘q. Platforma taqdimotga **tayyor — bitta shart bilan**: AI modullarini «jonli AI» deb ko‘rsatishdan oldin Vercel’ga `GEMINI_API_KEY` yoki `ANTHROPIC_API_KEY` qo‘shish kerak (Q-1). Kalit qo‘shilgandan keyin `/api/ai/engines` qayta tekshirilishi va AI javoblari bir marta qo‘lda sinab ko‘rilishi lozim.
