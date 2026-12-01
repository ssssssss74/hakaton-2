# E-Poligon — ikki Claude agenti uchun ish qoidalari

Bu loyiha ustida **ikkita Claude agenti** parallel ishlaydi:

| Agent | Kim | Asosiy javobgarligi |
|---|---|---|
| **CLAUDE-A** | 1-hisob (integrator) | Mantiq va ma’lumotlar: jonli AI, kazuslar, hujjat tekshiruvi, server/deploy, sinov, birlashtirish (merge) |
| **CLAUDE-B** | 2-hisob (dizayner) | **Butun dizayn**: dizayn tizimi, barcha sahifalarning ko‘rinishi va qulayligi, taqdimot slaydlari |

O‘zingiz qaysi agent ekaningizni foydalanuvchi aytadi. Aytmagan bo‘lsa — so‘rang.

## Asosiy qoidalar

1. **Vazifalar doskasi — `docs/VAZIFALAR.md`.** Ishni boshlashdan oldin vazifani `[ ]` → `[~] CLAUDE-X` qiling, commit qilib push qiling (band qilish). Tugagach `[x]` va bir qatorli natija.
2. **Har agent faqat o‘z branchida ishlaydi:** `claude-a/<qisqa-nom>` yoki `claude-b/<qisqa-nom>`. `virtual-amaliyot` (production, Vercel shu branchdan yuklaydi) ga to‘g‘ridan-to‘g‘ri push **qilmang** — faqat CLAUDE-A birlashtiradi.
3. **Ish boshida:** `git fetch origin && git rebase origin/virtual-amaliyot` — eng yangi holatdan boshlang.
4. **Tayyor bo‘lgach:** `npm run build` xatosiz o‘tsin → branchni push qiling → GitHub’da `virtual-amaliyot` ga **Pull Request** oching. PR tavsifida: nima qilindi, qaysi fayllar, qanday tekshirildi, skrinshot.
5. **Fayl egaligi** (to‘qnashuv bo‘lmasligi uchun). Boshqa agentning faylini o‘zgartirish kerak bo‘lsa — o‘zgartirmang, `docs/VAZIFALAR.md` dagi «Xabarlar» bo‘limiga so‘rov yozing.
   - **CLAUDE-B (ko‘rinish):** `src/index.css`, `src/components/ui/**` (yangi umumiy komponentlar), `src/components/Layout.tsx`, `src/components/DashboardView.tsx`, `src/components/InvestigationWorkspace.tsx`, `src/components/steps/**`, `src/components/InstructorAnalyticsView.tsx`, `src/components/LeaderboardView.tsx`, `src/components/LibraryView.tsx`, `src/components/ThreeDSceneViewer.tsx`, `src/components/PresentationTabletView.tsx`, `public/taqdimot/**`, `public/assets/**`
   - **CLAUDE-A (mantiq va ma’lumot):** `src/App.tsx`, `src/types/**`, `src/data/**`, `src/utils/**`, `src/scene/**`, `src/components/practice/**`, `server/**`, `server.ts`, `api/**`, `scripts/**`, `vite.config.ts`, `vercel.json`, `package.json`
   - B dizayn qilayotganda mantiqni (props, handlerlar, ma’lumot) o‘zgartirmaydi — faqat ko‘rinish. Yangi ma’lumot yoki handler kerak bo‘lsa, «Xabarlar»ga so‘rov yozadi, A qo‘shib beradi.
   - «Virtual amaliyot» (`src/components/practice/**`) ko‘rinishiga B faqat dizayn tizimi ranglari/shriftlarini qo‘llash darajasida tegadi, tuzilishi o‘zgarmaydi.
   - Yangi fayl yaratish erkin — lekin uni ulash (`App.tsx`, menyu) CLAUDE-A ishi: PR’da «ulash kerak» deb yozing.
6. **Kichik va tez-tez:** bitta PR — bitta vazifa. Katta qayta yozishlardan qoching.
7. **Hech qachon** `git push --force`, branch o‘chirish, `main` ni o‘zgartirish — foydalanuvchi aytmasa qilinmaydi.

## Loyiha haqida qisqacha

- Vite 8 + React 19 + TypeScript + Tailwind v4. Build: `npm run build` → `dist/`. Sayt: https://tergovlab.vercel.app (Vercel, `virtual-amaliyot` branchidan avtomatik).
- Til: **o‘zbek lotin**, oddiy so‘zlashuv tili. Foydalanuvchi yurist yoki IT mutaxassisi bo‘lmasligi mumkin — muammo → yechim tushunarli bo‘lsin. Matnlar «sun’iy intellekt yozgan» kabi ko‘rinmasin.
- Rollar: kirishda Tergovchi / Prokuror yordamchisi / O‘qituvchi tanlanadi (`Layout.tsx`, `localStorage: e_poligon_role_v1`).
- «Virtual amaliyot» bo‘limi (`src/components/practice/**`) foydalanuvchiga yoqadi — mantiqini o‘zgartirmang.
- Test emas, real ish: talaba hujjatni o‘zi yozadi (`DocumentEditor`), variant tanlash shakllari qo‘shilmaydi.
- Namuna ma’lumotlarda «NAMUNA» belgisi qoladi; to‘qima statistikani haqiqiy deb ko‘rsatmang.
