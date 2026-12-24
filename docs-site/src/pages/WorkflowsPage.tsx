import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Code2, Database, GitBranch, UserCheck } from 'lucide-react';
import { WORKFLOWS, type WorkflowStep } from '../data/siteData';
import { PageHeader, PrevNextBar, StatusPill } from '../components/PageChrome';

const ACTOR_TONE: Record<WorkflowStep['actor'], 'emerald' | 'sky' | 'amber' | 'petrol'> = {
  'Super Admin': 'emerald',
  Technician: 'sky',
  Public: 'amber',
  System: 'petrol',
};

export function WorkflowsPage() {
  const [params, setParams] = useSearchParams();
  const initialId = params.get('flow') || WORKFLOWS[0].id;
  const [flowId, setFlowId] = useState(initialId);
  const flow = WORKFLOWS.find((w) => w.id === flowId) ?? WORKFLOWS[0];
  const [activeStep, setActiveStep] = useState<WorkflowStep>(flow.steps[0]);

  useEffect(() => {
    const f = params.get('flow');
    if (f && WORKFLOWS.some((w) => w.id === f)) {
      setFlowId(f);
    }
  }, [params]);

  useEffect(() => {
    setActiveStep(flow.steps[0]);
  }, [flow]);

  const selectFlow = (id: string) => {
    setFlowId(id);
    setParams({ flow: id });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Volume 09"
        title="Application Workflows"
        description="12 interactive animated business flowcharts covering the complete PARTSPHERE lifecycle. Click any step node to inspect exact backend logic, API endpoints, database mutations, and status transitions."
        breadcrumb={['Workflows']}
        badge="12 Interactive Flows"
      />

      {/* Flow Selector Pills */}
      <div className="mb-6 flex flex-wrap gap-2">
        {WORKFLOWS.map((w) => {
          const active = w.id === flow.id;
          return (
            <button
              key={w.id}
              onClick={() => selectFlow(w.id)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-gradient-to-r from-[#147D72] to-[#0F665D] text-white shadow-md'
                  : 'surface-card text-[var(--text-muted)] hover:border-[#147D72]/50 hover:text-[var(--text)]'
              }`}
            >
              {w.title}
            </button>
          );
        })}
      </div>

      {/* Main Flowchart + Step Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card blueprint-grid rounded-3xl p-6 lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#147D72] dark:text-[#35B7A1]">
                <GitBranch className="h-3.5 w-3.5" /> {flow.category}
              </div>
              <h2 className="font-display mt-1 text-xl font-extrabold text-[var(--text)]">{flow.title}</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{flow.description}</p>
            </div>
            <StatusPill label={`${flow.steps.length} Steps`} tone="petrol" />
          </div>

          <div className="space-y-1">
            {flow.steps.map((step, i) => {
              const isSelected = step.id === activeStep.id;
              return (
                <div key={step.id} className="flex flex-col items-stretch">
                  <motion.button
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    whileHover={{ x: 4 }}
                    onClick={() => setActiveStep(step)}
                    className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-[#147D72] bg-gradient-to-r from-[#147D72]/20 to-[#102A35]/10 shadow-md ring-2 ring-[#35B7A1]/30'
                        : 'border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[#147D72]/50'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold ${
                        isSelected ? 'bg-[#147D72] text-white' : 'bg-[#102A35] text-[#D9B77E]'
                      }`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-[var(--text)]">{step.title}</span>
                        <StatusPill label={step.actor} tone={ACTOR_TONE[step.actor]} />
                        {step.statusChange && (
                          <span className="rounded bg-[#D9B77E]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#8A611C] dark:text-[#D9B77E]">
                            {step.statusChange}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">{step.summary}</p>
                    </div>
                    <ArrowRight className={`mt-1 h-4 w-4 shrink-0 transition ${isSelected ? 'text-[#147D72] dark:text-[#35B7A1]' : 'text-[var(--text-muted)]/40'}`} />
                  </motion.button>

                  {i < flow.steps.length - 1 && (
                    <div className="flex justify-center py-0.5">
                      <div className="flex flex-col items-center">
                        <svg width="20" height="18" aria-hidden="true">
                          <line x1="10" y1="0" x2="10" y2="18" stroke="#35B7A1" strokeWidth="2" className="flow-line-animated" />
                        </svg>
                        <ArrowDown className="-mt-1.5 h-3 w-3 text-[#35B7A1]" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Detail Panel */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="surface-card sticky top-24 rounded-3xl p-6"
            >
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill label={activeStep.actor} tone={ACTOR_TONE[activeStep.actor]} />
                <span className="text-[11px] font-semibold text-[var(--text-muted)]">Selected Step Details</span>
              </div>
              <h3 className="font-display mt-3 text-2xl font-extrabold text-[var(--text)]">{activeStep.title}</h3>
              <p className="mt-2 text-sm font-medium text-[#147D72] dark:text-[#35B7A1]">{activeStep.summary}</p>
              <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 text-xs leading-relaxed text-[var(--text)]">
                {activeStep.details}
              </div>

              {activeStep.statusChange && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#D9B77E]/40 bg-[#D9B77E]/12 px-3.5 py-2.5 text-xs">
                  <UserCheck className="h-4 w-4 text-[#8A611C] dark:text-[#D9B77E]" />
                  <span className="font-semibold text-[var(--text)]">Status Transition:</span>
                  <code className="font-mono text-[11px] text-[#8A611C] dark:text-[#D9B77E]">{activeStep.statusChange}</code>
                </div>
              )}

              {activeStep.api && (
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <Code2 className="h-3.5 w-3.5" /> API / Handler
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-[#08181f] px-3 py-2 font-mono text-[11px] text-[#35B7A1]">
                    {activeStep.api}
                  </div>
                </div>
              )}

              {activeStep.tables && activeStep.tables.length > 0 && (
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <Database className="h-3.5 w-3.5" /> Database Tables Touched
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeStep.tables.map((t) => (
                      <span key={t} className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--text)]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <PrevNextBar />
    </div>
  );
}
