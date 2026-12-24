import React from 'react';
import {
  Lightbulb,
  AlertTriangle,
  Info,
  TrendingUp,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { SectionHeader, Card, WorkflowMetaStrip, LoadingState } from '../components/UI.jsx';

export default function InsightsPage({ insightsData, loading }) {
  if (loading && !insightsData) return <LoadingState message="Extracting data-driven insights…" />;
  const insights = insightsData?.insights || [];

  const sevStyle = {
    high: { bg: 'bg-rose-50', border: 'border-rose-200', badge: 'bg-rose-100 text-rose-700', icon: AlertTriangle, iconColor: 'text-rose-600' },
    medium: { bg: 'bg-amber-50', border: 'border-amber-200', badge: 'bg-amber-100 text-amber-800', icon: ShieldAlert, iconColor: 'text-amber-600' },
    success: { bg: 'bg-emerald-50', border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2, iconColor: 'text-emerald-600' },
    info: { bg: 'bg-blue-50', border: 'border-blue-200', badge: 'bg-blue-100 text-royal-700', icon: TrendingUp, iconColor: 'text-royal-600' },
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="Faculty Workflow · Step 11"
        title="Insights, Patterns & Findings"
        subtitle="Plain-English conclusions calculated dynamically from the 395 real student records and trained machine learning evaluation — distinguishing statistical association from causation."
        techniques={['Statistical Synthesis', 'Group Extremes', 'Model Interpretation', 'Causal Caution']}
      />

      <WorkflowMetaStrip
        what="Synthesized 8 concrete findings covering G1–G3 correlation, past failures, study-time groups, widening grade gaps, risk stratification, ML lift, and G3 = 0 absence caveats."
        why="Raw metrics and charts only deliver value when translated into clear, honest recommendations educators can act upon immediately."
        result="Clear early-intervention priority: monitor G1 marks and past failures first, targeting HIGH-risk students (≥60%) right after Test 1."
      />

      {/* Correlation vs Causation Prominent Caution */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-950 shadow-sm">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div>
          <p className="font-bold">Important Analytical Disclaimer — Correlation ≠ Causation</p>
          <p className="mt-0.5">
            Every correlation and Logistic Regression weight shown below describes an <strong>observed statistical association</strong> in this historical dataset of two Portuguese schools. It does <strong>not</strong> prove that changing a single variable causes a student to pass or fail.
          </p>
        </div>
      </div>

      {/* Insight Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {insights.map((ins, idx) => {
          const st = sevStyle[ins.severity] || sevStyle.info;
          const Icon = st.icon;
          return (
            <div
              key={ins.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${st.bg} ${st.iconColor}`}>
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Insight #{idx + 1} · {ins.category}
                    </span>
                    <h3 className="font-display text-sm font-bold text-navy-900">{ins.title}</h3>
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] font-bold ${st.badge}`}>
                  {ins.metric}
                </span>
              </div>

              <p className="mt-3 flex-1 text-xs leading-relaxed text-slate-700">{ins.body}</p>

              <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                <strong className="text-slate-700">Note:</strong> {ins.caution}
              </div>
            </div>
          );
        })}
      </div>

      {/* Actionable Implications for Educators */}
      <Card
        title="Practical Implications for Educators & Advisors"
        subtitle="Translating Student Risk Radar findings into early classroom intervention"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
          <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-4">
            <div className="mb-1.5 flex items-center gap-1.5 font-bold text-rose-800">
              <Lightbulb className="h-4 w-4" />
              HIGH Risk (≥ 60%) — Act Immediately
            </div>
            <p className="leading-relaxed text-slate-700">
              Schedule one-on-one mentoring right after G1, review foundational gaps, and verify whether absences or external barriers are affecting exam attendance.
            </p>
          </div>
          <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
            <div className="mb-1.5 flex items-center gap-1.5 font-bold text-amber-800">
              <Lightbulb className="h-4 w-4" />
              MEDIUM Risk (30–59.9%) — Monitor Closely
            </div>
            <p className="leading-relaxed text-slate-700">
              Offer structured peer-study sessions and check-ins before G2 to prevent borderline students from sliding into the failing zone.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
            <div className="mb-1.5 flex items-center gap-1.5 font-bold text-emerald-800">
              <Lightbulb className="h-4 w-4" />
              LOW Risk (&lt; 30%) — Standard Support
            </div>
            <p className="leading-relaxed text-slate-700">
              Continue normal feedback loops while re-evaluating if sudden attendance drops or study disruptions appear mid-term.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
