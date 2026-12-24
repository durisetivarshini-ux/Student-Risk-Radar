import React, { useEffect, useState } from 'react';
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  CheckCircle2,
  Database,
  Download,
} from 'lucide-react';
import { fetchStudents, exportFilteredCsv } from '../lib/api.js';
import { useToast } from '../components/Toast.jsx';
import {
  SectionHeader,
  Card,
  WorkflowMetaStrip,
  RiskBadge,
  LoadingState,
  ErrorBanner,
} from '../components/UI.jsx';

export default function DatasetExplorerPage({ summary, loading: summaryLoading, onSelectStudent }) {
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [schoolFilter, setSchoolFilter] = useState('All');
  const [sortBy, setSortBy] = useState('risk_percent');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);

  const [studentsRes, setStudentsRes] = useState(null);
  const [tableLoading, setTableLoading] = useState(true);
  const [tableError, setTableError] = useState('');
  const [activeTab, setActiveTab] = useState('records'); // records | stats | schema

  useEffect(() => {
    let active = true;
    setTableLoading(true);
    setTableError('');
    const timer = setTimeout(() => {
      fetchStudents({
        search,
        risk_level: riskFilter,
        school: schoolFilter,
        sortBy,
        sortDir,
        page,
        pageSize,
      })
        .then((res) => {
          if (active) setStudentsRes(res);
        })
        .catch((err) => {
          if (active) setTableError(err.message);
        })
        .finally(() => {
          if (active) setTableLoading(false);
        });
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, riskFilter, schoolFilter, sortBy, sortDir, page, pageSize]);

  const handleSort = (col) => {
    if (sortBy === col) setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    else {
      setSortBy(col);
      setSortDir('desc');
    }
    setPage(1);
  };

  if (summaryLoading && !summary) return <LoadingState />;

  const val = summary?.validation;
  const rows = studentsRes?.data || [];
  const pag = studentsRes?.pagination || { page: 1, totalPages: 1, total: 0, pageSize: 15 };

  const SortTh = ({ col, label }) => (
    <th
      onClick={() => handleSort(col)}
      className="cursor-pointer select-none px-3 py-3 transition hover:bg-slate-100 hover:text-navy-900"
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <ArrowUpDown className={`h-3 w-3 ${sortBy === col ? 'text-royal-600' : 'text-slate-400'}`} />
      </span>
    </th>
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="Faculty Workflow · Steps 3 & 9"
        title="Dataset Explorer & Final Dataset"
        subtitle="Understand the dataset schema, inspect summary statistics, verify final_dataset.csv integrity (395 × 24), and search anonymized student records."
        techniques={['Pandas Inspection', 'Schema Verification', 'Server Pagination', 'Privacy-Safe API']}
      >
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-100">
          <Lock className="h-4 w-4 text-emerald-300" />
          <span>Anonymized IDs · Raw CSV Secured</span>
        </div>
      </SectionHeader>

      <WorkflowMetaStrip
        what="Step 3 inspected dataset shape, data types, sample rows & summary stats. Step 9 appended out-of-fold risk scores, removed unneeded columns, and saved final_dataset.csv."
        why="Verifying schema and retaining only required fields ensures a clean, reproducible single source of truth for the dashboard and presentation."
        result={`${val?.rowCount ?? 395} student records × ${val?.columnCount ?? 24} columns verified with ${val?.missingCells ?? 0} missing cells and ${val?.duplicateRows ?? 0} duplicates.`}
      />

      {/* Quick Verification Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Records</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy-900">{val?.rowCount ?? 395}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Columns</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy-900">{val?.columnCount ?? 24}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Numeric / Text</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy-900">
            {val?.numericColumnCount ?? 14} / {val?.textColumnCount ?? 10}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">Schema Check</p>
          <p className="mt-1 flex items-center gap-1.5 font-display text-xl font-extrabold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" />
            {val?.schemaValid ? 'Valid' : 'Check'}
          </p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {[
          { id: 'records', label: 'Student Records Explorer (395)' },
          { id: 'stats', label: 'Step 3: Summary Statistics' },
          { id: 'schema', label: 'Step 9: Column Guide & Schema' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === t.id
                ? 'bg-navy-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Student Records Table */}
      {activeTab === 'records' && (
        <Card
          title="Anonymized Student Records"
          subtitle="Search by Student ID or factor, filter by Risk Level or School, sort any numeric column, and click a row for a detailed profile."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search ID (e.g. 19) or reason…"
                  className="w-52 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none transition focus:border-royal-500 focus:bg-white"
                />
              </div>
              <select
                value={riskFilter}
                onChange={(e) => {
                  setRiskFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-navy-900 outline-none focus:border-royal-500"
              >
                <option value="All">All Risk Levels</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
              <select
                value={schoolFilter}
                onChange={(e) => {
                  setSchoolFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-navy-900 outline-none focus:border-royal-500"
              >
                <option value="All">All Schools</option>
                <option value="GP">GP</option>
                <option value="MS">MS</option>
              </select>
              <button
                onClick={async () => {
                  try {
                    await exportFilteredCsv({
                      search,
                      risk_level: riskFilter,
                      school: schoolFilter,
                      sortBy,
                      sortDir,
                    });
                    addToast('Filtered dataset exported as CSV.', 'success');
                  } catch (err) {
                    addToast(err.message, 'error');
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-royal-600"
                title="Export filtered records (authenticated)"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            </div>
          }
          bodyClass="p-0"
        >
          {tableError && (
            <div className="p-4">
              <ErrorBanner error={tableError} />
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <SortTh col="student_id" label="ID" />
                  <th className="px-3 py-3">School</th>
                  <SortTh col="G1" label="G1" />
                  <SortTh col="G2" label="G2" />
                  <SortTh col="G3" label="G3" />
                  <SortTh col="failures" label="Failures" />
                  <SortTh col="absences" label="Absences" />
                  <SortTh col="studytime" label="Study" />
                  <SortTh col="risk_percent" label="Risk %" />
                  <SortTh col="risk_level" label="Level" />
                  <th className="px-3 py-3">Top Reasons</th>
                  <th className="px-3 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tableLoading && !rows.length ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-10 text-center text-slate-400">
                      Loading student records…
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-10 text-center text-slate-500">
                      No matching student records found. Try clearing your search or filters.
                    </td>
                  </tr>
                ) : (
                  rows.map((s) => (
                    <tr
                      key={s.student_id}
                      onClick={() => onSelectStudent(s.student_id)}
                      className="cursor-pointer transition hover:bg-blue-50/60"
                    >
                      <td className="px-3 py-2.5 font-mono font-bold text-navy-900">#{s.student_id}</td>
                      <td className="px-3 py-2.5 font-medium text-slate-700">{s.school}</td>
                      <td className="px-3 py-2.5 font-semibold text-navy-900">{s.G1}</td>
                      <td className="px-3 py-2.5 text-slate-600">{s.G2}</td>
                      <td className={`px-3 py-2.5 font-bold ${s.G3 < 10 ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {s.G3}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">{s.failures}</td>
                      <td className="px-3 py-2.5 text-slate-700">{s.absences}</td>
                      <td className="px-3 py-2.5 text-slate-600">L{s.studytime}</td>
                      <td className="px-3 py-2.5 font-mono font-bold text-navy-900">{s.risk_percent.toFixed(1)}%</td>
                      <td className="px-3 py-2.5">
                        <RiskBadge level={s.risk_level} />
                      </td>
                      <td className="max-w-[230px] truncate px-3 py-2.5 text-slate-600" title={s.top_reasons}>
                        {s.top_reasons}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-royal-700">
                          <Eye className="h-3 w-3" /> View
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs">
            <p className="text-slate-600">
              Showing{' '}
              <strong>
                {pag.total === 0 ? 0 : (pag.page - 1) * pag.pageSize + 1}–
                {Math.min(pag.page * pag.pageSize, pag.total)}
              </strong>{' '}
              of <strong>{pag.total}</strong> records
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={pag.page <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="px-2 font-mono font-bold text-navy-900">
                Page {pag.page} / {pag.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(pag.totalPages, p + 1))}
                disabled={pag.page >= pag.totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Tab 2: Summary Statistics */}
      {activeTab === 'stats' && (
        <Card
          title="Descriptive Statistics of Numeric Columns (df.describe())"
          subtitle="Calculated dynamically from all 395 records in final_dataset.csv."
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2.5">Column</th>
                  <th className="px-3 py-2.5 text-right">Count</th>
                  <th className="px-3 py-2.5 text-right">Mean</th>
                  <th className="px-3 py-2.5 text-right">Std Dev</th>
                  <th className="px-3 py-2.5 text-right">Min</th>
                  <th className="px-3 py-2.5 text-right">25% (Q1)</th>
                  <th className="px-3 py-2.5 text-right">Median</th>
                  <th className="px-3 py-2.5 text-right">75% (Q3)</th>
                  <th className="px-3 py-2.5 text-right">Max</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {(val?.columnStats || []).map((st) => (
                  <tr key={st.column} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-sans font-bold text-navy-900">{st.column}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600">{st.count}</td>
                    <td className="px-3 py-2.5 text-right font-bold text-royal-700">{st.mean.toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600">{st.std.toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600">{st.min}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600">{st.q25}</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-navy-900">{st.median}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600">{st.q75}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600">{st.max}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 3: Column Schema & Meaning */}
      {activeTab === 'schema' && (
        <div className="space-y-5">
          <Card
            title="Final Dataset Schema (24 Columns in final_dataset.csv)"
            subtitle="Step 9 retained required analysis & dashboard fields while dropping 15 raw demographic columns not needed for the web dashboard."
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {(val?.missingByColumn || []).map((col) => (
                <div
                  key={col.column}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Database className="h-3.5 w-3.5 shrink-0 text-royal-600" />
                    <span className="truncate font-mono font-bold text-navy-900">{col.column}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${col.type === 'numeric' ? 'bg-blue-100 text-royal-700' : 'bg-violet-100 text-violet-700'}`}>
                      {col.type}
                    </span>
                    <span className="text-[10px] text-slate-500">{col.unique} uniq</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-slate-700">
            <p className="font-bold text-navy-900">Privacy & Endpoint Security Policy</p>
            <p className="mt-1">
              In compliance with student privacy requirements, the backend server intentionally blocks direct public downloads of <code>/data/*</code> raw CSV files. Data is served exclusively via structured, paginated, anonymized API endpoints keyed by synthetic <code>student_id</code> (1–395).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
