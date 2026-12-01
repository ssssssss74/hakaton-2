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
  meta: string; // muallif, nashr, yil (kitobning titul sahifasidan)
  tags?: string; // qidiruv uchun qo'shimcha so'zlar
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
    about: 'Oliy ta’lim vazirligi tavsiya etgan darslik: jinoyat protsessining tamoyillari, ishtirokchilari, dalillar va isbotlash.',
    usedIn: 'Dalil yig‘ish, so‘roq',
    meta: 'Toshkent davlat yuridik instituti · Toshkent, 2008 · to‘ldirilgan nashr',
    tags: 'umumiy qism tamoyil dalil isbotlash ishtirokchi',
  },
  {
    id: '1CGzpSIHzuYh2gINxEyujsC7CoVxKZWba',
    title: 'O‘zbekiston Respublikasining jinoyat protsessi',
    original: 'Jinoyat protsessi IIV akademiya.pdf',
    category: 'darslik',
    script: 'Lotin',
    about: 'IIV Akademiyasining «O‘zbekiston Respublikasining jinoyat protsessi» darsligi.',
    meta: 'O‘zbekiston Respublikasi IIV Akademiyasi · Toshkent',
    tags: 'akademiya kursant tergov',
  },
  {
    id: '1W3Wg-iyEEWFisFDgkop8kRZGL20MFc_t',
    title: 'Jinoyat-protsessual huquqi. Umumiy qism',
    original: 'JPH darslik.pdf',
    category: 'darslik',
    script: 'Lotin',
    about: '«Yurisprudensiya» yo‘nalishi talabalari uchun darslik (umumiy qism).',
    meta: 'Toshkent davlat yuridik universiteti · Toshkent, 2016',
    tags: 'jph umumiy qism yurisprudensiya',
  },
  {
    id: '1SqzmKjTUkyraehC5o2bFkNq5h7hhu1qu',
    title: 'M.S. Strogovich. Jinoyat protsessi',
    original: 'Строгович.Жиноят процсесси.pdf',
    category: 'darslik',
    script: 'Kirill',
    about: 'Yuridik maktablar uchun klassik darslik — protsess nazariyasining asoslari.',
    meta: 'O‘zSSR Adliya ministrligi nashri · Toshkent, 1948',
    tags: 'nazariya tarix klassik',
  },
  // Sharhlar
  {
    id: '1JXJAzDVUCfnCLU_ULYZgAzZun4Kbp-cJ',
    title: 'O‘zbekiston Respublikasi JPKga sharhlar',
    original: 'ЖПК ШАРХЛАР.pdf',
    category: 'sharh',
    script: 'Kirill',
    about: 'O‘zbekiston Respublikasi Jinoyat-protsessual kodeksining moddama-modda sharhi.',
    usedIn: 'Har bir qadamdagi hujjat',
    meta: 'Toshkent, 2008',
    tags: 'jpk modda sharh kodeks',
  },
  {
    id: '1ku45-rH4z9aJ8ykStWByrbZSRgBwFMs5',
    title: 'Tergovchining protsessual maqomi va uni takomillashtirish yo‘llari',
    original: 'Терговчининг процессуал мақоми.pdf',
    category: 'sharh',
    script: 'Kirill',
    about: 'Tergovchining vakolatlari, mustaqilligi va maqomini takomillashtirish yo‘llari (IIV tergov bo‘linmalari materiallari asosida).',
    meta: 'X.J. Ergashev · Yuridik fanlar nomzodi dissertatsiyasi · Toshkent, 2002',
    tags: 'vakolat mustaqillik dissertatsiya',
  },
  // Qo'llanmalar
  {
    id: '1VVo701YaVHrXLJA2fRQMDn_EpLARaAyB',
    title: 'Tergov',
    original: 'Тергов. Амалий қўлланма.pdf',
    category: 'qollanma',
    script: 'Kirill',
    about: 'Tergov harakatlarini tashkil etish va o‘tkazish bo‘yicha amaliy qo‘llanma.',
    usedIn: 'Ish: xabardan sudgacha',
    meta: 'M.G. Esanov, M.R. Xodjaev · G‘afur G‘ulom nashriyoti · Toshkent, 2009',
    tags: 'tergov harakati amaliyot',
  },
  {
    id: '1pc8Ro5TlnLkKBaOtFdCMmQPEc7j3ZCdM',
    title: 'Tergovchi',
    original: 'Терговчи. Қўлланма.pdf',
    category: 'qollanma',
    script: 'Kirill',
    about: 'Tergovchining kasbiy sifatlari, vakolatlari, tergov harakatlarini o‘tkazish usullari va dastlabki tergov hujjatlari namunalari.',
    meta: 'M.G. Esanov, M.H. Obidov, Sh.P. Alaev · G‘afur G‘ulom nashriyoti · Toshkent, 2011',
    tags: 'kasbiy sifat surishtiruv namuna',
  },
  {
    id: '1yyALv8N3Fcc1WuHPToSECZtBoGG5sDWH',
    title: 'AKT yordamida sodir etilgan jinoyatlarni tergov qilish metodikasi',
    original: 'Методика АТСЖ тергов қилиш.pdf',
    category: 'qollanma',
    script: 'Kirill',
    usedIn: 'Ish: xabardan sudgacha (kiberfiribgarlik kazusi)',
    about: 'Axborot-kommunikatsiya texnologiyalari yordamida sodir etilgan jinoyatlarni (kiberjinoyatlarni) tergov qilish metodikasi.',
    meta: 'O‘zbekiston Respublikasi IIV · Toshkent, 2024',
    tags: 'kiberjinoyat firibgarlik bank karta telegram raqamli dalil akt',
  },
  // Namunalar
  {
    id: '1M0kTZ0q0_Xd9wSfqT2zxtnwa-pB3_zeO',
    title: 'Dastlabki tergovda rasmiylashtiriladigan protsessual hujjatlar va ularga sharh',
    original: 'Dastlabki_tergovda_rasmiylashtiriladigan_hujjatlar.pdf',
    category: 'namuna',
    script: 'Lotin',
    about: 'Dastlabki tergovda rasmiylashtiriladigan protsessual hujjatlar va ularga sharh.',
    usedIn: 'Virtual amaliyot',
    meta: 'U.A. Abduraxmonov · Toshkent, 2007',
    tags: 'qaror bayonnoma sharh',
  },
  {
    id: '1OnKArnVRld0tiPFZIw-d1qrYHjTS8rHp',
    title: 'Jinoyat ishlari bo‘yicha protsessual hujjatlar',
    original: 'Жиноят_ишлари_бўйича_процессуал_ҳужжатлар.pdf',
    category: 'namuna',
    script: 'Kirill',
    about: 'Jinoyat ishlari bo‘yicha protsessual hujjatlar — o‘zbek va rus tillarida o‘quv qo‘llanma.',
    usedIn: 'Virtual amaliyot',
    meta: 'Z.F. Inog‘omjonova, U.A. Abduraxmonov · TDYuI · Toshkent, 2007',
    tags: 'rus tili ikki tilli',
  },
  {
    id: '1PO5vigAHdNNvjG49Bj5V8QH7gQ0NVI3s',
    title: 'Tergov protsessual hujjatlari namunalari (2009)',
    original: 'Тергов_процессуал_ҳужжатлар_намуналари.pdf',
    category: 'namuna',
    script: 'Kirill',
    about: 'Tergov protsessual hujjatlari namunalari (yangi tahrirda).',
    usedIn: 'Ish: xabardan sudgacha',
    meta: 'O‘zbekiston Respublikasi Bosh prokuraturasi · Toshkent, 2009',
    tags: 'bosh prokuratura namuna',
  },
  {
    id: '1WkSDIhXCVwSS7amukWNN4w7UUGAXkkjN',
    title: 'Tergov protsessual hujjatlari namunalari. I jild',
    original: 'ТЕРГОВ_ПРОЦЕССУАЛ_ҲУЖЖАТЛАРИ_НАМУНАЛАРИ_I.pdf',
    category: 'namuna',
    script: 'Kirill',
    about: 'Tergov protsessual hujjatlari namunalarining eng yangi to‘plami, birinchi jildi.',
    meta: 'O‘zbekiston Respublikasi Bosh prokuraturasi · Toshkent, 2018 · I jild',
    tags: 'bosh prokuratura 2018 jild',
  },
  {
    id: '1RaBcvHjmsbGqLX5_h2WrCVFJUoKNh8VH',
    title: 'Tergov protsessual hujjatlari namunalari. II jild',
    original: 'ТЕРГОВ_ПРОЦЕССУАЛ_ҲУЖЖАТЛАРИ_НАМУНАЛАРИ_II.pdf',
    category: 'namuna',
    script: 'Kirill',
    about: 'Tergov protsessual hujjatlari namunalarining eng yangi to‘plami, ikkinchi jildi.',
    meta: 'O‘zbekiston Respublikasi Bosh prokuraturasi · Toshkent, 2018 · II jild',
    tags: 'bosh prokuratura 2018 jild',
  },
];

export const driveThumb = (id: string, w = 480) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;
export const drivePreview = (id: string) => `https://drive.google.com/file/d/${id}/preview`;
export const driveDownload = (id: string) => `https://drive.google.com/uc?export=download&id=${id}`;
export const driveOpen = (id: string) => `https://drive.google.com/file/d/${id}/view`;
