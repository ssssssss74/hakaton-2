// Hybrid Forensic Command Center — UI komponentlari (docs/DESIGN_SYSTEM.md).
// Uslublar index.css dagi .ds-* klasslarida; bu yerda faqat xulq (a11y, klaviatura) bor.
import React, { useEffect, useId, useRef } from 'react';
import { AlertTriangle, Inbox } from 'lucide-react';

type BtnVariant = 'primary' | 'accent' | 'gold' | 'secondary' | 'ghost' | 'danger';
type BtnSize = 'sm' | 'md' | 'lg';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: BtnSize; block?: boolean; icon?: boolean }
> = ({ variant = 'primary', size = 'md', block, icon, className = '', type = 'button', ...rest }) => (
  <button
    type={type}
    className={`ds-btn ds-btn--${variant} ${size !== 'md' ? `ds-btn--${size}` : ''} ${block ? 'ds-btn--block' : ''} ${icon ? 'ds-btn--icon' : ''} ${className}`}
    {...rest}
  />
);

export const Badge: React.FC<{ tone?: 'neutral' | 'accent' | 'gold' | 'success' | 'warning' | 'danger'; className?: string; children: React.ReactNode }> = ({
  tone = 'neutral',
  className = '',
  children,
}) => <span className={`ds-badge ds-badge--${tone} ${className}`}>{children}</span>;

export const Progress: React.FC<{ value: number; label: string; tone?: 'accent' | 'gold'; className?: string }> = ({ value, label, tone = 'accent', className = '' }) => {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={`ds-progress ${tone === 'gold' ? 'ds-progress--gold' : ''} ${className}`} role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <div className="ds-progress__bar" style={{ ['--value' as string]: `${v}%` }} />
    </div>
  );
};

export const EmptyState: React.FC<{ title: string; text?: string; icon?: React.ReactNode; action?: React.ReactNode }> = ({ title, text, icon, action }) => (
  <div className="ds-state">
    <div className="ds-state__icon">{icon ?? <Inbox className="w-5 h-5" />}</div>
    <div className="ds-state__title">{title}</div>
    {text && <p className="ds-state__text">{text}</p>}
    {action}
  </div>
);

export const LoadingState: React.FC<{ title?: string }> = ({ title = 'Yuklanmoqda…' }) => (
  <div className="ds-state" role="status" aria-live="polite">
    <div className="ds-spinner" />
    <div className="ds-state__text">{title}</div>
  </div>
);

export const ErrorState: React.FC<{ title?: string; text?: string; onRetry?: () => void }> = ({ title = 'Bu bo‘limda xatolik yuz berdi', text, onRetry }) => (
  <div className="ds-state ds-state--error" role="alert">
    <div className="ds-state__icon">
      <AlertTriangle className="w-5 h-5" />
    </div>
    <div className="ds-state__title">{title}</div>
    {text && <p className="ds-state__text">{text}</p>}
    {onRetry && (
      <Button variant="secondary" onClick={onRetry}>
        Qayta urinish
      </Button>
    )}
  </div>
);

/** Modal oyna: Esc yopadi, ochilganda fokus ichkariga o'tadi, yopilganda qaytadi */
export const Dialog: React.FC<{ open: boolean; title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode }> = ({
  open,
  title,
  onClose,
  children,
  footer,
}) => {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button, [href], input, select, textarea')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="ds-dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className="ds-dialog" role="dialog" aria-modal="true" aria-labelledby={id}>
        <div id={id} className="ds-dialog__head">
          {title}
        </div>
        <div className="ds-dialog__body">{children}</div>
        {footer && <div className="ds-dialog__foot">{footer}</div>}
      </div>
    </div>
  );
};

/** Tab'lar: ←/→ bilan almashtiriladi (ARIA tablist) */
export function Tabs<T extends string>({ value, onChange, items, label }: { value: T; onChange: (v: T) => void; items: { id: T; label: React.ReactNode }[]; label: string }) {
  return (
    <div className="ds-tabs" role="tablist" aria-label={label}>
      {items.map((it, i) => (
        <button
          key={it.id}
          type="button"
          role="tab"
          aria-selected={value === it.id}
          tabIndex={value === it.id ? 0 : -1}
          className="ds-tab"
          onClick={() => onChange(it.id)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              const n = items[(i + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length];
              onChange(n.id);
              (e.currentTarget.parentElement?.children[items.indexOf(n)] as HTMLElement | undefined)?.focus();
            }
          }}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

/** Bitta bo'limdagi xato butun saytni yiqitmasin */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode; resetKey?: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidUpdate(prev: { resetKey?: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false });
  }
  componentDidCatch(err: unknown) {
    console.error('Bo‘lim xatosi:', err);
  }
  render() {
    return this.state.failed ? (
      <ErrorState text="Boshqa bo‘limga o‘tib qayting yoki sahifani yangilang. Yozgan hujjatlaringiz saqlangan." onRetry={() => this.setState({ failed: false })} />
    ) : (
      this.props.children
    );
  }
}
