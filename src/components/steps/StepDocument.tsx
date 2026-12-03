import React from 'react';
import { CheckCircle2, FileSignature, ShieldCheck } from 'lucide-react';
import { DocumentEditor } from '../practice/DocumentEditor';
import { usePracticeStore } from '../practice/practiceStore';
import type { PracticeMaterial, PracticeTask } from '../../data/practiceData';
import { useDocCase } from '../../data/cases';

interface StepDocumentProps {
  step: number;
  studentName: string;
  aiEngine: 'gemini' | 'claude';
  /** Hujjat topshirilganda tergov jarayoniga xabar beradi (qadam bajarildi, jurnal) */
  onSubmitted?: (step: number, taskId: string, title: string, score: number, accepted: boolean) => void;
}

interface DocSpec {
  task: PracticeTask;
  org: string;
  draft: string;
  sample: string;
  roleLabel: string;
  materials: PracticeMaterial[];
}

/**
 * Tergov qadamidagi hujjat(lar): talaba ularni «Virtual amaliyot»dagidek o'zi yozadi,
 * dastur rekvizitlarni tekshiradi va izoh beradi. 5-qadamda qo'shimcha ravishda
 * prokuror nazorati hujjati ham bor.
 */
export const StepDocument: React.FC<StepDocumentProps> = ({ step, studentName, aiEngine, onSubmitted }) => {
  const { store, saveText, saveReview, submit } = usePracticeStore();
  const dc = useDocCase();

  const specs: DocSpec[] = [];
  const main = dc.tasks[step];
  for (const x of dc.extra?.[step] || []) {
    specs.push({ task: x.task, org: dc.org, draft: x.draft, sample: x.sample, roleLabel: 'Tergovchi', materials: dc.materials });
  }
  if (main) {
    const r = dc.stepRole?.[step];
    specs.push({
      task: main,
      org: r?.org || dc.org,
      draft: dc.drafts[step],
      sample: dc.samples[step],
      roleLabel: r?.label || 'Tergovchi',
      materials: dc.materials,
    });
  }
  if (step === 5) {
    const lastInvDoc = [5, 4, 3, 2, 1].map((k) => store.docs[dc.tasks[k]?.id]?.text?.trim()).find(Boolean);
    specs.push({
      task: dc.prosecutorTask,
      org: dc.prosecutorOrg,
      draft: dc.prosecutorDraft,
      sample: dc.prosecutorSample,
      roleLabel: 'Prokuror nazorati',
      materials: [
        {
          id: 'i0',
          title: dc.id === 'kiber' ? 'Tergovchining ayblov xulosasi' : 'Tergovchining hujjatlari',
          meta: lastInvDoc ? 'Siz tergovchi sifatida yozgan matn' : 'Hali yozilmagan — namunadan foydalaning',
          text: (dc.id === 'kiber' ? store.docs[dc.tasks[5].id]?.text?.trim() : lastInvDoc) || dc.samples[dc.id === 'kiber' ? 5 : 3],
        },
        ...dc.materials,
      ],
    });
  }
  if (!specs.length) return null;

  // Hujjatlar qadam sahifasining o'zida, ish stoli kabi ochiq turadi
  return (
    <div className="space-y-5">
      {specs.map((spec) => {
        const t = spec.task;
        const doc = store.docs[t.id];
        const isProsecutor = t.role === 'prokuror';
        const isReview = t.id === dc.prosecutorTask.id;
        const Icon = isProsecutor ? ShieldCheck : FileSignature;
        const status = doc?.submittedAt
          ? doc.accepted
            ? { text: `Qabul qilindi · ${doc.score}%`, cls: 'bg-ds-success/15 text-ds-success border-ds-success/30' }
            : { text: `Qayta ishlashga qaytarildi · ${doc.score}%`, cls: 'bg-ds-danger/10 text-ds-danger border-ds-danger/30' }
          : doc?.text
            ? { text: 'Qoralama saqlangan', cls: 'bg-ds-warning/10 text-ds-warning border-ds-warning/30' }
            : { text: 'Hali yozilmagan', cls: 'bg-ds-surface-2 text-ds-fg/85 border-ds-border-strong' };
        return (
          <section
            key={t.id}
            data-theme="light"
            className={`rounded-ds-lg border overflow-hidden bg-ds-surface text-ds-fg shadow-ds-card ${isProsecutor ? 'border-ds-gold/60' : 'border-ds-border-strong'}`}
          >
            <div
              className={`px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-l-4 ${
                isProsecutor ? 'border-l-ds-gold bg-ds-gold/8' : 'border-l-ds-accent bg-ds-surface'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className={`w-11 h-11 rounded-ds-md flex items-center justify-center shrink-0 ${isProsecutor ? 'bg-ds-gold text-ds-on-gold' : 'bg-ds-primary text-white'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-ds-caption font-semibold uppercase tracking-wide text-ds-muted">{spec.roleLabel} · ish stoli</div>
                  <div className="text-lg font-bold text-ds-fg">
                    {isReview
                      ? 'Ayblov xulosasini tekshiring va prokuror qarorini yozing'
                      : `${t.docSubtitle} ${t.docTitle.toLowerCase()}`}
                  </div>
                  <div className="text-[15px] text-ds-muted mt-0.5">
                    {isReview
                      ? 'Tergovchi yozgan xulosani o‘qing: tasdiqlab sudga yuborasiz yoki kamchilik bilan qaytarasiz.'
                      : isProsecutor
                      ? 'Sudda ayblovni tergovchi emas, prokuror — davlat ayblovchisi asoslaydi. Nutqni shu rolda yozing.'
                      : 'Variant yo‘q — hujjatni real ishdagidek o‘zingiz yozasiz. Dastur nima yetishmayotganini ko‘rsatadi.'}
                  </div>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-sm font-semibold ${status.cls}`}>
                {doc?.accepted && <CheckCircle2 className="w-4 h-4" />}
                {status.text}
              </span>
            </div>
            <div className="bg-ds-surface-2 p-4 sm:p-5 border-t border-ds-border">
              <DocumentEditor
                task={t}
                doc={doc}
                materials={spec.materials}
                studentName={studentName}
                aiEngine={aiEngine}
                caseSent={false}
                onChangeText={(x) => saveText(t.id, x)}
                onReview={(r) => saveReview(t.id, r)}
                onSubmit={(score, accepted) => {
                  submit(t.id, score, accepted);
                  onSubmitted?.(step, t.id, `${t.docSubtitle} ${t.docTitle.toLowerCase()}`, score, accepted);
                }}
                onBack={() => undefined}
                hideBack
                paperMinHeight={460}
                orgOverride={spec.org}
                demoDraft={spec.draft}
                fullSample={spec.sample}
              />
            </div>
          </section>
        );
      })}
    </div>
  );
};
