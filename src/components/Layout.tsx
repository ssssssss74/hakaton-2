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
      : 'text-teal-800';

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
    { label: 'O‘quv rejimi: simulyatsiya', tone: 'bg-teal-600' },
    { label: 'Ma’lumotlar: faqat o‘quv kazuslari', tone: 'bg-emerald-600' },
    { label: 'Real tizimlarga ulanmagan', tone: 'bg-slate-500' },
    { label: 'Oflayn ishlaydi (PWA)', tone: 'bg-teal-600' },
  ];

  return (
    <div className="simple-ui min-h-screen flex flex-col text-slate-800 overflow-x-clip bg-[#E3E7E5]">
      {/* Kirish: rolni tanlash */}
      {!role && !skipGate && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[radial-gradient(ellipse_at_top,#14403D,#071A1B_70%)] p-4 overflow-y-auto">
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
            <p className="mt-6 text-center text-[13px] text-slate-400">Rolni istalgan payt chap menyudagi «Rolni almashtirish» orqali o‘zgartirasiz.</p>
          </div>
        </div>
      )}

      {/* Calm Teal-Sage Top Accent Bar */}
      <div className="h-[2px] w-full bg-gradient-to-r from-teal-700 via-emerald-600 to-slate-500 shrink-0 no-print" />

      {/* Soft Matte Neutral-Gray Header */}
      <header className="no-print sticky top-0 z-30 bg-[#ECEFEB]/95 backdrop-blur-md text-slate-800 border-b border-[#C6D1CC] shadow-xs">
        {/* Top Row: Brand + Operational Controls */}
        <div className="min-h-[60px] px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-3">
          {/* Left: Brand Wordmark */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-[#DFE6E3] hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
              aria-label="Menyuni ochish"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            {state.activeView !== 'dashboard' && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#C2CFC9] bg-white hover:bg-[#DFE6E3] px-3 py-2 text-[14px] font-semibold text-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                  aria-label="Orqaga"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Orqaga</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectNav('dashboard')}
                  className="inline-flex items-center rounded-xl border border-[#C2CFC9] bg-white hover:bg-[#DFE6E3] p-2 text-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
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
              <EPoligonLogo size="sm" className="group-hover:border-teal-700 transition-colors" />
              <div className="leading-tight">
                <div className="text-sm sm:text-base font-bold tracking-tight text-slate-900">
                  E-Poligon · HMQA
                </div>
                <div className="text-[11px] font-semibold text-teal-800 hidden sm:block">
                  {role === 'tergovchi' || role === 'prokuror' ? `Tinglovchi kabineti · ${role === 'tergovchi' ? 'tergovchi' : 'prokuror yordamchisi'}` : role ? `${roleInfo.title} kabineti` : 'Tergovchi va prokurorlar uchun trenajyor'}
                </div>
              </div>
            </button>
          </div>

          {/* Right: Operational Telemetry & Controls */}
          <div className="flex items-center gap-2.5 lg:gap-3.5 shrink-0">
            {/* Procedural Timer */}
            <div className="hidden sm:flex items-center gap-2.5 text-xs border-r border-[#C6D1CC] pr-3 lg:pr-4">
              <Clock className={`w-4 h-4 shrink-0 ${timerColor}`} />
              <div className="leading-tight space-y-1">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-600 whitespace-nowrap">Ish muddati</span>
                  <span className={`font-mono font-semibold tabular-nums whitespace-nowrap ${timerColor}`}>
                    {metrics.isOverdue
                      ? `+${Math.abs(metrics.hoursRemaining)} soat o‘tdi`
                      : `${metrics.hoursRemaining}/${state.totalHoursBudget} soat`}
                  </span>
                </div>
                <div className="h-1.5 w-32 bg-[#D3DBD7] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      metrics.isOverdue
                        ? 'bg-red-600'
                        : metrics.hoursRemaining <= 20
                          ? 'bg-amber-600'
                          : 'bg-teal-700'
                    }`}
                    style={{ width: `${metrics.isOverdue ? 100 : hoursPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Student Rank + Score */}
            <div className="hidden md:flex items-center gap-2.5 text-xs border-r border-[#C6D1CC] pr-3 lg:pr-4">
              <Award className="w-4 h-4 text-amber-700 shrink-0" />
              <div className="leading-tight">
                <div className="text-amber-800 font-semibold whitespace-nowrap">
                  {metrics.rankTitle}
                </div>
                <div className="text-slate-600 font-mono tabular-nums whitespace-nowrap">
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
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 shadow-xs ${
                state.activeView === 'presentation'
                  ? 'bg-[#0F766E] text-white border border-teal-800 shadow-sm'
                  : 'text-teal-900 bg-[#DCE7E3] hover:bg-[#CEE0DA] border border-[#AFC6BE]'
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
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-950 bg-[#F2F4F3] hover:bg-[#E4E9E7] border border-[#C6D1CC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Qayta boshlash</span>
            </button>
          </div>
        </div>

        {/* Bitta oddiy qator: bu o'quv trenajyori */}
        <div className="bg-[#E1E7E4] border-t border-[#C6D1CC] px-3 sm:px-4 lg:px-6 py-1.5 text-[12px] text-slate-700 flex items-center gap-2">
          <span className="inline-flex rounded-full h-2 w-2 bg-teal-600 shrink-0" />
          <span>O‘quv trenajyori: barcha ishlar o‘ylab topilgan, haqiqiy odamlar va tizimlar ishlatilmaydi.</span>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Soft Matte Gray Sidebar Navigation (Desktop) */}
        <aside className="no-print hidden lg:flex w-64 shrink-0 flex-col bg-[#ECEFEB] border-r border-[#C6D1CC]">
          {/* Cadet Identity Card */}
          <div className="p-4 border-b border-[#D0D9D5] bg-[#E4EAE7]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#D3E2DC] border border-[#A8C2B8] flex items-center justify-center font-display font-bold text-xs text-teal-900 shrink-0">
                {state.studentName
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate">
                  {state.studentName}
                </div>
                <div className="text-[11px] text-slate-600 font-mono tabular-nums truncate">
                  {role === 'tergovchi' || role === 'prokuror' ? 'Tinglovchi' : roleInfo.title} · {state.studentGroup}
                </div>
                <button
                  type="button"
                  onClick={() => setRole(null)}
                  className="mt-0.5 text-[12px] font-semibold text-teal-800 hover:text-teal-950 cursor-pointer"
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
                  <div className={`px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 ${idx === 0 ? 'pt-1' : 'pt-3'} pb-1`}>
                    {item.group}
                  </div>
                )}
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-[#0F766E] border-teal-800 text-white shadow-xs'
                      : 'border-transparent text-slate-700 hover:bg-[#DFE6E3] hover:text-slate-950'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive
                        ? 'text-teal-100'
                        : item.id === 'presentation'
                          ? 'text-amber-700'
                          : 'text-slate-500 group-hover:text-teal-800'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium whitespace-nowrap truncate">
                      {item.label}
                    </div>
                    <div
                      className={`text-[11px] truncate ${
                        isActive ? 'text-teal-100/90' : 'text-slate-500'
                      }`}
                    >
                      {item.sublabel}
                    </div>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-teal-100 shrink-0" />}
                </button>
                </React.Fragment>
              );
            })}
          </nav>

          {/* Compact Case Progress Summary */}
          <div className="p-4 border-t border-[#D0D9D5] bg-[#E4EAE7] text-xs space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-slate-700">
                <span>To‘g‘ri bajarilgan</span>
                <span className="font-mono font-semibold tabular-nums text-teal-800">
                  {metrics.proceduralAccuracy}%
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#CED7D3] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-teal-700 to-emerald-600 transition-all duration-300"
                  style={{ width: `${metrics.proceduralAccuracy}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-600 font-mono tabular-nums pt-1 border-t border-[#CBD5D0]">
              <span>Tugatilgan qadamlar</span>
              <span className="text-slate-900 font-semibold">{completedStepsCount} / 6</span>
            </div>
            <div className="text-[11px] text-slate-600 leading-snug">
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
            <aside className="relative z-50 w-72 max-w-[85vw] bg-[#ECEFEB] text-slate-900 flex flex-col h-full border-r border-[#C6D1CC]">
              <div className="p-4 border-b border-[#D0D9D5] flex items-center justify-between bg-[#E4EAE7]">
                <span className="font-semibold text-sm">Menyu</span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1.5 rounded text-slate-700 hover:bg-[#D5DFDB] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 border-b border-[#D0D9D5] text-xs space-y-1 bg-[#E7ECEA]">
                <div className="font-semibold text-amber-800">{metrics.rankTitle}</div>
                <div className="font-mono text-slate-600 tabular-nums">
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
                          ? 'bg-[#0F766E] text-white'
                          : 'text-slate-700 hover:bg-[#DFE6E3]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="text-sm font-medium">{item.label}</div>
                        <div className={`text-xs ${isActive ? 'text-teal-100' : 'text-slate-500'}`}>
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

        {/* Main Content Viewport */}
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
            <div className="no-print mb-4 flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/80 px-4 py-2.5 text-sm text-teal-950">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-700 text-[11px] font-bold text-white">i</span>
              <span>{VIEW_HINTS[state.activeView]}</span>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Reset Demo Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#F2F4F3] border border-[#C6D1CC] rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Simulyatsiyani qayta boshlaysizmi?
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Barcha natijalar o‘chadi va ish eng boshidan boshlanadi.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-[#E6EAE8] border border-[#C6D1CC] rounded-lg hover:bg-[#DAE1DE] cursor-pointer"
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
