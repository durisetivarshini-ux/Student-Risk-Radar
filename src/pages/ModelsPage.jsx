import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  ReferenceLine,
  Cell,
} from 'recharts';
import { CheckCircle2, ShieldCheck, Info, Award, GitBranch } from 'lucide-react';
import { COLORS } from '../lib/constants.js';
import { SectionHeader, Card, KpiCard, LoadingState } from '../components/UI.jsx';
import DecisionTreeViz from '../components/DecisionTreeViz.jsx';

const tooltipStyle = {
  borderRadius: '10px',
  border: '1px solid #e2e8f0',
  fontSize: '12px',
  boxShadow: '0 6px 20px rgba(15,30,58,0.08)',
};

export default function ModelsPage({ models, loading }) {
  if (loading && !models) return <LoadingState message="Training & evaluating ML models…" />;
  if (!models) return null;

  const lr = models.models.find((m) => m.id === 'logistic_regression');
  const dt = models.models.find((m) => m.id === 'decision_tree');
  const base = models.models.find((m) => m.id === 'baseline');
  const cm = lr.confusionMatrix;

  const comparisonData = [
    {
      metric: 'Accuracy',
      'Logistic Regression': Number((lr.accuracy * 100).toFixed(1)),
      'Decision Tree': Number((dt.accuracy * 100).toFixed(1)),
      Baseline: Number((base.accuracy * 100).toFixed(1)),
    },
    {
      metric: 'Precision',
      'Logistic Regression': Number((lr.precision * 100).toFixed(1)),
      'Decision Tree': Number((dt.precision * 100).toFixed(1)),
      Baseline: Number((base.precision * 100).toFixed(1)),
    },
    {
      metric: 'Recall',
      'Logistic Regression': Number((lr.recall * 100).toFixed(1)),
      'Decision Tree': Number((dt.recall * 100).toFixed(1)),
      Baseline: Number((base.recall * 100).toFixed(1)),
    },
    {
      metric: 'F1-score',
      'Logistic Regression': Number((lr.f1 * 100).toFixed(1)),
      'Decision Tree': Number((dt.f1 * 100).toFixed(1)),
      Baseline: Number((base.f1 * 100).toFixed(1)),
    },
    {
      metric: '5-Fold CV',
      'Logistic Regression': Number((lr.cvAccuracy * 100).toFixed(1)),
      'Decision Tree': Number((dt.cvAccuracy * 100).toFixed(1)),
      Baseline: Number((base.cvAccuracy * 100).toFixed(1)),
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="Machine Learning Pipeline · Risk Radar Engine"
        title="Machine Learning Models & Evaluation"
        subtitle="Exact replication of the notebook's three classifiers trained on 14 early-warning features (strictly excluding G2 and G3), evaluated via stratified 80/20 split and 5-fold cross-validation."
        techniques={['Logistic Regression (L2)', 'Decision Tree (CART, depth 3)', 'Dummy Baseline', 'Stratified 5-Fold CV']}
      >
        <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-center text-xs text-emerald-100">
          <div className="flex items-center justify-center gap-1.5 font-bold text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            CSV Parity Verified
          </div>
          <p className="mt-0.5 font-mono text-[11px]">
            {models.csvParity.levelAgreementPercent}% level match · MAE {models.csvParity.meanAbsDiffPercent}%
          </p>
        </div>
      </SectionHeader>

      {/* Top headline model metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          label="LR Test Accuracy"
          value={lr.accuracy * 100}
          decimals={1}
          suffix="%"
          sublabel="79 unseen test students"
          icon={Award}
          accent="blue"
        />
        <KpiCard
          label="LR 5-Fold CV Acc"
          value={lr.cvAccuracy * 100}
          decimals={1}
          suffix="%"
          sublabel="Stratified across all 395"
          icon={ShieldCheck}
          accent="purple"
        />
        <KpiCard
          label="Decision Tree CV Acc"
          value={dt.cvAccuracy * 100}
          decimals={1}
          suffix="%"
          sublabel={`Test Acc: ${(dt.accuracy * 100).toFixed(1)}% (depth 3)`}
          icon={GitBranch}
          accent="green"
        />
        <KpiCard
          label="Baseline Accuracy"
          value={base.accuracy * 100}
          decimals={1}
          suffix="%"
          sublabel="Always predicts Not at risk"
          icon={Info}
          accent="slate"
        />
      </div>

      {/* Model Comparison Table + Grouped Chart */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card
          title="Model Performance Comparison"
          subtitle="Evaluated on identical stratified test split (316 train / 79 test)"
          className="xl:col-span-7"
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 14, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="metric" tick={{ fontSize: 11.5, fontWeight: 600, fill: '#334155' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`]} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Logistic Regression" fill={COLORS.royal} radius={[6, 6, 0, 0]} />
                <Bar dataKey="Decision Tree" fill={COLORS.purple} radius={[6, 6, 0, 0]} />
                <Bar dataKey="Baseline" fill="#94a3b8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Exact Evaluation Metrics Table"
          subtitle="Zero synthetic numbers — computed dynamically by the backend ML engine"
          className="xl:col-span-5"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-2.5 py-2.5">Model</th>
                  <th className="px-2 py-2.5 text-right">Acc</th>
                  <th className="px-2 py-2.5 text-right">Prec</th>
                  <th className="px-2 py-2.5 text-right">Rec</th>
                  <th className="px-2 py-2.5 text-right">F1</th>
                  <th className="px-2 py-2.5 text-right">CV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {models.models.map((m) => (
                  <tr key={m.id} className={m.id === 'logistic_regression' ? 'bg-blue-50/50' : ''}>
                    <td className="px-2.5 py-3 font-sans">
                      <p className="font-bold text-navy-900">{m.name}</p>
                      <p className="text-[10px] text-slate-500">{m.role}</p>
                    </td>
                    <td className="px-2 py-3 text-right font-bold text-navy-900">{(m.accuracy * 100).toFixed(1)}%</td>
                    <td className="px-2 py-3 text-right text-slate-700">{(m.precision * 100).toFixed(1)}%</td>
                    <td className="px-2 py-3 text-right text-slate-700">{(m.recall * 100).toFixed(1)}%</td>
                    <td className="px-2 py-3 text-right text-slate-700">{(m.f1 * 100).toFixed(1)}%</td>
                    <td className="px-2 py-3 text-right font-bold text-royal-700">{(m.cvAccuracy * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 5-Fold LR Breakdown */}
          <div className="mt-4 rounded-xl bg-slate-50 p-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Logistic Regression — 5-Fold CV Breakdown
            </p>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {lr.cvFolds.map((f) => (
                <div key={f.fold} className="rounded-lg bg-white p-2 ring-1 ring-inset ring-slate-200">
                  <p className="text-[10px] text-slate-500">Fold {f.fold}</p>
                  <p className="font-mono text-xs font-bold text-royal-700">{f.accuracy}%</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Confusion Matrix + Overfitting Analysis */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          title="Confusion Matrix — Logistic Regression (79 Test Students)"
          subtitle="Rows represent actual outcome (G3 < 10); columns represent model prediction"
          className="lg:col-span-5"
        >
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div />
            <div className="pb-1 text-[11px] font-bold uppercase text-slate-500">Pred: Safe</div>
            <div className="pb-1 text-[11px] font-bold uppercase text-slate-500">Pred: At Risk</div>

            <div className="flex items-center justify-end pr-2 text-[11px] font-bold uppercase text-slate-500">
              Actual Safe
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <p className="font-display text-3xl font-extrabold text-emerald-700">{cm.tn}</p>
              <p className="mt-1 text-[11px] font-semibold text-emerald-800">True Negative</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <p className="font-display text-3xl font-extrabold text-amber-700">{cm.fp}</p>
              <p className="mt-1 text-[11px] font-semibold text-amber-800">False Positive</p>
            </div>

            <div className="flex items-center justify-end pr-2 text-[11px] font-bold uppercase text-slate-500">
              Actual Risk
            </div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
              <p className="font-display text-3xl font-extrabold text-rose-700">{cm.fn}</p>
              <p className="mt-1 text-[11px] font-semibold text-rose-800">False Negative</p>
            </div>
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
              <p className="font-display text-3xl font-extrabold text-royal-700">{cm.tp}</p>
              <p className="mt-1 text-[11px] font-semibold text-royal-800">True Positive</p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-slate-500">
            Total test cases: <strong>{cm.tn + cm.fp + cm.fn + cm.tp}</strong> · Correctly identified: <strong>{cm.tn + cm.tp}</strong> ({(lr.accuracy * 100).toFixed(1)}%).
          </p>
        </Card>

        <Card
          title="Overfitting Check — Decision Tree Depth 1 to 8"
          subtitle="Training accuracy keeps rising, while test accuracy stops improving — justifying max_depth = 3"
          className="lg:col-span-7"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={models.overfittingCurve} margin={{ top: 14, right: 18, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="depth"
                  tick={{ fontSize: 11.5, fill: '#475569' }}
                  label={{ value: 'Tree Depth', position: 'insideBottom', offset: -2, fontSize: 11, fill: '#64748b' }}
                />
                <YAxis domain={[65, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`]} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <ReferenceLine x={3} stroke={COLORS.purple} strokeDasharray="4 4" label={{ value: 'Selected (d=3)', position: 'top', fill: COLORS.purple, fontSize: 10, fontWeight: 700 }} />
                <Line type="monotone" dataKey="trainAccuracy" name="Train Accuracy" stroke={COLORS.navy} strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="testAccuracy" name="Test Accuracy" stroke={COLORS.high} strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Logistic Regression Feature Weights */}
      <Card
        title="Logistic Regression Feature Weights (Standardized)"
        subtitle="Positive red bars push predicted risk probability UP; negative green bars push risk DOWN. Associations, not proof of causation."
      >
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={models.featureWeights}
              layout="vertical"
              margin={{ top: 8, right: 24, left: 32, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis type="category" dataKey="feature" width={104} tick={{ fontSize: 11, fontWeight: 600, fill: '#1e293b' }} />
              <ReferenceLine x={0} stroke="#0F1E3A" strokeWidth={1.5} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(val, _, props) => [
                  `${val > 0 ? '+' : ''}${val} (${props.payload.direction} risk)`,
                  props.payload.label,
                ]}
              />
              <Bar dataKey="weight" radius={[4, 4, 4, 4]}>
                {models.featureWeights.map((fw) => (
                  <Cell key={fw.feature} fill={fw.weight > 0 ? COLORS.high : COLORS.low} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Decision Tree Flowchart Visualization */}
      <Card
        title="Decision Tree Visualization (CART, max_depth = 3)"
        subtitle="Interpretable yes/no rules learned strictly from the 14 early-warning features (no G2/G3)"
      >
        <DecisionTreeViz root={models.decisionTree} />
      </Card>

      {/* Risk Level Calibration + Ethics Check */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card
          title="Risk Level Calibration (79 Unseen Test Students)"
          subtitle="Actual at-risk percentage rises steeply across LOW → MEDIUM → HIGH tiers"
        >
          <div className="space-y-3">
            {models.riskCalibration.map((row) => {
              const color =
                row.level === 'HIGH' ? COLORS.high : row.level === 'MEDIUM' ? COLORS.medium : COLORS.low;
              return (
                <div key={row.level} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-navy-900">
                      {row.level} Risk ({row.students} students)
                    </span>
                    <span className="font-mono font-extrabold" style={{ color }}>
                      {row.reallyAtRiskPct}% actually at risk
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${row.reallyAtRiskPct}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card
          title="Ethics & Fairness Check"
          subtitle="Comparing fair model (14 study features) vs adding available personal columns (school, sex, age)"
        >
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={models.ethicsComparison} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="metric" tick={{ fontSize: 11, fontWeight: 600, fill: '#334155' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 10.5, fill: '#64748b' }} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`]} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="fairModel" name="Fair Model (14 study cols)" fill={COLORS.navyMid} radius={[6, 6, 0, 0]} />
                <Bar dataKey="withPersonal" name="+ Personal (school, sex, age)" fill="#93C5FD" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{models.ethicsNote}</p>
        </Card>
      </div>
    </div>
  );
}
