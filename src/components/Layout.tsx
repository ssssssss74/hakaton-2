import React, { useEffect, useRef, useState } from 'react';
import {
  Library,
  Shield,
  Clock,
  Award,
  RotateCcw,
  Radio,
  Briefcase,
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
  dashboard: 'dark',
  investigation: 'dark',
  crime_scene_3d: 'dark',
  leaderboard: 'dark',
  analytics: 'dark',
  presentation: 'dark',
  library: 'dark',
  practice: 'light',
  universal: 'light',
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
  { id: 'investigation', group: 'Mashq qilish', label: 'Dastlabki tergov', sublabel: 'Ishni xabardan sudgacha yuritish', icon: Briefcase },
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
    <div data-theme="dark" className="simple-ui min-h-screen flex flex-col text-ds-fg overflow-x-clip bg-ds-bg">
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
                            Tinglovchi uchun · dastlabki tergov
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
            <p className="mt-6 text-center text-[13px] text-ds-muted">Rolni istalgan payt chap menyudagi «Rolni almashtirish» orqali o‘zgartirasiz.</p>
          </div>
        </div>
      )}

      {/* Calm Teal-Sage Top Accent Bar */}
      <div className="h-[2px] w-full bg-gradient-to-r from-ds-primary via-ds-accent to-ds-accent-2 shrink-0 no-print" />

      {/* Soft Matte Neutral-Gray Header */}
      <header className="no-print sticky top-0 z-30 bg-ds-bg/85 backdrop-blur-md text-ds-fg border-b border-ds-border shadow-xs">
        {/* Top Row: Brand + Operational Controls */}
        <div className="min-h-[60px] px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-3">
          {/* Left: Brand Wordmark */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="lg:hidden p-2 rounded-lg text-ds-fg/85 hover:bg-ds-surface-2 hover:text-ds-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-accent cursor-pointer"
              aria-label="Menyuni ochish"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            {state.activeView !== 'dashboard' && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-ds-border-strong bg-ds-surface hover:bg-ds-surface-2 px-3 py-2 text-[14px] font-semibold text-ds-fg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-accent"
                  aria-label="Orqaga"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Orqaga</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectNav('dashboard')}
                  className="inline-flex items-center rounded-xl border border-ds-border-strong bg-ds-surface hover:bg-ds-surface-2 p-2 text-ds-fg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-accent"
                  aria-label="Bosh sahifa"
                  title="Bosh sahifa"
                >
                  <Home className="w-4 h-4" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => handleSelectNav('dashboard')}
              className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none group"
            >
              <EPoligonLogo size="sm" className="group-hover:border-ds-primary transition-colors" />
              <div className="leading-tight">
                <div className="text-sm sm:text-base font-bold tracking-tight text-ds-fg">
                  E-Poligon · HMQA
                </div>
                <div className="text-[11px] font-semibold text-ds-accent hidden sm:block">
                  {role === 'tergovchi' || role === 'prokuror' ? `Tinglovchi kabineti · ${role === 'tergovchi' ? 'tergovchi' : 'prokuror yordamchisi'}` : role ? `${roleInfo.title} kabineti` : 'Tergovchi va prokurorlar uchun trenajyor'}
                </div>
              </div>
            </button>
          </div>

          {/* Right: Operational Telemetry & Controls */}
          <div className="flex items-center gap-2.5 lg:gap-3.5 shrink-0">
            {/* Procedural Timer */}
            <div className="hidden sm:flex items-center gap-2.5 text-xs border-r border-ds-border pr-3 lg:pr-4">
              <Clock className={`w-4 h-4 shrink-0 ${timerColor}`} />
              <div className="leading-tight space-y-1">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ds-muted whitespace-nowrap">Ish muddati</span>
                  <span className={`font-mono font-semibold tabular-nums whitespace-nowrap ${timerColor}`}>
                    {metrics.isOverdue
                      ? `+${Math.abs(metrics.hoursRemaining)} soat o‘tdi`
                      : `${metrics.hoursRemaining}/${state.totalHoursBudget} soat`}
                  </span>
                </div>
                <div className="h-1.5 w-32 bg-ds-surface-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      metrics.isOverdue
                        ? 'bg-red-600'
                        : metrics.hoursRemaining <= 20
                          ? 'bg-amber-600'
                          : 'bg-ds-accent'
                    }`}
                    style={{ width: `${metrics.isOverdue ? 100 : hoursPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Student Rank + Score */}
            <div className="hidden md:flex items-center gap-2.5 text-xs border-r border-ds-border pr-3 lg:pr-4">
              <Award className="w-4 h-4 text-ds-warning shrink-0" />
              <div className="leading-tight">
                <div className="text-ds-warning font-semibold whitespace-nowrap">
                  {metrics.rankTitle}
                </div>
                <div className="text-ds-muted font-mono tabular-nums whitespace-nowrap">
                  Ballingiz: {metrics.totalScore}
                </div>
              </div>
            </div>

            {/* In-App PWA Local Install Button */}
            <PWAInstallButton />

            {/* Presentation Tablet Button */}
            <button
              type="button"
              onClick={() => handleSelectNav('presentation')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-accent shadow-xs ${
                state.activeView === 'presentation'
                  ? 'bg-ds-primary text-white border border-ds-primary shadow-sm'
                  : 'text-ds-accent bg-ds-surface-2 hover:bg-ds-surface-2 border border-ds-border-strong'
              }`}
            >
              <Presentation className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Qisqa taqdimot</span>
              <span className="sm:hidden">Taqdimot</span>
            </button>

            {/* Reset Demo Button */}
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-ds-fg/85 hover:text-ds-fg bg-ds-surface hover:bg-ds-surface-2 border border-ds-border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Qayta boshlash</span>
            </button>
          </div>
        </div>

        {/* Bitta oddiy qator: bu o'quv trenajyori */}
        <div className="bg-ds-surface-2 border-t border-ds-border px-3 sm:px-4 lg:px-6 py-1.5 text-[12px] text-ds-fg/85 flex items-center gap-2">
          <span className="inline-flex rounded-full h-2 w-2 bg-ds-accent shrink-0" />
          <span>O‘quv trenajyori: barcha ishlar o‘ylab topilgan, haqiqiy odamlar va tizimlar ishlatilmaydi.</span>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Soft Matte Gray Sidebar Navigation (Desktop) */}
        <aside className="no-print hidden lg:flex w-64 shrink-0 flex-col bg-ds-sidebar border-r border-ds-border">
          {/* Cadet Identity Card */}
          <div className="p-4 border-b border-ds-border bg-ds-surface-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-ds-surface-2 border border-ds-border-strong flex items-center justify-center font-display font-bold text-xs text-ds-accent shrink-0">
                {state.studentName
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-ds-fg truncate">
                  {state.studentName}
                </div>
                <div className="text-[11px] text-ds-muted font-mono tabular-nums truncate">
                  {role === 'tergovchi' || role === 'prokuror' ? 'Tinglovchi' : roleInfo.title} · {state.studentGroup}
                </div>
                <button
                  type="button"
                  onClick={() => setRole(null)}
                  className="mt-0.5 text-[12px] font-semibold text-ds-accent hover:text-ds-accent cursor-pointer"
                >
                  Rolni almashtirish
                </button>
              </div>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav className="flex-1 p-3 space-y-1" aria-label="Asosiy menyu">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const isActive = state.activeView === item.id;
              const showGroup = idx === 0 || navItems[idx - 1].group !== item.group;
              return (
                <React.Fragment key={item.id}>
                {showGroup && (
                  <div className={`px-3 text-[10px] font-semibold uppercase tracking-wider text-ds-muted ${idx === 0 ? 'pt-1' : 'pt-3'} pb-1`}>
                    {item.group}
                  </div>
                )}
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-ds-primary border-ds-primary text-white shadow-xs'
                      : 'border-transparent text-ds-fg/85 hover:bg-ds-surface-2 hover:text-ds-fg'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive
                        ? 'text-ds-on-primary/80'
                        : item.id === 'presentation'
                          ? 'text-amber-700'
                          : 'text-ds-muted group-hover:text-ds-accent'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium whitespace-nowrap truncate">
                      {item.label}
                    </div>
                    <div
                      className={`text-[11px] truncate ${
                        isActive ? 'text-ds-on-primary/80' : 'text-slate-500'
                      }`}
                    >
                      {item.sublabel}
                    </div>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-ds-on-primary/80 shrink-0" />}
                </button>
                </React.Fragment>
              );
            })}
          </nav>

          {/* Compact Case Progress Summary */}
          <div className="p-4 border-t border-ds-border bg-ds-surface-2 text-xs space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-ds-fg/85">
                <span>To‘g‘ri bajarilgan</span>
                <span className="font-mono font-semibold tabular-nums text-ds-accent">
                  {metrics.proceduralAccuracy}%
                </span>
              </div>
              <div className="h-1.5 w-full bg-ds-surface-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-ds-primary to-ds-accent transition-all duration-300"
                  style={{ width: `${metrics.proceduralAccuracy}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-ds-muted font-mono tabular-nums pt-1 border-t border-ds-border">
              <span>Tugatilgan qadamlar</span>
              <span className="text-ds-fg font-semibold">{completedStepsCount} / 6</span>
            </div>
            <div className="text-[11px] text-ds-muted leading-snug">
              Huquqni muhofaza qilish akademiyasi
            </div>
          </div>
        </aside>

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
                  Ballingiz: {metrics.totalScore} · Qoldi: {metrics.hoursRemaining} soat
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
                        <div className={`text-xs ${isActive ? 'text-ds-on-primary/80' : 'text-slate-500'}`}>
                          {item.sublabel}
                        </div>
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
          {VIEW_HINTS[state.activeView] && (
            <div className="no-print mb-4 flex items-start gap-2.5 rounded-xl border border-ds-accent/30 bg-ds-accent/10 px-4 py-2.5 text-sm text-ds-fg">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ds-accent text-[11px] font-bold text-ds-on-primary">i</span>
              <span>{VIEW_HINTS[state.activeView]}</span>
            </div>
          )}
          {children}
        </main>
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
