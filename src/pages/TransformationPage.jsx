import React from 'react';
import {
  ArrowRight,
  GitBranch,
  Binary,
  Scale,
  Ban,
  Scissors,
  CheckCircle2,
} from 'lucide-react';
import { SectionHeader, Card, WorkflowMetaStrip, LoadingState } from '../components/UI.jsx';

export default function TransformationPage({ summary, loading }) {
  if (loading && !summary) return <LoadingState />;
  const t = summary?.transformationSummary;
  const split = t?.split;

  const trainPct = split ? Math.round((split.trainStudents / split.totalStudents) * 100) : 80;
  const testPct = 100 - trainPct;

  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="Faculty Workflow · Step 5"
        title="Data Transformation & Feature Pipeline"
        subtitle="Target label construction, composite feature engineering, categorical binary encoding, leakage-free feature selection, standardization, and stratified splitting."
        techniques={['Feature Engineering', 'One-Hot Encoding', 'StandardScaler', 'Stratified 80/20 Split']}
      />

      <WorkflowMetaStrip
        what="Created the binary target (at_risk = G3 < 10), engineered two composite habit indices (alcohol & social), binary-encoded 6 yes/no features, standardized numeric scales, and split 80/20."
        why="Machine learning models require numeric inputs on comparable scales and must never peek at future grades (G2, G3) or test-set statistics during scaling."
        result="Clean 14-feature early-warning matrix split into 316 training students and 79 stratified test students with fit-on-train StandardScaler parameters."
      />

      {/* Pipeline Flow Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card
          title="1. Target Variable Creation"
          subtitle="Binary classification label for academic risk"
        >
          <div className="rounded-xl bg-navy-950 p-4 font-mono text-sm text-white">
            <span className="text-blue-300">df</span>[<span className="text-emerald-300">"at_risk"</span>] = (
            <span className="text-blue-300">df</span>[<span className="text-emerald-300">"G3"</span>] &lt;{' '}
            <span className="text-amber-300">10</span>).astype(<span className="text-violet-300">int</span>)
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            In the Portuguese 0–20 grading scale, 10/20 is the minimum passing mark. Students scoring below 10 are labeled <strong className="text-rose-600">1 (At Risk)</strong>; scores of 10–20 are labeled <strong className="text-emerald-600">0 (Not at Risk)</strong>.
          </p>
        </Card>

        <Card
          title="2. Composite Feature Engineering"
          subtitle="Combining related survey ratings into cleaner indices"
        >
          <div className="space-y-3">
            {(t?.engineeredFeatures || []).map((ef) => (
              <div key={ef.name} className="rounded-xl border border-violet-100 bg-violet-50/60 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-violet-900">
                    <GitBranch className="h-3.5 w-3.5 text-violet-600" />
                    {ef.name}
                  </span>
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-royal-700 ring-1 ring-inset ring-violet-200">
                    {ef.formula}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{ef.description}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Encoding + Leakage Exclusions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          title="3. Categorical Binary Encoding (pd.get_dummies)"
          subtitle="Converting yes/no text flags into model-ready 1/0 columns"
          className="lg:col-span-7"
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(t?.encodedBinaryFeatures || []).map((enc) => (
              <div
                key={enc.encoded}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <Binary className="h-3.5 w-3.5 text-royal-600" />
                  <span className="font-mono text-slate-600">{enc.raw}</span>
                  <ArrowRight className="h-3 w-3 text-slate-400" />
                  <span className="font-mono font-bold text-navy-900">{enc.encoded}</span>
                </div>
                <span className="text-[10px] font-semibold text-slate-500">{enc.mapping}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="4. Excluded Columns (Leakage & Fairness)"
          subtitle="Strictly withheld from the 14-feature early-warning model"
          className="lg:col-span-5"
        >
          <div className="space-y-2.5">
            {(t?.excludedForPrediction || []).map((ex) => (
              <div
                key={ex.column}
                className="flex items-start gap-2.5 rounded-xl border border-rose-100 bg-rose-50/60 p-3 text-xs"
              >
                <Ban className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <p className="font-mono font-bold text-rose-900">{ex.column}</p>
                  <p className="mt-0.5 text-slate-700">{ex.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Stratified Train/Test Split */}
      <Card
        title="5. Stratified Train / Test Split (80% / 20%)"
        subtitle="Preserves exact at-risk class proportions across both training and unseen testing sets (random_state = 42)"
      >
        <div className="space-y-4">
          <div className="flex h-12 w-full overflow-hidden rounded-xl shadow-inner">
            <div
              className="flex items-center justify-center bg-gradient-to-r from-navy-900 to-royal-600 text-xs font-bold text-white"
              style={{ width: `${trainPct}%` }}
            >
              Training Set: {split?.trainStudents ?? 316} Students ({trainPct}%)
            </div>
            <div
              className="flex items-center justify-center bg-gradient-to-r from-violet-600 to-purple-500 text-xs font-bold text-white"
              style={{ width: `${testPct}%` }}
            >
              Test: {split?.testStudents ?? 79} ({testPct}%)
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
              <Scissors className="h-4 w-4 text-royal-600" />
              <div>
                <p className="font-bold text-navy-900">Stratified Split</p>
                <p className="text-slate-500">Maintains ~32.9% at-risk share in both sets</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3">
              <Scale className="h-4 w-4 text-violet-600" />
              <div>
                <p className="font-bold text-navy-900">No Scaler Leakage</p>
                <p className="text-slate-500">StandardScaler fit strictly on training fold</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50 p-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <div>
                <p className="font-bold text-emerald-900">14 Early Features</p>
                <p className="text-emerald-700">Zero G2 or G3 leakage allowed</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Standardization Parameters Table */}
      <Card
        title="6. Exact StandardScaler Parameters (Fit on Training Set)"
        subtitle="Formula: z = (x − μ) / σ. Exact same μ and σ are applied inside Live Risk Prediction."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Feature Name</th>
                <th className="px-3 py-2.5">Description</th>
                <th className="px-3 py-2.5 text-right">Train Mean (μ)</th>
                <th className="px-3 py-2.5 text-right">Train Std (σ)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(t?.scalerParams || []).map((sp) => (
                <tr key={sp.feature} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-mono font-bold text-navy-900">{sp.feature}</td>
                  <td className="px-3 py-2.5 text-slate-600">{sp.label}</td>
                  <td className="px-3 py-2.5 text-right font-mono font-semibold text-royal-700">
                    {sp.mean.toFixed(3)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-slate-700">
                    {sp.std.toFixed(3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
