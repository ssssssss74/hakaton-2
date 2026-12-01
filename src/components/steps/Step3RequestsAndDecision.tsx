import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Send,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  Clock,
  ArrowRight,
  Building2,
  FileText,
  Network,
} from 'lucide-react';
import {
  AGENCY_REQUESTS,
  INVESTIGATIVE_ACTIONS,
  JK_OPTIONS,
  JPK_BASIS_OPTIONS,
  MANDATORY_REQUISITES,
  resolveActiveCaseMeta,
} from '../../data/caseData';
import { DecisionFormState, SimulationState } from '../../types/simulation';
import { OfficialDocumentModal } from '../OfficialDocumentModal';

interface Step3Props {
  state: SimulationState;
  onSendAgencyRequest: (reqId: string) => void;
  onUpdateDecisionForm: (patch: Partial<DecisionFormState>) => void;
  onRunJpkAudit: () => void;
  onNextStep: () => void;
  /** Talaba shu qadamda O'ZI yozadigan hujjat(lar) */
  documentSlot?: React.ReactNode;
}

export const Step3RequestsAndDecision: React.FC<Step3Props> = ({
  documentSlot,
  state,
  onSendAgencyRequest,
  onUpdateDecisionForm,
  onRunJpkAudit,
  onNextStep,
}) => {
  const { decisionForm } = state;
  const [showDocModal, setShowDocModal] = useState(false);
  const activeCase = resolveActiveCaseMeta(state.activeCaseId, state.customCases);

  const toggleRequisite = (id: string) => {
    const exists = decisionForm.mandatoryRequisites.includes(id);
    const updated = exists
      ? decisionForm.mandatoryRequisites.filter((r) => r !== id)
      : [...decisionForm.mandatoryRequisites, id];
    onUpdateDecisionForm({ mandatoryRequisites: updated, audited: false });
  };

  const toggleAction = (id: string) => {
    const exists = decisionForm.investigativeActions.includes(id);
    const updated = exists
      ? decisionForm.investigativeActions.filter((a) => a !== id)
      : [...decisionForm.investigativeActions, id];
    onUpdateDecisionForm({ investigativeActions: updated, audited: false });
  };

  return (
    <div className="space-y-6">
      {/* Part 1: Inter-Agency Electronic Requests */}
      <section className="surface-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-ds-border">
          <div>
            <h2 className="text-lg font-bold text-ds-fg">
              Idoralarga so‘rov yuborish
            </h2>
            <p className="text-xs text-ds-muted mt-0.5">
              Tegishli idoralarga rasmiy elektron so‘rov yuboring. Har bir so‘rov protsessual vaqtni sarflaydi va rasmiy javob xati qaytaradi.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums font-semibold text-ds-accent bg-ds-surface-2 border border-ds-border-strong px-2.5 py-1 rounded-lg">
            Aloqa kanali: {state.sentRequestIds.length} / {AGENCY_REQUESTS.length} faol
          </span>
        </div>

        {/* Visual Interactive SVG Inter-Agency Data Exchange Topology */}
        <div data-theme="dark" className="rounded-xl bg-[#151F30] border border-[#1E4A45] p-4 sm:p-5 text-white overflow-hidden">
          <div className="flex items-center justify-between text-[11px] font-mono text-emerald-300 mb-2">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Network className="w-3.5 h-3.5" />
              <span>IDORALARARO ELEKTRON ALMASHINUV TARMOG‘I (E-TERGOV HUB)</span>
            </span>
            <span className="text-ds-muted">SSL · JPK 204²</span>
          </div>

          <svg viewBox="0 0 760 175" className="w-full h-auto">
            {/* Connection Lines from Central Hub (120, 88) to 4 Agency Nodes */}
            {AGENCY_REQUESTS.map((req, i) => {
              const isSent = state.sentRequestIds.includes(req.id);
              const targetY = 26 + i * 40;
              const pathD = `M 168 88 C 260 88, 310 ${targetY}, 420 ${targetY}`;
              return (
                <g key={req.id}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isSent ? '#10B981' : '#334155'}
                    strokeWidth={isSent ? 2.4 : 1.4}
                    strokeDasharray={isSent ? 'none' : '5 5'}
                  />
                  {isSent && (
                    <circle r="4" fill="#6EE7B7">
                      <animateMotion dur={`${1.6 + i * 0.25}s`} repeatCount="indefinite" path={pathD} />
                    </circle>
                  )}
                  {/* Agency Node Pill */}
                  <g
                    onClick={() => !isSent && onSendAgencyRequest(req.id)}
                    className={!isSent ? 'cursor-pointer' : undefined}
                  >
                    <rect
                      x="420"
                      y={targetY - 14}
                      width="326"
                      height="28"
                      rx="8"
                      fill={isSent ? '#0F3D36' : '#112529'}
                      stroke={isSent ? '#34D399' : '#2E4C4A'}
                      strokeWidth="1.2"
                    />
                    <circle
                      cx="436"
                      cy={targetY}
                      r="4.5"
                      fill={isSent ? '#34D399' : '#64748B'}
                    />
                    <text
                      x="449"
                      y={targetY + 4}
                      fill={isSent ? '#ECFDF5' : '#CBD5E1'}
                      fontSize="11"
                      fontFamily="sans-serif"
                      fontWeight="600"
                    >
                      {req.agency.length > 34 ? `${req.agency.slice(0, 34)}…` : req.agency}
                    </text>
                    <text
                      x="734"
                      y={targetY + 4}
                      textAnchor="end"
                      fill={isSent ? '#6EE7B7' : '#94A3B8'}
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {isSent ? 'JAVOB KELDI' : 'YUBORISH →'}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Central Investigator Hub */}
            <rect
              x="16"
              y="52"
              width="152"
              height="72"
              rx="14"
              fill="#0F766E"
              stroke="#6EE7B7"
              strokeWidth="1.6"
            />
            <text
              x="92"
              y="84"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="13"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              E-POLIGON
            </text>
            <text
              x="92"
              y="102"
              textAnchor="middle"
              fill="#CCFBF1"
              fontSize="10"
              fontFamily="monospace"
            >
              TERGOV MARKAZI
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AGENCY_REQUESTS.map((req, idx) => {
            const isSent = state.sentRequestIds.includes(req.id);
            return (
              <motion.div
                key={req.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                  isSent
                    ? 'bg-ds-surface-2 border-ds-accent/60'
                    : 'bg-ds-surface border-ds-border-strong hover:border-ds-accent/60'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-ds-accent">
                      <Building2 className="w-4 h-4 shrink-0" />
                      <span>{req.agency}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-ds-muted shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{req.hoursCost} soat</span>
                    </span>
                  </div>
                  <div className="text-sm font-bold text-ds-fg">{req.shortTitle}</div>
                  <p className="text-xs text-ds-muted leading-relaxed">
                    {req.description}
                  </p>
                </div>

                {!isSent ? (
                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => onSendAgencyRequest(req.id)}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-ds-primary hover:bg-ds-primary-hover rounded-xl transition-colors cursor-pointer shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Elektron so‘rov yuborish</span>
                  </motion.button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className="pt-3 border-t border-ds-accent/30 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between text-ds-accent font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-ds-accent" />
                        <span>Rasmiy javob keldi</span>
                      </span>
                      <span className="font-mono">{req.responseCode}</span>
                    </div>
                    <p className="text-ds-fg font-medium">{req.responseSummary}</p>
                    <ul className="list-disc pl-4 text-ds-muted space-y-0.5">
                      {req.responseFacts.map((fact, fIdx) => (
                        <li key={fIdx}>{fact}</li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Qaror shakl to'ldirish orqali emas — talaba qarorni o'zi yozadi */}
      {documentSlot}

      {/* Official Document Modal */}
      {showDocModal && (
        <OfficialDocumentModal
          type="decision"
          state={state}
          onClose={() => setShowDocModal(false)}
        />
      )}
    </div>
  );
};
