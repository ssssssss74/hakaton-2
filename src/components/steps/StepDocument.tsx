import React from 'react';
import { CheckCircle2, FileSignature, ShieldCheck } from 'lucide-react';
import { DocumentEditor } from '../practice/DocumentEditor';
import { usePracticeStore } from '../practice/practiceStore';
import type { PracticeMaterial, PracticeTask } from '../../data/practiceData';
import {
  INVESTIGATION_DRAFTS,
  INVESTIGATION_MATERIALS,
  INVESTIGATION_ORG,
  INVESTIGATION_SAMPLES,
  INVESTIGATION_TASKS,
  PROSECUTOR_DRAFT,
  PROSECUTOR_ORG,
  PROSECUTOR_SAMPLE,
  PROSECUTOR_TASK,
} from '../../data/investigationDocs';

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

  const specs: DocSpec[] = [];
  const main = INVESTIGATION_TASKS[step];
  if (main) {
    specs.push({
      task: main,
      org: INVESTIGATION_ORG,
      draft: INVESTIGATION_DRAFTS[step],
      sample: INVESTIGATION_SAMPLES[step],
      roleLabel: 'Tergovchi',
      materials: INVESTIGATION_MATERIALS,
    });
  }
  if (step === 5) {
    const ayblov = store.docs['tg-5-ayblov']?.text?.trim();
    specs.push({
      task: PROSECUTOR_TASK,
      org: PROSECUTOR_ORG,
      draft: PROSECUTOR_DRAFT,
      sample: PROSECUTOR_SAMPLE,
      roleLabel: 'Prokuror nazorati',
      materials: [
        {
          id: 'i0',
          title: 'Tergovchining ayblov xulosasi',
          meta: ayblov ? 'Siz tergovchi sifatida yozgan matn' : 'Hali yozilmagan — namunadan foydalaning',
          text: ayblov || INVESTIGATION_SAMPLES[5],
        },
        ...INVESTIGATION_MATERIALS,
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
        const Icon = isProsecutor ? ShieldCheck : FileSignature;
        const status = doc?.submittedAt
          ? doc.accepted
            ? { text: `Qabul qilindi · ${doc.score}%`, cls: 'bg-emerald-100 text-emerald-900 border-emerald-300' }
            : { text: `Qayta ishlashga qaytarildi · ${doc.score}%`, cls: 'bg-red-50 text-red-900 border-red-200' }
          : doc?.text
            ? { text: 'Qoralama saqlangan', cls: 'bg-amber-50 text-amber-900 border-amber-300' }
            : { text: 'Hali yozilmagan', cls: 'bg-slate-100 text-slate-700 border-slate-300' };
        return (
          <section
            key={t.id}
            className={`rounded-2xl border-2 overflow-hidden ${isProsecutor ? 'border-amber-500/40' : 'border-teal-600/35'}`}
          >
            <div
              className={`px-5 py-4 flex flex-wrap items-center justify-between gap-3 ${
                isProsecutor ? 'bg-gradient-to-r from-amber-50 to-white' : 'bg-gradient-to-r from-teal-50 to-white'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className={`w-11 h-11 rounded-xl text-white flex items-center justify-center shrink-0 ${isProsecutor ? 'bg-amber-600' : 'bg-teal-700'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold uppercase tracking-wide text-slate-500">{spec.roleLabel} · ish stoli</div>
                  <div className="text-lg font-bold text-slate-900">
                    {isProsecutor
                      ? 'Ayblov xulosasini tekshiring va prokuror qarorini yozing'
                      : `${t.docSubtitle} ${t.docTitle.toLowerCase()}`}
                  </div>
                  <div className="text-[15px] text-slate-600 mt-0.5">
                    {isProsecutor
                      ? 'Tergovchi yozgan xulosani o‘qing: tasdiqlab sudga yuborasiz yoki kamchilik bilan qaytarasiz.'
                      : 'Variant yo‘q — hujjatni real ishdagidek o‘zingiz yozasiz. Dastur nima yetishmayotganini ko‘rsatadi.'}
                  </div>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-sm font-semibold ${status.cls}`}>
                {doc?.accepted && <CheckCircle2 className="w-4 h-4" />}
                {status.text}
              </span>
            </div>
            <div className="bg-[#F4F7F6] p-4 sm:p-5 border-t border-slate-200">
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
