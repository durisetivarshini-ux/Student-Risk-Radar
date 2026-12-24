import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  BookOpen,
  CalendarX,
  GraduationCap,
  HeartPulse,
  Users,
  Wifi,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { fetchStudentProfile } from '../lib/api.js';
import { COLORS, STUDY_TIME_DESC } from '../lib/constants.js';
import { RiskBadge } from './UI.jsx';

export default function StudentProfileModal({ studentId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!studentId) return undefined;
    let active = true;
    setLoading(true);
    setError('');
    fetchStudentProfile(studentId)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [studentId]);

  const student = data?.student;
  const breakdown = data?.modelBreakdown;

  const trendData = student
    ? [
        { test: 'G1', marks: student.G1 },
        { test: 'G2', marks: student.G2 },
        { test: 'G3', marks: student.G3 },
      ]
    : [];

  return (
    <AnimatePresence>
      {studentId && (
        <div className="fixed inset-0 z-50 flex items-center justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-navy-950/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-navy-950 to-indigo-950 px-6 py-5 text-white">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-200/80">
                  Anonymized Student Profile
                </p>
                <div className="mt-1 flex items-center gap-3">
                  <h2 className="font-display text-2xl font-extrabold">Student #{studentId}</h2>
                  {student && <RiskBadge level={student.risk_level} size="sm" />}
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
                aria-label="Close student profile"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading && (
                <div className="flex h-64 items-center justify-center text-sm text-slate-500">
                  Loading student profile…
                </div>
              )}
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  {error}
                </div>
              )}

              {student && !loading && (
                <div className="space-y-5">
                  {/* Risk summary banner */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slate-500">
                          Out-of-Fold Risk Score (final_dataset.csv)
                        </p>
                        <p className="mt-0.5 font-display text-3xl font-extrabold text-navy-900 tabular-nums">
                          {student.risk_percent.toFixed(1)}%
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold text-slate-500">Actual Outcome (G3)</p>
                        <p
                          className={`mt-1 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                            student.at_risk === 1
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {student.at_risk === 1 ? (
                            <>
                              <AlertTriangle className="h-3.5 w-3.5" /> At Risk (G3 = {student.G3})
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" /> Passed (G3 = {student.G3})
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, student.risk_percent)}%`,
                          backgroundColor:
                            student.risk_level === 'HIGH'
                              ? COLORS.high
                              : student.risk_level === 'MEDIUM'
                              ? COLORS.medium
                              : COLORS.low,
                        }}
                      />
                    </div>
                  </div>

                  {/* Quick metrics */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                      <p className="text-[11px] font-semibold text-slate-500">School / Sex / Age</p>
                      <p className="mt-1 font-display text-base font-bold text-navy-900">
                        {student.school} · {student.sex} · {student.age}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                      <p className="text-[11px] font-semibold text-slate-500">Past Failures</p>
                      <p className="mt-1 font-display text-base font-bold text-navy-900">
                        {student.failures}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                      <p className="text-[11px] font-semibold text-slate-500">Absences</p>
                      <p className="mt-1 font-display text-base font-bold text-navy-900">
                        {student.absences} days
                      </p>
                    </div>
                  </div>

                  {/* Grade Trajectory Chart */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Grade Trajectory (G1 → G2 → G3)
                    </h4>
                    <div className="h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={trendData} margin={{ top: 10, right: 18, left: -16, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                          <XAxis dataKey="test" tick={{ fontSize: 12, fill: 'var(--chart-axis)' }} />
                          <YAxis domain={[0, 20]} tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
                          <Tooltip
                            contentStyle={{
                              borderRadius: '10px',
                              border: '1px solid var(--chart-tooltip-border)',
                              fontSize: '12px',
                              backgroundColor: 'var(--chart-tooltip-bg)',
                              color: 'var(--chart-tooltip-text)',
                            }}
                          />
                          <ReferenceLine
                            y={10}
                            stroke={COLORS.high}
                            strokeDasharray="4 4"
                            label={{ value: 'Pass (10)', position: 'right', fill: COLORS.high, fontSize: 10 }}
                          />
                          <Line
                            type="monotone"
                            dataKey="marks"
                            stroke={COLORS.royal}
                            strokeWidth={3}
                            dot={{ r: 5, fill: COLORS.purple, stroke: 'var(--surface)', strokeWidth: 2 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Top 3 Reasons */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Top Risk-Driving Factors (Model Explanation)
                    </h4>
                    <p className="mb-3 text-xs text-slate-600">{student.top_reasons}</p>
                    {breakdown?.topContributions && (
                      <div className="space-y-2">
                        {breakdown.topContributions.map((c) => {
                          const raises = c.direction === 'raises';
                          return (
                            <div
                              key={c.feature}
                              className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                                raises
                                  ? 'border-rose-100 bg-rose-50/60 text-rose-800'
                                  : 'border-emerald-100 bg-emerald-50/60 text-emerald-800'
                              }`}
                            >
                              <div className="flex items-center gap-2 font-semibold">
                                {raises ? (
                                  <TrendingUp className="h-4 w-4 text-rose-600" />
                                ) : (
                                  <TrendingDown className="h-4 w-4 text-emerald-600" />
                                )}
                                <span>{c.label}</span>
                              </div>
                              <span className="font-mono text-[11px] font-bold">
                                {c.contribution > 0 ? '+' : ''}
                                {c.contribution.toFixed(2)} ({raises ? 'raises risk' : 'lowers risk'})
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {breakdown?.explanation && (
                      <p className="mt-3 rounded-xl bg-blue-50/70 p-3 text-xs leading-relaxed text-slate-700">
                        {breakdown.explanation}
                      </p>
                    )}
                  </div>

                  {/* Detailed Attributes Grid */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Habits, Support & Wellbeing Indicators
                    </h4>
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <AttrRow icon={BookOpen} label="Study Time" value={`L${student.studytime} (${STUDY_TIME_DESC[student.studytime]})`} />
                      <AttrRow icon={CalendarX} label="Absences" value={`${student.absences} recorded`} />
                      <AttrRow icon={HeartPulse} label="Health / Famrel" value={`${student.health}/5 · ${student.famrel}/5`} />
                      <AttrRow icon={Users} label="Alcohol / Social" value={`${student.alcohol}/5 · ${student.social}/5`} />
                      <YesNoRow label="Extra School Support" value={student.schoolsup} />
                      <YesNoRow label="Family Support" value={student.famsup} />
                      <YesNoRow label="Paid Extra Classes" value={student.paid} />
                      <YesNoRow label="Extra Activities" value={student.activities} />
                      <YesNoRow label="Wants Higher Ed" value={student.higher} />
                      <YesNoRow icon={Wifi} label="Internet Access" value={student.internet} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 text-[11px] text-slate-500">
              Privacy note: Record uses anonymized ID #{studentId}. No real names or personal identifiers are stored.
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function AttrRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
      <Icon className="h-3.5 w-3.5 shrink-0 text-royal-600" />
      <div className="min-w-0">
        <p className="text-[10px] text-slate-500">{label}</p>
        <p className="truncate font-semibold text-navy-900">{value}</p>
      </div>
    </div>
  );
}

function YesNoRow({ label, value }) {
  const isYes = value === 'yes';
  return (
    <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
      <span className="truncate text-slate-600">{label}</span>
      <span
        className={`inline-flex items-center gap-1 font-semibold ${
          isYes ? 'text-emerald-700' : 'text-slate-400'
        }`}
      >
        {isYes ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
        {isYes ? 'Yes' : 'No'}
      </span>
    </div>
  );
}
