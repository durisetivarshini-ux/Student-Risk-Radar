import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  LayoutDashboard,
  GitBranch,
  Database,
  SearchCheck,
  BrainCircuit,
  Radar,
  ShieldCheck,
  Sparkles,
  Users,
  AlertTriangle,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { FACULTY_WORKFLOW, PROJECT_INFO } from '../lib/constants.js';
import { KpiCard, Card } from '../components/UI.jsx';

export default function OverviewPage({ dashboard, models, onNavigate }) {
  const k = dashboard?.kpis;
  const lr = models?.models?.find((m) => m.id === 'logistic_regression');

  const pillars = [
    {
      num: '01',
      title: 'Understand Student Data',
      desc: 'Inspect real student records, validate data quality, and document schema integrity.',
      icon: Database,
      accent: 'from-blue-500 to-cyan-500',
    },
    {
      num: '02',
      title: 'Analyse Academic Patterns',
      desc: 'Uncover relationships between G1 marks, past failures, absences, study time, and final grades.',
      icon: SearchCheck,
      accent: 'from-indigo-500 to-royal-600',
    },
    {
      num: '03',
      title: 'Predict Academic Risk',
      desc: 'Score risk early using Logistic Regression & Decision Tree without leaking future G2/G3 marks.',
      icon: BrainCircuit,
      accent: 'from-violet-500 to-purple-600',
    },
    {
      num: '04',
      title: 'Support Students Early',
      desc: 'Highlight HIGH / MEDIUM / LOW risk tiers and top 3 factors so teachers intervene before exams.',
      icon: ShieldCheck,
      accent: 'from-emerald-500 to-teal-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Premium Hero Section */}
      <motion.section
        initial={{ y: 14 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.38 }}
        className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-white to-blue-50 p-7 text-navy-900 shadow-glass transition-colors dark:border-white/10 dark:from-[#071128] dark:via-[#0e2048] dark:to-[#1d144f] dark:text-white md:p-11"
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-royal-500/10 blur-[90px] animate-pulse-glow dark:bg-royal-500/25" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-radar-purple/10 blur-[90px] animate-pulse-glow dark:bg-radar-purple/25" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.09]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(147,197,253,0.9) 1px, transparent 0)',
            backgroundSize: '26px 26px',
          }}
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-blue-800 backdrop-blur-md dark:border-white/20 dark:bg-white/10 dark:text-blue-100">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {PROJECT_INFO.title} · Foundation of Data Science
            </div>

            <h1 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl xl:text-5xl">
              STUDENT RISK RADAR
              <span className="mt-2 block bg-gradient-to-r from-blue-700 via-sky-600 to-violet-700 bg-clip-text text-xl font-bold text-transparent dark:from-blue-300 dark:via-sky-200 dark:to-violet-300 sm:text-2xl xl:text-3xl">
                See the Risk Early. Make Every Student Count.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 md:text-[15px]">
              An intelligent data-driven early warning system that analyses student academic performance and study-related patterns to identify students who may need additional academic support.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate('dashboard')}
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-royal-500 to-indigo-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-royal-900/50 transition hover:scale-[1.02] hover:brightness-110"
              >
                <LayoutDashboard className="h-4 w-4" />
                Explore Dashboard
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={() => onNavigate('workflow')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 backdrop-blur-sm transition hover:bg-slate-50 dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
              >
                <GitBranch className="h-4 w-4 text-royal-600 dark:text-blue-300" />
                View Project Workflow
              </button>
              <button
                onClick={() => onNavigate('predict')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200 dark:hover:bg-emerald-500/25"
              >
                <Radar className="h-4 w-4" />
                Live Predictor
              </button>
            </div>
          </div>

          {/* Animated Dashboard Preview Card */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="animate-float-slow rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-card backdrop-blur-xl dark:border-white/15 dark:bg-white/[0.08] dark:shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="font-mono text-[10px] font-semibold text-blue-700 dark:text-blue-200">
                  Live Analytics Preview
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200 dark:bg-navy-950/60 dark:ring-white/10">
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">LOW</p>
                  <p className="mt-0.5 font-display text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {k?.lowRiskStudents ?? '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200 dark:bg-navy-950/60 dark:ring-white/10">
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">MEDIUM</p>
                  <p className="mt-0.5 font-display text-xl font-extrabold text-amber-600 dark:text-amber-400">
                    {k?.mediumRiskStudents ?? '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200 dark:bg-navy-950/60 dark:ring-white/10">
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">HIGH</p>
                  <p className="mt-0.5 font-display text-xl font-extrabold text-rose-600 dark:text-rose-400">
                    {k?.highRiskStudents ?? '—'}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-slate-50 p-3.5 ring-1 ring-slate-200 dark:bg-navy-950/55 dark:ring-white/10">
                <div className="mb-2 flex items-center justify-between text-[11px]">
                  <span className="text-slate-700 dark:text-slate-300">Logistic Regression 5-Fold CV</span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                    {lr ? `${(lr.cvAccuracy * 100).toFixed(1)}%` : '—'}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: lr ? `${(lr.cvAccuracy * 100).toFixed(1)}%` : '0%' }}
                    transition={{ duration: 0.9, delay: 0.3 }}
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-blue-400 to-violet-400"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-400">
                  <span>CSV Risk Parity: {models?.csvParity ? `${models.csvParity.levelAgreementPercent}%` : '—'}</span>
                  <span>MAE: {models?.csvParity ? `${models.csvParity.meanAbsDiffPercent}%` : '—'}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* 4-Step Value Pillars */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {pillars.map((p, idx) => {
          const Icon = p.icon;
          return (
            <motion.div
              key={p.num}
              initial={{ y: 12 }}
              animate={{ y: 0 }}
              transition={{ delay: 0.06 * idx }}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${p.accent} text-white shadow-md`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-2xl font-extrabold text-slate-300 dark:text-slate-600">
                  {p.num}
                </span>
              </div>
              <h3 className="mt-4 font-display text-sm font-bold text-navy-900">{p.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{p.desc}</p>
            </motion.div>
          );
        })}
      </section>

      {/* Headline Live Metrics */}
      {k && (
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard label="Total Students" value={k.totalStudents} sublabel="Real final_dataset.csv" icon={Users} accent="navy" />
          <KpiCard label="At-Risk Share" value={k.atRiskPercent} decimals={1} suffix="%" sublabel={`${k.atRiskStudents} students (G3 < 10)`} icon={AlertTriangle} accent="amber" />
          <KpiCard label="High-Risk Flagged" value={k.highRiskStudents} sublabel="Risk score ≥ 60%" icon={ShieldAlert} accent="red" />
          <KpiCard label="Average Final G3" value={k.avgG3} decimals={1} suffix=" / 20" sublabel={`Avg G1: ${k.avgG1.toFixed(1)} · Absences: ${k.avgAbsences.toFixed(1)}`} icon={TrendingUp} accent="purple" />
        </section>
      )}

      {/* Compact Official Workflow Strip */}
      <Card
        title="Official Faculty Workflow (Steps 1–6, 8–12)"
        subtitle="Click any stage to explore it interactively. Original PDF numbering skips Step 7."
        action={
          <button
            onClick={() => onNavigate('workflow')}
            className="inline-flex items-center gap-1 rounded-lg bg-royal-50 px-3 py-1.5 text-xs font-bold text-royal-700 transition hover:bg-royal-100"
          >
            Full Timeline <ArrowRight className="h-3.5 w-3.5" />
          </button>
        }
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {FACULTY_WORKFLOW.map((item) => (
            <button
              key={item.step}
              onClick={() => onNavigate(item.page)}
              className="group rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-left transition hover:border-royal-300 hover:bg-blue-50/60"
            >
              <span className="inline-block rounded bg-navy-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white transition group-hover:bg-royal-600">
                Step {item.step}
              </span>
              <p className="mt-2 text-xs font-bold leading-snug text-navy-900">{item.title}</p>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
