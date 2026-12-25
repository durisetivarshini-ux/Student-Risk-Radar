import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BrainCircuit, Gauge, Radar, Users } from 'lucide-react';

export default function CleanOverviewPage({ dashboard, models, onNavigate }) {
  const k = dashboard?.kpis;
  const lr = models?.models?.find((model) => model.id === 'logistic_regression');
  const riskItems = [
    { label: 'Low risk', value: k?.lowRiskStudents, color: '#3F6F5C' },
    { label: 'Medium risk', value: k?.mediumRiskStudents, color: '#D6A94F' },
    { label: 'High risk', value: k?.highRiskStudents, color: '#C66A4A' },
  ];
  const total = k?.totalStudents || 0;

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-y-2 border-[#173F35] bg-[#ECEADE] px-5 py-8 dark:border-[#A9B9A5] dark:bg-[#1C2E28] md:px-8"
      >
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#557265] dark:text-[#A9B9A5]">
              Academic project overview
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-3xl font-extrabold leading-tight text-[#252C2A] dark:text-[#F5F3EC] md:text-[42px]">
              Student risk, measured early.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-[#5D6863] dark:text-[#DCE7DD]">
              Real student records, an evaluated Logistic Regression model and clear LOW, MEDIUM and HIGH risk guidance.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('predict')}
              className="mt-6 inline-flex items-center gap-2 border border-[#173F35] bg-[#173F35] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#295447] dark:border-[#A9B9A5] dark:bg-[#A9B9A5] dark:text-[#10231D]"
            >
              <Radar className="h-4 w-4" /> Open live prediction <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="border-l-4 border-[#173F35] bg-white px-5 py-5 dark:border-[#A9B9A5] dark:bg-[#22372F]">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#557265] dark:text-[#A9B9A5]">Project status</p>
              <span className="text-[10px] font-bold text-[#173F35] dark:text-[#DCE7DD]">Dataset ready</span>
            </div>
            <p className="mt-3 font-mono text-4xl font-extrabold text-[#252C2A] dark:text-[#F5F3EC]">
              {k?.totalStudents ?? '—'}
            </p>
            <p className="mt-1 text-xs text-[#69736E] dark:text-[#BAC7BC]">student records in final_dataset.csv</p>
            {lr && (
              <p className="mt-4 border-t border-[#D9D6CB] pt-3 text-xs text-[#69736E] dark:border-[#41564E] dark:text-[#BAC7BC]">
                Logistic Regression · {(lr.cvAccuracy * 100).toFixed(1)}% cross-validation accuracy
              </p>
            )}
          </div>
        </div>
      </motion.section>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#557265] dark:text-[#A9B9A5]">Dataset risk profile</p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-[#252C2A] dark:text-[#F5F3EC]">Student cohort</h2>
          </div>
          {k && <p className="text-xs text-[#69736E] dark:text-[#BAC7BC]">Observed G3 &lt; 10: {k.atRiskPercent}%</p>}
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden border border-[#D9D6CB] bg-[#D9D6CB] dark:border-[#41564E] dark:bg-[#41564E] md:grid-cols-4">
          <Metric label="Total Students" value={k?.totalStudents} icon={Users} />
          {riskItems.map((item) => (
            <Metric
              key={item.label}
              label={item.label}
              value={item.value}
              accent={item.color}
            />
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,.85fr)]">
        <div className="border-y border-[#D9D6CB] py-5 dark:border-[#41564E]">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#557265] dark:text-[#A9B9A5]">Risk distribution</p>
          <div className="mt-5 flex h-4 overflow-hidden border border-[#D9D6CB] dark:border-[#41564E]">
            {riskItems.map((item) => (
              <div
                key={item.label}
                className="h-full"
                style={{ width: `${total ? ((item.value || 0) / total) * 100 : 0}%`, backgroundColor: item.color }}
                title={`${item.label}: ${item.value || 0}`}
              />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {riskItems.map((item) => (
              <div key={item.label}>
                <span className="mb-2 block h-1 w-8" style={{ backgroundColor: item.color }} />
                <p className="text-xs text-[#69736E] dark:text-[#BAC7BC]">{item.label}</p>
                <p className="mt-1 font-display text-2xl font-extrabold text-[#252C2A] dark:text-[#F5F3EC]">{item.value ?? '—'}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="border-y border-[#D9D6CB] py-5 dark:border-[#41564E]">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#557265] dark:text-[#A9B9A5]">Model summary</p>
          <div className="mt-5 space-y-4">
            <SummaryLine icon={BrainCircuit} label="Primary model" value="Logistic Regression" />
            <SummaryLine icon={Gauge} label="Held-out accuracy" value={lr ? `${(lr.accuracy * 100).toFixed(1)}%` : '—'} />
            <SummaryLine icon={Radar} label="Live inputs" value="14 early-warning features" />
          </div>
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value, icon: Icon, accent }) {
  return (
    <div className="bg-white px-4 py-5 dark:bg-[#1C2E28]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#69736E] dark:text-[#BAC7BC]">{label}</p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-[#252C2A] dark:text-[#F5F3EC]">{value ?? '—'}</p>
        </div>
        {Icon && <Icon className="h-5 w-5 text-[#557265] dark:text-[#A9B9A5]" />}
        {accent && <span className="mt-1 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />}
      </div>
    </div>
  );
}

function SummaryLine({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 border-b border-[#E7E3D8] pb-3 last:border-0 dark:border-[#41564E]">
      <Icon className="h-4 w-4 text-[#557265] dark:text-[#A9B9A5]" />
      <span className="flex-1 text-xs text-[#69736E] dark:text-[#BAC7BC]">{label}</span>
      <strong className="text-xs text-[#252C2A] dark:text-[#F5F3EC]">{value}</strong>
    </div>
  );
}
