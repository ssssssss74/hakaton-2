import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Download, ExternalLink, Search, X } from 'lucide-react';
import {
  LIBRARY_CATEGORIES,
  LIBRARY_ITEMS,
  LibraryCategoryId,
  LibraryItem,
  driveDownload,
  driveOpen,
  drivePreview,
  driveThumb,
} from '../data/libraryData';

const CAT_STYLE: Record<LibraryCategoryId, { band: string; chip: string }> = {
  darslik: { band: 'from-[#15253A] to-[#0F3D45]', chip: 'ds-badge--accent' },
  sharh: { band: 'from-[#3B2A0F] to-[#251A0B]', chip: 'bg-ds-warning/15 text-ds-warning border-ds-warning/30' },
  qollanma: { band: 'from-[#1E2A44] to-[#121A2B]', chip: 'bg-ds-chart-1/10 text-ds-fg border-ds-chart-1/35' },
  namuna: { band: 'from-[#3A1E2A] to-[#24121A]', chip: 'bg-ds-danger/10 text-ds-danger border-ds-danger/30' },
};

const Cover: React.FC<{ item: LibraryItem }> = ({ item }) => {
  const [failed, setFailed] = useState(false);
  const style = CAT_STYLE[item.category];
  return (
    <div className={`relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-gradient-to-br ${style.band} shadow-md`}>
      {!failed && (
        <img
          src={driveThumb(item.id)}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
      )}
      {failed && (
        <div className="absolute inset-0 flex flex-col justify-between p-5 pl-6 text-white">
          <BookOpen className="h-6 w-6 opacity-70" />
          <div className="font-serif text-[18px] leading-snug break-words">{item.title}</div>
          <div className="text-[12px] uppercase tracking-wide opacity-60">PDF</div>
        </div>
      )}
      <div className="absolute inset-y-0 left-0 w-2 bg-black/25" aria-hidden="true" />
    </div>
  );
};

export const LibraryView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<LibraryCategoryId | 'all'>('all');
  const [reading, setReading] = useState<LibraryItem | null>(null);

  useEffect(() => {
    if (!reading) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setReading(null);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [reading]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LIBRARY_ITEMS.filter(
      (i) =>
        (cat === 'all' || i.category === cat) &&
        (!q || `${i.title} ${i.original} ${i.about} ${i.meta} ${i.tags || ''}`.toLowerCase().includes(q)),
    );
  }, [query, cat]);

  return (
    <div className="space-y-6">
      {/* Sarlavha */}
      <section className="rounded-ds-xl bg-gradient-to-br from-[#15253A] via-[#1A3047] to-[#0F3D45] text-white px-6 sm:px-8 py-7 shadow-ds-raised">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <div className="text-[13px] font-semibold uppercase tracking-wider text-amber-300">Kutubxona</div>
            <h1 className="mt-1 text-3xl font-bold">Adabiyotlar</h1>
            <p className="mt-2 max-w-2xl text-[15px] text-slate-200">
              Darsliklar, kodeks sharhlari, amaliy qo‘llanmalar va protsessual hujjatlar namunalari. Hujjat yozishda
              qiynalsangiz, shu yerdan namunani ochib qarang.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-center">
            {LIBRARY_CATEGORIES.map((c) => (
              <div key={c.id} className="rounded-xl bg-white/10 px-3.5 py-2">
                <div className="text-2xl font-bold">{LIBRARY_ITEMS.filter((i) => i.category === c.id).length}</div>
                <div className="text-[12px] text-slate-300">{c.title.split(' ')[0]}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Qidiruv va bo'limlar */}
      <section className="flex flex-col lg:flex-row lg:items-center gap-3">
        <label className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ds-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kitob nomi yoki mavzu bo‘yicha qidirish…"
            className="w-full rounded-xl border border-ds-border-strong bg-ds-surface py-3 pl-10 pr-4 text-[15px] outline-none focus:border-ds-accent focus:ring-2 focus:ring-teal-600/20"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {[{ id: 'all' as const, title: 'Hammasi' }, ...LIBRARY_CATEGORIES].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={`rounded-xl border px-3.5 py-2 text-[14px] font-semibold cursor-pointer transition-colors ${
                cat === c.id ? 'bg-ds-primary border-ds-primary text-white' : 'bg-ds-surface border-ds-border-strong text-ds-fg/85 hover:bg-ds-surface-2'
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </section>

      {/* Bo'limlar bo'yicha ro'yxat */}
      {LIBRARY_CATEGORIES.filter((c) => cat === 'all' || c.id === cat).map((c) => {
        const list = items.filter((i) => i.category === c.id);
        if (!list.length) return null;
        return (
          <section key={c.id} className="space-y-3">
            <div className="flex items-baseline justify-between gap-3 border-b border-ds-border-strong pb-2">
              <h2 className="text-xl font-bold text-ds-fg">{c.title}</h2>
              <span className="text-[14px] text-ds-muted">
                {c.sub} · {list.length} ta
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
              {list.map((item, k) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: k * 0.04 }}
                  className="group flex flex-col rounded-2xl border border-ds-border bg-ds-surface p-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <button type="button" onClick={() => setReading(item)} className="w-full cursor-pointer">
                    <div className="transition-transform duration-300 group-hover:-translate-y-0.5">
                      <Cover item={item} />
                    </div>
                    <span className="sr-only"> — o‘qish</span>
                  </button>
                  <div className="flex min-w-0 flex-1 flex-col pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      <span className={`rounded-md border px-2 py-0.5 text-[12px] font-semibold ${CAT_STYLE[item.category].chip}`}>
                        {LIBRARY_CATEGORIES.find((x) => x.id === item.category)?.title.split(' ')[0]}
                      </span>
                      <span className="rounded-md border border-ds-border-strong bg-ds-surface-2 px-2 py-0.5 text-[12px] text-ds-muted">
                        PDF
                      </span>
                    </div>
                    <h3 className="mt-2 text-[16px] font-bold leading-snug text-ds-fg">{item.title}</h3>
                    <p className="mt-0.5 text-[13px] text-ds-muted">{item.meta}</p>
                    <p className="mt-1 text-[14px] leading-relaxed text-ds-muted">{item.about}</p>
                    {item.usedIn && (
                      <p className="mt-1 text-[13px] text-ds-accent">Kerak bo‘ladi: {item.usedIn}</p>
                    )}
                    <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
                      <button
                        type="button"
                        onClick={() => setReading(item)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-ds-primary px-2 py-2 text-[14px] font-semibold text-white hover:bg-ds-primary-hover cursor-pointer"
                      >
                        <BookOpen className="h-4 w-4" /> O‘qish
                      </button>
                      <a
                        href={driveDownload(item.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-ds-border-strong bg-ds-surface px-2 py-2 text-[14px] font-semibold text-ds-fg/85 hover:bg-ds-surface-2"
                      >
                        <Download className="h-4 w-4" /> Yuklash
                      </a>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </section>
        );
      })}

      {!items.length && (
        <div className="rounded-2xl border border-dashed border-ds-border-strong bg-ds-surface px-6 py-12 text-center text-ds-muted">
          «{query}» bo‘yicha hech narsa topilmadi.
        </div>
      )}

      {/* O'qish oynasi */}
      <AnimatePresence>
        {reading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex flex-col bg-[#071314]/95 backdrop-blur-sm"
            role="dialog"
            aria-label={reading.title}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 text-white border-b border-white/10">
              <div className="min-w-0">
                <div className="text-[12px] uppercase tracking-wide text-amber-300">
                  {LIBRARY_CATEGORIES.find((x) => x.id === reading.category)?.title}
                </div>
                <div className="truncate text-lg font-bold">{reading.title}</div>
                <div className="truncate text-[13px] text-slate-300">{reading.meta}</div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={driveDownload(reading.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-2 text-[14px] font-semibold"
                >
                  <Download className="h-4 w-4" /> Yuklab olish
                </a>
                <a
                  href={driveOpen(reading.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-2 text-[14px] font-semibold"
                >
                  <ExternalLink className="h-4 w-4" /> Yangi oynada
                </a>
                <button
                  type="button"
                  onClick={() => setReading(null)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-3 py-2 text-[14px] font-bold text-slate-950 cursor-pointer"
                >
                  <X className="h-4 w-4" /> Yopish
                </button>
              </div>
            </div>
            <div className="flex-1 p-2 sm:p-4">
              <iframe
                key={reading.id}
                src={drivePreview(reading.id)}
                title={reading.title}
                className="h-full w-full rounded-xl bg-ds-surface"
                allow="autoplay"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
