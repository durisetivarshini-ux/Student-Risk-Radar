import React, { useMemo } from 'react';
import {
  ArrowRight,
  Users,
  AlertTriangle,
  CheckCircle2,
  Percent,
  ShieldAlert,
  Gauge,
  ShieldCheck,
  BookOpen,
  Award,
  CalendarX,
  Filter,
  RotateCcw,
  Eye,
  Check,
  XCircle,
  BrainCircuit,
  Radar,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_FILTERS } from '../lib/constants.js';
import {
  KpiCard,
  Card,
  RiskBadge,
  LoadingState,
  ErrorBanner,
} from '../components/UI.jsx';
import {
  RiskLevelDonutChart,
  FailuresBarChart,
  G1VsG3ScatterChart,
  MarksTrendLineChart,
  AbsencesBoxPlotCard,
  StudyTimeBarChart,
  GradeHistogramChart,
  HeatmapCard,
  StatusPieChart,
} from '../components/DashboardCharts.jsx';

export default function DashboardPage({
  dashboard,
  models,
  insightsData,
  loading,
  error,
  filters,
  onChangeFilters,
  onRetry,
  onSelectStudent,
  onNavigate,
}) {
  const logisticModel = models?.models?.find((model) => model.id === 'logistic_regression');
  const modelComparisons = models?.models || [];
  const datasetInsights = (insightsData?.insights || []).slice(0, 3);
  const riskMix = dashboard
    ? [
        { label: 'Low risk', count: dashboard.kpis.lowRiskStudents, color: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-300' },
        { label: 'Medium risk', count: dashboard.kpis.mediumRiskStudents, color: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-300' },
        { label: 'High risk', count: dashboard.kpis.highRiskStudents, color: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-300' },
      ]
    : [];
  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filters.school !== 'All') c += 1;
    if (filters.sex !== 'All') c += 1;
    if (filters.risk_level !== 'All') c += 1;
    if (filters.failures !== 'All') c += 1;
    if (filters.studytime !== 'All') c += 1;
    if (filters.g1_min > 0 || filters.g1_max < 20) c += 1;
    return c;
  }, [filters]);

  const updateFilter = (key, val) => {
    const next = { ...filters, [key]: val };
    if (key === 'g1_min' && Number(val) > next.g1_max) next.g1_max = Number(val);
    if (key === 'g1_max' && Number(val) < next.g1_min) next.g1_min = Number(val);
    onChangeFilters(next);
  };

  const resetFilters = () => onChangeFilters({ ...DEFAULT_FILTERS });

  return (
    <div className="space-y-6">
      <section className="relative isolate overflow-hidden rounded-[28px] border border-indigo-200/60 bg-[#f7f8ff] p-6 shadow-[0_24px_70px_-38px_rgba(46,50,118,0.4)] dark:border-indigo-300/15 dark:bg-[#0b1428] md:p-8">
        <div className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.16]" style={{ backgroundImage: 'linear-gradient(rgba(99,102,241,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,.08) 1px, transparent 1px)', backgroundSize: '34px 34px', maskImage: 'linear-gradient(110deg, black, transparent 85%)' }} />
        <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-96 rounded-full bg-indigo-300/30 blur-[100px] dark:bg-indigo-500/15" />
        <div className="pointer-events-none absolute -bottom-40 right-[32%] h-72 w-80 rounded-full bg-cyan-200/25 blur-[100px] dark:bg-cyan-400/10" />
        <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/70 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-indigo-800 dark:border-indigo-300/15 dark:bg-white/[0.05] dark:text-indigo-200">
              <Sparkles className="h-3 w-3" />
              Academic Intelligence System · Faculty Workflow 10
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-[-0.04em] text-slate-950 dark:text-white md:text-4xl">
              Student performance
              <span className="mt-1 block bg-gradient-to-r from-indigo-700 via-blue-600 to-cyan-600 bg-clip-text text-transparent dark:from-indigo-300 dark:via-blue-300 dark:to-cyan-200">
                in context, not in isolation.
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Explore the cohort through its early indicators, compare academic patterns and use risk estimates as a starting point for supportive review.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                `${dashboard?.totalUnfiltered ?? '—'} student records`,
                '14 early-warning features',
                'Live cohort filters',
              ].map((label) => (
                <span key={label} className="rounded-lg border border-slate-200/80 bg-white/70 px-2.5 py-1.5 text-[9px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200">
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4 lg:justify-end">
            <div className="rounded-2xl border border-white/80 bg-white/75 px-4 py-3 shadow-lg shadow-indigo-950/[0.04] backdrop-blur dark:border-white/10 dark:bg-white/[0.05]">
              <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-indigo-700 dark:text-indigo-300">Active cohort</p>
              <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                {dashboard?.kpis?.totalStudents ?? '—'}
                <span className="ml-1 text-xs font-semibold text-slate-500 dark:text-slate-400">/ {dashboard?.totalUnfiltered ?? '—'}</span>
              </p>
              {dashboard?.lastUpdated && (
                <p className="mt-1 text-[9px] text-slate-500 dark:text-slate-400">
                  Refreshed {new Date(dashboard.lastUpdated).toLocaleTimeString()}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.('predict')}
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-700 to-violet-600 px-4 py-3 text-[10px] font-extrabold text-white shadow-lg shadow-indigo-950/15 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Radar className="h-4 w-4" /> Run live prediction
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>

      {/* Interactive 6-Control Filter / Slicer Bar */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card dark:border-white/[0.09] dark:bg-[#101b2d] md:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-royal-50 text-royal-600">
              <Filter className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-navy-900 dark:text-white">
                Interactive Filters (Slicers)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Every selection immediately updates KPIs, charts & table
              </p>
            </div>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-royal-600 px-2 py-0.5 text-[10px] font-bold text-white">
                {activeFilterCount} active
              </span>
            )}
          </div>

          <button
            onClick={resetFilters}
            disabled={activeFilterCount === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All Filters
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {/* School */}
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">School</span>
            <select
              value={filters.school}
              onChange={(e) => updateFilter('school', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900 outline-none transition focus:border-royal-500 focus:bg-white focus:ring-2 focus:ring-royal-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-100 dark:focus:bg-[#0d182f] dark:focus:ring-royal-500/25"
            >
              <option value="All">All Schools</option>
              <option value="GP">GP (Gabriel Pereira)</option>
              <option value="MS">MS (Mousinho)</option>
            </select>
          </label>

          {/* Sex */}
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">Sex</span>
            <select
              value={filters.sex}
              onChange={(e) => updateFilter('sex', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900 outline-none transition focus:border-royal-500 focus:bg-white focus:ring-2 focus:ring-royal-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-100 dark:focus:bg-[#0d182f] dark:focus:ring-royal-500/25"
            >
              <option value="All">All</option>
              <option value="F">Female (F)</option>
              <option value="M">Male (M)</option>
            </select>
          </label>

          {/* Risk Level */}
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">Risk Level</span>
            <select
              value={filters.risk_level}
              onChange={(e) => updateFilter('risk_level', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900 outline-none transition focus:border-royal-500 focus:bg-white focus:ring-2 focus:ring-royal-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-100 dark:focus:bg-[#0d182f] dark:focus:ring-royal-500/25"
            >
              <option value="All">All Levels</option>
              <option value="LOW">LOW (&lt;30%)</option>
              <option value="MEDIUM">MEDIUM (30–59.9%)</option>
              <option value="HIGH">HIGH (≥60%)</option>
            </select>
          </label>

          {/* Past Failures */}
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">Past Failures</span>
            <select
              value={filters.failures}
              onChange={(e) => updateFilter('failures', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900 outline-none transition focus:border-royal-500 focus:bg-white focus:ring-2 focus:ring-royal-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-100 dark:focus:bg-[#0d182f] dark:focus:ring-royal-500/25"
            >
              <option value="All">All Failures</option>
              <option value="0">0 Failures</option>
              <option value="1">1 Failure</option>
              <option value="2">2 Failures</option>
              <option value="3">3 Failures</option>
            </select>
          </label>

          {/* Study Time */}
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">Study Time</span>
            <select
              value={filters.studytime}
              onChange={(e) => updateFilter('studytime', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900 outline-none transition focus:border-royal-500 focus:bg-white focus:ring-2 focus:ring-royal-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-100 dark:focus:bg-[#0d182f] dark:focus:ring-royal-500/25"
            >
              <option value="All">All Levels</option>
              <option value="1">1 (&lt;2 hrs/wk)</option>
              <option value="2">2 (2–5 hrs/wk)</option>
              <option value="3">3 (5–10 hrs/wk)</option>
              <option value="4">4 (&gt;10 hrs/wk)</option>
            </select>
          </label>

          {/* G1 Marks Range */}
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span>G1 Marks Range</span>
              <span className="font-mono font-bold text-royal-700 dark:text-blue-300">
                {filters.g1_min}–{filters.g1_max}
              </span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-white/10 dark:bg-white/[0.04]">
              <input
                type="number"
                min={0}
                max={20}
                value={filters.g1_min}
                onChange={(e) => updateFilter('g1_min', Math.max(0, Math.min(20, Number(e.target.value) || 0)))}
                className="w-11 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-center font-mono text-xs font-bold text-navy-900 outline-none focus:border-royal-500 dark:border-white/10 dark:bg-[#0d182f] dark:text-slate-100"
                aria-label="Minimum G1 marks"
              />
              <span className="text-xs text-slate-400">to</span>
              <input
                type="number"
                min={0}
                max={20}
                value={filters.g1_max}
                onChange={(e) => updateFilter('g1_max', Math.max(0, Math.min(20, Number(e.target.value) || 0)))}
                className="w-11 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-center font-mono text-xs font-bold text-navy-900 outline-none focus:border-royal-500 dark:border-white/10 dark:bg-[#0d182f] dark:text-slate-100"
                aria-label="Maximum G1 marks"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Loading / Error */}
      {error && <ErrorBanner error={error} onRetry={onRetry} />}
      {loading && !dashboard && <LoadingState message="Calculating filtered dashboard analytics…" />}

      {/* Empty Filter State */}
      {dashboard?.isEmpty && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-card dark:border-white/15 dark:bg-[#101b2d]">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Users className="h-7 w-7" />
          </div>
          <h3 className="font-display text-lg font-bold text-navy-900 dark:text-white">
            No students match these filters
          </h3>
          <p className="max-w-md text-xs text-slate-500 dark:text-slate-400">
            Your current combination of slicers returned 0 student records. Reset filters to view all {dashboard.totalUnfiltered} students.
          </p>
          <button
            onClick={resetFilters}
            className="mt-1 inline-flex items-center gap-2 rounded-xl bg-royal-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-royal-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All Filters
          </button>
        </div>
      )}

      {/* Full Dashboard Content */}
      {dashboard && !dashboard.isEmpty && (
        <div className={`space-y-6 transition-opacity duration-200 ${loading ? 'opacity-65' : 'opacity-100'}`}>
          {/* 10 Dynamic KPI Cards (5 x 2 grid on desktop) */}
          <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
            <KpiCard
              label="Total Students"
              value={dashboard.kpis.totalStudents}
              sublabel={`of ${dashboard.totalUnfiltered} records`}
              icon={Users}
              accent="navy"
            />
            <KpiCard
              label="At-Risk Students"
              value={dashboard.kpis.atRiskStudents}
              sublabel="Final grade G3 < 10"
              icon={AlertTriangle}
              accent="red"
            />
            <KpiCard
              label="Not-at-Risk"
              value={dashboard.kpis.notAtRiskStudents}
              sublabel="Final grade G3 ≥ 10"
              icon={CheckCircle2}
              accent="green"
            />
            <KpiCard
              label="At-Risk Percentage"
              value={dashboard.kpis.atRiskPercent}
              decimals={1}
              suffix="%"
              sublabel="Share of filtered cohort"
              icon={Percent}
              accent="amber"
            />
            <KpiCard
              label="High-Risk Students"
              value={dashboard.kpis.highRiskStudents}
              sublabel="Risk prob ≥ 60%"
              icon={ShieldAlert}
              accent="red"
            />
            <KpiCard
              label="Medium-Risk"
              value={dashboard.kpis.mediumRiskStudents}
              sublabel="Risk prob 30%–59.9%"
              icon={Gauge}
              accent="amber"
            />
            <KpiCard
              label="Low-Risk Students"
              value={dashboard.kpis.lowRiskStudents}
              sublabel="Risk prob < 30%"
              icon={ShieldCheck}
              accent="green"
            />
            <KpiCard
              label="Avg First Test (G1)"
              value={dashboard.kpis.avgG1}
              decimals={1}
              suffix=" /20"
              sublabel="Early warning mark"
              icon={BookOpen}
              accent="blue"
            />
            <KpiCard
              label="Avg Final Marks (G3)"
              value={dashboard.kpis.avgG3}
              decimals={1}
              suffix=" /20"
              sublabel={`Avg G2: ${dashboard.kpis.avgG2.toFixed(1)}`}
              icon={Award}
              accent="purple"
            />
            <KpiCard
              label="Average Absences"
              value={dashboard.kpis.avgAbsences}
              decimals={1}
              sublabel="Days recorded"
              icon={CalendarX}
              accent="slate"
            />
          </section>

          <section className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-white/10 dark:bg-[#101b2d]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-royal-700 dark:text-blue-300">
                    Live cohort
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-navy-900 dark:text-white">
                    Risk distribution
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {dashboard.kpis.totalStudents.toLocaleString()} filtered student records
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-royal-700 dark:bg-blue-500/15 dark:text-blue-300">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
              <div
                className="mt-5 flex h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"
                role="img"
                aria-label={riskMix.map(({ label, count }) => `${label}: ${count}`).join(', ')}
              >
                {riskMix.map(({ label, count, color }) => (
                  <div
                    key={label}
                    className={`${color} transition-[width] duration-500`}
                    style={{
                      width: dashboard.kpis.totalStudents
                        ? `${(count / dashboard.kpis.totalStudents) * 100}%`
                        : '0%',
                    }}
                  />
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {riskMix.map(({ label, count, color, text }) => (
                  <div key={label} className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${color}`} />
                      <span className="truncate text-[10px] font-semibold text-slate-600 dark:text-slate-300">{label}</span>
                    </div>
                    <p className={`mt-1 pl-3.5 font-display text-lg font-extrabold tabular-nums ${text}`}>{count.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-5 shadow-card dark:border-indigo-300/15 dark:from-[#111d35] dark:via-[#121c31] dark:to-[#1b1c3b]">
              <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl" />
              <div className="relative">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-700 dark:text-indigo-300">Model comparison</p>
                    <h3 className="mt-1 font-display text-base font-bold text-navy-900 dark:text-white">Validation performance</h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Actual stratified 5-fold cross-validation scores</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                    <BrainCircuit className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-5 space-y-4">
                  {modelComparisons.map((model) => (
                    <div key={model.id}>
                      <div className="mb-1.5 flex items-center justify-between gap-3">
                        <span className="truncate text-[10px] font-bold text-slate-700 dark:text-slate-200">{model.name}</span>
                        <span className={`font-mono text-xs font-extrabold tabular-nums ${model.id === 'logistic_regression' ? 'text-indigo-800 dark:text-indigo-200' : 'text-slate-700 dark:text-slate-300'}`}>
                          {(model.cvAccuracy * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                        <div
                          className={`h-full rounded-full transition-[width] duration-700 ${model.id === 'logistic_regression' ? 'bg-gradient-to-r from-indigo-600 to-cyan-500' : model.id === 'decision_tree' ? 'bg-violet-500/80' : 'bg-slate-400 dark:bg-slate-500'}`}
                          style={{ width: `${Math.max(0, Math.min(100, model.cvAccuracy * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {!modelComparisons.length && <p className="text-xs text-slate-500 dark:text-slate-400">Loading model validation results…</p>}
                </div>
                {logisticModel && (
                  <p className="mt-4 flex items-center gap-1.5 text-[9px] font-semibold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Primary scoring model · {logisticModel.name}
                  </p>
                )}
              </div>
            </div>
          </section>

          {datasetInsights.length > 0 && (
            <section className="overflow-hidden rounded-[24px] border border-slate-200/90 bg-white/90 shadow-card dark:border-white/[0.09] dark:bg-[#101b2d]">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-white/[0.08]">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-indigo-700 dark:text-indigo-300">From the complete dataset · {insightsData.generatedFrom?.students ?? '—'} records</p>
                  <h2 className="mt-1 font-display text-base font-extrabold text-slate-950 dark:text-white">Signals worth a closer look</h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate?.('insights')}
                  className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-bold text-indigo-700 transition hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-400/10"
                >
                  All insights <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
              <div className="grid divide-y divide-slate-100 dark:divide-white/[0.07] md:grid-cols-3 md:divide-x md:divide-y-0">
                {datasetInsights.map((insight) => (
                  <article key={insight.id} className="p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-indigo-700 dark:text-indigo-300">{insight.category}</span>
                      <span className="font-mono text-[9px] font-bold text-slate-500 dark:text-slate-400">{insight.metric}</span>
                    </div>
                    <h3 className="mt-2 text-xs font-extrabold leading-5 text-slate-900 dark:text-slate-100">{insight.title}</h3>
                    <p className="mt-1.5 line-clamp-3 text-[10px] leading-5 text-slate-600 dark:text-slate-400">{insight.body}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* All 9 Interactive Charts */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <RiskLevelDonutChart data={dashboard.charts.riskLevelDonut} />
            <FailuresBarChart data={dashboard.charts.failuresBar} />
            <StatusPieChart data={dashboard.charts.statusPie} />
          </section>

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <G1VsG3ScatterChart
              data={dashboard.charts.g1VsG3Scatter}
              onSelectStudent={onSelectStudent}
            />
            <MarksTrendLineChart data={dashboard.charts.marksTrend} />
          </section>

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <AbsencesBoxPlotCard data={dashboard.charts.absencesBoxPlot} />
            <StudyTimeBarChart data={dashboard.charts.studyTimeBar} />
            <GradeHistogramChart data={dashboard.charts.gradeHistogram} />
          </section>

          <section>
            <HeatmapCard data={dashboard.charts.correlationHeatmap} />
          </section>

          {/* Top Priority Students Table */}
          <Card
            title="Students Who Need Attention First (Top 8 Highest Risk)"
            subtitle="Sorted by predicted risk percentage descending within the current filter selection. Click any row for full student profile."
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.035] dark:text-slate-400">
                    <th className="px-3 py-2.5">ID</th>
                    <th className="px-3 py-2.5">School</th>
                    <th className="px-3 py-2.5">Sex</th>
                    <th className="px-3 py-2.5">G1</th>
                    <th className="px-3 py-2.5">G3</th>
                    <th className="px-3 py-2.5">Failures</th>
                    <th className="px-3 py-2.5">Absences</th>
                    <th className="px-3 py-2.5">Risk %</th>
                    <th className="px-3 py-2.5">Risk Level</th>
                    <th className="px-3 py-2.5">Top Reasons</th>
                    <th className="px-3 py-2.5 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {dashboard.topRiskStudents.map((s) => (
                    <tr
                      key={s.student_id}
                      onClick={() => onSelectStudent(s.student_id)}
                      className="cursor-pointer transition hover:bg-blue-50/60 dark:hover:bg-blue-400/[0.06]"
                    >
                      <td className="px-3 py-2.5 font-mono font-bold text-navy-900 dark:text-slate-100">#{s.student_id}</td>
                      <td className="px-3 py-2.5 font-medium text-slate-700 dark:text-slate-300">{s.school}</td>
                      <td className="px-3 py-2.5 text-slate-600 dark:text-slate-400">{s.sex}</td>
                      <td className="px-3 py-2.5 font-semibold text-navy-900 dark:text-slate-100">{s.G1}</td>
                      <td className={`px-3 py-2.5 font-bold ${s.G3 < 10 ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {s.G3}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">{s.failures}</td>
                      <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">{s.absences}</td>
                      <td className="px-3 py-2.5 font-mono font-bold text-navy-900 dark:text-slate-100">{s.risk_percent.toFixed(1)}%</td>
                      <td className="px-3 py-2.5">
                        <RiskBadge level={s.risk_level} />
                      </td>
                      <td className="max-w-[260px] truncate px-3 py-2.5 text-slate-600 dark:text-slate-400" title={s.top_reasons}>
                        {s.top_reasons}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-royal-700 dark:bg-white/[0.07] dark:text-blue-300">
                          <Eye className="h-3 w-3" /> View
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Automated Dashboard Sanity Checks (Step 10, Cell 18) */}
          <Card
            title="Automated Dashboard Verification Tests (Step 10 — Cell 18)"
            subtitle="Live mathematical assertions verifying filtered totals, risk calibration monotonicity, and cross-filter accuracy."
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {dashboard.sanityTests.map((t) => (
                <div
                  key={t.id}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                    t.passed
                      ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-300/15 dark:bg-emerald-500/[0.06]'
                      : t.note
                      ? 'border-amber-200 bg-amber-50/60 dark:border-amber-300/15 dark:bg-amber-500/[0.06]'
                      : 'border-rose-200 bg-rose-50/60 dark:border-rose-300/15 dark:bg-rose-500/[0.06]'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      t.passed
                        ? 'bg-emerald-600 text-white'
                        : t.note
                        ? 'bg-amber-500 text-white'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {t.passed ? <Check className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-navy-900 dark:text-slate-100">{t.label}</p>
                    <p className="mt-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">{t.detail}</p>
                    {t.note && <p className="mt-1 text-[10px] text-amber-800 dark:text-amber-300">{t.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
