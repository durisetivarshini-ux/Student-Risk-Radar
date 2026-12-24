import React from 'react';
import { LayoutDashboard, ArrowRight } from 'lucide-react';
import { SectionHeader, WorkflowMetaStrip, LoadingState } from '../components/UI.jsx';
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

export default function VisualizationsPage({ dashboard, loading, onSelectStudent, onNavigate }) {
  if (loading && !dashboard) return <LoadingState message="Rendering visualization gallery…" />;
  if (!dashboard?.charts) return null;
  const c = dashboard.charts;

  return (
    <div className="space-y-6">
      <SectionHeader
        stepLabel="Faculty Workflow · Step 8"
        title="Data Visualizations Gallery"
        subtitle="All 9 interactive chart types built directly from the 395 real student records — bar, line, histogram, pie, donut, scatter, box plot, and correlation heatmap."
        techniques={['Bar Chart', 'Line Chart', 'Histogram', 'Pie & Donut', 'Scatter Plot', 'Box Plot', 'Heatmap']}
      >
        <button
          onClick={() => onNavigate('dashboard')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white ring-1 ring-inset ring-white/25 transition hover:bg-white/25"
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          Open Filtered Dashboard
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </SectionHeader>

      <WorkflowMetaStrip
        what="Constructed 9 complementary chart types covering distributions, category comparisons, bivariate relationships, temporal grade trends, spread/outliers, and multivariate correlations."
        why="Each chart answers a distinct analytical question that raw summary tables cannot communicate intuitively during evaluation or teacher review."
        result="All charts render dynamically from live API data with interactive hover tooltips, pass-mark annotations, and click-through student inspection."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <FailuresBarChart data={c.failuresBar} />
        <MarksTrendLineChart data={c.marksTrend} />
        <GradeHistogramChart data={c.gradeHistogram} />
        <StatusPieChart data={c.statusPie} />
        <G1VsG3ScatterChart data={c.g1VsG3Scatter} onSelectStudent={onSelectStudent} />
        <AbsencesBoxPlotCard data={c.absencesBoxPlot} />
        <StudyTimeBarChart data={c.studyTimeBar} />
        <RiskLevelDonutChart data={c.riskLevelDonut} />
      </div>

      <HeatmapCard data={c.correlationHeatmap} />
    </div>
  );
}
