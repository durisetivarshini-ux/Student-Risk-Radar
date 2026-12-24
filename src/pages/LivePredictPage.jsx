import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  HeartPulse,
  Loader2,
  Radar,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import { predictRisk } from '../lib/api.js';
import { STUDY_TIME_DESC } from '../lib/constants.js';
import BrandMark from '../components/BrandMark.jsx';

const INITIAL_INPUT = {
  G1: 10,
  failures: 0,
  absences: 4,
  studytime: 2,
  health: 4,
  famrel: 4,
  alcohol: 1.5,
  social: 3.0,
  schoolsup: false,
  famsup: true,
  paid: false,
  activities: true,
  higher: true,
  internet: true,
};

const PRESETS = [
  {
    name: 'More support needed',
    values: {
      G1: 6, failures: 2, absences: 16, studytime: 1, health: 3, famrel: 2,
      alcohol: 3.5, social: 4.5, schoolsup: false, famsup: false, paid: false,
      activities: true, higher: false, internet: true,
    },
  },
  {
    name: 'Typical profile',
    values: { ...INITIAL_INPUT },
  },
  {
    name: 'Strong early indicators',
    values: {
      G1: 16, failures: 0, absences: 1, studytime: 3, health: 4, famrel: 5,
      alcohol: 1, social: 2, schoolsup: false, famsup: true, paid: true,
      activities: false, higher: true, internet: true,
    },
  },
];

const INPUT_GROUPS = [
  {
    title: 'Academic performance',
    detail: 'Early assessment and prior progress',
    icon: BookOpen,
    fields: [
      { key: 'G1', label: 'First test marks', description: 'Grade from the first period', min: 0, max: 20, step: 1, unit: '/ 20' },
      { key: 'failures', label: 'Past class failures', description: 'Previously failed classes', min: 0, max: 3, step: 1, unit: '' },
    ],
  },
  {
    title: 'Attendance & study',
    detail: 'Engagement and weekly study habits',
    icon: Activity,
    fields: [
      { key: 'absences', label: 'Absences', description: 'Recorded school absences', min: 0, max: 93, step: 1, unit: 'days' },
      { key: 'studytime', label: 'Weekly study time', description: 'Self-reported weekly study level', min: 1, max: 4, step: 1, unit: '', hint: (form) => STUDY_TIME_DESC[form.studytime] },
    ],
  },
  {
    title: 'Wellbeing indicators',
    detail: 'Self-reported health and social context',
    icon: HeartPulse,
    fields: [
      { key: 'health', label: 'Health rating', description: 'Self-reported current health', min: 1, max: 5, step: 1, unit: '/ 5' },
      { key: 'famrel', label: 'Family relationship', description: 'Self-reported family relationship quality', min: 1, max: 5, step: 1, unit: '/ 5' },
      { key: 'alcohol', label: 'Alcohol index', description: 'Average weekday and weekend index', min: 1, max: 5, step: 0.5, unit: '/ 5' },
      { key: 'social', label: 'Social life index', description: 'Average going-out and free-time index', min: 1, max: 5, step: 0.5, unit: '/ 5' },
    ],
  },
];

const TOGGLES = [
  { key: 'famsup', label: 'Family study support', detail: 'Academic help at home' },
  { key: 'schoolsup', label: 'School study support', detail: 'Additional educational support' },
  { key: 'paid', label: 'Paid extra classes', detail: 'Additional subject tutoring' },
  { key: 'activities', label: 'Extra-curricular activities', detail: 'Clubs, sports or arts' },
  { key: 'higher', label: 'Higher education plans', detail: 'Plans to continue education' },
  { key: 'internet', label: 'Internet access', detail: 'Internet available at home' },
];

const LEVEL_STYLE = {
  LOW: { label: 'Lower estimated risk', color: '#10b981', ring: 'text-emerald-500', tint: 'from-emerald-500/15' },
  MEDIUM: { label: 'Moderate estimated risk', color: '#f59e0b', ring: 'text-amber-500', tint: 'from-amber-500/15' },
  HIGH: { label: 'Higher estimated risk', color: '#f43f5e', ring: 'text-rose-500', tint: 'from-rose-500/15' },
};

function recommendationIdeas(form) {
  const ideas = [];
  if (form.G1 < 10) ideas.push('Offer a short, focused review session on recent course material.');
  if (form.failures > 0) ideas.push('Check in on previously challenging subjects and agree on a manageable next step.');
  if (form.absences >= 10) ideas.push('Ask whether there are barriers to attendance and coordinate supportive follow-up.');
  if (form.studytime === 1) ideas.push('Help build a realistic weekly study routine with small, achievable blocks.');
  if (!form.famsup && !form.schoolsup) ideas.push('Explore whether school-based academic support would be welcome.');
  if (!ideas.length) ideas.push('Continue regular, supportive check-ins and reinforce the student’s current study habits.');
  return ideas.slice(0, 3);
}

function ProbabilityOrbit({ result, loading }) {
  const percent = Math.max(0, Math.min(100, Number(result?.riskPercent) || 0));
  const risk = LEVEL_STYLE[result?.riskLevel] || LEVEL_STYLE.LOW;
  const circumference = 2 * Math.PI * 78;

  return (
    <div className="relative mx-auto flex h-[250px] w-[250px] items-center justify-center sm:h-[280px] sm:w-[280px]">
      <div className={`pointer-events-none absolute inset-5 rounded-full bg-gradient-to-br ${risk.tint} to-transparent opacity-80 blur-2xl`} />
      <svg viewBox="0 0 220 220" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="110" cy="110" r="91" fill="none" stroke="currentColor" strokeWidth="1" className="text-slate-200/80 dark:text-white/[0.08]" />
        <circle cx="110" cy="110" r="78" fill="none" stroke="currentColor" strokeWidth="13" className="text-slate-200/80 dark:text-white/[0.09]" />
        <motion.circle
          cx="110"
          cy="110"
          r="78"
          fill="none"
          stroke={risk.color}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - percent / 100) }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          style={{ filter: `drop-shadow(0 0 7px ${risk.color}55)` }}
        />
        {[30, 60].map((threshold) => {
          const angle = (threshold / 100) * Math.PI * 2;
          const x1 = 110 + Math.cos(angle) * 86;
          const y1 = 110 + Math.sin(angle) * 86;
          const x2 = 110 + Math.cos(angle) * 96;
          const y2 = 110 + Math.sin(angle) * 96;
          return (
            <line
              key={threshold}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="2"
              className="text-slate-500 dark:text-slate-300"
            />
          );
        })}
      </svg>
      <div className="relative z-10 flex flex-col items-center text-center">
        <span className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          <span className={`h-1.5 w-1.5 rounded-full ${loading ? 'animate-pulse bg-amber-400' : 'bg-emerald-400'}`} />
          Model estimate
        </span>
        <motion.span
          key={result?.riskPercent ?? 'waiting'}
          initial={{ opacity: 0.65, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-5xl font-extrabold tracking-[-0.06em] text-slate-950 tabular-nums dark:text-white sm:text-[58px]"
        >
          {result ? `${percent.toFixed(1)}%` : '—'}
        </motion.span>
        <span className={`mt-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ${
          result?.riskLevel === 'HIGH'
            ? 'border-rose-300/60 bg-rose-50 text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-300'
            : result?.riskLevel === 'MEDIUM'
              ? 'border-amber-300/60 bg-amber-50 text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-300'
              : 'border-emerald-300/60 bg-emerald-50 text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-300'
        }`}>
          <span className={`h-1.5 w-1.5 rounded-full ${result?.riskLevel === 'HIGH' ? 'bg-rose-500' : result?.riskLevel === 'MEDIUM' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
          {result ? `${result.riskLevel} · ${risk.label}` : 'Awaiting result'}
        </span>
        <span className="mt-3 text-[10px] text-slate-500 dark:text-slate-400">Probability of G3 below 10 / 20</span>
      </div>
    </div>
  );
}

function ContributionBars({ reasons }) {
  const largest = Math.max(0.01, ...reasons.map((reason) => Math.abs(reason.contribution)));
  return (
    <div className="space-y-3">
      {reasons.map((reason, index) => {
        const raises = reason.direction === 'raises';
        const width = `${(Math.abs(reason.contribution) / largest) * 100}%`;
        return (
          <div key={reason.feature} className="grid grid-cols-[minmax(0,1fr)_76px] items-center gap-3">
            <div className="min-w-0">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <span className="mr-2 font-mono text-[10px] text-slate-400">0{index + 1}</span>
                  {reason.label}
                </span>
                <span className={`shrink-0 text-[9px] font-bold uppercase tracking-wider ${raises ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
                  {raises ? 'Raises' : 'Lowers'}
                </span>
              </div>
              <div className="relative h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.08]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  className={`h-full rounded-full ${raises ? 'bg-gradient-to-r from-rose-400 to-rose-600' : 'bg-gradient-to-r from-emerald-400 to-teal-500'}`}
                />
              </div>
            </div>
            <span className={`text-right font-mono text-xs font-bold tabular-nums ${raises ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
              {reason.contribution > 0 ? '+' : ''}{reason.contribution.toFixed(2)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function LivePredictPage() {
  const [form, setForm] = useState(INITIAL_INPUT);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAllFactors, setShowAllFactors] = useState(false);
  const requestId = useRef(0);

  const runPrediction = async (payload) => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError('');
    try {
      const response = await predictRisk(payload);
      if (currentRequest === requestId.current) setResult(response);
    } catch (predictionError) {
      if (currentRequest === requestId.current) setError(predictionError.message);
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  };

  useEffect(() => {
    runPrediction(INITIAL_INPUT);
  }, []);

  const updateField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const applyPreset = (values) => {
    const next = { ...values };
    setForm(next);
    runPrediction(next);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    runPrediction(form);
  };

  const recommendations = recommendationIdeas(form);

  return (
    <div className="space-y-6 pb-8">
      <section className="relative isolate overflow-hidden rounded-[28px] border border-indigo-200/60 bg-[#f8f9ff] text-slate-950 shadow-[0_24px_70px_-38px_rgba(46,50,118,0.45)] dark:border-indigo-300/15 dark:bg-[#0b1428] dark:text-white">
        <div className="pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.22]" style={{ backgroundImage: 'linear-gradient(rgba(99,102,241,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,.08) 1px, transparent 1px)', backgroundSize: '32px 32px', maskImage: 'linear-gradient(110deg, black, transparent 78%)' }} />
        <div className="pointer-events-none absolute -right-24 -top-36 h-[380px] w-[480px] rounded-full bg-indigo-300/30 blur-[110px] dark:bg-indigo-500/15" />
        <div className="pointer-events-none absolute -bottom-40 right-[24%] h-[300px] w-[420px] rounded-full bg-cyan-200/35 blur-[110px] dark:bg-cyan-500/10" />
        <div className="relative grid gap-7 p-6 sm:p-8 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-end xl:p-10">
          <div className="max-w-3xl">
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <BrandMark size={36} />
              <span className="font-display text-sm font-extrabold tracking-tight">Student Risk Radar</span>
              <span className="hidden h-4 w-px bg-slate-300 dark:bg-white/20 sm:block" />
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/75 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-indigo-800 dark:border-indigo-300/20 dark:bg-white/[0.05] dark:text-indigo-200">
                <Sparkles className="h-3 w-3" />
                Academic Intelligence System
              </span>
            </div>
            <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-indigo-700 dark:text-cyan-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Live intelligence · early indicators
            </p>
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-[-0.04em] sm:text-4xl lg:text-[46px]">
              Live Risk Prediction
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Explore how early academic, attendance and wellbeing indicators shape a model estimate. Every result is computed by the trained Logistic Regression model.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/70 px-2.5 py-1.5 text-[10px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200">
                {result && !error
                  ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  : <Loader2 className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-amber-600 dark:text-amber-300' : 'text-rose-600 dark:text-rose-300'}`} />}
                {loading ? 'Connecting to model' : result && !error ? 'Model connected' : error ? 'Model unavailable' : 'Connecting to model'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/70 px-2.5 py-1.5 text-[10px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200">
                <Activity className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" /> 14 trained features
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/70 px-2.5 py-1.5 text-[10px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200">
                <CircleDot className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-300" /> Probability, not certainty
              </span>
            </div>
          </div>

          <div className="xl:min-w-[310px]">
            <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Explore sample inputs</p>
            <div className="flex flex-wrap gap-2 xl:max-w-[340px]">
              {PRESETS.map((preset, index) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => applyPreset(preset.values)}
                  className={`rounded-xl border px-3 py-2 text-left text-[10px] font-bold transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                    index === 0
                      ? 'border-rose-200 bg-rose-50/80 text-rose-800 hover:border-rose-300 dark:border-rose-300/15 dark:bg-rose-500/[0.08] dark:text-rose-200'
                      : index === 1
                        ? 'border-indigo-200 bg-indigo-50/80 text-indigo-800 hover:border-indigo-300 dark:border-indigo-300/15 dark:bg-indigo-500/[0.08] dark:text-indigo-200'
                        : 'border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:border-emerald-300 dark:border-emerald-300/15 dark:bg-emerald-500/[0.08] dark:text-emerald-200'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.18fr)_minmax(390px,0.82fr)]">
        <form onSubmit={handleSubmit} className="order-2 space-y-5 xl:order-1">
          <section className="overflow-hidden rounded-[24px] border border-slate-200/90 bg-white/90 shadow-[0_16px_42px_-30px_rgba(15,30,58,.38)] backdrop-blur-xl dark:border-white/[0.09] dark:bg-[#101a2d]/95">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-white/[0.08] sm:px-6">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-indigo-700 dark:text-indigo-300">Input studio · 01</p>
                <h2 className="mt-1 font-display text-base font-extrabold tracking-tight text-slate-950 dark:text-white">Build an early-indicator profile</h2>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Adjust values, then run the live model.</p>
              </div>
              <button
                type="button"
                onClick={() => applyPreset(INITIAL_INPUT)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
              >
                <RotateCcw className="h-3 w-3" /> Reset defaults
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/[0.07]">
              {INPUT_GROUPS.map((group, groupIndex) => {
                const GroupIcon = group.icon;
                return (
                  <section key={group.title} className="px-5 py-5 sm:px-6">
                    <div className="mb-4 flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-700 dark:border-indigo-300/15 dark:bg-indigo-500/[0.09] dark:text-indigo-300">
                        <GroupIcon className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="text-xs font-bold text-slate-900 dark:text-white">{group.title}</h3>
                        <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">{group.detail}</p>
                      </div>
                      <span className="ml-auto font-mono text-[9px] font-bold tracking-widest text-slate-400">0{groupIndex + 1}</span>
                    </div>
                    <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                      {group.fields.map((field) => (
                        <div key={field.key} className="group/range min-w-0">
                          <div className="mb-2 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <label htmlFor={`input-${field.key}`} className="text-[11px] font-bold text-slate-800 dark:text-slate-100">{field.label}</label>
                              <p className="mt-0.5 text-[9px] leading-4 text-slate-500 dark:text-slate-400">{field.description}</p>
                            </div>
                            <span className="shrink-0 rounded-lg border border-indigo-100 bg-indigo-50/80 px-2 py-1 font-mono text-[10px] font-bold tabular-nums text-indigo-800 dark:border-indigo-300/15 dark:bg-indigo-500/[0.09] dark:text-indigo-200">
                              {form[field.key]} {field.unit}
                            </span>
                          </div>
                          <input
                            id={`input-${field.key}`}
                            type="range"
                            className="radar-slider w-full"
                            min={field.min}
                            max={field.max}
                            step={field.step}
                            value={form[field.key]}
                            onChange={(event) => updateField(field.key, Number(event.target.value))}
                            aria-valuetext={`${form[field.key]} ${field.unit}`}
                          />
                          <div className="mt-1 flex justify-between text-[9px] font-medium text-slate-400">
                            <span>{field.min}</span>
                            {field.hint && <span className="px-1 text-center font-semibold text-indigo-600 dark:text-indigo-300">{field.hint(form)}</span>}
                            <span>{field.max}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </section>

          <section className="overflow-hidden rounded-[24px] border border-slate-200/90 bg-white/90 shadow-[0_16px_42px_-30px_rgba(15,30,58,.38)] backdrop-blur-xl dark:border-white/[0.09] dark:bg-[#101a2d]/95">
            <div className="flex items-center gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-white/[0.08] sm:px-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-100 bg-cyan-50 text-cyan-800 dark:border-cyan-300/15 dark:bg-cyan-500/[0.09] dark:text-cyan-300">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-cyan-800 dark:text-cyan-300">Context indicators · 02</p>
                <h2 className="mt-0.5 font-display text-sm font-extrabold text-slate-950 dark:text-white">Support & environment</h2>
              </div>
              <span className="ml-auto rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[9px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">6 model inputs</span>
            </div>
            <div className="grid gap-2 p-4 sm:grid-cols-2 sm:p-5">
              {TOGGLES.map((item) => {
                const active = Boolean(form[item.key]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="switch"
                    aria-checked={active}
                    onClick={() => updateField(item.key, !active)}
                    className={`flex min-h-[62px] items-center justify-between gap-3 rounded-xl border p-3 text-left transition duration-200 hover:-translate-y-0.5 ${
                      active
                        ? 'border-indigo-200 bg-indigo-50/70 dark:border-indigo-300/20 dark:bg-indigo-500/[0.08]'
                        : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-white/[0.08] dark:bg-white/[0.025] dark:hover:border-white/20'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block text-[10px] font-bold text-slate-800 dark:text-slate-100">{item.label}</span>
                      <span className="mt-0.5 block text-[9px] text-slate-500 dark:text-slate-400">{item.detail}</span>
                    </span>
                    <span className={`relative h-[22px] w-10 shrink-0 rounded-full transition-colors ${active ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                      <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${active ? 'translate-x-[21px]' : 'translate-x-[3px]'}`} />
                    </span>
                  </button>
                );
              })}
            </div>
            {error && (
              <div role="alert" className="mx-4 mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:border-rose-300/20 dark:bg-rose-500/[0.08] dark:text-rose-200 sm:mx-5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
              </div>
            )}
            <div className="border-t border-slate-200/80 p-4 dark:border-white/[0.08] sm:px-5">
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 px-5 py-3.5 text-xs font-extrabold tracking-wide text-white shadow-lg shadow-indigo-950/15 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-950/20 disabled:cursor-wait disabled:opacity-70"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Radar className="h-4 w-4" />}
                {loading ? 'Running the trained model…' : 'Run live prediction'}
                {!loading && <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />}
              </button>
              <p className="mt-2 text-center text-[9px] text-slate-500 dark:text-slate-400">Inputs are sent to the authenticated backend for scoring; no browser-side prediction logic.</p>
            </div>
          </section>
        </form>

        <div className="order-1 space-y-5 xl:sticky xl:top-20 xl:order-2">
          <section className="relative isolate overflow-hidden rounded-[26px] border border-indigo-200/70 bg-white shadow-[0_24px_65px_-34px_rgba(24,35,81,.45)] dark:border-indigo-300/15 dark:bg-[#101a2d]">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-indigo-50/90 to-transparent dark:from-indigo-500/[0.08]" />
            <div className="relative flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-white/[0.08]">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-indigo-700 dark:text-indigo-300">Risk intelligence · output</p>
                <h2 className="mt-1 font-display text-sm font-extrabold text-slate-950 dark:text-white">Live model estimate</h2>
              </div>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-bold ${loading ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-300/20 dark:bg-amber-500/10 dark:text-amber-200' : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-300/20 dark:bg-emerald-500/10 dark:text-emerald-200'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${loading ? 'animate-pulse bg-amber-500' : 'bg-emerald-500'}`} />
                {loading ? 'Calculating' : result ? 'Model ready' : 'Connecting'}
              </span>
            </div>
            <div className="px-4 pb-4 pt-3 sm:px-6">
              <ProbabilityOrbit result={result} loading={loading} />
              <div className="mt-2 grid grid-cols-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/80 dark:border-white/[0.08] dark:bg-white/[0.025]">
                {[
                  { title: 'LOW', range: '< 30%', color: 'text-emerald-700 dark:text-emerald-300' },
                  { title: 'MEDIUM', range: '30–59.9%', color: 'text-amber-700 dark:text-amber-300' },
                  { title: 'HIGH', range: '≥ 60%', color: 'text-rose-700 dark:text-rose-300' },
                ].map((item, index) => (
                  <div key={item.title} className={`px-2 py-2 text-center ${index ? 'border-l border-slate-200 dark:border-white/[0.08]' : ''}`}>
                    <p className={`text-[8px] font-extrabold tracking-[0.14em] ${item.color}`}>{item.title}</p>
                    <p className="mt-0.5 text-[9px] font-medium text-slate-500 dark:text-slate-400">{item.range}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-[24px] border border-slate-200/90 bg-white/95 shadow-[0_16px_42px_-30px_rgba(15,30,58,.38)] dark:border-white/[0.09] dark:bg-[#101a2d]/95">
            <div className="border-b border-slate-200/80 px-5 py-4 dark:border-white/[0.08]">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-300" />
                <h2 className="font-display text-sm font-extrabold text-slate-950 dark:text-white">Understanding this prediction</h2>
              </div>
              <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">A plain-language reading of the current model output</p>
            </div>
            <div className="space-y-4 p-5">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.025]">
                  <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">Estimated probability</p>
                  <p className="mt-1 font-display text-xl font-extrabold text-slate-950 dark:text-white">{result ? `${result.riskPercent.toFixed(1)}%` : '—'}</p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.025]">
                  <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">Scoring model</p>
                  <p className="mt-1 text-[11px] font-extrabold text-slate-900 dark:text-slate-100">Logistic Regression</p>
                </div>
              </div>
              <p className="text-xs leading-6 text-slate-700 dark:text-slate-300">
                {result?.explanation || (loading ? 'The model is evaluating the selected early indicators…' : 'A model explanation will appear here when a prediction is available.')}
              </p>
              {result?.topReasons?.length > 0 && (
                <div className="border-t border-slate-100 pt-4 dark:border-white/[0.07]">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Leading model contributions</h3>
                    <span className="text-[9px] text-slate-400">Signed impact</span>
                  </div>
                  <ContributionBars reasons={result.topReasons} />
                </div>
              )}

              <div className="rounded-xl border border-cyan-200/80 bg-cyan-50/65 p-3.5 dark:border-cyan-300/15 dark:bg-cyan-500/[0.05]">
                <div className="mb-2 flex items-center gap-2">
                  <HeartPulse className="h-3.5 w-3.5 text-cyan-800 dark:text-cyan-300" />
                  <h3 className="text-[10px] font-extrabold text-cyan-950 dark:text-cyan-100">Support ideas to consider</h3>
                </div>
                <ul className="space-y-1.5">
                  {recommendations.map((idea) => (
                    <li key={idea} className="flex gap-2 text-[10px] leading-4 text-cyan-950/85 dark:text-cyan-50/80">
                      <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-cyan-600 dark:bg-cyan-300" />
                      {idea}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[9px] font-medium text-cyan-900/65 dark:text-cyan-100/60">Ideas are based on the entered indicators, not generated as model outcomes.</p>
              </div>
            </div>
          </section>

          {result && (
            <section className="overflow-hidden rounded-[24px] border border-slate-200/90 bg-white/95 shadow-[0_16px_42px_-30px_rgba(15,30,58,.38)] dark:border-white/[0.09] dark:bg-[#101a2d]/95">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-white/[0.08]">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-violet-700 dark:text-violet-300">Explainability · 14 features</p>
                  <h2 className="mt-1 font-display text-sm font-extrabold text-slate-950 dark:text-white">Feature contribution details</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllFactors((visible) => !visible)}
                  aria-expanded={showAllFactors}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-[9px] font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-indigo-300/30 dark:hover:text-indigo-200"
                >
                  {showAllFactors ? 'Hide details' : 'All 14'} <ChevronDown className={`h-3 w-3 transition-transform ${showAllFactors ? 'rotate-180' : ''}`} />
                </button>
              </div>
              {showAllFactors && (
                <div className="max-h-72 overflow-auto">
                  <table className="w-full min-w-[390px] text-left text-[10px]">
                    <thead className="sticky top-0 bg-slate-50 text-[8px] font-bold uppercase tracking-wider text-slate-500 dark:bg-[#172338] dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-2.5">Feature</th>
                        <th className="px-2 py-2.5 text-right">Input</th>
                        <th className="px-2 py-2.5 text-right">z-score</th>
                        <th className="px-4 py-2.5 text-right">Contribution</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {result.allContributions.map((contribution) => (
                        <tr key={contribution.feature} className="text-slate-700 dark:text-slate-300">
                          <td className="px-4 py-2 font-semibold">{contribution.label}</td>
                          <td className="px-2 py-2 text-right font-mono">{contribution.rawValue}</td>
                          <td className="px-2 py-2 text-right font-mono">{contribution.zScore}</td>
                          <td className={`px-4 py-2 text-right font-mono font-bold ${contribution.contribution > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
                            {contribution.contribution > 0 ? '+' : ''}{contribution.contribution.toFixed(3)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          <div className="rounded-2xl border border-amber-200/90 bg-amber-50/80 px-4 py-3 text-[10px] leading-5 text-amber-950 dark:border-amber-300/15 dark:bg-amber-500/[0.06] dark:text-amber-100/85">
            <p className="font-extrabold">Decision-support only</p>
            <p className="mt-0.5">This probabilistic estimate is not a certainty, diagnosis, or label of a student’s ability. Use it only to inform thoughtful, human-led academic support.</p>
          </div>
          <p className="flex items-center justify-center gap-1.5 text-[9px] font-medium text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
            {result ? 'Computed by the backend model using the project’s scaled 14-feature input.' : 'Waiting for the backend model connection.'}
          </p>
        </div>
      </div>
    </div>
  );
}
