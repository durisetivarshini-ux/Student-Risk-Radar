import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ScatterChart,
  Scatter,
  LineChart,
  Line,
  ReferenceLine,
  LabelList,
} from 'recharts';
import { COLORS } from '../lib/constants.js';
import { Card } from './UI.jsx';
import BoxPlotChart from './BoxPlotChart.jsx';
import CorrelationHeatmap from './CorrelationHeatmap.jsx';

const tooltipStyle = {
  borderRadius: '12px',
  border: '1px solid var(--chart-tooltip-border)',
  boxShadow: '0 8px 24px rgba(15, 30, 58, 0.10)',
  fontSize: '12px',
  backgroundColor: 'var(--chart-tooltip-bg)',
  color: 'var(--chart-tooltip-text)',
};

const LEVEL_COLORS = {
  LOW: COLORS.low,
  MEDIUM: COLORS.medium,
  HIGH: COLORS.high,
};

/** 1. Donut chart — Students by Risk Level */
export function RiskLevelDonutChart({ data = [] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <Card
      title="1. Students by Risk Level"
      subtitle="LOW (<30%) · MEDIUM (30–59.9%) · HIGH (≥60%)"
    >
      <div className="relative h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="48%"
              innerRadius={58}
              outerRadius={86}
              paddingAngle={3}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={LEVEL_COLORS[entry.name] || COLORS.royal} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value, name, props) => [`${value} students (${props.payload.pct}%)`, name]}
            />
            <Legend verticalAlign="bottom" height={24} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-6">
          <span className="font-display text-2xl font-extrabold text-navy-900 tabular-nums dark:text-white">{total}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Students</span>
        </div>
      </div>
    </Card>
  );
}

/** 2. Bar chart — At-Risk Percentage by Past Failures */
export function FailuresBarChart({ data = [] }) {
  return (
    <Card
      title="2. At-Risk % by Past Failures"
      subtitle="Share of students with final grade G3 < 10"
    >
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 14, left: -14, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
            <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(val, _, props) => [
                `${val}% (${props.payload.atRiskCount} of ${props.payload.students} students)`,
                'At-Risk Rate',
              ]}
            />
            <Bar dataKey="atRiskPct" radius={[8, 8, 0, 0]} maxBarSize={54}>
              {data.map((entry) => (
                <Cell
                  key={entry.failures}
                  fill={entry.atRiskPct >= 60 ? COLORS.high : entry.atRiskPct >= 30 ? COLORS.medium : COLORS.low}
                />
              ))}
              <LabelList
                dataKey="atRiskPct"
                position="top"
                formatter={(v) => `${Math.round(v)}%`}
                style={{ fontSize: 11, fontWeight: 700, fill: 'var(--chart-axis)' }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

/** 3. Scatter plot — G1 vs G3 by Risk Level */
export function G1VsG3ScatterChart({ data = [], onSelectStudent }) {
  const low = data.filter((d) => d.risk_level === 'LOW');
  const med = data.filter((d) => d.risk_level === 'MEDIUM');
  const high = data.filter((d) => d.risk_level === 'HIGH');

  return (
    <Card
      title="3. First Test (G1) vs Final Grade (G3)"
      subtitle="Colored by Risk Level · click any point to inspect student"
    >
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 12, right: 16, left: -16, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis
              type="number"
              dataKey="G1"
              name="G1"
              domain={[0, 20]}
              tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
              label={{ value: 'G1 Marks', position: 'insideBottom', offset: -4, fontSize: 11, fill: 'var(--chart-axis)' }}
            />
            <YAxis
              type="number"
              dataKey="G3"
              name="G3"
              domain={[0, 20]}
              tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
              label={{ value: 'G3 Marks', angle: -90, position: 'insideLeft', offset: 22, fontSize: 11, fill: 'var(--chart-axis)' }}
            />
            <ReferenceLine y={10} stroke={COLORS.high} strokeDasharray="4 4" strokeOpacity={0.7} />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const s = payload[0].payload;
                return (
                  <div className="rounded-xl border border-slate-200 bg-white/95 p-3 text-xs shadow-lg dark:border-white/10 dark:bg-[#101b2d]/95">
                    <p className="font-bold text-navy-900 dark:text-white">
                      Student #{s.student_id} ({s.school}, {s.sex})
                    </p>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">
                      G1: <strong>{s.G1}</strong> · G2: <strong>{s.G2}</strong> · G3: <strong>{s.G3}</strong>
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      Risk: <strong>{s.risk_percent}% ({s.risk_level})</strong> · Absences: {s.absences}
                    </p>
                  </div>
                );
              }}
            />
            <Legend verticalAlign="top" height={24} wrapperStyle={{ fontSize: '11px' }} />
            <Scatter
              name="LOW"
              data={low}
              fill={COLORS.low}
              fillOpacity={0.72}
              onClick={(p) => onSelectStudent?.(p.student_id)}
              className="cursor-pointer"
            />
            <Scatter
              name="MEDIUM"
              data={med}
              fill={COLORS.medium}
              fillOpacity={0.82}
              onClick={(p) => onSelectStudent?.(p.student_id)}
              className="cursor-pointer"
            />
            <Scatter
              name="HIGH"
              data={high}
              fill={COLORS.high}
              fillOpacity={0.78}
              onClick={(p) => onSelectStudent?.(p.student_id)}
              className="cursor-pointer"
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

/** 4. Line chart — Average Marks Trend (G1, G2, G3) */
export function MarksTrendLineChart({ data = [] }) {
  return (
    <Card
      title="4. Average Marks Trend (G1 → G2 → G3)"
      subtitle="Mean progression across assessments by risk tier"
    >
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 14, right: 18, left: -16, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis dataKey="test" tick={{ fontSize: 12, fontWeight: 600, fill: 'var(--chart-axis)' }} />
            <YAxis domain={[0, 20]} tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend verticalAlign="top" height={24} wrapperStyle={{ fontSize: '11px' }} />
            <ReferenceLine y={10} stroke={COLORS.slate} strokeDasharray="4 4" label={{ value: 'Pass (10)', fontSize: 10, fill: 'var(--chart-axis)', position: 'insideTopRight' }} />
            <Line type="monotone" dataKey="LOW" name="LOW Risk" stroke={COLORS.low} strokeWidth={2.5} dot={{ r: 4.5 }} connectNulls />
            <Line type="monotone" dataKey="MEDIUM" name="MEDIUM Risk" stroke={COLORS.medium} strokeWidth={2.5} dot={{ r: 4.5 }} connectNulls />
            <Line type="monotone" dataKey="HIGH" name="HIGH Risk" stroke={COLORS.high} strokeWidth={2.5} dot={{ r: 4.5 }} connectNulls />
            <Line type="monotone" dataKey="Overall" name="Overall Avg" stroke={COLORS.navy} strokeWidth={2} strokeDasharray="5 4" dot={{ r: 3.5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

/** 5. Box plot — Absences by Risk Level */
export function AbsencesBoxPlotCard({ data = [] }) {
  return (
    <Card
      title="5. Absences by Risk Level (Box Plot)"
      subtitle="IQR spread, median, mean & outlier points per risk tier"
    >
      <BoxPlotChart data={data} height={242} />
    </Card>
  );
}

/** 6. Bar chart — Average Risk Percentage by Study Time */
export function StudyTimeBarChart({ data = [] }) {
  return (
    <Card
      title="6. Average Risk % by Study Time"
      subtitle="Mean predicted risk score across weekly study levels"
    >
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 14, left: -14, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
            <XAxis dataKey="shortLabel" tick={{ fontSize: 10.5, fill: 'var(--chart-axis)' }} />
            <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(val, name, props) => [
                `${val}% (actual at-risk: ${props.payload.atRiskPct}%, n=${props.payload.students})`,
                'Avg Predicted Risk',
              ]}
            />
            <Bar dataKey="avgRiskPct" fill={COLORS.royal} radius={[8, 8, 0, 0]} maxBarSize={56}>
              {data.map((_, idx) => (
                <Cell
                  key={`st-${idx}`}
                  fill={['#1F3864', '#2563EB', '#4F46E5', '#7C3AED'][idx % 4]}
                />
              ))}
              <LabelList
                dataKey="avgRiskPct"
                position="top"
                formatter={(v) => `${Math.round(v)}%`}
                style={{ fontSize: 11, fontWeight: 700, fill: 'var(--chart-axis)' }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

/** 7. Histogram — Final Grade (G3) Distribution */
export function GradeHistogramChart({ data = [] }) {
  return (
    <Card
      title="7. Final Grade (G3) Distribution"
      subtitle="Red bars below pass mark (10/20) are classified as At Risk"
    >
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 14, right: 14, left: -18, bottom: 8 }} barCategoryGap={2}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
            <XAxis
              dataKey="grade"
              tick={{ fontSize: 10.5, fill: 'var(--chart-axis)' }}
              label={{ value: 'Final Grade G3 (0–20)', position: 'insideBottom', offset: -4, fontSize: 10.5, fill: 'var(--chart-axis)' }}
            />
            <YAxis tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(val, _, props) => [`${val} students`, `G3 = ${props.payload.grade} (${props.payload.status})`]}
            />
            <ReferenceLine
              x="10"
              stroke={COLORS.high}
              strokeWidth={2}
              strokeDasharray="4 4"
              label={{ value: 'Pass (10)', position: 'top', fill: COLORS.high, fontSize: 10, fontWeight: 700 }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {data.map((entry) => (
                <Cell key={`g-${entry.grade}`} fill={entry.gradeNum < 10 ? COLORS.high : COLORS.navyMid} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

/** 8. Heatmap — Correlation Between Important Features */
export function HeatmapCard({ data, compact = false }) {
  return (
    <Card
      title="8. Correlation Heatmap"
      subtitle="Pairwise Pearson correlations between numeric features"
    >
      <CorrelationHeatmap data={data} compact={compact} />
    </Card>
  );
}

/** 9. Pie chart — At-Risk vs Not-at-Risk Students */
export function StatusPieChart({ data = [] }) {
  const statusColors = { 'Not at risk': COLORS.low, 'At risk': COLORS.high };
  return (
    <Card
      title="9. At-Risk vs Not-at-Risk Students"
      subtitle="Binary target outcome (at_risk = 1 if G3 < 10)"
    >
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="47%"
              outerRadius={84}
              label={({ name, pct }) => `${pct}%`}
              labelLine={false}
              strokeWidth={2}
              stroke="#ffffff"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={statusColors[entry.name] || COLORS.royal} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value, name, props) => [`${value} students (${props.payload.pct}%)`, name]}
            />
            <Legend verticalAlign="bottom" height={24} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
