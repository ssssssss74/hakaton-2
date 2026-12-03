import { Briefcase, GraduationCap, Info, Scale, Settings2, type LucideIcon } from 'lucide-react';
import { useId, type Ref } from 'react';
import courthouse from '../assets/images/visual_courtroom_gavel_1795614835639.jpg';
import type { NavView } from '../types/simulation';
import { EPoligonLogo } from './EPoligonLogo';
import { Button } from './ui';

export type Role = 'tergovchi' | 'prokuror' | 'oqituvchi' | 'admin';

type RoleDefinition = {
  id: Role;
  title: string;
  description: string;
  action: string;
  startView: NavView;
  icon: LucideIcon;
  views: NavView[];
};

export const ROLES: RoleDefinition[] = [
  {
    id: 'tergovchi',
    title: 'Tergovchi',
    description: 'Xabarni ro‘yxatga oling, dalillar bilan ishlang va hujjatlarni sudgacha tayyorlang.',
    action: 'Tergovni boshlash',
    startView: 'investigation',
    icon: Briefcase,
    views: ['dashboard', 'universal', 'investigation', 'practice', 'crime_scene_3d', 'library'],
  },
  {
    id: 'prokuror',
    title: 'Prokuror yordamchisi',
    description: 'Qonunchilikka rioya etilishini tekshiring va prokuror nazorati hujjatlarini yozing.',
    action: 'Amaliyotni ochish',
    startView: 'practice',
    icon: Scale,
    views: ['dashboard', 'universal', 'practice', 'investigation', 'library'],
  },
  {
    id: 'oqituvchi',
    title: 'O‘qituvchi',
    description: 'Natijalar va xatolar tahlilini ko‘ring.',
    action: 'O‘qituvchi sifatida kirish',
    startView: 'dashboard',
    icon: GraduationCap,
    views: ['dashboard', 'universal', 'practice', 'investigation', 'crime_scene_3d', 'leaderboard', 'analytics', 'presentation', 'library'],
  },
  {
    id: 'admin',
    title: 'Admin',
    description: 'Namoyish uchun barcha bo‘limlarni oching.',
    action: 'Admin sifatida kirish',
    startView: 'dashboard',
    icon: Settings2,
    views: ['dashboard', 'universal', 'investigation', 'practice', 'crime_scene_3d', 'leaderboard', 'analytics', 'presentation', 'library'],
  },
];

const [investigator, prosecutor, instructor, admin] = ROLES;

interface RoleSelectionProps {
  headingRef: Ref<HTMLHeadingElement>;
  onSelect: (role: RoleDefinition) => void;
}

export function RoleSelection({ headingRef, onSelect }: RoleSelectionProps) {
  const id = useId();

  return (
    <div data-theme="light" className="min-h-dvh bg-ds-bg text-ds-fg">
      <header className="border-b border-ds-border bg-ds-surface">
        <div className="mx-auto flex min-h-[72px] max-w-[1140px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <EPoligonLogo size="sm" animated={false} />
            <span className="text-lg font-bold tracking-tight">E-Poligon</span>
          </div>
          <span className="text-right text-sm font-medium text-ds-muted">
            <span className="sm:hidden">HMQA</span>
            <span className="hidden sm:inline">Huquqni muhofaza qilish akademiyasi</span>
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1140px] px-5 pb-8 pt-5 sm:px-8 sm:pt-8">
        <section className="relative isolate overflow-hidden rounded-[24px] border border-ds-border bg-[#e7f1ee] sm:grid sm:grid-cols-[1.1fr_0.9fr]">
          <div className="px-5 py-7 sm:p-8 lg:px-10 lg:py-11">
            <p className="text-sm font-semibold text-ds-accent">Virtual tergov trenajyori</p>
            <h1 ref={headingRef} tabIndex={-1} className="mt-2 max-w-[12ch] text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.07] font-bold tracking-tight">
              Tergovni amalda o‘rganing
            </h1>
            <p className="mt-3 max-w-[44ch] text-base leading-relaxed text-ds-muted">
              O‘quv ssenariysi bo‘yicha jinoyat ishini yuriting, hujjat yozing va qarorlaringiz natijasini ko‘ring.
            </p>
          </div>
          <div className="relative hidden min-h-full sm:block">
            <img src={courthouse} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
          </div>
        </section>

        <section aria-labelledby={id + '-practice'} className="mt-6 sm:mt-7">
          <h2 id={id + '-practice'} className="text-xl font-bold tracking-tight sm:text-2xl">Mashq uchun rolni tanlang</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4">
            {[investigator, prosecutor].map((role) => {
              const Icon = role.icon;
              const primary = role.id === 'tergovchi';
              return (
                <article key={role.id} className={`flex flex-col rounded-ds-lg border bg-ds-surface p-4 sm:p-5 ${primary ? 'border-ds-accent/40 shadow-ds-card' : 'border-ds-border'}`}>
                  <div className="flex items-start gap-3.5">
                    <span className="grid size-11 shrink-0 place-items-center rounded-ds-md bg-ds-accent/10 text-ds-accent">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold leading-tight">{role.title}</h3>
                      <p className="mt-1.5 text-base leading-snug text-ds-muted">{role.description}</p>
                    </div>
                  </div>
                  <div className="mt-auto pt-4">
                    <Button variant={primary ? 'accent' : 'secondary'} size="lg" className="w-full sm:w-auto" onClick={() => onSelect(role)}>
                      {role.action}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby={id + '-access'} className="mt-6">
          <h2 id={id + '-access'} className="text-base font-bold">Boshqa rollar</h2>
          <ul className="mt-2 grid gap-2.5 sm:grid-cols-2 sm:gap-4">
            {[instructor, admin].map((role) => {
              const Icon = role.icon;
              return (
                <li key={role.id}>
                  <button
                    type="button"
                    aria-label={role.action}
                    aria-describedby={id + '-' + role.id}
                    onClick={() => onSelect(role)}
                    className="flex h-full w-full cursor-pointer items-center gap-3 rounded-ds-md border border-ds-border bg-ds-surface px-4 py-3 text-left transition-colors hover:border-ds-accent/40 hover:bg-ds-surface-2"
                  >
                    <Icon aria-hidden="true" className="size-5 shrink-0 text-ds-accent" />
                    <span>
                      <span className="block text-base font-semibold leading-tight">{role.title}</span>
                      <span id={id + '-' + role.id} className="mt-1 block text-sm leading-snug text-ds-muted">{role.description}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <footer className="mt-5 flex items-start gap-2 border-t border-ds-border pt-4 text-sm text-ds-muted">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Rolni profil menyusidagi «Rolni almashtirish» orqali o‘zgartirishingiz mumkin.
        </footer>
      </main>
    </div>
  );
}
