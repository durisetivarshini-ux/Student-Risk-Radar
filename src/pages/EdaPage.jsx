import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { BarChart3, TrendingUp, Layers } from 'lucide-react';
import { COLORS } from '../lib/constants.js';
import { SectionHeader, Card, KpiCard, WorkflowMetaStrip, LoadingState } from '../components/UI.jsx';
import CorrelationHeatmap from '../components/CorrelationHeatmap.jsx';

const tooltipStyle = {
  borderRadius: '10px',
  border: '1px solid #e2e8f0',
  fontSize: '12px',
  boxShadow: '0 6px 20px rgba(15,30,58,0.08)',
};

export default function EdaPage({ eda, loading }) {
  const [selectedGroupCol, setSelectedGroupCol] = useState('failures');

  const groupColumns = useMemo(() => {
    if (!eda?.comparisons) return [];
    return Array.from(new Set(eda.comparisons.map((c) => c.column)));
  }, [eda]);

  const filteredComparison = useMemo(() => {
    if (!eda?.comparisons) return [];
    return eda.comparisons.filter((c) => c.column === selectedGroupCol);
  }, [eda, selectedGroupCol]);

  const statusLineData = useMemo(() => {
    if (!eda?.statusTrend) return [];
    const safe = eda.statusTrend.find((s) => s.status === 'Not at risk');
    const risk = eda.statusTrend.find((s) => s.status === 'At risk');
    return ['G1', 'G2', 'G3'].map((t) => ({
      test: t,
      NotAtRisk: safe?.[t] ?? 0,
      AtRisk: risk?.[t] ?? 0,
    }));
  }, [eda]);

  if (loading && !eda) return <LoadingState message="Computing Exploratory Data Analysis…" />;

  const d = eda?.distributions;

  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="Faculty Workflow · Step 6"
        title="Exploratory Data Analysis (EDA)"
        subtitle="Uncover distributions, subgroup comparisons, attendance patterns, performance trajectories, and pairwise correlations across all 395 student records."
        techniques={['Descriptive Stats', 'GroupBy Aggregation', 'Pearson Correlation', 'Cohort Comparisons']}
      />

      <WorkflowMetaStrip
        what="Examined grade distributions (G1, G2, G3), compared at-risk rates across 10 student subgroup dimensions, bucketed absences, and measured feature correlations with G3."
        why="EDA reveals which signals genuinely distinguish passing and failing students and uncovers hidden data patterns (like G3 = 0 records) before modeling."
        result={`G3 averages ${d?.G3?.mean ?? 10.4} (median ${d?.G3?.median ?? 11}, std ${d?.G3?.std ?? 4.6}). G1 correlates strongly with G3, while past failures sharply elevate risk.`}
      />

      {/* Grade Distribution KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          label="First Test (G1)"
          value={d?.G1?.mean ?? 10.9}
          decimals={1}
          suffix=" / 20"
          sublabel={`Median: ${d?.G1?.median ?? 11} · Std Dev: ${d?.G1?.std ?? 3.3}`}
          icon={BarChart3}
          accent="blue"
        />
        <KpiCard
          label="Second Test (G2)"
          value={d?.G2?.mean ?? 10.7}
          decimals={1}
          suffix=" / 20"
          sublabel={`Median: ${d?.G2?.median ?? 11} · Std Dev: ${d?.G2?.std ?? 3.8}`}
          icon={Layers}
          accent="purple"
        />
        <KpiCard
          label="Final Grade (G3)"
          value={d?.G3?.mean ?? 10.4}
          decimals={1}
          suffix=" / 20"
          sublabel={`Median: ${d?.G3?.median ?? 11} · Std Dev: ${d?.G3?.std ?? 4.6}`}
          icon={TrendingUp}
          accent="navy"
        />
      </div>

      {/* Group Comparison Explorer */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          title="Subgroup At-Risk % Explorer"
          subtitle="Select any feature to compare student counts, average grades, and at-risk rate"
          className="lg:col-span-6"
          action={
            <select
              value={selectedGroupCol}
              onChange={(e) => setSelectedGroupCol(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-navy-900 outline-none focus:border-royal-500"
            >
              {groupColumns.map((col) => (
                <option key={col} value={col}>
                  Group by: {col}
                </option>
              ))}
            </select>
          }
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredComparison} margin={{ top: 14, right: 16, left: -14, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="value" tick={{ fontSize: 12, fontWeight: 600, fill: '#334155' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v, _, props) => [
                    `${v}% (${props.payload.atRiskCount} / ${props.payload.students} students, avg G3: ${props.payload.avgG3})`,
                    `${selectedGroupCol} = ${props.payload.value}`,
                  ]}
                />
                <Bar dataKey="atRiskPct" radius={[8, 8, 0, 0]} maxBarSize={58}>
                  {filteredComparison.map((entry) => (
                    <Cell
                      key={entry.value}
                      fill={entry.atRiskPct >= 60 ? COLORS.high : entry.atRiskPct >= 30 ? COLORS.medium : COLORS.low}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Average Grade Trajectory: At-Risk vs Not-at-Risk"
          subtitle="Mean marks from G1 to G2 to G3 (gap widens over the term)"
          className="lg:col-span-6"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={statusLineData} margin={{ top: 14, right: 18, left: -14, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="test" tick={{ fontSize: 12, fontWeight: 600, fill: '#334155' }} />
                <YAxis domain={[0, 20]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <ReferenceLine y={10} stroke={COLORS.slate} strokeDasharray="4 4" />
                <Line type="monotone" dataKey="NotAtRisk" name="Not at risk (G3 ≥ 10)" stroke={COLORS.low} strokeWidth={3} dot={{ r: 5 }} />
                <Line type="monotone" dataKey="AtRisk" name="At risk (G3 < 10)" stroke={COLORS.high} strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Absence Buckets + G3 Correlations */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card
          title="Attendance & Absence Pattern Buckets"
          subtitle="Notice how 0-absence group includes G3 = 0 records — read cautiously!"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eda?.absenceBuckets || []} margin={{ top: 14, right: 16, left: -14, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v, _, props) => [
                    `${v}% at risk (n=${props.payload.students}, avg G3=${props.payload.avgG3})`,
                    props.payload.bucket,
                  ]}
                />
                <Bar dataKey="atRiskPct" fill={COLORS.indigo} radius={[8, 8, 0, 0]} maxBarSize={54} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Feature Correlations with Final Grade (G3)"
          subtitle="Early numeric predictors only (excluding G2, G3, and target)"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={eda?.g3Correlations || []}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" domain={[-1, 1]} tick={{ fontSize: 10.5, fill: '#64748b' }} />
                <YAxis type="category" dataKey="feature" width={72} tick={{ fontSize: 11, fontWeight: 600, fill: '#334155' }} />
                <ReferenceLine x={0} stroke="#475569" strokeWidth={1.5} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`r = ${v}`, 'Correlation with G3']} />
                <Bar dataKey="correlation" radius={[4, 4, 4, 4]}>
                  {(eda?.g3Correlations || []).map((entry) => (
                    <Cell key={entry.feature} fill={entry.correlation >= 0 ? COLORS.royal : COLORS.high} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Full Group Comparison Table (notebook Cell 9) */}
      <Card
        title="Complete Group Comparison Table (Cell 9)"
        subtitle="At-risk percentage, student counts, and average marks across all key categorical & ordinal variables"
      >
        <div className="max-h-96 overflow-y-auto overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="sticky top-0 bg-slate-50">
              <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Column</th>
                <th className="px-3 py-2.5">Value</th>
                <th className="px-3 py-2.5 text-right">Students</th>
                <th className="px-3 py-2.5 text-right">At-Risk %</th>
                <th className="px-3 py-2.5 text-right">Avg G1</th>
                <th className="px-3 py-2.5 text-right">Avg G3</th>
                <th className="px-3 py-2.5 text-right">Avg Risk Prob</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(eda?.comparisons || []).map((row, idx) => (
                <tr key={`${row.column}-${row.value}-${idx}`} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-mono font-bold text-navy-900">{row.column}</td>
                  <td className="px-3 py-2 font-semibold text-slate-700">{row.value}</td>
                  <td className="px-3 py-2 text-right font-mono text-slate-600">{row.students}</td>
                  <td className="px-3 py-2 text-right">
                    <span
                      className={`inline-block min-w-[44px] rounded-full px-2 py-0.5 text-center font-mono text-[11px] font-bold ${
                        row.atRiskPct >= 60
                          ? 'bg-rose-100 text-rose-700'
                          : row.atRiskPct >= 30
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {row.atRiskPct}%
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-slate-700">{row.avgG1}</td>
                  <td className="px-3 py-2 text-right font-mono text-slate-700">{row.avgG3}</td>
                  <td className="px-3 py-2 text-right font-mono text-slate-600">{row.avgRiskPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Correlation Heatmap */}
      <Card
        title="Full Pairwise Correlation Matrix"
        subtitle="Numeric columns matching notebook Cell 11 heatmap"
      >
        <CorrelationHeatmap data={eda?.correlationMatrix} />
      </Card>
    </div>
  );
}
