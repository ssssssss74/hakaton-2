import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileSignature,
  Wrench,
  ArrowRight,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { CASE_02_KNIFE_NOTE, EVIDENCE_CLUES, PROSECUTOR_CHECKLIST } from '../../data/caseData';
import { FORENSIC_EVIDENCE_CATALOG } from '../../scene/evidenceCatalog';
import { ComputedMetrics, SimulationState } from '../../types/simulation';
import { OfficialDocumentModal } from '../OfficialDocumentModal';
import { VISUAL_ASSETS } from '../../assets/visuals';
import { EPoligonLogo } from '../EPoligonLogo';

interface Step5ProsecutorReviewProps {
  state: SimulationState;
  metrics: ComputedMetrics;
  onToggleChecklist: (id: string) => void;
  onSubmitToProsecutor: () => void;
  onRemediateIssues: () => void;
  onProceedWithRisk: () => void;
  onNextStep: () => void;
  /** Talaba shu qadamda O'ZI yozadigan hujjat(lar) */
  documentSlot?: React.ReactNode;
}

export const Step5ProsecutorReview: React.FC<Step5ProsecutorReviewProps> = ({
  documentSlot,
  state,
  metrics,
  onToggleChecklist,
  onSubmitToProsecutor,
  onRemediateIssues,
  onProceedWithRisk,
  onNextStep,
}) => {
  const [showDocModal, setShowDocModal] = useState(false);
  const { prosecutorReview } = state;
  const pinnedEvidence = EVIDENCE_CLUES.filter((c) => state.pinnedClueIds.includes(c.id));
  const pinned3DEvidence = Object.values(FORENSIC_EVIDENCE_CATALOG).filter(
    (ev) => state.pinnedClueIds.includes(ev.id) && !pinnedEvidence.some((p) => p.id === ev.cluePinId)
  );
  const isKnifeNoteCase =
    state.activeCaseId === 'CASE-02-KNIFE-NOTE' ||
    state.pinnedClueIds.includes('Dalil_Pichoq') ||
    state.pinnedClueIds.includes('Dalil_Xat');
  const activeChecklist = isKnifeNoteCase
    ? CASE_02_KNIFE_NOTE.prosecutorChecklist
    : PROSECUTOR_CHECKLIST;
  const allChecked = activeChecklist.every((item) => prosecutorReview.checklist.includes(item.id));
  const totalEvidenceCount = pinnedEvidence.length + pinned3DEvidence.length;
  const checklistPct = Math.round((prosecutorReview.checklist.length / Math.max(1, activeChecklist.length)) * 100);
  const readinessScore = Math.min(
    100,
    Math.round(
      (Math.min(totalEvidenceCount, 4) / 4) * 45 +
        (checklistPct / 100) * 45 +
        (prosecutorReview.submitted ? 10 : 0)
    )
  );
  const ringCircumference = 2 * Math.PI * 36;
  const ringOffset = ringCircumference * (1 - readinessScore / 100);

  return (
    <div className="space-y-6">
      {/* Visual Virtual Prosecutor Supervision Desk Stage */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-2xl overflow-hidden border border-[#1C4742] bg-[#151F30] text-white shadow-lg"
      >
        <img
          src={VISUAL_ASSETS.prosecutorDesk}
          alt="Virtual Prokuror nazorati xonasi"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090E18]/95 via-[#151F30]/85 to-[#151F30]/65" />

        <div className="relative z-10 p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs font-mono text-emerald-300">
              <EPoligonLogo size="xs" className="rounded-lg border border-ds-success/40" />
              <span>5-BOSQICH · VIRTUAL PROKUROR NAZORATI (JPK 379–384-M)</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-white leading-tight">
              Prokuror ayblov xulosasini tekshiradi
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-ds-on-primary/80">
              <span className="px-2.5 py-1 rounded-lg bg-[#090E18]/80 border border-ds-accent/35">
                Dalillar: {totalEvidenceCount} ta biriktirilgan
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#091819]/80 border border-teal-500/35">
                Hujjatlar: ayblov xulosasi + prokuror qarori
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#090E18]/80 border border-ds-accent/35">
                Qolgan muddat: {metrics.hoursRemaining} soat
              </span>
            </div>
          </div>

          {/* Animated SVG Circular Readiness Gauge + Live Official Stamp */}
          <div className="flex items-center gap-5 shrink-0 bg-[#090E18]/85 border border-ds-accent/35 rounded-2xl px-5 py-3.5 backdrop-blur-xs">
            <div className="relative w-20 h-20 flex items-center justify-center">
              <svg viewBox="0 0 88 88" className="w-20 h-20 -rotate-90">
                <circle
                  cx="44"
                  cy="44"
                  r="36"
                  fill="none"
                  stroke="#1E3A38"
                  strokeWidth="6"
                />
                <motion.circle
                  cx="44"
                  cy="44"
                  r="36"
                  fill="none"
                  stroke={
                    prosecutorReview.submitted && prosecutorReview.status === 'rejected'
                      ? '#EF4444'
                      : '#34D399'
                  }
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  initial={{ strokeDashoffset: ringCircumference }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <span className="absolute font-mono text-base font-bold text-white tabular-nums">
                {readinessScore}%
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-teal-300">
                Ish tayyorgarligi
              </div>
              {prosecutorReview.submitted ? (
                <motion.div
                  initial={{ scale: 1.35, opacity: 0, rotate: -10 }}
                  animate={{ scale: 1, opacity: 1, rotate: -3 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                  className={`inline-block px-3 py-1 rounded-md border-2 font-mono text-xs font-extrabold tracking-wider uppercase ${
                    prosecutorReview.status === 'approved'
                      ? 'border-ds-success/60 text-emerald-300 bg-[#151F30]/60'
                      : prosecutorReview.status === 'warning'
                        ? 'border-ds-warning/60 text-amber-300 bg-[#151F30]/60'
                        : 'border-ds-danger/60 text-red-300 bg-[#151F30]/60'
                  }`}
                >
                  {prosecutorReview.status === 'approved'
                    ? 'TASDIQLANDI'
                    : prosecutorReview.status === 'warning'
                      ? 'SHARTLI RUXSAT'
                      : 'KAMCHILIK BOR'}
                </motion.div>
              ) : (
                <div className="text-xs font-semibold text-slate-300">
                  Audit kutilmoqda
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Ro'yxatga belgi qo'yish o'rniga: tergovchi ayblov xulosasini yozadi, prokuror uni tekshirib qaror yozadi */}
      {documentSlot}

      {/* Official Indictment Document Modal */}
      {showDocModal && (
        <OfficialDocumentModal
          type="indictment"
          state={state}
          onClose={() => setShowDocModal(false)}
        />
      )}
    </div>
  );
};
