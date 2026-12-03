import React, { useEffect, useRef, useState } from 'react';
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
  X,
  Presentation,
  Box,
  ChevronRight,
  FileSignature,
} from 'lucide-react';
import { ComputedMetrics, NavView, SimulationState } from '../types/simulation';
import { PWAInstallButton, OfflineIndicator } from './PWAInstallButton';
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
  crime_scene_3d: 'light',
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
        className="w-full rounded-full bg-ds-surface border border-ds-border shadow-sm pl-10 pr-4 py-2.5 text-[14px] text-ds-fg placeholder:text-ds-muted focus:outline-none focus:border-ds-primary"
        aria-label="Qidiruv"
      />
      {open && hits.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-ds-surface border border-ds-border shadow-xl p-1.5 z-40">
          {hits.map((h) => (
            <button key={h.id} type="button" onMouseDown={() => pick(h.id)} className="w-full text-left rounded-xl px-3 py-2 hover:bg-ds-surface-2 cursor-pointer">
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


      <div className="flex flex-1 min-h-0">
        {/* Ikonkali chap ustun (desktop) */}
        <aside className="no-print hidden lg:flex w-[92px] shrink-0 flex-col items-center bg-ds-surface border-r border-ds-border sticky top-0 h-screen py-4">
          <button type="button" onClick={() => handleSelectNav('dashboard')} className="cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-primary" title="Bosh sahifa">
            <EPoligonLogo size="sm" />
          </button>
          <nav className="mt-5 flex-1 w-full flex flex-col items-center gap-1 overflow-y-auto px-1.5" aria-label="Asosiy menyu">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = state.activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.sublabel}
                  onClick={() => handleSelectNav(item.id)}
                  className="group relative w-full flex flex-col items-center gap-0.5 py-1 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-primary"
                >
                  {isActive && <span className="absolute -left-1.5 top-2.5 h-7 w-1 rounded-r-full bg-ds-primary" />}
                  <span
                    className={`w-10 h-10 rounded-2xl grid place-items-center transition-all ${
                      isActive ? 'bg-ds-primary text-white shadow-lg shadow-blue-600/30' : 'text-ds-muted group-hover:bg-ds-surface-2 group-hover:text-ds-fg'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className={`text-[11px] leading-tight text-center px-0.5 ${isActive ? 'font-semibold text-ds-fg' : 'text-ds-muted'}`}>{RAIL_SHORT[item.id] || item.label}</span>
                  <span className="sr-only">{item.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="flex flex-col items-center gap-1.5 pt-3">
            <button type="button" onClick={() => setConfirmResetOpen(true)} title="Qayta boshlash" className="w-11 h-11 rounded-2xl grid place-items-center text-ds-muted hover:bg-ds-surface-2 hover:text-ds-fg cursor-pointer">
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
        {/* Yuqori panel: sarlavha, qidiruv, foydalanuvchi */}
        <header className="no-print sticky top-0 z-30 bg-ds-bg/85 backdrop-blur-md text-ds-fg">
          <div className="min-h-[72px] px-3 sm:px-5 lg:px-8 flex items-center gap-3 lg:gap-5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="lg:hidden p-2 rounded-xl text-ds-fg hover:bg-ds-surface cursor-pointer"
              aria-label="Menyuni ochish"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            {state.activeView !== 'dashboard' && (
              <button
                type="button"
                onClick={goBack}
                aria-label="Orqaga"
                title="Orqaga"
                className="inline-flex items-center gap-1.5 rounded-full bg-ds-surface border border-ds-border shadow-sm hover:shadow px-3 py-2 text-[14px] font-semibold text-ds-fg cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Orqaga</span>
              </button>
            )}
            <div className="leading-tight min-w-0">
              <div className="text-[12px] text-ds-muted">E-Poligon · HMQA</div>
              <div className="text-[17px] font-bold text-ds-fg truncate">{NAV_ITEMS.find((n) => n.id === state.activeView)?.label || 'Bosh sahifa'}</div>
            </div>
            <div className="flex-1 hidden md:flex justify-center">
              <NavSearch items={navItems} onPick={(v) => handleSelectNav(v)} />
            </div>
            <div className="ml-auto md:ml-0 flex items-center gap-3 shrink-0">
              <PWAInstallButton />
              <div className="relative">
                <button type="button" onClick={() => setUserMenu((o) => !o)} className="flex items-center gap-3 rounded-full pl-3 pr-1 py-1 hover:bg-ds-surface cursor-pointer" aria-label="Foydalanuvchi menyusi">
                  <span className="hidden sm:block text-right leading-tight">
                    <span className="block text-[14px] font-semibold text-ds-fg">{state.studentName}</span>
                    <span className="block text-[12px] text-ds-muted">
                      {role === 'tergovchi' || role === 'prokuror' ? 'Tinglovchi' : roleInfo.title} · {state.studentGroup}
                    </span>
                  </span>
                  <span className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 text-white grid place-items-center text-[14px] font-bold shadow-md shadow-indigo-500/30">
                    {state.studentName.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                  </span>
                </button>
                {userMenu && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-ds-surface border border-ds-border shadow-xl p-2 z-40">
                    <div className="px-3 py-2 text-[13px] text-ds-muted">{role === 'tergovchi' || role === 'prokuror' ? `Tinglovchi kabineti · ${role === 'tergovchi' ? 'tergovchi' : 'prokuror yordamchisi'}` : role ? `${roleInfo.title} kabineti` : 'Rol tanlanmagan'}</div>
                    <button type="button" onClick={() => { setUserMenu(false); setRole(null); }} className="w-full text-left rounded-xl px-3 py-2.5 text-[14px] font-semibold text-ds-fg hover:bg-ds-surface-2 cursor-pointer">Rolni almashtirish</button>
                    <button type="button" onClick={() => { setUserMenu(false); handleSelectNav('presentation'); }} className="w-full text-left rounded-xl px-3 py-2.5 text-[14px] text-ds-fg hover:bg-ds-surface-2 cursor-pointer">Qisqa taqdimot</button>
                    <button type="button" onClick={() => { setUserMenu(false); setConfirmResetOpen(true); }} className="w-full text-left rounded-xl px-3 py-2.5 text-[14px] text-ds-fg hover:bg-ds-surface-2 cursor-pointer">Qayta boshlash</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setMobileNavOpen(false)}
            />
            <aside className="relative z-50 w-72 max-w-[85vw] bg-ds-sidebar text-ds-fg flex flex-col h-full border-r border-ds-border">
              <div className="p-4 border-b border-ds-border flex items-center justify-between bg-ds-surface-2">
                <span className="font-semibold text-sm">Menyu</span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1.5 rounded text-ds-fg/85 hover:bg-ds-surface-2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 border-b border-ds-border text-xs space-y-1 bg-ds-surface-2">
                <div className="font-semibold text-ds-warning">{metrics.rankTitle}</div>
                <div className="font-mono text-ds-muted tabular-nums">
                  {state.studentGroup}
                </div>
              </div>
              <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = state.activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left cursor-pointer ${
                        isActive
                          ? 'bg-ds-primary text-white'
                          : 'text-ds-fg/85 hover:bg-ds-surface-2'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="text-sm font-medium">{item.label}</div>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content Viewport — har bo'lim o'z mavzusida (dark/light) */}
        <div data-theme={VIEW_THEME[state.activeView]} className="flex-1 min-w-0 flex bg-ds-bg text-ds-fg transition-colors duration-300">
        <main
          data-view={state.activeView}
          className={
            state.activeView === 'crime_scene_3d'
              ? 'flex-1 min-w-0 p-3 sm:p-4 lg:p-6 w-full'
              : state.activeView === 'presentation'
                ? 'flex-1 min-w-0 p-3 sm:p-5 lg:p-6 max-w-[1440px] mx-auto w-full'
                : 'flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1320px] mx-auto w-full'
          }
        >
          {state.activeView !== 'dashboard' && VIEW_HINTS[state.activeView] && (
            <div className="no-print mb-4 flex items-start gap-2.5 rounded-xl border border-ds-accent/30 bg-ds-accent/10 px-4 py-2.5 text-sm text-ds-fg">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ds-accent text-[11px] font-bold text-ds-on-primary">i</span>
              <span>{VIEW_HINTS[state.activeView]}</span>
            </div>
          )}
          {children}
        </main>
        </div>
        </div>
      </div>

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Reset Demo Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-ds-surface border border-ds-border rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-ds-fg">
              Simulyatsiyani qayta boshlaysizmi?
            </h3>
            <p className="mt-2 text-sm text-ds-muted leading-relaxed">
              Barcha natijalar o‘chadi va ish eng boshidan boshlanadi.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 text-sm font-medium text-ds-fg/85 bg-ds-surface-2 border border-ds-border rounded-lg hover:bg-ds-surface-2 cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg cursor-pointer"
              >
                Ha, qayta boshlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
