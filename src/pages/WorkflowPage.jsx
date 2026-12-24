import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight, Info, Layers } from 'lucide-react';
import { FACULTY_WORKFLOW } from '../lib/constants.js';
import { SectionHeader, Card } from '../components/UI.jsx';

export default function WorkflowPage({ onNavigate }) {
  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="Official Faculty PDF · Exact Sequence"
        title="Complete Project Workflow Timeline"
        subtitle="Every stage executed in the exact sequence specified by our faculty PDF — from selecting the problem and collecting Kaggle data through final dashboard, insights, and presentation."
        techniques={['Steps 1–6 & 8–12', 'End-to-End Pipeline', 'Interactive Navigation', '100% Completed']}
      >
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
          11 / 11 Stages Completed
        </div>
      </SectionHeader>

      <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
        <p>
          <strong>Numbering Note:</strong> The official faculty workflow PDF skips <strong>Step 7</strong> (jumping directly from Step 6: EDA to Step 8: Create Visualizations). We strictly preserve the faculty&apos;s original numbering without inserting a fake Step 7.
        </p>
      </div>

      {/* Interactive Timeline */}
      <Card
        title="Visual Stage-by-Stage Timeline"
        subtitle="Click any stage card to jump directly to its live interactive view"
        action={<Layers className="h-4 w-4 text-royal-600" />}
      >
        <div className="relative pl-6 sm:pl-10">
          <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-gradient-to-b from-royal-600 via-indigo-500 to-emerald-500 sm:left-4" />

          <div className="space-y-4">
            {FACULTY_WORKFLOW.map((item, idx) => (
              <motion.button
                key={item.step}
                initial={{ x: -12 }}
                animate={{ x: 0 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => onNavigate(item.page)}
                className="group relative flex w-full flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-left transition-all duration-150 hover:border-royal-300 hover:bg-blue-50/60 hover:shadow-card dark:hover:border-royal-400/50 dark:hover:bg-blue-500/15 dark:hover:shadow-none sm:flex-row sm:items-center sm:justify-between"
              >
                {/* Timeline node */}
                <span className="absolute -left-[22px] flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-royal-600 text-[9px] font-bold text-white shadow sm:-left-[34px] sm:h-6 sm:w-6">
                  {item.step}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-navy-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white group-hover:bg-royal-600 transition">
                      Step {item.step}
                    </span>
                    <h3 className="font-display text-sm font-bold text-navy-900">
                      {item.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:border dark:border-emerald-300/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-0">
                      <CheckCircle2 className="h-3 w-3" /> Done
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{item.desc}</p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-[10.5px] font-bold text-royal-700 ring-1 ring-inset ring-slate-200 dark:border dark:border-white/10 dark:bg-white/[0.06] dark:text-blue-200 dark:ring-0">
                    {item.output}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-royal-600" />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
