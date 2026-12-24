import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { Award, Target, Repeat, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { COLORS } from '../lib/constants.js';
import { SectionHeader, Card, KpiCard, LoadingState } from '../components/UI.jsx';

const tooltipStyle = {
  borderRadius: '10px',
  border: '1px solid #e2e8f0',
  fontSize: '12px',
  boxShadow: '0 6px 20px rgba(15,30,58,0.10)',
};

export default function ModelEvaluationPage({ models, loading }) {
  if (loading && !models) return <LoadingState message="Loading model evaluation diagnostics…" />;
  if (!models) return null;

  const lr = models.models.find((m) => m.id === 'logistic_regression');
  const dt = models.models.find((m) => m.id === 'decision_tree');
  const base = models.models.find((m) => m.id === 'baseline');
  const cm = lr.confusionMatrix;

  const foldData = lr.cvFolds.map((f, i) => ({
    fold: `Fold ${f.fold}`,
    'Logistic Regression': f.accuracy,
    'Decision Tree': dt.cvFolds[i]?.accuracy ?? 0,
    Baseline: base.cvFolds[i]?.accuracy ?? 0,
  }));

  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="FDS Syllabus · Module VI (Model Evaluation)"
        title="Model Evaluation & Diagnostics"
        subtitle="Rigorous validation using stratified train/test splitting (316 / 79), confusion matrix, 5-fold cross-validation, overfitting vs underfitting depth curve, and risk calibration."
        techniques={['Accuracy / Precision / Recall / F1', 'Confusion Matrix', '5-Fold Stratified CV', 'Overfitting Check']}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          label="LR Accuracy (Test)"
          value={lr.accuracy * 100}
          decimals={1}
          suffix="%"
          sublabel="79 unseen students"
          icon={Award}
          accent="blue"
        />
        <KpiCard
          label="LR Recall (Sensitivity)"
          value={lr.recall * 100}
          decimals={1}
          suffix="%"
          sublabel="At-risk students caught"
          icon={Target}
          accent="purple"
        />
        <KpiCard
          label="LR 5-Fold CV Mean"
          value={lr.cvAccuracy * 100}
          decimals={1}
          suffix="%"
          sublabel="Across all 395 students"
          icon={Repeat}
          accent="green"
        />
        <KpiCard
          label="CSV Risk Parity"
          value={models.csvParity.levelAgreementPercent}
          decimals={1}
          suffix="%"
          sublabel={`MAE: ${models.csvParity.meanAbsDiffPercent}%`}
          icon={CheckCircle2}
          accent="navy"
        />
      </div>

      {/* Confusion Matrix + Risk Calibration */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          title="Confusion Matrix — Logistic Regression (79 Test Students)"
          subtitle="True vs Predicted classification outcomes"
          className="lg:col-span-6"
        >
          <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
            <div />
            <div className="pb-1 text-[11px] font-bold uppercase text-slate-500">Pred: Safe (0)</div>
            <div className="pb-1 text-[11px] font-bold uppercase text-slate-500">Pred: At Risk (1)</div>

            <div className="flex items-center justify-end pr-2 text-[11px] font-bold uppercase text-slate-500">
              Actual Safe (0)
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <p className="font-display text-3xl font-extrabold text-emerald-700">{cm.tn}</p>
              <p className="mt-1 text-[11px] font-semibold text-emerald-800">True Negative (TN)</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <p className="font-display text-3xl font-extrabold text-amber-700">{cm.fp}</p>
              <p className="mt-1 text-[11px] font-semibold text-amber-800">False Positive (FP)</p>
            </div>

            <div className="flex items-center justify-end pr-2 text-[11px] font-bold uppercase text-slate-500">
              Actual Risk (1)
            </div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
              <p className="font-display text-3xl font-extrabold text-rose-700">{cm.fn}</p>
              <p className="mt-1 text-[11px] font-semibold text-rose-800">False Negative (FN)</p>
            </div>
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
              <p className="font-display text-3xl font-extrabold text-royal-700">{cm.tp}</p>
              <p className="mt-1 text-[11px] font-semibold text-royal-800">True Positive (TP)</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg bg-slate-50 px-3 py-2">
              <span className="font-bold text-navy-900">Precision =</span>{' '}
              <span className="font-mono text-slate-600">TP / (TP + FP) = {(lr.precision * 100).toFixed(1)}%</span>
            </div>
            <div className="rounded-lg bg-slate-50 px-3 py-2">
              <span className="font-bold text-navy-900">F1-score =</span>{' '}
              <span className="font-mono text-slate-600">2PR / (P + R) = {(lr.f1 * 100).toFixed(1)}%</span>
            </div>
          </div>
        </Card>

        <Card
          title="Risk Level Calibration (79 Unseen Students)"
          subtitle="Actual at-risk rate strictly rises from LOW → MEDIUM → HIGH"
          className="lg:col-span-6"
        >
          <div className="space-y-4">
            {models.riskCalibration.map((row) => {
              const color =
                row.level === 'HIGH' ? COLORS.high : row.level === 'MEDIUM' ? COLORS.medium : COLORS.low;
              return (
                <div key={row.level} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-navy-900">
                      {row.level} Risk Tier ({row.students} students)
                    </span>
                    <span className="font-mono text-sm font-extrabold" style={{ color }}>
                      {row.reallyAtRiskPct}% actually at risk
                    </span>
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${row.reallyAtRiskPct}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              In education, <strong>False Negatives</strong> (missing a struggling student) carry higher cost than False Positives — which is why Risk Radar flags both MEDIUM and HIGH tiers early.
            </span>
          </div>
        </Card>
      </div>

      {/* 5-Fold Cross-Validation Comparison */}
      <Card
        title="5-Fold Stratified Cross-Validation Accuracy by Fold"
        subtitle="Consistent out-of-fold stability across all five partitions of the 395-student dataset"
      >
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={foldData} margin={{ top: 12, right: 16, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="fold" tick={{ fontSize: 11.5, fontWeight: 600, fill: '#334155' }} />
              <YAxis domain={[50, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`]} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Logistic Regression" fill={COLORS.royal} radius={[6, 6, 0, 0]} />
              <Bar dataKey="Decision Tree" fill={COLORS.purple} radius={[6, 6, 0, 0]} />
              <Bar dataKey="Baseline" fill="#94a3b8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Overfitting Analysis */}
      <Card
        title="Overfitting vs Underfitting Curve (Decision Tree Depth 1–8)"
        subtitle="As depth grows past 3, training accuracy climbs toward 100% while unseen test accuracy destabilizes — confirming depth 3 generalizes best."
      >
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={models.overfittingCurve} margin={{ top: 14, right: 18, left: -12, bottom: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="depth"
                tick={{ fontSize: 11.5, fill: '#475569' }}
                label={{ value: 'Decision Tree Max Depth', position: 'insideBottom', offset: -2, fontSize: 11, fill: '#64748b' }}
              />
              <YAxis domain={[65, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`]} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <ReferenceLine
                x={3}
                stroke={COLORS.purple}
                strokeDasharray="5 4"
                label={{ value: 'Optimal Depth = 3', position: 'top', fill: COLORS.purple, fontSize: 10.5, fontWeight: 700 }}
              />
              <Line type="monotone" dataKey="trainAccuracy" name="Training Accuracy" stroke={COLORS.navy} strokeWidth={2.5} dot={{ r: 4.5 }} />
              <Line type="monotone" dataKey="testAccuracy" name="Testing Accuracy" stroke={COLORS.high} strokeWidth={2.5} dot={{ r: 4.5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
