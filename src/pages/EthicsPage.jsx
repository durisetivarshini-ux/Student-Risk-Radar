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
} from 'recharts';
import {
  ShieldCheck,
  Lock,
  Scale,
  Eye,
  BookOpen,
  CheckCircle2,
  Info,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { COLORS, FDS_SYLLABUS_MODULES, FIVE_CS } from '../lib/constants.js';
import { SectionHeader, Card, LoadingState } from '../components/UI.jsx';

export default function EthicsPage({ models, loading, onNavigate }) {
  if (loading && !models) return <LoadingState message="Loading fairness benchmark & syllabus matrix…" />;

  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="Ethics, Fairness & Foundation of Data Science Syllabus"
        title="Ethics, Responsible AI & Syllabus Map"
        subtitle="Data ownership, privacy safeguards, The Five Cs, empirical model fairness benchmark, and an honest mapping of FDS Modules I–IX distinguishing implemented vs conceptual topics."
        techniques={['Data Privacy', 'The Five Cs', 'Fairness Audit', 'FDS Modules I–IX']}
      />

      {/* Core Responsible AI Pillars */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-royal-600">
            <Lock className="h-5 w-5" />
          </div>
          <h3 className="font-display text-sm font-bold text-navy-900">Data Ownership & Privacy</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Data originates from the public UCI/Kaggle benchmark (CC BY 4.0) with anonymized records. This platform blocks raw <code>/data/*</code> URLs, requires authenticated login, and identifies students only by synthetic IDs (1–395).
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-radar-purple">
            <Eye className="h-5 w-5" />
          </div>
          <h3 className="font-display text-sm font-bold text-navy-900">Transparency & Explainability</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Every prediction exposes its exact probability, risk tier thresholds (30% / 60%), standardized feature weights, and top 3 contributing factors — avoiding opaque black-box scoring.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 className="font-display text-sm font-bold text-navy-900">Security & Decision Support</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Passwords use salted <code>scrypt</code> hashing and signed <code>HttpOnly</code> tokens. Risk estimates are strictly supportive tools to guide tutoring — never to penalize or label learners.
          </p>
        </div>
      </div>

      {/* The Five Cs */}
      <Card
        title="The Five Cs of Responsible Data Science"
        subtitle="Core ethical framework applied to Student Risk Radar"
        action={<Scale className="h-4 w-4 text-radar-purple" />}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {FIVE_CS.map((item, idx) => (
            <div
              key={item.c}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-royal-300"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-royal-600 to-radar-purple font-mono text-[11px] font-bold text-white">
                {idx + 1}
              </span>
              <h4 className="mt-2.5 font-display text-sm font-bold text-navy-900">{item.c}</h4>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Model Fairness Benchmark from Notebook */}
      {models && (
        <Card
          title="Model Fairness Benchmark (Notebook Cell 15)"
          subtitle="Does removing personal columns (school, sex, age) hurt predictive quality?"
        >
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="h-64 lg:col-span-7">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={models.ethicsComparison} margin={{ top: 14, right: 16, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="metric" tick={{ fontSize: 11.5, fontWeight: 600, fill: '#334155' }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip formatter={(v) => [`${v}%`]} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="fairModel" name="Fair Model (14 study columns)" fill={COLORS.navyMid} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="withPersonal" name="+ Personal (school, sex, age)" fill="#93C5FD" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 text-xs leading-relaxed text-slate-700 lg:col-span-5">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="font-bold text-emerald-900">Key Fairness Finding</p>
                <p className="mt-1">
                  The fair 14-feature model achieves strong early-warning accuracy while ensuring students are judged by <strong>marks and study habits</strong>, not by who they are.
                </p>
              </div>
              <p className="text-slate-500">{models.ethicsNote}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <strong>Decision-Support Notice:</strong> Automated risk scores are probabilistic estimates derived from 395 historical records across two Portuguese schools. Educators must always combine model alerts with human judgment and empathetic advising.
        </p>
      </div>

      {/* Foundation of Data Science Syllabus Integration (Modules I–IX) */}
      <Card
        title="Foundation of Data Science Syllabus Integration (Modules I–IX)"
        subtitle="Honest mapping distinguishing concepts ACTUALLY implemented in code vs related syllabus concepts not executed in this project."
        action={<BookOpen className="h-4 w-4 text-royal-600" />}
      >
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {FDS_SYLLABUS_MODULES.map((m) => (
            <div
              key={m.module}
              className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/60 p-4 transition hover:border-royal-300"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-navy-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  {m.module}
                </span>
                <button
                  onClick={() => onNavigate(m.linkedPage)}
                  className="inline-flex items-center gap-1 text-[10.5px] font-bold text-royal-600 hover:underline"
                >
                  Open <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              <h4 className="mt-2 font-display text-sm font-bold text-navy-900">{m.title}</h4>

              {m.implemented.length > 0 && (
                <ul className="mt-2.5 space-y-1">
                  {m.implemented.map((item) => (
                    <li key={item} className="flex items-start gap-1.5 text-[11px] text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {m.syllabusOnly.length > 0 && (
                <div className="mt-2.5 rounded-lg border border-amber-200/80 bg-amber-50/70 p-2">
                  <p className="mb-1 flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-amber-800">
                    <Info className="h-3 w-3" /> Syllabus Concept (Not Executed)
                  </p>
                  {m.syllabusOnly.map((s) => (
                    <p key={s} className="text-[10.5px] leading-snug text-amber-900">
                      {s}
                    </p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
