// Universal tergov: jinoyat turi (JK moddasi) tanlanadi, JPK harakatlari esa hamma uchun bir xil.
// Kazus kartochkasi — barcha hujjatlar shu ma'lumotlardan foydalanadi.
// O'quv ma'lumotlari: ismlar, joylar, raqamlar o'ylab topilgan. Modda nomlarini huquqshunos tekshiradi.

export interface Person {
  name: string; // to'liq F.I.Sh.
  short: string; // Karimova D.R.
  born: string; // 1979
  address: string;
  extra?: string; // ish joyi, lavozimi
}

export interface CrimeCard {
  key: string; // 'jk169' yoki 'custom'
  jk: number;
  title: string; // modda nomi
  date: string; // 10.11.2026
  dateLong: string; // 2026-yil 10-noyabr
  time: string; // 13:40
  district: string; // Chilonzor tumani
  place: string; // aniq manzil
  org: string; // tergov organi
  prosecutor: string; // nazorat qiluvchi prokuratura
  fabula: string; // {S} — gumon qilinuvchi (yoki «noma'lum shaxs»)
  harm: string; // zarar miqdori yoki ''
  reporter: Person; // ariza/xabar bergan shaxs
  reporterRole: string; // jabrlanuvchi / xabar beruvchi
  hasVictim: boolean; // jabrlanuvchi deb topish kerakmi
  victimNote?: string;
  suspect: Person;
  witness: Person & { saw: string };
  advokat: string;
  evidence: string; // hodisa joyida topilgan iz/ashyo
  evidenceToken: string; // tekshiruv uchun (apostrofsiz)
  item: string; // tintuvda topiladigan ashyo
  itemToken: string;
  expertType: string; // daktiloskopik
  expertToken: string;
  expertQ: [string, string];
  expertObjects: string;
  detainGround: string; // ushlash asosi
  entrepreneur?: boolean; // gumon qilinuvchi tadbirkor, qilmish faoliyati bilan bog'liq (JPK 331: prokuror roziligi)
}

const BASE = {
  date: '10.11.2026',
  dateLong: '2026-yil 10-noyabr',
  time: '13:40',
  district: 'Chilonzor tumani',
  place: 'Toshkent shahri, Chilonzor tumani, 9-mavze, 14-uy',
  org: 'Toshkent shahar Chilonzor tumani IIB Tergov bo‘limi',
  prosecutor: 'Chilonzor tumani prokuraturasi',
  reporter: { name: 'Karimova Dilnoza Rustamovna', short: 'Karimova D.R.', born: '1979', address: 'Chilonzor tumani, 9-mavze, 14-uy, 27-xonadon' },
  reporterRole: 'jabrlanuvchi',
  hasVictim: true,
  suspect: { name: 'Sobirov Jasur Olimovich', short: 'Sobirov J.O.', born: '1996', address: 'Yunusobod tumani, 4-mavze, 21-uy', extra: 'vaqtincha ishsiz' },
  witness: { name: 'To‘xtayev Bekzod Anvarovich', short: 'To‘xtayev B.A.', born: '1988', address: 'Chilonzor tumani, 9-mavze, 12-uy', saw: 'qora kurtkali yigitni hodisa joyidan shoshib chiqib ketayotganini ko‘rdim' },
  advokat: 'N. Usmonova (order № 112)',
  detainGround: 'guvoh uni jinoyat sodir etgan shaxs sifatida bevosita ko‘rsatdi',
};

type Preset = Partial<CrimeCard> & Pick<CrimeCard, 'jk' | 'title' | 'fabula' | 'evidence' | 'evidenceToken' | 'item' | 'itemToken' | 'expertType' | 'expertToken' | 'expertQ' | 'expertObjects'>;

const P = (p: Preset): CrimeCard => ({ ...BASE, harm: '', key: `jk${p.jk}`, ...p } as CrimeCard);

export const CRIME_PRESETS: CrimeCard[] = [
  P({
    jk: 169,
    title: 'O‘g‘rilik',
    fabula: '{S} eshik qulfini sindirib xonadonga g‘ayriqonuniy kirgan va Karimova D.R.ga tegishli noutbuk, oltin taqinchoqlar hamda naqd pulni yashirin talon-toroj qilgan',
    harm: '25 000 000 so‘m',
    evidence: 'shkaf oynasidagi ikkita qo‘l izi va sindirilgan qulf',
    evidenceToken: 'qol iz',
    item: '«Lenovo» noutbuki (seriya PF3K9L21)',
    itemToken: 'noutbuk',
    expertType: 'daktiloskopik',
    expertToken: 'daktiloskop',
    expertQ: ['Plyonkalardagi qo‘l izlari shaxsni aniqlash uchun yaroqlimi?', 'Ular Sobirov J.O.ning daktilokartasidagi izlar bilan bir shaxsga tegishlimi?'],
    expertObjects: 'qo‘l izlari tushirilgan 2 ta muhrlangan plyonka va Sobirov J.O.ning daktilokartasi',
  }),
  P({
    jk: 168,
    title: 'Firibgarlik',
    fabula: '{S} bank xodimi nomidan telefon qilib, aldov yo‘li bilan Karimova D.R.ning karta ma’lumotlarini olgan va uning hisobidan pul mablag‘larini o‘z kartasiga o‘tkazib olgan',
    harm: '42 500 000 so‘m',
    evidence: 'jabrlanuvchi telefonidagi qo‘ng‘iroqlar tarixi va SMS xabarlar',
    evidenceToken: 'sms',
    item: 'pul o‘tkazilgan bank kartasi va telefon',
    itemToken: 'karta',
    expertType: 'kompyuter-texnik',
    expertToken: 'texnik',
    expertQ: ['Olib qo‘yilgan telefonda jabrlanuvchiga qilingan qo‘ng‘iroqlar va yuborilgan SMS xabarlar bormi?', 'Telefondan bank ilovasi orqali pul o‘tkazish amallari bajarilganmi?'],
    expertObjects: 'Sobirov J.O.dan olib qo‘yilgan muhrlangan telefon va jabrlanuvchining telefoni',
  }),
  P({
    jk: 166,
    title: 'Talonchilik',
    fabula: '{S} ko‘chada Karimova D.R.ning qo‘lidan telefonini ochiqdan-ochiq tortib olib qochgan',
    harm: '6 000 000 so‘m',
    place: 'Toshkent shahri, Chilonzor tumani, Bunyodkor shoh ko‘chasi, 12-bekat yonida',
    evidence: 'bekat yonidagi kuzatuv kamerasi yozuvi',
    evidenceToken: 'kamera',
    item: 'jabrlanuvchining «Samsung» telefoni (IMEI 3567…)',
    itemToken: 'telefon',
    expertType: 'portret',
    expertToken: 'portret',
    expertQ: ['Kamera yozuvidagi shaxs bilan Sobirov J.O.ning fotosurati bir shaxsmi?', 'Yozuvda montaj belgilari bormi?'],
    expertObjects: 'kamera yozuvi saqlangan muhrlangan disk va Sobirov J.O.ning fotosuratlari',
  }),
  P({
    jk: 164,
    title: 'Bosqinchilik',
    fabula: '{S} pichoq bilan qo‘rqitib, hayot uchun xavfli zo‘rlik ishlatish bilan tahdid qilib, Karimova D.R.ning sumkasini tortib olgan',
    harm: '3 500 000 so‘m',
    place: 'Toshkent shahri, Chilonzor tumani, 9-mavze, 14-uy yonidagi yo‘lak',
    evidence: 'hodisa joyida tashlab ketilgan pichoq',
    evidenceToken: 'pichoq',
    item: 'jabrlanuvchining sumkasi va pul',
    itemToken: 'sumka',
    expertType: 'daktiloskopik',
    expertToken: 'daktiloskop',
    expertQ: ['Pichoq dastasida shaxsni aniqlash uchun yaroqli qo‘l izlari bormi?', 'Ular Sobirov J.O.ning daktilokartasidagi izlar bilan bir shaxsga tegishlimi?'],
    expertObjects: 'muhrlangan pichoq va Sobirov J.O.ning daktilokartasi',
  }),
  P({
    jk: 165,
    title: 'Tovlamachilik',
    fabula: '{S} Karimova D.R.ga uni sharmanda qiluvchi ma’lumotni tarqatish bilan qo‘rqitib, undan pul talab qilgan va pulni olgan',
    harm: '10 000 000 so‘m',
    evidence: 'jabrlanuvchi telefonidagi tahdid yozilgan xabarlar',
    evidenceToken: 'xabar',
    item: 'tahdid xabarlari yuborilgan telefon',
    itemToken: 'telefon',
    expertType: 'kompyuter-texnik',
    expertToken: 'texnik',
    expertQ: ['Olib qo‘yilgan telefondan jabrlanuvchiga tahdid xabarlari yuborilganmi?', 'Xabarlar qaysi sana va vaqtda yuborilgan?'],
    expertObjects: 'Sobirov J.O.dan olib qo‘yilgan muhrlangan telefon',
  }),
  P({
    jk: 167,
    title: 'O‘zlashtirish yoki rastrata',
    fabula: '{S} «Nur Savdo» MChJ kassiri bo‘lib ishlab, o‘ziga ishonib topshirilgan kassadagi pul mablag‘larini o‘zlashtirgan',
    harm: '40 000 000 so‘m',
    place: 'Toshkent shahri, Chilonzor tumani, «Nur Savdo» MChJ ofisi',
    reporter: { name: 'Karimova Dilnoza Rustamovna', short: 'Karimova D.R.', born: '1979', address: 'Chilonzor tumani, 9-mavze, 14-uy', extra: '«Nur Savdo» MChJ rahbari' },
    victimNote: 'Jabrlanuvchi — «Nur Savdo» MChJ, vakili Karimova D.R.',
    suspect: { name: 'Sobirov Jasur Olimovich', short: 'Sobirov J.O.', born: '1996', address: 'Yunusobod tumani, 4-mavze, 21-uy', extra: '«Nur Savdo» MChJ kassiri' },
    evidence: 'kassa kitobi va kirim-chiqim orderlari',
    evidenceToken: 'kassa',
    item: 'kassa hujjatlari va shaxsiy daftar',
    itemToken: 'daftar',
    expertType: 'sud-iqtisodiy (buxgalteriya)',
    expertToken: 'iqtisod',
    expertQ: ['Kassa hujjatlariga ko‘ra 01.09.2026–10.11.2026 davrida qancha pul kamomadi bor?', 'Kamomad qaysi moddiy javobgar shaxs davrida yuzaga kelgan?'],
    expertObjects: 'muhrlangan kassa kitobi, kirim-chiqim orderlari va inventarizatsiya dalolatnomasi',
  }),
  P({
    jk: 184,
    title: 'Soliq yoki boshqa majburiy to‘lovlarni to‘lashdan bo‘yin tovlash',
    fabula: '{S} «Sobir Trade» MChJ rahbari sifatida daromadni buxgalteriya hisobida yashirib, soliq to‘lashdan bo‘yin tovlagan',
    harm: '300 000 000 so‘m',
    place: 'Toshkent shahri, Chilonzor tumani, «Sobir Trade» MChJ ofisi',
    org: 'Bosh prokuratura huzuridagi Iqtisodiy jinoyatlarga qarshi kurashish departamenti Toshkent shahar boshqarmasi',
    prosecutor: 'Toshkent shahar prokuraturasi',
    reporter: { name: 'Karimova Dilnoza Rustamovna', short: 'Karimova D.R.', born: '1979', address: 'Chilonzor tumani soliq inspeksiyasi', extra: 'soliq inspeksiyasi bosh inspektori' },
    reporterRole: 'xabar beruvchi (soliq inspektori)',
    hasVictim: false,
    entrepreneur: true,
    suspect: { name: 'Sobirov Jasur Olimovich', short: 'Sobirov J.O.', born: '1985', address: 'Yunusobod tumani, 4-mavze, 21-uy', extra: '«Sobir Trade» MChJ rahbari' },
    evidence: 'buxgalteriya hujjatlari va kassa apparati ma’lumotlari',
    evidenceToken: 'buxgalteriya',
    item: 'yashirin hisob daftari va kompyuter',
    itemToken: 'daftar',
    expertType: 'sud-iqtisodiy',
    expertToken: 'iqtisod',
    expertQ: ['2026-yil davomida «Sobir Trade» MChJ qancha daromadni hisobda ko‘rsatmagan?', 'Shu sababli to‘lanmagan soliq summasi qancha?'],
    expertObjects: 'muhrlangan buxgalteriya hujjatlari, yashirin hisob daftari va soliq hisobotlari',
    detainGround: 'hujjatlarni yo‘q qilishga urinayotgan paytda ushlandi',
  }),
  P({
    jk: 104,
    title: 'Qasddan badanga og‘ir shikast yetkazish',
    fabula: '{S} janjal paytida Karimova D.R.ning boshiga temir kalit bilan urib, uning badaniga qasddan og‘ir shikast yetkazgan',
    place: 'Toshkent shahri, Chilonzor tumani, 9-mavze, 14-uy hovlisi',
    evidence: 'hovlida topilgan qon izlari bor temir kalit',
    evidenceToken: 'kalit',
    item: 'qon izlari bor kiyim',
    itemToken: 'kiyim',
    expertType: 'sud-tibbiy',
    expertToken: 'tibbiy',
    expertQ: ['Karimova D.R.ning badanida qanday shikastlar bor va ular qachon yetkazilgan?', 'Shikastlar og‘irlik darajasi qanday va ular temir kalit bilan yetkazilishi mumkinmi?'],
    expertObjects: 'Karimova D.R.ning tibbiy hujjatlari va muhrlangan temir kalit',
  }),
  P({
    jk: 97,
    title: 'Qasddan odam o‘ldirish',
    fabula: '{S} janjal paytida Karimov Ulug‘bek Rustamovichning ko‘krak qismiga pichoq bilan urib, uni qasddan o‘ldirgan',
    place: 'Toshkent shahri, Chilonzor tumani, 9-mavze, 14-uy, 27-xonadon',
    reporterRole: 'marhumning singlisi (jabrlanuvchi)',
    victimNote: 'Marhum Karimov U.R.ning yaqin qarindoshi — singlisi Karimova D.R. jabrlanuvchi deb topiladi.',
    evidence: 'oshxonada topilgan qonli pichoq',
    evidenceToken: 'pichoq',
    item: 'qon izlari bor kurtka',
    itemToken: 'kurtka',
    expertType: 'sud-tibbiy',
    expertToken: 'tibbiy',
    expertQ: ['Karimov U.R.ning o‘limi sababi nima va u qachon yuz bergan?', 'Jarohat pichoq bilan yetkazilishi mumkinmi va zarbalar soni qancha?'],
    expertObjects: 'marhumning jasadi, muhrlangan pichoq va kurtka',
  }),
  P({
    jk: 266,
    title: 'Transport vositasini boshqarish xavfsizligi qoidalarini buzish',
    fabula: '{S} «Cobalt» avtomobilini boshqarib, ruxsat etilgan tezlikni oshirgan va piyodalar o‘tish joyida Karimova D.R.ni urib yuborgan, natijada unga og‘ir tan jarohati yetkazilgan',
    place: 'Toshkent shahri, Chilonzor tumani, Bunyodkor shoh ko‘chasi, piyodalar o‘tish joyi',
    evidence: 'asfaltdagi 28 metrlik tormoz izi va avtomobil singan qismlari',
    evidenceToken: 'tormoz',
    item: '«Cobalt» avtomobili (01 A 123 BC)',
    itemToken: 'avtomobil',
    expertType: 'avtotexnik',
    expertToken: 'avtotexnik',
    expertQ: ['Tormoz izi uzunligiga ko‘ra avtomobil tezligi qancha bo‘lgan?', 'Haydovchi piyodani urib yuborishning oldini olish texnik imkoniyatiga ega bo‘lganmi?'],
    expertObjects: 'hodisa joyi sxemasi, tormoz izi o‘lchovlari va «Cobalt» avtomobili',
  }),
  P({
    jk: 277,
    title: 'Bezorilik',
    fabula: '{S} jamoat joyida jamiyatni ochiqdan-ochiq hurmat qilmasdan, Karimova D.R.ga tan jarohati yetkazgan va do‘kon oynasini sindirgan',
    place: 'Toshkent shahri, Chilonzor tumani, «Chilonzor» bozori kirish qismi',
    evidence: 'singan do‘kon oynasi va kuzatuv kamerasi yozuvi',
    evidenceToken: 'oyna',
    item: 'qon izlari bor kiyim',
    itemToken: 'kiyim',
    expertType: 'sud-tibbiy',
    expertToken: 'tibbiy',
    expertQ: ['Karimova D.R.ning badanida qanday shikastlar bor?', 'Shikastlarning og‘irlik darajasi qanday?'],
    expertObjects: 'Karimova D.R.ning tibbiy hujjatlari',
  }),
  P({
    jk: 210,
    title: 'Pora olish',
    fabula: '{S} tuman hokimligi bo‘lim boshlig‘i sifatida ruxsatnoma berish evaziga Karimova D.R.dan pora olgan',
    harm: '30 000 000 so‘m',
    org: 'Toshkent shahar prokuraturasi Tergov boshqarmasi',
    prosecutor: 'Toshkent shahar prokuraturasi',
    place: 'Toshkent shahri, Chilonzor tumani, «Navro‘z» kafesi',
    reporterRole: 'arizachi (tadbirkor)',
    hasVictim: false,
    suspect: { name: 'Sobirov Jasur Olimovich', short: 'Sobirov J.O.', born: '1986', address: 'Yunusobod tumani, 4-mavze, 21-uy', extra: 'tuman hokimligi bo‘lim boshlig‘i' },
    evidence: 'seriya raqamlari oldindan yozib olingan va maxsus kukun bilan belgilangan pul',
    evidenceToken: 'seriya',
    item: 'belgilangan pul (300 ta banknota)',
    itemToken: 'banknota',
    expertType: 'kimyoviy',
    expertToken: 'kimyo',
    expertQ: ['Qo‘l yuvindisi namunalarida maxsus kukun bormi?', 'U banknotalarga surtilgan kukun namunasi bilan bir xil tarkibdami?'],
    expertObjects: 'muhrlangan qo‘l yuvindisi namunalari va kukun namunasi',
    detainGround: 'pora olgan paytda ushlandi, pul undan topildi',
  }),
  P({
    jk: 273,
    title: 'Giyohvandlik vositalarini o‘tkazish maqsadida qonunga xilof muomala',
    fabula: '{S} o‘tkazish maqsadida giyohvandlik vositasini qonunga xilof saqlagan va tashigan',
    place: 'Toshkent shahri, Chilonzor tumani, 9-mavze, 14-uy yonidagi to‘xtash joyi',
    reporter: { name: 'Karimova Dilnoza Rustamovna', short: 'Karimova D.R.', born: '1979', address: 'Chilonzor tumani IIB', extra: 'IIB katta inspektori' },
    reporterRole: 'xabar beruvchi (IIB inspektori)',
    hasVictim: false,
    evidence: 'paketlarga solingan o‘simlik moddasi',
    evidenceToken: 'modda',
    item: 'o‘simlik moddasi solingan 12 ta paket',
    itemToken: 'paket',
    expertType: 'sud-kimyoviy',
    expertToken: 'kimyo',
    expertQ: ['Olib qo‘yilgan modda giyohvandlik vositasimi va uning turi qanday?', 'Moddaning quruq holdagi og‘irligi qancha?'],
    expertObjects: 'muhrlangan 12 ta paketdagi modda',
    detainGround: 'giyohvandlik vositasi u bilan birga topildi',
  }),
];

export const CUSTOM_KEY = 'custom';

/** «Boshqa modda»: talaba moddani va voqeani o'zi kiritadi, qolgan ma'lumotlar umumiy */
export function customCard(jk: number, title: string, fabula: string): CrimeCard {
  const card = P({
    jk,
    title: title || `JK ${jk}-moddasi`,
    fabula: fabula.includes('{S}') ? fabula : `{S} ${fabula}`,
    evidence: 'hodisa joyida topilgan izlar va ashyolar',
    evidenceToken: 'iz',
    item: 'jinoyatga aloqador ashyolar',
    itemToken: 'ashyo',
    expertType: 'tegishli (sud-tibbiy, kriminalistik yoki boshqa)',
    expertToken: 'ekspertiza',
    expertQ: ['Topilgan izlar va ashyolar Sobirov J.O.ga tegishlimi?', 'Ular jinoyat sodir etilgan paytda qoldirilganmi?'],
    expertObjects: 'hodisa joyidan olingan muhrlangan izlar va ashyolar',
  });
  return { ...card, key: CUSTOM_KEY };
}

export const fab = (c: CrimeCard, who: string) => c.fabula.replace('{S}', who);
