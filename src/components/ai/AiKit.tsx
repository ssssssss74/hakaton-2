// AI modullari uchun umumiy ko'rinish: har bir AI natija turi alohida belgilanadi —
// «AI javobi», «Huquqiy manba», «Tavsiya», «Baholash». AI xulosasi rasmiy huquqiy qaror emasligi
// har bir modulda bir xil ogohlantirish bilan ko'rsatiladi.
import React from 'react';
import { BookMarked, Gauge, Info, Lightbulb, Sparkles } from 'lucide-react';

export type AiKind = 'response' | 'source' | 'advice' | 'assessment';

const KIND: Record<AiKind, { label: string; Icon: React.ComponentType<{ className?: string }>; cls: string; iconCls: string }> = {
  response: {
    label: 'AI javobi',
    Icon: Sparkles,
    cls: 'border-ds-border bg-ds-surface',
    iconCls: 'text-ds-accent',
  },
  source: {
    label: 'Huquqiy manba',
    Icon: BookMarked,
    cls: 'border-ds-gold/45 bg-ds-gold/8',
    iconCls: 'text-ds-gold-text',
  },
  advice: {
    label: 'Tavsiya',
    Icon: Lightbulb,
    cls: 'border-ds-accent/35 bg-ds-accent/6',
    iconCls: 'text-ds-accent',
  },
  assessment: {
    label: 'Baholash',
    Icon: Gauge,
    cls: 'border-ds-border-strong bg-ds-surface-2',
    iconCls: 'text-ds-fg',
  },
};

/** Modul sarlavhasi: nomi, vazifasi va qaysi dvigatel ishlatilgani */
export const AiModuleHeader: React.FC<{
  title: string;
  purpose: string;
  engine?: string;
  right?: React.ReactNode;
  className?: string;
}> = ({ title, purpose, engine, right, className = '' }) => (
  <div className={`flex flex-wrap items-start justify-between gap-3 ${className}`}>
    <div className="flex items-start gap-2.5 min-w-0">
      <span className="mt-0.5 w-8 h-8 shrink-0 rounded-ds-sm bg-ds-accent/12 text-ds-accent flex items-center justify-center">
        <Sparkles className="w-4 h-4" />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[15px] font-bold text-ds-fg">{title}</span>
          <span className="px-1.5 py-px rounded border border-ds-accent/35 text-[11px] font-semibold text-ds-accent">AI modul</span>
          {engine && <span className="ds-mono text-[11px] text-ds-muted">{engine}</span>}
        </div>
        <p className="text-[13px] text-ds-muted leading-snug">{purpose}</p>
      </div>
    </div>
    {right}
  </div>
);

/** Turi aniq belgilangan AI natija bloki */
export const AiBlock: React.FC<{
  kind: AiKind;
  label?: string;
  meta?: React.ReactNode;
  tone?: 'success' | 'warning' | 'danger';
  className?: string;
  children: React.ReactNode;
}> = ({ kind, label, meta, tone, className = '', children }) => {
  const K = KIND[kind];
  const toneCls =
    tone === 'success'
      ? 'border-ds-success/40 bg-ds-success/8'
      : tone === 'warning'
        ? 'border-ds-warning/40 bg-ds-warning/8'
        : tone === 'danger'
          ? 'border-ds-danger/40 bg-ds-danger/8'
          : K.cls;
  return (
    <div className={`rounded-ds-sm border px-3 py-2.5 ${toneCls} ${className}`} data-ai-kind={kind}>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mb-1">
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider ${K.iconCls}`}>
          <K.Icon className="w-3.5 h-3.5" />
          {label || K.label}
        </span>
        {meta && <span className="min-w-0 ds-mono text-[11.5px] text-ds-muted">{meta}</span>}
      </div>
      <div className="text-[13px] leading-relaxed text-ds-fg">{children}</div>
    </div>
  );
};

/** Huquqiy manba belgisi (modda raqami) */
export const SourceChip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center gap-1 px-1.5 py-px rounded border border-ds-gold/45 bg-ds-gold/8 ds-mono text-[11.5px] text-ds-gold-text">
    <BookMarked className="w-3 h-3" />
    {children}
  </span>
);

/** AI xulosasi rasmiy qaror emasligi haqida bir xil ogohlantirish */
export const AiDisclaimer: React.FC<{ text?: string; className?: string }> = ({ text, className = '' }) => (
  <p className={`flex items-start gap-1.5 text-[12px] leading-snug text-ds-muted ${className}`}>
    <Info className="w-3.5 h-3.5 mt-px shrink-0" />
    <span>{text || 'AI tahlili o‘quv maqsadida. U rasmiy huquqiy qaror yoki protsessual hujjat emas, yakuniy qarorni vakolatli shaxs qabul qiladi.'}</span>
  </p>
);
