import React from 'react';
import {
  GraduationCap,
  FileText,
  Presentation,
  CheckCircle2,
  ExternalLink,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { PROJECT_INFO } from '../lib/constants.js';
import { SectionHeader, Card, WorkflowMetaStrip } from '../components/UI.jsx';

const REPORT_SECTIONS = [
  { num: '1', section: 'Problem Statement & Objectives', source: 'Step 1 (Project Introduction)' },
  { num: '2', section: 'Dataset Overview, Kaggle Link & Schema', source: 'Steps 2 & 3 (Introduction & Explorer)' },
  { num: '3', section: 'Data Cleaning & Transformation Pipeline', source: 'Steps 4 & 5 (Cleaning & Transformation)' },
  { num: '4', section: 'EDA, Visualizations & ML Models', source: 'Steps 6, 8 & ML Pipeline' },
  { num: '5', section: 'Interactive Dashboard & Sanity Testing', source: 'Step 10 (Student Risk Dashboard)' },
  { num: '6', section: 'Key Insights & Limitations', source: 'Step 11 (Insights & Findings)' },
  {
    num: '7',
    section: 'Conclusion',
    source: 'Student Risk Radar identifies at-risk learners right after G1, assigns LOW/MEDIUM/HIGH levels with top 3 reasons, and empowers timely academic help.',
  },
  { num: '8', section: 'References & Citations', source: 'Listed below (Kaggle, UCI DOI, KDD papers)' },
];

const SLIDES = [
  'Title Slide — Student Risk Radar, Name & Registration No.',
  'Problem Statement — Why Late Detection Fails Students',
  'Dataset Source — UCI / Kaggle Link, Shape (395 × 33 → 395 × 24)',
  'Data Cleaning — Missing, Duplicates, Ranges & IQR Outliers',
  'Data Transformation — Target Rule, Features, Encoding & Scaling',
  'EDA Findings — Correlations, Study Habits & Group Rates',
  'Key Visualizations — Scatter, Trend Line, Box Plot & Heatmap',
  'Machine Learning Models — LR, Decision Tree, CV & Ethics Check',
  'Live Dashboard & Risk Radar Demo — Filters & Real Prediction',
  'Insights, Conclusion, Prototype Limitations & Thank You',
];

const DELIVERABLES = [
  { title: 'Original Kaggle Dataset', detail: 'student-mat.csv (UCI Machine Learning, CC BY 4.0)' },
  { title: 'Python / Colab Notebook', detail: 'Student_Risk_Radar_Project.ipynb (complete 20-cell pipeline)' },
  { title: 'Processed Final Dataset', detail: 'final_dataset.csv (395 students × 24 verified columns)' },
  { title: 'Interactive Web Dashboard', detail: 'React + Vite + Express ML platform (this application)' },
  { title: 'Final Report + Presentation', detail: 'Structured documentation & 10-slide deck outline' },
];

const REFERENCES = [
  {
    num: '1',
    text: 'Kaggle: Student Alcohol Consumption (UCI Machine Learning)',
    url: 'https://www.kaggle.com/datasets/uciml/student-alcohol-consumption',
  },
  {
    num: '2',
    text: 'P. Cortez and A. Silva (2008). Using Data Mining to Predict Secondary School Student Performance. UCI Machine Learning Repository, DOI: 10.24432/C5TG7T.',
    url: 'https://doi.org/10.24432/C5TG7T',
  },
  {
    num: '3',
    text: 'R. Caruana et al. (2015). Intelligible Models for HealthCare: Predicting Pneumonia Risk and Hospital 30-day Readmission. KDD 2015.',
    url: 'https://doi.org/10.1145/2783258.2788613',
  },
  {
    num: '4',
    text: 'M. T. Ribeiro, S. Singh, C. Guestrin (2016). "Why Should I Trust You?": Explaining the Predictions of Any Classifier. KDD 2016.',
    url: 'https://doi.org/10.1145/2939672.2939778',
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="Faculty Workflow · Step 12"
        title="About Project, Report & Presentation"
        subtitle="Official academic credentials, structured report guide, 10-slide presentation outline, final deliverables checklist, and source references."
        techniques={['Academic Documentation', 'Presentation Guide', 'Reproducible Artifacts', 'Citations']}
      />

      <WorkflowMetaStrip
        what="Compiled the complete project report structure, 10-slide presentation outline, official student details, deliverables checklist, and bibliographic references."
        why="Clear documentation makes the entire Data Science lifecycle easy to review, grade, reproduce, and demonstrate live during evaluation."
        result="All 5 official faculty deliverables and all 11 workflow stages (Steps 1–6, 8–12) are represented accurately in one web application."
      />

      {/* Project & Student Credential Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-indigo-950 p-6 text-white shadow-card lg:col-span-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-royal-500/20 blur-2xl" />
          <div className="relative z-10">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-royal-500 to-radar-purple shadow-lg">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <h2 className="font-display text-2xl font-extrabold">{PROJECT_INFO.title}</h2>
            <p className="mt-1 text-sm text-blue-200">{PROJECT_INFO.subtitle}</p>

            <dl className="mt-6 space-y-3 border-t border-white/15 pt-4 text-sm">
              <div>
                <dt className="text-slate-300">{PROJECT_INFO.groupName}</dt>
                <dd className="mt-2 space-y-1.5 text-xs">
                  {PROJECT_INFO.teamMembers.map((member) => (
                    <div key={member.regNumber} className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{member.name}</span>
                      <span className="font-mono font-bold text-blue-200">{member.regNumber}</span>
                    </div>
                  ))}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-white/10 pt-2.5">
                <dt className="text-slate-300">Class / Section</dt>
                <dd className="font-bold text-white">{PROJECT_INFO.className}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-300">Subject</dt>
                <dd className="font-bold text-emerald-300">{PROJECT_INFO.subject}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Deliverables */}
        <Card
          title="Final Deliverables Checklist (Faculty PDF)"
          subtitle="All five required artifacts prepared for evaluation"
          className="lg:col-span-7"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {DELIVERABLES.map((item, idx) => (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-xs font-bold text-navy-900">
                    {idx + 1}. {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-600">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <strong>Prototype Scope Note:</strong> The dataset originates from two Portuguese secondary schools (395 students, with 79 held-out test records). Treat these results as an academic early-warning prototype.
            </p>
          </div>
        </Card>
      </div>

      {/* Report Structure & Presentation Slides */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card
          title="Report Structure (8 Sections)"
          subtitle="Aligned directly with Step 12 of the uploaded notebook"
          action={<FileText className="h-4 w-4 text-royal-600" />}
        >
          <div className="divide-y divide-slate-100 text-xs">
            {REPORT_SECTIONS.map((r) => (
              <div key={r.num} className="flex items-start gap-3 py-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-navy-900 font-mono text-[11px] font-bold text-white">
                  {r.num}
                </span>
                <div>
                  <p className="font-bold text-navy-900">{r.section}</p>
                  <p className="mt-0.5 text-slate-500">{r.source}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Presentation Outline (10 Slides)"
          subtitle="Suggested slide flow for college project demonstration"
          action={<Presentation className="h-4 w-4 text-radar-purple" />}
        >
          <ol className="space-y-2 text-xs">
            {SLIDES.map((s, idx) => (
              <li
                key={idx}
                className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-slate-700"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-100 font-mono text-[10px] font-bold text-violet-800">
                  {idx + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      {/* References */}
      <Card
        title="References & Academic Citations"
        subtitle="Original sources cited in Student_Risk_Radar_Project.ipynb"
        action={<BookOpen className="h-4 w-4 text-royal-600" />}
      >
        <ol className="space-y-3 text-xs leading-relaxed text-slate-700">
          {REFERENCES.map((ref) => (
            <li key={ref.num} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <span className="font-mono font-bold text-royal-700">[{ref.num}]</span>
              <div>
                <p>{ref.text}</p>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-medium text-royal-600 hover:underline break-all"
                >
                  {ref.url}
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
