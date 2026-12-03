import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { usePracticeStore } from './practice/practiceStore';
import { buildProgressReport } from '../utils/progressReport';
import {
  Library,
  Shield,
  Clock,
  Award,
  RotateCcw,
  Radio,
  Briefcase,
  Search,
  ArrowLeft,
  Home,
  Scale,
  Trophy,
  BarChart3,
  Menu,
  Bell,
  Sun,
  Moon,
  SunMoon,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Presentation,
  Box,
  ChevronRight,
  FileSignature,
} from 'lucide-react';
import { ComputedMetrics, NavView, SimulationState } from '../types/simulation';
import { PWAInstallButton, OfflineIndicator } from './PWAInstallButton';
import { Button, Dialog } from './ui';
import { EPoligonLogo } from './EPoligonLogo';

interface LayoutProps {
  state: SimulationState;
  metrics: ComputedMetrics;
  onNavigate: (view: NavView) => void;
  onResetDemo: () => void;
  children: React.ReactNode;
}

// Rol bo'yicha alohida kabinet: har rol faqat o'ziga tegishli bo'limlarni ko'radi
type Role = 'tergovchi' | 'prokuror' | 'oqituvchi' | 'admin';
const ROLE_KEY = 'e_poligon_role_v1';
const ROLES: Array<{ id: Role; title: string; sub: string; emoji: string; views: NavView[] }> = [
  {
    id: 'tergovchi',
    title: 'Tinglovchi — tergovchi o‘rnida',
    sub: 'Jinoyat ishini xabar kelgan paytdan sudga yuborilgunga qadar o‘zingiz yuritasiz: ariza, dalil, qaror, so‘roq — har bir hujjatni o‘zingiz yozasiz. Xato qilsangiz, uning sudda qanday oqibat berishini darhol ko‘rasiz.',
    emoji: '🕵️',
    views: ['dashboard', 'universal', 'investigation', 'practice', 'crime_scene_3d', 'library'],
  },
  {
    id: 'prokuror',
    title: 'Tinglovchi — prokuror yordamchisi o‘rnida',
    sub: '«Prokuratura to‘g‘risida»gi Qonun asosida qonunchilik tekshiruvi va tergov ustidan nazorat.',
    emoji: '⚖️',
    views: ['dashboard', 'universal', 'practice', 'investigation', 'library'],
  },
  {
    id: 'oqituvchi',
    title: 'O‘qituvchi',
    sub: 'Talabalar natijasi, xatolar tahlili, reyting va barcha bo‘limlar.',
    emoji: '🎓',
    views: ['dashboard', 'universal', 'practice', 'investigation', 'crime_scene_3d', 'leaderboard', 'analytics', 'presentation', 'library'],
  },
  {
    id: 'admin',
    title: 'Admin',
    sub: 'Barcha bo‘limlar va funksiyalar ochiq: ikkala kabinet, namuna tugmalari, o‘qituvchi paneli. Namoyish uchun.',
    emoji: '🛠️',
    views: ['dashboard', 'universal', 'investigation', 'practice', 'crime_scene_3d', 'leaderboard', 'analytics', 'presentation', 'library'],
  },
];
const readRole = (): Role | null => {
  try {
    const r = window.localStorage.getItem(ROLE_KEY);
    return r === 'tergovchi' || r === 'prokuror' || r === 'oqituvchi' || r === 'admin' ? r : null;
  } catch {
    return null;
  }
};

// Dizayn tizimi (Virtual Investigator): har ekran o'z mavzusida.
// Dark — boshqaruv/obzor ekranlari; Light — hujjat yoziladigan ekranlar.
const VIEW_THEME: Record<NavView, 'dark' | 'light'> = {
  dashboard: 'light',
  investigation: 'light',
  crime_scene_3d: 'dark',
  leaderboard: 'light',
  analytics: 'light',
  presentation: 'light',
  library: 'light',
  practice: 'light',
  universal: 'light',
};

function normTxt(x: string) {
  return x.toLowerCase().replace(/[‘’ʻʼ'`]/g, '');
}
const NavSearch: React.FC<{ items: { id: NavView; label: string; sublabel: string }[]; onPick: (v: NavView) => void }> = ({ items, onPick }) => {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const hits = q.trim() ? items.filter((i) => normTxt(`${i.label} ${i.sublabel}`).includes(normTxt(q.trim()))) : items;
  const pick = (v: NavView) => {
    onPick(v);
    setQ('');
    setOpen(false);
  };
  return (
    <div className="relative w-full max-w-[460px]">
      <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-ds-muted pointer-events-none" />
      <input
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) pick(hits[0].id); if (e.key === 'Escape') setOpen(false); }}
        placeholder="Bo‘lim yoki bosqichni qidiring…"
        className="ds-input ds-input--pill shadow-ds-card"
        aria-label="Qidiruv"
      />
      {open && hits.length > 0 && (
        <div className="ds-dropdown absolute left-0 right-0 mt-2" role="listbox">
          {hits.map((h) => (
            <button key={h.id} type="button" role="option" aria-selected={false} onMouseDown={() => pick(h.id)} className="ds-dropdown__item flex-col !items-start !gap-0">
              <div className="text-[14px] font-semibold text-ds-fg">{h.label}</div>
              <div className="text-[12px] text-ds-muted">{h.sublabel}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const RAIL_SHORT: Partial<Record<NavView, string>> = {
  universal: 'Istalgan ish',
  investigation: 'Tergov ishi',
  crime_scene_3d: '3D joy',
  analytics: 'O‘qituvchi',
  presentation: 'Taqdimot',
  library: 'Adabiyotlar',
};

const THEME_LABEL = { auto: 'gibrid (ekranga qarab)', light: 'yorug‘', dark: 'qorong‘i' } as const;
type ThemeMode = keyof typeof THEME_LABEL;

/** Navigatsiya ro'yxati: yoyilganda guruhlar bilan, yig'ilganda faqat ikonkalar */
const NavList: React.FC<{
  items: { id: NavView; group: string; label: string; sublabel: string; icon: React.ComponentType<{ className?: string }> }[];
  active: NavView;
  collapsed: boolean;
  onPick: (v: NavView) => void;
}> = ({ items, active, collapsed, onPick }) => (
  <div className="space-y-0.5">
    {items.map((item, idx) => {
      const Icon = item.icon;
      const isActive = active === item.id;
      const showGroup = !collapsed && (idx === 0 || items[idx - 1].group !== item.group);
      return (
        <React.Fragment key={item.id}>
          {showGroup && <div className={`px-3 ${idx === 0 ? 'pt-1' : 'pt-4'} pb-1.5 text-[12px] font-semibold uppercase tracking-wide text-ds-muted`}>{item.group}</div>}
          <button
            type="button"
            onClick={() => onPick(item.id)}
            aria-current={isActive ? 'page' : undefined}
            data-tooltip={collapsed ? item.label : undefined}
            data-tooltip-pos="right"
            className={`group relative w-full flex items-center rounded-ds-md cursor-pointer transition-colors duration-150 ${
              collapsed ? 'flex-col gap-1 py-2' : 'gap-3 px-3 py-2.5'
            } ${isActive ? (collapsed ? '' : 'bg-ds-primary text-ds-on-primary') : 'text-ds-muted hover:bg-ds-surface-2 hover:text-ds-fg'}`}
          >
            {isActive && <motion.span layoutId="nav-active-bar" className={`absolute ${collapsed ? '-left-2' : '-left-3'} top-2 bottom-2 w-1 rounded-r-full bg-ds-gold`} />}
            <span
              className={`grid place-items-center shrink-0 transition-colors ${
                collapsed ? `w-10 h-10 rounded-ds-md ${isActive ? 'bg-ds-primary text-ds-on-primary shadow-ds-card' : ''}` : 'w-5 h-5'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
            </span>
            {collapsed ? (
              <span className={`text-[11px] leading-tight text-center ${isActive ? 'font-semibold text-ds-fg' : ''}`}>{RAIL_SHORT[item.id] || item.label}</span>
            ) : (
              <span className="text-[15px] font-medium truncate">{item.label}</span>
            )}
            {collapsed && <span className="sr-only">{item.label}</span>}
          </button>
        </React.Fragment>
      );
    })}
  </div>
);

const NAV_ITEMS: Array<{
  id: NavView;
  label: string;
  sublabel: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', group: 'Boshlash', label: 'Bosh sahifa', sublabel: 'Qayerdan boshlashni ko‘rsatadi', icon: Radio },
  { id: 'universal', group: 'Mashq qilish', label: 'Istalgan jinoyat ishi', sublabel: 'JK moddasini tanlab, JPK bo‘yicha yuritish', icon: Scale },
  { id: 'investigation', group: 'Mashq qilish', label: 'Sudgacha ish yuritish', sublabel: 'Tekshiruv → ish qo‘zg‘atish → tergov → sud', icon: Briefcase },
  { id: 'practice', group: 'Mashq qilish', label: 'Virtual amaliyot', sublabel: 'Prokuror → Tergovchi · 16 harakat', icon: FileSignature },
  { id: 'crime_scene_3d', group: 'Mashq qilish', label: '3D hodisa joyi', sublabel: 'Joyni aylanib, dalil topish', icon: Box },
  { id: 'leaderboard', group: 'Natija', label: 'Reyting', sublabel: 'Kim qanchalik to‘g‘ri bajardi', icon: Trophy },
  { id: 'analytics', group: 'Natija', label: 'O‘qituvchi paneli', sublabel: 'Talabalar xatolari bir joyda', icon: BarChart3 },
  { id: 'presentation', group: 'Natija', label: 'Qisqa taqdimot', sublabel: 'Raqamlar va namoyish', icon: Presentation },
  { id: 'library', group: 'Kutubxona', label: 'Adabiyotlar', sublabel: 'Darsliklar va hujjat namunalari', icon: Library },
];

// Har bo'lim tepasida bir qatorli oddiy izoh: "bu yerda nima qilinadi"
const VIEW_HINTS: Partial<Record<NavView, string>> = {
  dashboard: 'Pastdagi uchta yo‘ldan birini tanlang. Qaysi biridan boshlasangiz ham bo‘ladi.',
  investigation: 'Bitta ishni xabar kelgan paytdan sud qaroriga qadar 6 qadamda o‘tasiz. Har qadamda dastur xatoni darhol ko‘rsatadi.',
  crime_scene_3d: 'Hodisa joyini kompyuterda aylanib chiqasiz va dalillarni topasiz. Sichqoncha bilan qarang, W A S D bilan yuring.',
  leaderboard: 'Talabalar qanchalik to‘g‘ri va tez ishlagani bo‘yicha jadval. Ma’lumotlar namuna uchun.',
  analytics: 'O‘qituvchi har bir talabaning qayerda xato qilganini ko‘radi va yangi vazifa qo‘shadi.',
};

export const Layout: React.FC<LayoutProps> = ({
  state,
  metrics,
  onNavigate,
  onResetDemo,
  children,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [role, setRoleState] = useState<Role | null>(() => readRole());
  // Taqdimotdagi oynadan yoki to'g'ridan-to'g'ri havola bilan ochilganda rol so'ralmaydi
  const skipGate = (() => {
    try {
      return window.self !== window.top || new URLSearchParams(window.location.search).has('view');
    } catch {
      return true;
    }
  })();
  const setRole = (r: Role | null) => {
    try {
      if (r) window.localStorage.setItem(ROLE_KEY, r);
      else window.localStorage.removeItem(ROLE_KEY);
    } catch {
      /* e'tiborsiz */
    }
    setRoleState(r);
  };
  const roleInfo = ROLES.find((x) => x.id === role) || ROLES[2];
  const navItems = NAV_ITEMS.filter((n) => roleInfo.views.includes(n.id));
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const timerColor = metrics.isOverdue
    ? 'text-red-700'
    : metrics.hoursRemaining <= 20
      ? 'text-amber-700'
      : 'text-ds-accent';

  const hoursPercent = Math.max(
    0,
    Math.min(100, Math.round((metrics.hoursRemaining / state.totalHoursBudget) * 100))
  );

  const completedStepsCount = [
    state.step1Completed,
    state.step2Completed,
    state.step3Completed,
    state.step4Completed,
    state.step5Completed,
    state.step6Completed,
  ].filter(Boolean).length;

  const handleSelectNav = (view: NavView) => {
    onNavigate(view);
    setMobileNavOpen(false);
  };

  // «Orqaga»: bo'limlar tarixi brauzer tarixiga yoziladi — telefonning «orqaga» tugmasi ham ishlaydi
  const fromPop = useRef(false);
  const [depth, setDepth] = useState(0);
  const [userMenu, setUserMenu] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('e_poligon_sidebar_v1') === 'collapsed';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem('e_poligon_sidebar_v1', collapsed ? 'collapsed' : 'expanded');
    } catch {
      /* e'tiborsiz */
    }
  }, [collapsed]);
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const v = window.localStorage.getItem('e_poligon_theme_v1');
      return v === 'light' || v === 'dark' ? v : 'auto';
    } catch {
      return 'auto';
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem('e_poligon_theme_v1', themeMode);
    } catch {
      /* e'tiborsiz */
    }
  }, [themeMode]);
  const viewTheme = themeMode === 'auto' ? VIEW_THEME[state.activeView] : themeMode;
  const shellTheme = themeMode === 'dark' ? 'dark' : 'light';
  const currentItem = NAV_ITEMS.find((n) => n.id === state.activeView);

  // Bildirishnomalar: mavjud ma'lumotdan — qaytarilgan/qabul qilingan hujjatlar va ish xronologiyasi
  const { store } = usePracticeStore();
  const [seenAt, setSeenAt] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem('e_poligon_notif_seen_v1') || 0);
    } catch {
      return 0;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem('e_poligon_notif_seen_v1', String(seenAt));
    } catch {
      /* e'tiborsiz */
    }
  }, [seenAt]);
  const notifications = React.useMemo(() => {
    const rep = buildProgressReport();
    const docItems = rep.docs
      .filter((d) => d.status !== 'qoralama')
      .map((d) => ({
        id: d.taskId,
        at: d.updatedAt,
        tone: d.status === 'qabul' ? ('ok' as const) : ('bad' as const),
        title: d.status === 'qabul' ? `Qabul qilindi · ${d.score}%` : `Qaytarildi · ${d.score}%`,
        text: `${d.title} — ${d.area}`,
        view: (d.area === 'Virtual amaliyot' ? 'practice' : 'investigation') as NavView,
      }));
    const tl = state.timeline.filter((e) => !/^Hujjat (qabul qilindi|qaytarildi)/.test(e.title)).slice(0, 3).map((e) => ({
      id: `tl-${e.id}`,
      at: 0,
      tone: e.isViolation ? ('bad' as const) : ('info' as const),
      title: e.title,
      text: `${e.stepLabel} · ${e.timestampSim}`,
      view: 'investigation' as NavView,
    }));
    return [...docItems.sort((x, y) => y.at - x.at).slice(0, 5), ...tl].slice(0, 7);
    // store o'zgarganda qayta hisoblanadi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, state.timeline]);
  const unread = notifications.filter((n) => n.at > seenAt).length;
  // Dropdownlar: tashqarini bosish yoki Esc bilan yopiladi
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!notifOpen && !userMenu) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (notifRef.current?.contains(t) || userRef.current?.contains(t)) return;
      setNotifOpen(false);
      setUserMenu(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setUserMenu(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [notifOpen, userMenu]);
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const v = (e.state as { epView?: NavView } | null)?.epView;
      if (v) {
        fromPop.current = true;
        setDepth((d) => Math.max(0, d - 1));
        onNavigate(v);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [onNavigate]);
  useEffect(() => {
    try {
      const cur = (window.history.state as { epView?: NavView } | null)?.epView;
      if (fromPop.current) {
        fromPop.current = false;
      } else if (!cur) {
        window.history.replaceState({ ...(window.history.state || {}), epView: state.activeView }, '');
      } else if (cur !== state.activeView) {
        window.history.pushState({ epView: state.activeView }, '');
        setDepth((d) => d + 1);
      }
    } catch {
      /* e'tiborsiz */
    }
  }, [state.activeView]);
  const goBack = () => {
    if (depth > 0) window.history.back();
    else if (state.activeView !== 'dashboard') handleSelectNav('dashboard');
  };

  // Honest status strip: the simulator is a training environment and is NOT
  // connected to any real government or bank system.
  const TELEMETRY_NODES = [
    { label: 'O‘quv rejimi: simulyatsiya', tone: 'bg-ds-accent' },
    { label: 'Ma’lumotlar: faqat o‘quv kazuslari', tone: 'bg-emerald-600' },
    { label: 'Real tizimlarga ulanmagan', tone: 'bg-slate-500' },
    { label: 'Oflayn ishlaydi (PWA)', tone: 'bg-ds-accent' },
  ];

  return (
    <div data-theme="light" className="simple-ui min-h-screen flex flex-col text-ds-fg overflow-x-clip bg-ds-bg">
      {/* Kirish: rolni tanlash */}
      {!role && !skipGate && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[radial-gradient(ellipse_at_top,#1E2C40,#090E18_70%)] p-4 overflow-y-auto">
          <div className="w-full max-w-5xl py-8">
            <div className="flex flex-col items-center text-center text-white">
              <EPoligonLogo size="xl" className="rounded-2xl" />
              <h1 className="mt-5 text-3xl sm:text-4xl font-bold tracking-tight">E-Poligon trenajyoriga xush kelibsiz</h1>
              <p className="mt-3 max-w-2xl text-[16px] text-slate-300">
                Tinglovchi bu yerda tergovchi o‘rnida ishlaydi: ishni o‘zi yuritadi, hujjatni o‘zi yozadi, natijasini sudda ko‘radi.
              </p>
            </div>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              {ROLES.map((r) => {
                const main = r.id === 'tergovchi';
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRole(r.id);
                      onNavigate(r.id === 'tergovchi' ? 'investigation' : r.id === 'prokuror' ? 'practice' : 'dashboard');
                    }}
                    className={`group text-left rounded-2xl border transition-all cursor-pointer hover:-translate-y-1 ${
                      main
                        ? 'md:col-span-3 border-amber-300/70 bg-gradient-to-br from-amber-400/20 via-white/[0.08] to-white/[0.04] hover:from-amber-400/30 p-7 sm:p-8 shadow-[0_0_0_1px_rgba(251,191,36,0.25),0_20px_60px_-20px_rgba(251,191,36,0.35)]'
                        : 'border-white/15 bg-white/[0.06] hover:bg-white/[0.12] hover:border-amber-300/60 p-6'
                    }`}
                  >
                    <div className={main ? 'flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7' : ''}>
                      <div className={main ? 'text-6xl' : 'text-4xl'}>{r.emoji}</div>
                      <div className="flex-1">
                        {main && (
                          <div className="inline-flex items-center rounded-full bg-amber-300 px-3 py-1 text-[12px] font-bold uppercase tracking-wide text-slate-950">
                            Tinglovchi uchun · sudgacha ish yuritish
                          </div>
                        )}
                        <div className={`${main ? 'mt-3 text-3xl' : 'mt-4 text-xl'} font-bold text-white`}>{r.title}</div>
                        <p className={`mt-2 leading-relaxed text-slate-300 ${main ? 'text-[17px] max-w-2xl' : 'text-[15px]'}`}>{r.sub}</p>
                      </div>
                      <div
                        className={`inline-flex items-center gap-2 font-semibold ${
                          main
                            ? 'mt-5 sm:mt-0 rounded-xl bg-amber-400 group-hover:bg-amber-300 px-6 py-3.5 text-[17px] text-slate-950 shrink-0'
                            : 'mt-5 text-[15px] text-amber-300'
                        }`}
                      >
                        {main ? 'Tinglovchi sifatida kirish' : 'Kirish'}
                        <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="mt-6 text-center text-[13px] text-ds-muted">Rolni istalgan payt yuqori o‘ng burchakdagi ismingizni bosib, «Rolni almashtirish» orqali o‘zgartirasiz.</p>
          </div>
        </div>
      )}


      <MotionConfig reducedMotion="user">
      <div data-theme={shellTheme} className="flex flex-1 min-h-0 bg-ds-bg text-ds-fg">
        {/* ===== Chap navigatsiya (desktop): yig'iladi / yoyiladi ===== */}
        <aside
          className={`no-print hidden lg:flex shrink-0 flex-col bg-ds-sidebar border-r border-ds-border sticky top-0 h-screen transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            collapsed ? 'w-[88px]' : 'w-[264px]'
          }`}
        >
          <div className={`flex items-center h-[72px] shrink-0 ${collapsed ? 'justify-center' : 'px-5 gap-3'}`}>
            <button type="button" onClick={() => handleSelectNav('dashboard')} className="shrink-0 cursor-pointer rounded-ds-md" aria-label="Bosh sahifa">
              <EPoligonLogo size="sm" />
            </button>
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <div className="text-[16px] font-bold tracking-tight text-ds-fg">E-Tergov Lab</div>
                <div className="text-[12px] text-ds-muted truncate">E-Poligon · HMQA</div>
              </div>
            )}
          </div>
          <nav className={`flex-1 overflow-y-auto overflow-x-hidden ${collapsed ? 'px-2' : 'px-3'} pb-3`} aria-label="Asosiy menyu">
            <NavList items={navItems} active={state.activeView} collapsed={collapsed} onPick={handleSelectNav} />
          </nav>
          <div className={`border-t border-ds-border p-3 flex ${collapsed ? 'flex-col items-center gap-1' : 'items-center justify-between'}`}>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              data-tooltip={collapsed ? 'Qayta boshlash' : undefined}
              data-tooltip-pos="right"
              className={collapsed ? 'ds-btn ds-btn--ghost ds-btn--icon' : 'ds-btn ds-btn--ghost ds-btn--sm'}
            >
              <RotateCcw className="w-4 h-4" />
              {!collapsed && 'Qayta boshlash'}
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Menyuni yoyish' : 'Menyuni yig‘ish'}
              data-tooltip={collapsed ? 'Menyuni yoyish' : 'Menyuni yig‘ish'}
              data-tooltip-pos={collapsed ? 'right' : 'bottom'}
              className="ds-btn ds-btn--ghost ds-btn--icon"
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          {/* ===== Yuqori panel ===== */}
          <header className="no-print sticky top-0 z-30 bg-ds-bg/85 backdrop-blur-md border-b border-ds-border/70">
            <div className="min-h-[72px] px-3 sm:px-5 lg:px-8 flex items-center gap-3 lg:gap-4">
              <button type="button" onClick={() => setMobileNavOpen(true)} className="lg:hidden ds-btn ds-btn--ghost ds-btn--icon" aria-label="Menyuni ochish">
                <Menu className="w-5 h-5" />
              </button>
              {state.activeView !== 'dashboard' && (
                <button type="button" onClick={goBack} aria-label="Orqaga" className="ds-btn ds-btn--secondary ds-btn--sm !rounded-full shrink-0">
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Orqaga</span>
                </button>
              )}
              <div className="min-w-0">
                <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-[13px] text-ds-muted">
                  <button type="button" onClick={() => handleSelectNav('dashboard')} className="hover:text-ds-fg cursor-pointer">E-Tergov Lab</button>
                  {currentItem && currentItem.id !== 'dashboard' && (
                    <>
                      <ChevronRight className="w-3.5 h-3.5" />
                      <span>{currentItem.group}</span>
                    </>
                  )}
                </nav>
                <h1 className="text-[18px] sm:text-[20px] font-bold leading-tight text-ds-fg truncate">{currentItem?.label || 'Bosh sahifa'}</h1>
              </div>
              <div className="flex-1 hidden md:flex justify-center px-2">
                <NavSearch items={navItems} onPick={(v) => handleSelectNav(v)} />
              </div>
              <div className="ml-auto md:ml-0 flex items-center gap-1.5 sm:gap-2 shrink-0">
                <PWAInstallButton />
                <button
                  type="button"
                  onClick={() => setThemeMode((m) => (m === 'auto' ? 'light' : m === 'light' ? 'dark' : 'auto'))}
                  aria-label={`Mavzu: ${THEME_LABEL[themeMode]}`}
                  data-tooltip={`Mavzu: ${THEME_LABEL[themeMode]}`}
                  data-tooltip-pos="bottom"
                  className="ds-btn ds-btn--ghost ds-btn--icon"
                >
                  {themeMode === 'auto' ? <SunMoon className="w-5 h-5" /> : themeMode === 'light' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => { setNotifOpen((o) => !o); setUserMenu(false); }}
                    aria-label={`Bildirishnomalar: ${notifications.length}`}
                    aria-expanded={notifOpen}
                    className="ds-btn ds-btn--ghost ds-btn--icon relative"
                  >
                    <Bell className="w-5 h-5" />
                    {unread > 0 && (
                      <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-ds-danger text-white text-[11px] font-bold grid place-items-center">{unread}</span>
                    )}
                  </button>
                  <AnimatePresence>
                    {notifOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        className="ds-dropdown absolute right-0 mt-2 w-[340px] max-w-[90vw]"
                        role="menu"
                      >
                        <div className="ds-dropdown__label flex items-center justify-between">
                          <span className="font-semibold text-ds-fg">Bildirishnomalar</span>
                          {unread > 0 && (
                            <button type="button" className="text-[13px] font-semibold text-ds-link hover:underline cursor-pointer" onClick={() => setSeenAt(Date.now())}>
                              O‘qildi deb belgilash
                            </button>
                          )}
                        </div>
                        {notifications.length === 0 ? (
                          <div className="px-3 py-6 text-center text-[14px] text-ds-muted">Hozircha bildirishnoma yo‘q.</div>
                        ) : (
                          notifications.map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              role="menuitem"
                              onClick={() => { setNotifOpen(false); setSeenAt(Date.now()); handleSelectNav(n.view); }}
                              className="ds-dropdown__item !items-start"
                            >
                              <span className={`mt-1 w-2 h-2 rounded-full shrink-0 ${n.tone === 'bad' ? 'bg-ds-danger' : n.tone === 'ok' ? 'bg-ds-success' : 'bg-ds-gold'}`} />
                              <span className="min-w-0">
                                <span className="block font-semibold leading-snug">{n.title}</span>
                                <span className="block text-[13px] text-ds-muted leading-snug">{n.text}</span>
                              </span>
                            </button>
                          ))
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div className="relative" ref={userRef}>
                  <button type="button" onClick={() => { setUserMenu((o) => !o); setNotifOpen(false); }} className="flex items-center gap-3 rounded-full pl-2 sm:pl-3 pr-1 py-1 hover:bg-ds-surface cursor-pointer" aria-label="Foydalanuvchi menyusi" aria-expanded={userMenu}>
                    <span className="hidden xl:block text-right leading-tight">
                      <span className="block text-[14px] font-semibold text-ds-fg">{state.studentName}</span>
                      <span className="block text-[12px] text-ds-muted">
                        {role === 'tergovchi' || role === 'prokuror' ? 'Tinglovchi' : roleInfo.title} · {state.studentGroup}
                      </span>
                    </span>
                    <span className="w-10 h-10 rounded-full bg-ds-primary text-ds-on-primary ring-2 ring-ds-gold grid place-items-center text-[14px] font-bold">
                      {state.studentName.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                    </span>
                  </button>
                  <AnimatePresence>
                    {userMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        className="ds-dropdown absolute right-0 mt-2 w-64"
                        role="menu"
                      >
                        <div className="ds-dropdown__label">
                          <div className="font-semibold text-ds-fg">{state.studentName}</div>
                          {role === 'tergovchi' || role === 'prokuror' ? `Tinglovchi kabineti · ${role === 'tergovchi' ? 'tergovchi' : 'prokuror yordamchisi'}` : role ? `${roleInfo.title} kabineti` : 'Rol tanlanmagan'}
                        </div>
                        <button type="button" onClick={() => { setUserMenu(false); setRole(null); }} role="menuitem" className="ds-dropdown__item font-semibold">Rolni almashtirish</button>
                        <button type="button" onClick={() => { setUserMenu(false); handleSelectNav('presentation'); }} role="menuitem" className="ds-dropdown__item">Qisqa taqdimot</button>
                        <button type="button" onClick={() => { setUserMenu(false); setConfirmResetOpen(true); }} role="menuitem" className="ds-dropdown__item">Qayta boshlash</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </header>

          {/* ===== Mobil drawer ===== */}
          <AnimatePresence>
            {mobileNavOpen && (
              <div className="fixed inset-0 z-50 lg:hidden">
                <motion.div className="absolute inset-0 bg-[var(--ds-overlay)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileNavOpen(false)} />
                <motion.aside
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', stiffness: 420, damping: 40 }}
                  className="absolute inset-y-0 left-0 w-[290px] max-w-[85vw] bg-ds-sidebar text-ds-fg flex flex-col border-r border-ds-border shadow-ds-raised"
                >
                  <div className="h-[72px] px-5 flex items-center justify-between border-b border-ds-border">
                    <div className="flex items-center gap-3">
                      <EPoligonLogo size="sm" />
                      <div className="leading-tight">
                        <div className="text-[16px] font-bold">E-Tergov Lab</div>
                        <div className="text-[12px] text-ds-muted">{state.studentName.replace(/\s*\(.*\)/, '')} · {state.studentGroup}</div>
                      </div>
                    </div>
                    <button type="button" onClick={() => setMobileNavOpen(false)} className="ds-btn ds-btn--ghost ds-btn--icon" aria-label="Menyuni yopish">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <nav className="flex-1 overflow-y-auto p-3" aria-label="Mobil menyu">
                    <NavList items={navItems} active={state.activeView} collapsed={false} onPick={handleSelectNav} />
                  </nav>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>

          {/* ===== Asosiy kontent: har bo'lim o'z mavzusida, silliq o'tish ===== */}
          <div data-theme={viewTheme} className="flex-1 min-w-0 flex bg-ds-bg text-ds-fg transition-colors duration-300">
            <main
              data-view={state.activeView}
              className={
                state.activeView === 'crime_scene_3d'
                  ? 'flex-1 min-w-0 p-3 sm:p-4 lg:p-6 w-full'
                  : state.activeView === 'presentation'
                    ? 'flex-1 min-w-0 p-3 sm:p-5 lg:p-6 max-w-[1440px] mx-auto w-full'
                    : state.activeView === 'investigation'
                    ? 'flex-1 min-w-0 p-4 sm:p-6 max-w-[1760px] mx-auto w-full'
                    : 'flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1360px] mx-auto w-full'
              }
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={state.activeView}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  {state.activeView !== 'dashboard' && VIEW_HINTS[state.activeView] && (
                    <div className="no-print mb-5 flex items-start gap-2.5 rounded-ds-md border border-ds-accent/25 bg-ds-accent/8 px-4 py-2.5 text-[14px] text-ds-fg">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ds-accent text-[11px] font-bold text-white">i</span>
                      <span>{VIEW_HINTS[state.activeView]}</span>
                    </div>
                  )}
                  {children}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      </div>
      </MotionConfig>

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Qayta boshlashni tasdiqlash */}
      <Dialog
        open={confirmResetOpen}
        title="Simulyatsiyani qayta boshlaysizmi?"
        onClose={() => setConfirmResetOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmResetOpen(false)}>
              Bekor qilish
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                onResetDemo();
                setConfirmResetOpen(false);
              }}
            >
              Ha, qayta boshlash
            </Button>
          </>
        }
      >
        Barcha natijalar o‘chadi va ish eng boshidan boshlanadi.
      </Dialog>
    </div>
  );
};
