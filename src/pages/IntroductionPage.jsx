import React from 'react';
import {
  Target,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Database,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { SectionHeader, Card, WorkflowMetaStrip, LoadingState } from '../components/UI.jsx';

export default function IntroductionPage({ summary, loading }) {
  if (loading && !summary) return <LoadingState />;
  const meta = summary?.sourceMeta;

  const objectives = [
    'Find students who may be at academic risk using first-test marks (G1) and early study-habit indicators.',
    'Build, evaluate, and compare Logistic Regression, Decision Tree (depth 3), and a Dummy Classifier baseline.',
    'Assign every student an interpretable traffic-light risk level: LOW (<30%), MEDIUM (30%–59.9%), or HIGH (≥60%).',
    'Surface the top three contributing factors pushing each prediction up or down for actionable teacher support.',
    'Exclude personal attributes from the prediction model and verify fairness through an ethics benchmark.',
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="Faculty Workflow · Steps 1 & 2"
        title="Project Introduction & Dataset Collection"
        subtitle="Problem formulation, objectives, and official Kaggle dataset provenance."
        techniques={['Problem Framing', 'Kaggle Source Verification', 'UCI Repository', 'Early Warning Design']}
      />

      {/* Step 1: Select Problem */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-bold text-white">Step 1</span>
          <h2 className="font-display text-xl font-bold text-navy-900">Select Problem</h2>
        </div>

        <WorkflowMetaStrip
          what="Defined a real-world educational analytics problem: detecting at-risk students early after the first test rather than after final exam failure."
          why="Traditional reporting flags struggling students only when final grades arrive, leaving little time for mentoring, remedial sessions, or study support."
          result="Established 5 measurable objectives and a clear binary target rule: At Risk = 1 if final grade G3 < 10 (out of 20), else 0."
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card
            title="Problem Statement"
            subtitle="Why Student Risk Radar is needed"
            className="lg:col-span-7"
          >
            <div className="space-y-3 text-sm leading-relaxed text-slate-700">
              <p>
                In many schools and colleges, academically struggling students are identified only after they fail final examinations — when it is often too late to intervene effectively.
              </p>
              <p>
                Early indicators such as <strong>first-test marks (G1)</strong>, <strong>past class failures</strong>, <strong>attendance/absences</strong>, and <strong>study habits</strong> are already recorded by institutions, yet rarely translated into timely, explainable early warnings.
              </p>
              <p>
                <strong>Student Risk Radar</strong> converts those existing early records into an actionable warning system — producing a calibrated <strong className="text-navy-900">LOW / MEDIUM / HIGH</strong> risk level and the <strong className="text-navy-900">top 3 contributing reasons</strong> right after the first test, so educators can offer targeted help while time still remains.
              </p>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">Strict Early-Warning Leakage Rule</p>
                <p className="mt-0.5">
                  Second-test marks (<code>G2</code>) and final grades (<code>G3</code>) occur later in the term and are <strong>strictly excluded</strong> as prediction model inputs.
                </p>
              </div>
            </div>
          </Card>

          <Card
            title="Project Objectives"
            subtitle="Five core deliverables aligned with the notebook"
            className="lg:col-span-5"
          >
            <ol className="space-y-3">
              {objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-royal-50 text-xs font-bold text-royal-700 ring-1 ring-inset ring-royal-200">
                    {idx + 1}
                  </span>
                  <span className="leading-snug">{obj}</span>
                </li>
              ))}
            </ol>

            <div className="mt-5 rounded-xl bg-navy-950 p-3.5 text-xs text-white">
              <div className="flex items-center gap-2 font-bold text-blue-200">
                <Target className="h-4 w-4" />
                Target Definition
              </div>
              <p className="mt-1 font-mono text-[13px]">
                at_risk = 1 if G3 &lt; 10 else 0
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Step 2: Collect Dataset from Kaggle */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-bold text-white">Step 2</span>
          <h2 className="font-display text-xl font-bold text-navy-900">Collect Dataset from Kaggle</h2>
        </div>

        <WorkflowMetaStrip
          what="Sourced the real UCI Student Performance Mathematics dataset (student-mat.csv) via Kaggle and verified its rows, columns, and licensing."
          why="Real institutional school records provide authentic relationships between early grades, absences, study habits, and final outcomes — zero synthetic data."
          result="Raw dataset verified at 395 students × 33 columns; processed cleanly into final_dataset.csv (395 students × 24 columns)."
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card
            title="Official Dataset Source & Citation"
            subtitle="Recorded directly from Student_Risk_Radar_Project.ipynb"
            className="lg:col-span-8"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="w-44 py-3 pr-4 font-semibold text-slate-600">Dataset Name</td>
                    <td className="py-3 font-medium text-navy-900">{meta?.datasetName || 'Student Alcohol Consumption (student performance data)'}</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">Owner on Kaggle</td>
                    <td className="py-3 text-slate-800">{meta?.owner || 'UCI Machine Learning'}</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">Kaggle URL</td>
                    <td className="py-3">
                      <a
                        href={meta?.kaggleLink || 'https://www.kaggle.com/datasets/uciml/student-alcohol-consumption'}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-royal-600 hover:underline break-all"
                      >
                        {meta?.kaggleLink || 'https://www.kaggle.com/datasets/uciml/student-alcohol-consumption'}
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">Raw Source File</td>
                    <td className="py-3 font-mono text-xs text-slate-800">{meta?.rawFile || 'student-mat.csv (Mathematics course students)'}</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">Original Authors</td>
                    <td className="py-3 text-slate-800">{meta?.originalAuthors || 'P. Cortez and A. Silva (2008), UCI Machine Learning Repository, CC BY 4.0'}</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">UCI DOI</td>
                    <td className="py-3 font-mono text-xs text-slate-700">{meta?.doi || '10.24432/C5TG7T'}</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-600">Why Chosen</td>
                    <td className="py-3 text-slate-700">
                      Authentic school data combining first-test scores, final grades, failures, attendance, and study habits — ideal for early risk warning without personal bias.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>

          <Card
            title="Raw → Final File Metrics"
            subtitle="Verified schema transition"
            className="lg:col-span-4"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-200 text-slate-700">
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Raw Kaggle File</p>
                  <p className="font-display text-lg font-extrabold text-navy-900">395 × 33</p>
                  <p className="text-[11px] text-slate-500">student-mat.csv</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-royal-600 text-white">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-royal-700">Final Processed Dataset</p>
                  <p className="font-display text-lg font-extrabold text-navy-900">
                    {meta ? `${meta.finalShape.rows} × ${meta.finalShape.cols}` : '395 × 24'}
                  </p>
                  <p className="text-[11px] text-slate-600">final_dataset.csv (verified live)</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">Schools Covered</p>
                  <p className="font-display text-lg font-extrabold text-navy-900">
                    GP: {summary?.schools?.GP ?? 349} · MS: {summary?.schools?.MS ?? 46}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Female: {summary?.sexDist?.F ?? 208} · Male: {summary?.sexDist?.M ?? 187}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium pt-1">
                <CheckCircle2 className="h-4 w-4" />
                Zero synthetic or random records injected.
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
