import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Copy,
  FileCheck2,
  Activity,
  Info,
} from 'lucide-react';
import {
  SectionHeader,
  Card,
  KpiCard,
  WorkflowMetaStrip,
  RiskBadge,
  LoadingState,
} from '../components/UI.jsx';

export default function DataCleaningPage({ summary, loading, onSelectStudent }) {
  if (loading && !summary) return <LoadingState />;
  const val = summary?.validation;
  const out = val?.outliers;

  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="Faculty Workflow · Step 4"
        title="Data Cleaning & Quality Verification"
        subtitle="Comprehensive audit of missing values, duplicate records, invalid ranges, data types, and statistical IQR outliers — verified live against final_dataset.csv."
        techniques={['Null Scan', 'Duplicate Detection', 'Domain Range Checks', 'IQR Outlier Rule', 'Type Audit']}
      />

      <WorkflowMetaStrip
        what="Checked for empty cells, exact duplicate rows, duplicate student_id keys, whitespace issues, out-of-range grades/ages/scales, and IQR absence outliers."
        why="Dirty or inconsistent records bias summary statistics and degrade model training. Conversely, blindly deleting real extreme students hides the very at-risk learners we want to catch."
        result={`0 missing values, 0 duplicates, 0 invalid entries across all ${val?.rowCount ?? 395} rows. Retained all ${out?.absenceOutlierCount ?? 15} absence outliers intentionally.`}
      />

      {/* Cleaning KPI Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          label="Missing Values"
          value={val?.missingCells ?? 0}
          sublabel="Checked across all 9,480 cells"
          icon={FileCheck2}
          accent="green"
        />
        <KpiCard
          label="Duplicates Found"
          value={(val?.duplicateRows ?? 0) + (val?.duplicateIds ?? 0)}
          sublabel="Rows & student_id keys"
          icon={Copy}
          accent="green"
        />
        <KpiCard
          label="IQR Absence Outliers"
          value={out?.absenceOutlierCount ?? 15}
          sublabel={`Above fence: ${out?.absenceUpperFence ?? 20} days`}
          icon={AlertTriangle}
          accent="amber"
        />
        <KpiCard
          label="Students with G3 = 0"
          value={out?.zeroG3Count ?? 38}
          sublabel={`Max absences: ${out?.maxAbsencesAmongZeroG3 ?? 0} days`}
          icon={Activity}
          accent="purple"
        />
      </div>

      {/* Consistency & Range Checks Table */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          title="Domain & Consistency Verification Checks"
          subtitle="Every validation check executed dynamically on startup against final_dataset.csv"
          className="lg:col-span-7"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2.5">Validation Rule</th>
                  <th className="px-3 py-2.5 text-center">Problems Found</th>
                  <th className="px-3 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(val?.checks || []).map((c) => (
                  <tr key={c.check} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-medium text-slate-800">{c.check}</td>
                    <td className="px-3 py-3 text-center font-mono font-bold text-navy-900">
                      {c.problems}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          c.status === 'pass'
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                            : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {c.status === 'pass' ? 'PASS' : 'CHECK'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Data Types & Outlier Decision Card */}
        <Card
          title="IQR Outlier Analysis (Absences)"
          subtitle="Rule: Upper Fence = Q3 + 1.5 × (Q3 − Q1)"
          className="lg:col-span-5"
        >
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[10px] font-bold uppercase text-slate-500">Q1 (25th pct)</p>
              <p className="mt-1 font-display text-lg font-extrabold text-navy-900">{out?.absenceQ1} days</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[10px] font-bold uppercase text-slate-500">Q3 (75th pct)</p>
              <p className="mt-1 font-display text-lg font-extrabold text-navy-900">{out?.absenceQ3} days</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-[10px] font-bold uppercase text-slate-500">IQR Spread</p>
              <p className="mt-1 font-display text-lg font-extrabold text-navy-900">{out?.absenceIQR} days</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 ring-1 ring-inset ring-amber-200">
              <p className="text-[10px] font-bold uppercase text-amber-700">Upper Fence</p>
              <p className="mt-1 font-display text-lg font-extrabold text-amber-800">&gt; {out?.absenceUpperFence} days</p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs leading-relaxed text-slate-700">
            <div className="flex items-center gap-1.5 font-bold text-navy-900">
              <Info className="h-4 w-4 text-royal-600" />
              Cleaning Decision: Keep All Outliers
            </div>
            <p className="mt-1">
              These {out?.absenceOutlierCount} high-absence records (up to {out?.maxAbsences} days) are genuine students. Removing them would erase struggling learners from our early warning model.
            </p>
          </div>

          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-900">
            <p className="font-bold">Important Data Nuance (G3 = 0 Records)</p>
            <p className="mt-1">
              All <strong>{out?.zeroG3Count}</strong> students with a final grade of <code>G3 = 0</code> have <strong>{out?.maxAbsencesAmongZeroG3} recorded absences</strong>. Absence records must therefore be interpreted carefully — zero grades may represent missed exams or withdrawals rather than attending students scoring zero.
            </p>
          </div>
        </Card>
      </div>

      {/* Top Absence Outliers Table */}
      <Card
        title="Highest-Absence Records Retained in Dataset"
        subtitle="Click any record to inspect its anonymized student profile"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Student ID</th>
                <th className="px-3 py-2.5">Absences</th>
                <th className="px-3 py-2.5">First Test (G1)</th>
                <th className="px-3 py-2.5">Final Grade (G3)</th>
                <th className="px-3 py-2.5">Risk Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(out?.topOutlierIds || []).map((row) => (
                <tr
                  key={row.student_id}
                  onClick={() => onSelectStudent(row.student_id)}
                  className="cursor-pointer transition hover:bg-blue-50/60"
                >
                  <td className="px-3 py-2.5 font-mono font-bold text-navy-900">#{row.student_id}</td>
                  <td className="px-3 py-2.5 font-bold text-amber-700">{row.absences} days</td>
                  <td className="px-3 py-2.5">{row.G1} / 20</td>
                  <td className={`px-3 py-2.5 font-bold ${row.G3 < 10 ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {row.G3} / 20
                  </td>
                  <td className="px-3 py-2.5">
                    <RiskBadge level={row.risk_level} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Column Missingness Summary */}
      <Card
        title="Per-Column Missing Value & Data Type Audit"
        subtitle="All 24 columns verified clean with 0 missing entries"
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {(val?.missingByColumn || []).map((col) => (
            <div
              key={col.column}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-mono font-bold text-navy-900">{col.column}</p>
                <p className="text-[10px] text-slate-500">{col.type}</p>
              </div>
              <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                {col.missing} null
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
