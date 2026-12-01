// «Adabiyotlar» bo'limi: Tergov LAB papkasidagi (Google Drive) o'quv adabiyotlari.
// Fayllar Drive'da turadi; sayt ularni o'z ichida ko'rsatadi va yuklab olishga beradi.

export type LibraryCategoryId = 'darslik' | 'sharh' | 'qollanma' | 'namuna';

export interface LibraryItem {
  id: string; // Google Drive fayl ID
  title: string; // o'zbek lotin yozuvidagi nom
  original: string; // Drive'dagi asl nomi
  category: LibraryCategoryId;
  script: 'Lotin' | 'Kirill';
  about: string; // bir jumlali izoh: nima uchun kerak
  usedIn?: string; // platformaning qaysi qismida asqotadi
}

export const LIBRARY_CATEGORIES: Array<{ id: LibraryCategoryId; title: string; sub: string }> = [
  { id: 'darslik', title: 'Darsliklar', sub: 'Jinoyat protsessi fanining asosiy darsliklari' },
  { id: 'sharh', title: 'Sharhlar va ilmiy ishlar', sub: 'Kodeks sharhlari va tergovchining maqomi' },
  { id: 'qollanma', title: 'Amaliy qo‘llanmalar', sub: 'Tergov ishini bosqichma-bosqich o‘rgatadi' },
  { id: 'namuna', title: 'Protsessual hujjatlar namunalari', sub: 'Qaror, bayonnoma va boshqa hujjatlar shakllari' },
];

export const LIBRARY_ITEMS: LibraryItem[] = [
  // Darsliklar
  {
    id: '1SyFXWsuI2HKjDhsd2GFvZ8ESkvGAnHBi',
    title: 'Jinoyat protsessi. Umumiy qism',
    original: 'Jinoyat protsessi Umumiy qism.pdf',
    category: 'darslik',
    script: 'Lotin',
    about: 'Jinoyat protsessining tamoyillari, ishtirokchilari, dalillar va isbotlash.',
    usedIn: 'Dalil yig‘ish, so‘roq',
  },
  {
    id: '1CGzpSIHzuYh2gINxEyujsC7CoVxKZWba',
    title: 'Jinoyat protsessi (IIV Akademiyasi)',
    original: 'Jinoyat protsessi IIV akademiya.pdf',
    category: 'darslik',
    script: 'Lotin',
    about: 'IIV Akademiyasi kursantlari uchun jinoyat protsessi darsligi.',
  },
  {
    id: '1W3Wg-iyEEWFisFDgkop8kRZGL20MFc_t',
    title: 'Jinoyat-protsessual huquqi. Darslik',
    original: 'JPH darslik.pdf',
    category: 'darslik',
    script: 'Lotin',
    about: 'Jinoyat-protsessual huquqining to‘liq kursi.',
  },
  {
    id: '1SqzmKjTUkyraehC5o2bFkNq5h7hhu1qu',
    title: 'M.S. Strogovich. Jinoyat protsessi',
    original: 'Строгович.Жиноят процсесси.pdf',
    category: 'darslik',
    script: 'Kirill',
    about: 'Jinoyat protsessi nazariyasining klassik asari.',
  },
  // Sharhlar
  {
    id: '1JXJAzDVUCfnCLU_ULYZgAzZun4Kbp-cJ',
    title: 'Jinoyat-protsessual kodeksiga sharhlar',
    original: 'ЖПК ШАРХЛАР.pdf',
    category: 'sharh',
    script: 'Kirill',
    about: 'JPK moddalari mazmuni va qo‘llanishi bo‘yicha sharhlar.',
    usedIn: 'Har bir qadamdagi hujjat',
  },
  {
    id: '1ku45-rH4z9aJ8ykStWByrbZSRgBwFMs5',
    title: 'Tergovchining protsessual maqomi',
    original: 'Терговчининг процессуал мақоми.pdf',
    category: 'sharh',
    script: 'Kirill',
    about: 'Tergovchining vakolatlari, mustaqilligi va javobgarligi.',
  },
  // Qo'llanmalar
  {
    id: '1VVo701YaVHrXLJA2fRQMDn_EpLARaAyB',
    title: 'Tergov. Amaliy qo‘llanma',
    original: 'Тергов. Амалий қўлланма.pdf',
    category: 'qollanma',
    script: 'Kirill',
    about: 'Tergov harakatlarini amalda o‘tkazish bo‘yicha qo‘llanma.',
    usedIn: 'Ish: xabardan sudgacha',
  },
  {
    id: '1pc8Ro5TlnLkKBaOtFdCMmQPEc7j3ZCdM',
    title: 'Tergovchi. Qo‘llanma',
    original: 'Терговчи. Қўлланма.pdf',
    category: 'qollanma',
    script: 'Kirill',
    about: 'Tergovchining kundalik ishi uchun qo‘llanma.',
  },
  {
    id: '1yyALv8N3Fcc1WuHPToSECZtBoGG5sDWH',
    title: 'ATSJni tergov qilish metodikasi',
    original: 'Методика АТСЖ тергов қилиш.pdf',
    category: 'qollanma',
    script: 'Kirill',
    about: 'Muayyan toifadagi jinoyatlarni tergov qilish metodikasi.',
  },
  // Namunalar
  {
    id: '1M0kTZ0q0_Xd9wSfqT2zxtnwa-pB3_zeO',
    title: 'Dastlabki tergovda rasmiylashtiriladigan hujjatlar',
    original: 'Dastlabki_tergovda_rasmiylashtiriladigan_hujjatlar.pdf',
    category: 'namuna',
    script: 'Lotin',
    about: 'Dastlabki tergovda tuziladigan hujjatlar shakllari.',
    usedIn: 'Virtual amaliyot',
  },
  {
    id: '1OnKArnVRld0tiPFZIw-d1qrYHjTS8rHp',
    title: 'Jinoyat ishlari bo‘yicha protsessual hujjatlar',
    original: 'Жиноят_ишлари_бўйича_процессуал_ҳужжатлар.pdf',
    category: 'namuna',
    script: 'Kirill',
    about: 'Jinoyat ishlari bo‘yicha protsessual hujjatlar to‘plami.',
    usedIn: 'Virtual amaliyot',
  },
  {
    id: '1PO5vigAHdNNvjG49Bj5V8QH7gQ0NVI3s',
    title: 'Tergov protsessual hujjatlar namunalari',
    original: 'Тергов_процессуал_ҳужжатлар_намуналари.pdf',
    category: 'namuna',
    script: 'Kirill',
    about: 'Qaror, bayonnoma va raportlarning tayyor namunalari.',
    usedIn: 'Ish: xabardan sudgacha',
  },
  {
    id: '1WkSDIhXCVwSS7amukWNN4w7UUGAXkkjN',
    title: 'Tergov protsessual hujjatlari namunalari. I qism',
    original: 'ТЕРГОВ_ПРОЦЕССУАЛ_ҲУЖЖАТЛАРИ_НАМУНАЛАРИ_I.pdf',
    category: 'namuna',
    script: 'Kirill',
    about: 'Protsessual hujjatlar namunalari to‘plamining birinchi qismi.',
  },
  {
    id: '1RaBcvHjmsbGqLX5_h2WrCVFJUoKNh8VH',
    title: 'Tergov protsessual hujjatlari namunalari. II qism',
    original: 'ТЕРГОВ_ПРОЦЕССУАЛ_ҲУЖЖАТЛАРИ_НАМУНАЛАРИ_II.pdf',
    category: 'namuna',
    script: 'Kirill',
    about: 'Protsessual hujjatlar namunalari to‘plamining ikkinchi qismi.',
  },
];

export const driveThumb = (id: string, w = 480) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;
export const drivePreview = (id: string) => `https://drive.google.com/file/d/${id}/preview`;
export const driveDownload = (id: string) => `https://drive.google.com/uc?export=download&id=${id}`;
export const driveOpen = (id: string) => `https://drive.google.com/file/d/${id}/view`;
