import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { LEVEL_META } from '../lib/constants.js';

/**
 * Smooth animated numeric counter for KPI cards.
 */
export function AnimatedCounter({ value, decimals = 0, suffix = '', prefix = '', duration = 550 }) {
  const [display, setDisplay] = useState(Number(value) || 0);

  useEffect(() => {
    const target = Number(value) || 0;
    const start = display;
    if (start === target) return undefined;

    let rafId;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(start + (target - start) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString();
  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Standard risk level pill badge (LOW / MEDIUM / HIGH).
 */
export function RiskBadge({ level, size = 'sm' }) {
  const meta = LEVEL_META[level] || LEVEL_META.LOW;
  const sizing = size === 'lg' ? 'px-3.5 py-1.5 text-sm font-bold' : 'px-2.5 py-0.5 text-xs font-semibold';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${meta.bg} ${meta.text} ${meta.border} ${sizing}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

/**
 * Consistent workflow stage header banner.
 */
export function SectionHeader({ stepLabel, title, subtitle, techniques = [], children }) {
  return (
    <div className="relative mb-6 flex flex-col gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-blue-50 via-white to-violet-50 p-6 text-navy-900 shadow-card dark:border-white/10 dark:from-navy-950 dark:via-navy-900 dark:to-indigo-950 dark:text-white md:flex-row md:items-center md:justify-between">
      <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-royal-500/10 blur-3xl dark:bg-royal-500/20" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-28 w-48 rounded-full bg-radar-purple/10 blur-3xl dark:bg-radar-purple/20" />
      <div className="relative z-10 max-w-3xl">
        {stepLabel && (
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-0.5 text-xs font-semibold tracking-wide text-blue-800 backdrop-blur-sm dark:border-white/20 dark:bg-white/10 dark:text-blue-100">
            {stepLabel}
          </div>
        )}
        <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-slate-600 dark:text-blue-100/85 md:text-base">{subtitle}</p>}
        {techniques.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {techniques.map((tech) => (
              <span
                key={tech}
                className="rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-white/10 dark:text-blue-100 dark:ring-white/15"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>
      {children && <div className="relative z-10 shrink-0">{children}</div>}
    </div>
  );
}

/**
 * Elevated SaaS Card.
 */
export function Card({ title, subtitle, action, className = '', children, bodyClass = 'p-5' }) {
  return (
    <motion.div
      initial={{ y: 12 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-card transition-shadow duration-200 hover:shadow-card-hover dark:border-white/[0.09] dark:bg-[#101b2d] ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div>
            {title && <h3 className="font-display text-sm font-bold text-navy-900 dark:text-slate-100 md:text-[15px]">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={bodyClass}>{children}</div>
    </motion.div>
  );
}

/**
 * Premium KPI metric card with icon badge and animated counter.
 */
export function KpiCard({
  label,
  value,
  decimals = 0,
  suffix = '',
  sublabel,
  icon: Icon,
  accent = 'blue',
  delay = 0,
}) {
  const accentStyles = {
    navy: { bg: 'bg-navy-900/5', text: 'text-navy-900', bar: 'from-navy-800 to-royal-600' },
    blue: { bg: 'bg-blue-50', text: 'text-royal-600', bar: 'from-royal-500 to-indigo-600' },
    purple: { bg: 'bg-violet-50', text: 'text-radar-purple', bar: 'from-violet-500 to-purple-600' },
    green: { bg: 'bg-emerald-50', text: 'text-emerald-600', bar: 'from-emerald-500 to-teal-500' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', bar: 'from-amber-400 to-orange-500' },
    red: { bg: 'bg-rose-50', text: 'text-rose-600', bar: 'from-rose-500 to-red-600' },
    slate: { bg: 'bg-slate-100', text: 'text-slate-700', bar: 'from-slate-500 to-slate-700' },
  };
  const s = accentStyles[accent] || accentStyles.blue;

  return (
    <motion.div
      initial={{ y: 12 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.28, delay }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover dark:border-white/[0.09] dark:bg-[#101b2d]"
    >
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${s.bar} opacity-80`} />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-navy-900 dark:text-white">
            <AnimatedCounter value={value} decimals={decimals} suffix={suffix} />
          </p>
          {sublabel && <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">{sublabel}</p>}
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.bg} ${s.text} transition-transform duration-200 group-hover:scale-105`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </motion.div>
  );
}

/**
 * Workflow Metadata Strip (What / Why / Techniques).
 */
export function WorkflowMetaStrip({ what, why, result }) {
  return (
    <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
      <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-royal-700">What Was Performed</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-700">{what}</p>
      </div>
      <div className="rounded-xl border border-violet-100 bg-violet-50/60 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-violet-700">Why It Matters</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-700">{why}</p>
      </div>
      <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Actual Result</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-700">{result}</p>
      </div>
    </div>
  );
}

export function LoadingState({ message = 'Loading real dataset & analytics...' }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-10 text-center shadow-card">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <div className="absolute inset-0 animate-ping rounded-full bg-royal-400/25" />
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-royal-600 to-radar-purple text-white shadow-lg">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      </div>
      <p className="text-sm font-semibold text-navy-900">{message}</p>
      <p className="text-xs text-slate-500">Computing live statistics from final_dataset.csv</p>
    </div>
  );
}

export function ErrorBanner({ error, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
        <AlertCircle className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm font-bold text-rose-900">Unable to load data</p>
        <p className="mt-1 text-xs text-rose-700">{error}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Request
        </button>
      )}
    </div>
  );
}
