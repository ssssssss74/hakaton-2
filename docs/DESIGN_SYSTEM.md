# Hybrid Forensic Command Center — Design System

E-Tergov Lab (E-Poligon) uchun yagona dizayn tizimi. Asos: `docs/REDESIGN_AUDIT.md` (E1–E7).
**Yagona manba:** `src/index.css` (tokenlar + `.ds-*` komponent klasslari) va `src/components/ui/index.tsx` (xulqli komponentlar).
Yangi UI kutubxonasi o‘rnatilmagan — Tailwind CSS 4 + CSS o‘zgaruvchilari.

## 1. Konsepsiya: Hybrid
| Mavzu | Qayerda | Qanday beriladi |
|---|---|---|
| **Light** | Bosh sahifa, Istalgan jinoyat ishi, Sudgacha ish yuritish, Virtual amaliyot, Reyting, O‘qituvchi paneli, Taqdimot, Adabiyotlar | `Layout.tsx` → `VIEW_THEME` → `<div data-theme="light">` |
| **Dark** | 3D hodisa joyi (`crime_scene_3d`), Virtual sud (`steps/VirtualCourtroom.tsx`, `<section data-theme="dark">`) | Konteynerga `data-theme="dark"` |

Komponentlar rangni faqat tokenlardan oladi — shuning uchun bitta komponent ikkala mavzuda ham to‘g‘ri ko‘rinadi.
Hujjat varag‘i dark ekran ichida ham oq bo‘ladi (`steps/StepDocument.tsx` → `data-theme="light"`).

## 2. Rang tokenlari
Tailwind’da: `bg-ds-*`, `text-ds-*`, `border-ds-*`, `ring-ds-*` (masalan `bg-ds-surface`, `text-ds-muted`).

| Token | Light | Dark | Vazifasi |
|---|---|---|---|
| `--ds-bg` | `#F2F5F4` | `#0B1220` | Sahifa foni |
| `--ds-surface` | `#FFFFFF` | `#131F30` | Karta, panel |
| `--ds-surface-2` / `--ds-elevated` | `#F7F9F8` / `#FFFFFF` | `#1A2A3D` | Ichki blok, hover, modal, dropdown |
| `--ds-border` | `#E1E8E5` | `#26374B` | Dekorativ chegara |
| `--ds-border-strong` | `#CBD6D1` | `#33475E` | Ajratuvchi chegara |
| `--ds-border-input` | `#7C9189` | `#5A7690` | Input/select chegarasi (≥3:1) |
| `--ds-primary` | `#15253A` | `#38B5A5` | Asosiy tugma, faol menyu |
| `--ds-primary-hover` | `#22385A` | `#4FC7B7` | Hover |
| `--ds-on-primary` | `#FFFFFF` | `#0B1220` | Primary ustidagi matn |
| `--ds-accent` | `#11766D` ¹ | `#38B5A5` | Accent matn, ikonka, holat |
| `--ds-accent-brand` | `#16877D` | `#38B5A5` | Brend rangi (fon, illyustratsiya) |
| `--ds-gold` | `#D6A84F` | `#E0B65F` | Oltin urg‘u (fon), muhim CTA |
| `--ds-gold-text` | `#8A6417` ² | `#E0B65F` | Oltin rangdagi matn |
| `--ds-on-gold` | `#15253A` | `#0B1220` | Oltin ustidagi matn |
| `--ds-fg` | `#172536` | `#F1F5F9` | Asosiy matn |
| `--ds-muted` | `#5B6B7F` ³ | `#A0AEC0` | Ikkilamchi matn |
| `--ds-link` | `#11766D` | `#38B5A5` | Havola |
| `--ds-success` | `#15803D` | `#4ADE80` | Muvaffaqiyat |
| `--ds-warning` | `#B45309` | `#FBBF24` | Ogohlantirish |
| `--ds-danger` | `#B91C1C` | `#F87171` | Xato |
| `--ds-focus` | `#16877D` | `#38B5A5` | Fokus halqasi |
| `--ds-shadow-card` / `--ds-shadow-raised` | yumshoq navy soya | qora soya | `shadow-ds-card`, `shadow-ds-raised` |

**Berilgan qiymatlardan farqlar (WCAG AA uchun):**
¹ Accent `#16877D` oq fonda 4.38:1 — kichik matn uchun AA (4.5) dan past. Matn tokeni `#11766D` (5.47:1); brend rangi `--ds-accent-brand` sifatida saqlandi.
² Gold `#D6A84F` oq fonda 2.19:1 — matn bo‘la olmaydi. Faqat fon/urg‘u; matn uchun `#8A6417` (5.36:1).
³ Secondary `#64748B` `#F2F5F4` fonda 4.34:1. Muted tokeni `#5B6B7F` (4.97:1 fonda, 5.4:1 oqda).
Dark’da accent `#38B5A5` ustiga oq matn 2.52:1 — shuning uchun `--ds-on-primary` dark’da `#0B1220` (7.42:1).

### Kontrast jadvali (hisoblangan, WCAG 2.1 formulasi)
| Juftlik | Nisbat | Natija |
|---|---|---|
| Light: matn `#172536` / fon `#F2F5F4` | 14.13 | AA |
| Light: muted `#5B6B7F` / fon `#F2F5F4` | 4.97 | AA |
| Light: oq / primary `#15253A` | 15.47 | AA |
| Light: accent `#11766D` / oq | 5.47 | AA |
| Light: navy `#15253A` / gold `#D6A84F` | 7.05 | AA |
| Light: input chegarasi `#7C9189` / oq | 3.35 | UI ≥3 |
| Light: fokus `#16877D` / fon | 3.99 | UI ≥3 |
| Dark: matn `#F1F5F9` / `#0B1220` | 17.09 | AA |
| Dark: matn / elevated `#1A2A3D` | 13.29 | AA |
| Dark: muted `#A0AEC0` / surface `#131F30` | 7.35 | AA |
| Dark: accent `#38B5A5` / surface | 6.57 | AA |
| Dark: `#0B1220` / accent (tugma) | 7.42 | AA |
| Dark: gold `#E0B65F` / surface | 8.71 | AA |
| Dark: input chegarasi `#5A7690` / surface | 3.50 | UI ≥3 |

## 3. Tipografiya
| Shrift | Vazifasi |
|---|---|
| **Plus Jakarta Sans** (`font-sans`, `font-display`) | Interfeys, sarlavhalar |
| **IBM Plex Mono** (`font-mono`, `.ds-mono`) | Ish raqamlari, IMEI, IP, xesh, summalar jadvalda |
| Playfair Display (`font-editorial`) | Faqat hujjat varag‘i (bayonnoma, qaror) |

Shkala (Tailwind utilitasi → o‘lcham / qator balandligi):
`text-ds-caption` 13/1.45 · `text-ds-body` 15/1.6 · `text-ds-body-lg` 17/1.55 · `text-ds-h3` 20/1.35 · `text-ds-h2` 26/1.25 · `text-ds-h1` 34/1.15.
13px dan kichik matn ishlatilmaydi.

## 4. Bo‘shliq, radius, soya
- **Bo‘shliq:** 4px asosiy birlik. Tailwind shkalasi bilan: `2`=8 · `3`=12 · `4`=16 · `6`=24 · `8`=32 · `12`=48 · `16`=64px. Boshqa qiymatlar (masalan `3.5`) yangi kodda ishlatilmaydi.
- **Radius:** `rounded-ds-sm` 8 · `rounded-ds-md` 12 (tugma, input) · `rounded-ds-lg` 16 (karta) · `rounded-ds-xl` 24 (katta panel) · `rounded-full` (badge, avatar).
- **Soya:** `shadow-ds-card` (karta), `shadow-ds-raised` (dropdown, modal, asosiy panel).

## 5. Holatlar (barcha komponentlar uchun)
| Holat | Qoida |
|---|---|
| Hover | Fon `surface-2` ga yoki primary → `primary-hover`; gold/accent — `brightness` |
| Focus | Klaviatura fokusi: 2px `--ds-focus` halqa, 2px oraliq (`:focus-visible`, global `@layer base`). Inputlarda 3px yumshoq halqa |
| Active | 1px pastga siljish |
| Disabled | 45–50% shaffoflik, `cursor: not-allowed` |
| Xato | `aria-invalid="true"` → chegara `--ds-danger` |
| Kamroq harakat | `prefers-reduced-motion` — animatsiyalar o‘chadi (`index.css`) |

## 6. Komponentlar
Klasslar `src/index.css` (`@layer components`), React o‘ramlari `src/components/ui/index.tsx`.

| Komponent | Klass / React | Variantlar | Misol |
|---|---|---|---|
| **Buttons** | `.ds-btn` · `<Button>` | `--primary` `--accent` `--gold` `--secondary` `--ghost` `--danger`; `--sm` `--lg` `--icon` `--block` | `<Button variant="gold">Ishni prokurorga yuborish</Button>` |
| **Inputs** | `.ds-input` (`--pill`), `.ds-textarea`, `.ds-label`, `.ds-help` | xato: `aria-invalid` | `<input className="ds-input" />` |
| **Selects** | `.ds-select` | — | `<select className="ds-select">` |
| **Tabs** | `.ds-tabs` + `.ds-tab[aria-selected]` · `<Tabs>` | ←/→ klaviatura | `<Tabs value={t} onChange={setT} items={[…]} label="…" />` |
| **Tables** | `.ds-table`, `.ds-num` | hover qatori | `<table className="ds-table">` |
| **Dialogs** | `.ds-dialog*` · `<Dialog>` | Esc, fon bosish, fokusni ushlash/qaytarish | Qayta boshlash oynasi (`Layout.tsx`) |
| **Dropdowns** | `.ds-dropdown`, `__item`, `__label` | `role="menu"/"listbox"` | Foydalanuvchi menyusi, qidiruv natijalari (`Layout.tsx`) |
| **Badges** | `.ds-badge` · `<Badge>` | `--neutral` `--accent` `--gold` `--success` `--warning` `--danger` | «hozir» belgisi (`DashboardView.tsx`) |
| **Tooltips** | `[data-tooltip="…"]` | hover + klaviatura fokusi | `<button data-tooltip="Qayta boshlash">` |
| **Navigation** | `.ds-nav-item[aria-current="page"]`; chap rail (`Layout.tsx`) | faol: primary fon + oltin chiziq | — |
| **Progress** | `.ds-progress` · `<Progress>`; `.ds-steps__dot[data-state]` | `--gold`; `done/current` | `<Progress value={60} label="Bajarildi" />` |
| **Empty state** | `.ds-state` · `<EmptyState>` | — | Bo‘sh ish jildi (`UniversalInvestigation.tsx`) |
| **Loading state** | `.ds-spinner`, `.ds-skeleton` · `<LoadingState>` | `role="status"` | Bo‘lim yuklanishi (`App.tsx` → `ViewLoading`) |
| **Error state** | `.ds-state--error` · `<ErrorState>`, `<ErrorBoundary>` | «Qayta urinish» | Har bir bo‘lim `ErrorBoundary` ichida (`App.tsx`) — bitta bo‘limdagi xato butun saytni yiqitmaydi |

## 7. Qo‘llanilgan joylar (shu bosqichda)
- `src/index.css` — yangi tokenlar, shkalalar, komponent klasslari; `body` rangi tokendan.
- `Layout.tsx` — 3D uchun dark mavzu; rail faol holati (primary + oltin chiziq); qidiruv `ds-input`; dropdownlar `ds-dropdown`; «Orqaga» `ds-btn`; qayta boshlash oynasi `<Dialog>`.
- `DashboardView.tsx` — «Ish yo‘li» kartasi navy + oltin ball, oltin CTA; bosqichlar ro‘yxati tokenlarda; «hozir» badge.
- `LibraryView.tsx` — sarlavha paneli navy.
- `universal/UniversalInvestigation.tsx` — tugmalar `ds-btn`, inputlar `ds-input/ds-textarea`, bo‘sh holat `<EmptyState>`.
- `steps/VirtualCourtroom.tsx` — dark mavzu, tokenlar.
- `App.tsx` — `<LoadingState>`, `<ErrorBoundary>`.

## 8. Qoidalar
1. Yangi kodda `[#hex]` va `slate/teal/blue-*` klasslari ishlatilmaydi — faqat `ds-*` tokenlar.
2. Tugma/input/badge yozishdan oldin `.ds-*` klass yoki `ui/` komponentini ishlating.
3. Matn rangi uchun `text-ds-fg` / `text-ds-muted`; accent rangdagi matn uchun `text-ds-accent` (AA), oltin matn uchun `text-ds-gold-text`.
4. Dark kerak bo‘lsa — konteynerga `data-theme="dark"`, alohida «dark» klasslar yozilmaydi.
5. Ikonka-tugmada `aria-label` yoki `data-tooltip` majburiy.

## 9. Qolgan ishlar (audit bo‘yicha)
- E1: qolgan 391 ta palitra va `[#hex]` klasslarni bosqichma-bosqich tokenlarga o‘tkazish (eng ko‘p: `ThreeDSceneViewer`, `Step6VirtualCourt`, `CyberTraceGraph`).
- E2: komponentlardagi `text-[10px]/[11px]` larni shkalaga o‘tkazib, `index.css` dagi `.simple-ui` `!important` qoidalarini olib tashlash.
- `PracticeView` / `DocumentEditor` tugmalari va tab’larini `ds-btn` / `<Tabs>` ga o‘tkazish (Virtual amaliyot mantiqiga tegmasdan).

## 10. Tekshiruv
- `npm run build` — xatosiz.
- Playwright (1440×900): barcha 9 bo‘lim ochiladi, sahifa xatolari yo‘q.
- Funksional testlar: JPK buzilishlarini aniqlash, kiber 5–6-qadam (ayblov, prokuror roli), Orqaga/brauzer tarixi, namuna tugmalarini rol bo‘yicha cheklash, virtual sud (ovoz bilan) — o‘tdi.
- Dialog: ochilganda fokus «Bekor qilish»da, Esc yopadi. Klaviatura `Tab` bilan rail tugmalarida fokus halqasi ko‘rinadi.

## 11. Global Layout va Bosh sahifa (3-bosqich)
**Layout (`src/components/Layout.tsx`)**
- Chap navigatsiya: logo + «E-Tergov Lab», guruhlangan menyu, faol bo‘lim — primary fon + oltin chiziq (`motion` `layoutId` bilan suriladi).
- Yig‘ish/yoyish: 264px ↔ 88px, `transition-[width]`, holat `localStorage['e_poligon_sidebar_v1']`. Yig‘ilganda ikonka + qisqa nom, to‘liq nom tooltip’da (o‘ngda).
- Mobil: drawer chapdan siljib chiqadi (`motion` spring), fon bosilsa yopiladi.
- Yuqori panel: breadcrumb (E-Tergov Lab › guruh) + sahifa nomi, qidiruv (mavjud bo‘limlar bo‘yicha), mavzu tugmasi, bildirishnomalar, profil.
- Mavzu tugmasi: **gibrid** (ekranga qarab, standart) → **yorug‘** → **qorong‘i**; `localStorage['e_poligon_theme_v1']`.
- Bildirishnomalar — faqat mavjud ma’lumotdan: qabul qilingan/qaytarilgan hujjatlar (`buildProgressReport`) va ish xronologiyasi (`state.timeline`, hujjat yozuvlari takrorlanmaydi). O‘qilmaganlar soni; «O‘qildi» — `localStorage['e_poligon_notif_seen_v1']`.
- Dropdownlar tashqarini bosish va Esc bilan yopiladi.
- Sahifalar o‘rtasida silliq o‘tish (`AnimatePresence`, 200ms), `MotionConfig reducedMotion="user"`.
- Tooltip yo‘nalishi: `data-tooltip-pos="bottom" | "right" | "left"`.

**Bosh sahifa (`src/components/dashboard/CommandCenter.tsx`)** — birinchi ekranda:
1. **Faol tergov ishi** (dark «dossier» panel): ish raqami, JK moddasi, kazus almashtirgich, 6 qadamli bosqich lentasi (bajarilgan — teal, joriy — oltin), keyingi vazifa va hujjat nomi, «Tergovni boshlash/davom ettirish» (yuklanish holati bilan).
2. **Protsessual muddatlar**: JPK 329 tekshiruv muddati (xabar sanasi `DocCase.reportDate` + 10 sutka; ish qo‘zg‘atish qarori qabul qilinsa «Qaror chiqarildi») va simulyatsiya ish muddati (`metrics.hoursRemaining`).
3. **Dalillar holati**: sudda ko‘riladigan dalillar (`dc.court.evidence`) va har birining holati hujjat bo‘yicha — Maqbul / Tuzatish kerak / Qoralama / Yozilmagan; bosilsa shu qadamga o‘tadi.
4. **So‘nggi harakatlar**: barcha modullardagi hujjatlar vaqt bo‘yicha, «Hammasi / Qaytarilgan» tab’lari (animatsiyali), bo‘sh holat.
5. **Boshqa modullar**: 4 ta ixcham karta (rolga qarab).
KPI kartalari qo‘shilmagan; ball faqat dossier panelida. Eski «Batafsil» bo‘limi (boshqa kazuslar va ko‘rsatkichlar) pastda yopiq holda saqlangan.

## 12. Tergov ish maydoni (4-bosqich)
`src/components/InvestigationWorkspace.tsx` — uch panelli «Hybrid» ko‘rinish. Panellar ekran emas, **ish maydoni kengligiga** qarab joylashadi (`@container`):
- **< 1000px**: bosqichlar gorizontal lentada, o‘ng panel «Ish ma’lumotlari» tugmasi bilan o‘ngdan chiqadi (Esc, fonni bosish bilan yopiladi).
- **≥ 1000px**: chapda bosqichlar paneli (248px, sticky) + markaz.
- **≥ 1400px**: o‘ng panel (300px, sticky) doimiy ko‘rinadi. Tergov sahifasida kontent kengligi 1760px gacha.

**Chap panel** — 6 bosqich, umumiy progress (qabul qilingan hujjatlar/6). Holatlar:
Yakunlangan (asosiy hujjat qabul qilingan) · Qaytarilgan · Qoralama · Boshlanmagan · Bloklangan (`step > maxUnlockedStep`, bosib bo‘lmaydi).
Faol bosqich — primary fon + oltin chiziq. Navigatsiya qoidalari App.tsx dagidek o‘zgarishsiz.

**Markaz** — bosqich sarlavhasi va holati, «Nima qilasiz» ko‘rsatmasi, «Ko‘p uchraydigan xato», topshirish natijasi (qabul/qaytarildi, ball, vaqt, urinish, «Keyingi bosqich»), hujjat ish stoli, 6-bosqichda virtual sud, pastda oldingi/keyingi bosqich.

**O‘ng panel** — Ish ma’lumotlari (raqam, xabar sanasi, bosqich turi, hujjat muallifi, JPK 329 muddati), Huquqiy asos (`task.legalBasis` + rekvizit normalari), Dalillar (sudda ko‘riladigan 5 hujjat holati), Tegishli hujjatlar (shu va oldingi bosqichlar).

**Saqlash** — yuqorida «Avtomatik saqlandi · bugun 22:51». Ish stolida «Saqlanmoqda…» → «Saqlandi: …». Ish stoli yopilganda (bosqich almashganda, sahifa yopilganda) saqlanmagan matn darhol yoziladi.

**Ish stoli (`DocumentEditor`)** ham konteyner kengligiga moslashadi: ≥ 1024px — 3 ustun (materiallar | varaq | rekvizitlar), ≥ 768px — materiallar tepada, pastda varaq | rekvizitlar, undan tor — bitta ustun.

## 13. Forensic laboratoriya va AI modullari (5-bosqich)
**3D hodisa joyi (`ThreeDSceneViewer.tsx`)** — doim to‘q mavzu (Deep Navy `#0B1220`, grafit panellar `#0E1626`, teal `#38B5A5`, oltin dalil markerlari `#E0B65F`). Panellar ko‘rish oynasi kengligiga qarab (`@container`):
- Yuqorida ish identifikatori (`CASE_02_KNIFE_NOTE`: raqam, nomi, JK moddasi, joy), ko‘rilgan/biriktirilgan dalillar soni, to‘liq ekran.
- ≥ 1100px: chapda **Dalillar reestri** (ID = saqlash kodi, nomi, turi, holati, ekspertiza xulosasi), markazda sahna, o‘ngda **tanlangan dalil**. Torroq ekranda dalil sahna ustidagi panelda ochiladi.
- Pastda kamera paneli: ko‘rik (1-shaxs), oldingi/keyingi dalil, yaqinlashtirish/uzoqlashtirish (FOV 32–76°), kamerani tiklash, fonar, UV, .glb model, to‘liq ekran (Fullscreen API, ruxsat bo‘lmasa — oyna ichida).
- Dalil tanlanganda: marker oltin rangda pulsatsiya qiladi, ostida yupqa oltin halqa paydo bo‘ladi (bitta mesh; har kadrda faqat 2 ta material qiymati o‘zgaradi), kamera dalilga yaqinlashadi (reestrdan ham, sahnada bosilganda ham), reestrda va panelda holat ko‘rinadi.
- Holatlar faqat mavjud ma’lumotdan: Ko‘rilmagan → Ko‘zdan kechirilgan (shu sessiyada ochilgan) → Ishga biriktirilgan (`pinnedClueIds`). Turi: `custodyPassport.isDigital` / kategoriya. Saqlash zanjiri: olingan vaqt va tergovchi, saqlash sharti, ekspertiza (bo‘lsa), SHA-256, zanjir holati (`chainBroken`).

**AI modullari (`src/components/ai/AiKit.tsx`)** — AI natija turlari alohida bloklarda:
`AiBlock kind="response"` — AI javobi · `"source"` — Huquqiy manba (oltin) · `"advice"` — Tavsiya (teal) · `"assessment"` — Baholash (holat rangi). `AiModuleHeader` — modul nomi, vazifasi, dvigatel. `AiDisclaimer` — AI xulosasi rasmiy qaror emasligi.
- AI nazoratchi prokuror (hujjat ish stoli): dastlabki baho, hujjatda bor, kamchiliklar (JPK/JK normasi — manba belgisi), tavsiya; «rasmiy natija — Topshirish»dan keyin.
- AI-so‘roq: gumonlanuvchi javobi «AI personaj», har savolga baho + tavsiya + huquqiy manba.
- AI sud (6-bosqich qo‘shimcha mashqi): muhr «AI baho: …» (avval «Ayblov tasdiqlandi» edi), simulyatsiya bahosi, sudya asoslashi (AI), tavsiya, himoyachi e’tirozi (AI) + manba; «Bu sud hukmi yoki ajrimi emas».

## 14. O‘qituvchi paneli, reyting va taqdimot (6-bosqich)
**Statistika qoidasi:** faqat mavjud ma’lumotdan hisoblanadi (`src/components/analytics/analyticsData.ts`). Hisoblab bo‘lmaydigan qiymat `null` → «—» yoki bo‘sh holat, hech qachon 0 %. Haqiqiy ma’lumot «Haqiqiy ma’lumot» belgisi bilan, namuna «NAMUNA» belgisi bilan. Qo‘lda yozilgan, hech narsadan hisoblanmagan foizlar (kompetensiyalar, xatolar reytingi, guruh trendi) panelga chiqarilmaydi.

**Grafik ranglari** (`validate_palette.js` bilan tekshirilgan): `--ds-chart-1` teal (light `#0A8F82`, dark `#2E9E90`), `--ds-chart-2` oltin (light `#B9832A`, dark `#B88A35`). Holat ranglari faqat holat uchun, doim belgi/matn bilan.

**O‘qituvchi paneli** — tablar: Tinglovchi natijalari (hujjatlar, qabul/topshirilgan, o‘rtacha ball, bosqichlar kesimi 2 kazus × 6, protsessual xatolar N/jami, vaqt bo‘yicha dinamika + 70 chegarasi, individual progress jadvali, qarorlar jurnali) · Guruh statistikasi NAMUNA (guruhlar bo‘yicha o‘rtacha, ball taqsimoti) · Kazuslar (qo‘shish oynasi `Dialog`).

**Reyting** — baholash mezonlari (scoring.ts formulasi oddiy tilda), qidiruv va guruh filtri, jadval: o‘rin, tinglovchi, daraja, 4 mezon, ishlar, umumiy ball. Joriy foydalanuvchi faqat simulyatsiyada harakat bo‘lsa reytingga qo‘shiladi, aks holda «Boshlanmagan».

**Taqdimot** (`PresentationTabletView.tsx`) — 16:9 sahna, matn `cqw` birliklarida (har qanday ekranda bir xil kompozitsiya). 7 slayd: muqova, tergov jarayoni (kazus bosqichlari), hujjat tekshiruvi (`runChecks` jonli hisob), 3D sahna (jonli, `fill` rejimi), AI modullari, o‘qituvchi uchun natija (shu qurilma), jonli namoyish. Boshqaruv: ← → / PageUp PageDown / Space, Home/End, F — to‘liq ekran, N — ma’ruzachi eslatmasi; to‘liq ekranda boshqaruv 2,5 s dan keyin yashirinadi. 3D slaydda strelkalar sahnada yurish uchun, slayd — PageDown/pult. Ovozli stend (eski interaktiv taqdimot) oynada ochiladi.
