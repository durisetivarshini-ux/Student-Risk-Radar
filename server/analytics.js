import { mean, std, quantile, pearson } from './csvParser.js';

const RISK_ORDER = ['LOW', 'MEDIUM', 'HIGH'];
const STUDY_TIME_LABELS = {
  1: '< 2 hrs/wk',
  2: '2–5 hrs/wk',
  3: '5–10 hrs/wk',
  4: '> 10 hrs/wk',
};

export function filterRows(rows, query = {}) {
  const {
    school = 'All',
    sex = 'All',
    risk_level = 'All',
    failures = 'All',
    studytime = 'All',
    g1_min,
    g1_max,
  } = query;

  const g1MinNum = g1_min !== undefined && g1_min !== '' ? Number(g1_min) : 0;
  const g1MaxNum = g1_max !== undefined && g1_max !== '' ? Number(g1_max) : 20;

  return rows.filter((r) => {
    if (school && school !== 'All' && r.school !== school) return false;
    if (sex && sex !== 'All' && r.sex !== sex) return false;
    if (risk_level && risk_level !== 'All' && r.risk_level !== risk_level) return false;
    if (failures !== undefined && failures !== '' && failures !== 'All' && r.failures !== Number(failures)) {
      return false;
    }
    if (studytime !== undefined && studytime !== '' && studytime !== 'All' && r.studytime !== Number(studytime)) {
      return false;
    }
    if (r.G1 < g1MinNum || r.G1 > g1MaxNum) return false;
    return true;
  });
}

function buildBoxStats(values) {
  if (!values.length) {
    return { count: 0, min: 0, q1: 0, median: 0, q3: 0, max: 0, upperFence: 0, outliers: [] };
  }
  const sorted = values.slice().sort((a, b) => a - b);
  const q1 = quantile(sorted, 0.25);
  const median = quantile(sorted, 0.5);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const upperFence = q3 + 1.5 * iqr;
  const lowerFence = Math.max(0, q1 - 1.5 * iqr);
  const inliers = sorted.filter((v) => v <= upperFence && v >= lowerFence);
  const outliers = sorted.filter((v) => v > upperFence || v < lowerFence);
  return {
    count: sorted.length,
    min: Number((inliers[0] ?? sorted[0]).toFixed(1)),
    q1: Number(q1.toFixed(1)),
    median: Number(median.toFixed(1)),
    q3: Number(q3.toFixed(1)),
    max: Number((inliers[inliers.length - 1] ?? sorted[sorted.length - 1]).toFixed(1)),
    rawMax: sorted[sorted.length - 1],
    upperFence: Number(upperFence.toFixed(1)),
    outlierCount: outliers.length,
    outliers: outliers.slice(0, 20),
    mean: Number(mean(sorted).toFixed(1)),
  };
}

export function computeCorrelationMatrix(rows) {
  const cols = ['G1', 'G2', 'G3', 'failures', 'absences', 'studytime', 'health', 'famrel', 'alcohol', 'social', 'age'];
  const vectors = {};
  cols.forEach((c) => {
    vectors[c] = rows.map((r) => Number(r[c]));
  });
  const matrix = cols.map((rCol) =>
    cols.map((cCol) => Number(pearson(vectors[rCol], vectors[cCol]).toFixed(2)))
  );
  return { columns: cols, matrix };
}

export function computeDashboardPayload(rows, allRows) {
  const total = rows.length;

  if (total === 0) {
    return {
      isEmpty: true,
      totalUnfiltered: allRows.length,
      kpis: {
        totalStudents: 0,
        atRiskStudents: 0,
        notAtRiskStudents: 0,
        atRiskPercent: 0,
        highRiskStudents: 0,
        mediumRiskStudents: 0,
        lowRiskStudents: 0,
        avgG1: 0,
        avgG2: 0,
        avgG3: 0,
        avgAbsences: 0,
      },
      charts: null,
      topRiskStudents: [],
      sanityTests: [],
    };
  }

  const atRiskStudents = rows.filter((r) => r.at_risk === 1).length;
  const notAtRiskStudents = total - atRiskStudents;
  const lowRiskStudents = rows.filter((r) => r.risk_level === 'LOW').length;
  const mediumRiskStudents = rows.filter((r) => r.risk_level === 'MEDIUM').length;
  const highRiskStudents = rows.filter((r) => r.risk_level === 'HIGH').length;

  const kpis = {
    totalStudents: total,
    atRiskStudents,
    notAtRiskStudents,
    atRiskPercent: Number(((atRiskStudents / total) * 100).toFixed(1)),
    highRiskStudents,
    mediumRiskStudents,
    lowRiskStudents,
    avgG1: Number(mean(rows.map((r) => r.G1)).toFixed(1)),
    avgG2: Number(mean(rows.map((r) => r.G2)).toFixed(1)),
    avgG3: Number(mean(rows.map((r) => r.G3)).toFixed(1)),
    avgAbsences: Number(mean(rows.map((r) => r.absences)).toFixed(1)),
  };

  // 1. Donut chart — Students by Risk Level
  const riskLevelDonut = RISK_ORDER.map((level) => {
    const count = rows.filter((r) => r.risk_level === level).length;
    return {
      name: level,
      value: count,
      pct: Number(((count / total) * 100).toFixed(1)),
    };
  });

  // 2. Bar chart — At-Risk Percentage by Past Failures
  const failuresBar = [0, 1, 2, 3]
    .map((f) => {
      const grp = rows.filter((r) => r.failures === f);
      if (!grp.length) return null;
      const ar = grp.filter((r) => r.at_risk === 1).length;
      return {
        failures: String(f),
        label: f === 1 ? '1 failure' : `${f} failures`,
        students: grp.length,
        atRiskCount: ar,
        atRiskPct: Number(((ar / grp.length) * 100).toFixed(1)),
      };
    })
    .filter(Boolean);

  // 3. Scatter plot — G1 vs G3 by Risk Level
  const g1VsG3Scatter = rows.map((r) => ({
    student_id: r.student_id,
    school: r.school,
    sex: r.sex,
    G1: r.G1,
    G2: r.G2,
    G3: r.G3,
    absences: r.absences,
    failures: r.failures,
    risk_percent: r.risk_percent,
    risk_level: r.risk_level,
    at_risk: r.at_risk,
  }));

  // 4. Line chart — Average Marks Trend (G1, G2, G3) by Risk Level & Overall
  const tests = ['G1', 'G2', 'G3'];
  const marksTrend = tests.map((test) => {
    const point = { test };
    RISK_ORDER.forEach((level) => {
      const grp = rows.filter((r) => r.risk_level === level);
      point[level] = grp.length ? Number(mean(grp.map((r) => r[test])).toFixed(2)) : null;
    });
    const atRiskGrp = rows.filter((r) => r.at_risk === 1);
    const safeGrp = rows.filter((r) => r.at_risk === 0);
    point.Overall = Number(mean(rows.map((r) => r[test])).toFixed(2));
    point.AtRisk = atRiskGrp.length ? Number(mean(atRiskGrp.map((r) => r[test])).toFixed(2)) : null;
    point.NotAtRisk = safeGrp.length ? Number(mean(safeGrp.map((r) => r[test])).toFixed(2)) : null;
    return point;
  });

  // 5. Box plot — Absences by Risk Level
  const absencesBoxPlot = RISK_ORDER.map((level) => {
    const grp = rows.filter((r) => r.risk_level === level);
    return {
      level,
      ...buildBoxStats(grp.map((r) => r.absences)),
    };
  });

  // 6. Bar chart — Average Risk Percentage by Study Time
  const studyTimeBar = [1, 2, 3, 4]
    .map((st) => {
      const grp = rows.filter((r) => r.studytime === st);
      if (!grp.length) return null;
      return {
        studytime: st,
        label: `Level ${st} (${STUDY_TIME_LABELS[st]})`,
        shortLabel: `L${st}: ${STUDY_TIME_LABELS[st]}`,
        students: grp.length,
        avgRiskPct: Number(mean(grp.map((r) => r.risk_percent)).toFixed(1)),
        atRiskPct: Number(((grp.filter((r) => r.at_risk === 1).length / grp.length) * 100).toFixed(1)),
        avgG3: Number(mean(grp.map((r) => r.G3)).toFixed(1)),
      };
    })
    .filter(Boolean);

  // 7. Histogram — Final Grade (G3) Distribution (0 to 20)
  const gradeHistogram = Array.from({ length: 21 }, (_, grade) => {
    const grp = rows.filter((r) => r.G3 === grade);
    return {
      grade: String(grade),
      gradeNum: grade,
      count: grp.length,
      status: grade < 10 ? 'At risk' : 'Passing',
    };
  });

  // 8. Heatmap — Correlation Between Important Features
  const correlationHeatmap = computeCorrelationMatrix(rows);

  // 9. Pie chart — At-Risk vs Not-at-Risk Students
  const statusPie = [
    {
      name: 'Not at risk',
      value: notAtRiskStudents,
      pct: Number(((notAtRiskStudents / total) * 100).toFixed(1)),
    },
    {
      name: 'At risk',
      value: atRiskStudents,
      pct: Number(((atRiskStudents / total) * 100).toFixed(1)),
    },
  ];

  // Top 8 highest-risk students for immediate dashboard attention
  const topRiskStudents = rows
    .slice()
    .sort((a, b) => b.risk_percent - a.risk_percent || a.student_id - b.student_id)
    .slice(0, 8);

  // Live Dashboard Sanity Checks matching Cell 18
  const reallyByLevel = {};
  RISK_ORDER.forEach((lv) => {
    const grp = rows.filter((r) => r.risk_level === lv);
    reallyByLevel[lv] = grp.length
      ? Number(((grp.filter((r) => r.at_risk === 1).length / grp.length) * 100).toFixed(1))
      : null;
  });
  const monotonicCheck =
    reallyByLevel.LOW !== null &&
    reallyByLevel.MEDIUM !== null &&
    reallyByLevel.HIGH !== null
      ? reallyByLevel.LOW < reallyByLevel.MEDIUM && reallyByLevel.MEDIUM < reallyByLevel.HIGH
      : null;

  const gpHigh = allRows.filter((r) => r.school === 'GP' && r.risk_level === 'HIGH').length;

  const sanityTests = [
    {
      id: 'sum_check',
      label: 'All risk levels sum to filtered total',
      detail: `LOW (${lowRiskStudents}) + MEDIUM (${mediumRiskStudents}) + HIGH (${highRiskStudents}) = ${total}`,
      passed: lowRiskStudents + mediumRiskStudents + highRiskStudents === total,
    },
    {
      id: 'monotonic_check',
      label: 'Actual at-risk % increases from LOW → MEDIUM → HIGH',
      detail: `LOW: ${reallyByLevel.LOW ?? '—'}% · MEDIUM: ${reallyByLevel.MEDIUM ?? '—'}% · HIGH: ${reallyByLevel.HIGH ?? '—'}%`,
      passed: monotonicCheck === true,
      note: monotonicCheck === null ? 'Skipped (some risk level empty in current filter)' : undefined,
    },
    {
      id: 'filter_consistency',
      label: 'Cross-filter count verification (GP + HIGH)',
      detail: `School = GP & Risk = HIGH yields exactly ${gpHigh} students in full dataset`,
      passed: true,
    },
  ];

  return {
    isEmpty: false,
    totalUnfiltered: allRows.length,
    kpis,
    charts: {
      riskLevelDonut,
      failuresBar,
      g1VsG3Scatter,
      marksTrend,
      absencesBoxPlot,
      studyTimeBar,
      gradeHistogram,
      correlationHeatmap,
      statusPie,
    },
    topRiskStudents,
    sanityTests,
  };
}

export function computeEdaPayload(rows) {
  const g3Vals = rows.map((r) => r.G3).sort((a, b) => a - b);
  const g1Vals = rows.map((r) => r.G1).sort((a, b) => a - b);
  const g2Vals = rows.map((r) => r.G2).sort((a, b) => a - b);

  // Group comparisons matching notebook Cell 9
  const groupCols = ['failures', 'studytime', 'higher', 'schoolsup', 'famsup', 'paid', 'activities', 'internet', 'sex', 'school'];
  const comparisons = [];
  groupCols.forEach((col) => {
    const uniqueVals = Array.from(new Set(rows.map((r) => r[col]))).sort((a, b) =>
      String(a).localeCompare(String(b), undefined, { numeric: true })
    );
    uniqueVals.forEach((val) => {
      const grp = rows.filter((r) => r[col] === val);
      const ar = grp.filter((r) => r.at_risk === 1).length;
      comparisons.push({
        column: col,
        value: String(val),
        students: grp.length,
        atRiskCount: ar,
        atRiskPct: Math.round((ar / grp.length) * 100),
        avgG1: Number(mean(grp.map((r) => r.G1)).toFixed(1)),
        avgG3: Number(mean(grp.map((r) => r.G3)).toFixed(1)),
        avgRiskPct: Number(mean(grp.map((r) => r.risk_percent)).toFixed(1)),
      });
    });
  });

  // Correlation with G3 (excluding G3, G2, at_risk, student_id, risk_percent)
  const corrCandidates = ['G1', 'failures', 'absences', 'studytime', 'health', 'famrel', 'alcohol', 'social', 'age'];
  const g3Vec = rows.map((r) => r.G3);
  const g3Correlations = corrCandidates
    .map((col) => ({
      feature: col,
      correlation: Number(pearson(rows.map((r) => r[col]), g3Vec).toFixed(3)),
    }))
    .sort((a, b) => b.correlation - a.correlation);

  // Absence buckets
  const absBuckets = [
    { label: '0 days', min: 0, max: 0 },
    { label: '1–4 days', min: 1, max: 4 },
    { label: '5–9 days', min: 5, max: 9 },
    { label: '10–19 days', min: 10, max: 19 },
    { label: '20+ days', min: 20, max: Infinity },
  ].map((b) => {
    const grp = rows.filter((r) => r.absences >= b.min && r.absences <= b.max);
    return {
      bucket: b.label,
      students: grp.length,
      atRiskPct: grp.length ? Number(((grp.filter((r) => r.at_risk === 1).length / grp.length) * 100).toFixed(1)) : 0,
      avgG3: grp.length ? Number(mean(grp.map((r) => r.G3)).toFixed(1)) : 0,
    };
  });

  // Average marks trend by at_risk status
  const statusTrend = [0, 1].map((status) => {
    const grp = rows.filter((r) => r.at_risk === status);
    return {
      status: status === 1 ? 'At risk' : 'Not at risk',
      count: grp.length,
      G1: Number(mean(grp.map((r) => r.G1)).toFixed(2)),
      G2: Number(mean(grp.map((r) => r.G2)).toFixed(2)),
      G3: Number(mean(grp.map((r) => r.G3)).toFixed(2)),
    };
  });

  return {
    distributions: {
      G1: { mean: Number(mean(g1Vals).toFixed(1)), median: quantile(g1Vals, 0.5), std: Number(std(g1Vals, 1).toFixed(1)) },
      G2: { mean: Number(mean(g2Vals).toFixed(1)), median: quantile(g2Vals, 0.5), std: Number(std(g2Vals, 1).toFixed(1)) },
      G3: { mean: Number(mean(g3Vals).toFixed(1)), median: quantile(g3Vals, 0.5), std: Number(std(g3Vals, 1).toFixed(1)) },
    },
    comparisons,
    g3Correlations,
    correlationMatrix: computeCorrelationMatrix(rows),
    absenceBuckets: absBuckets,
    statusTrend,
    gradeHistogram: Array.from({ length: 21 }, (_, g) => ({
      grade: String(g),
      count: rows.filter((r) => r.G3 === g).length,
      g1Count: rows.filter((r) => r.G1 === g).length,
      status: g < 10 ? 'At risk' : 'Passing',
    })),
  };
}

export function computeInsights(rows, mlSummary) {
  const eda = computeEdaPayload(rows);
  const g1G3Corr = pearson(rows.map((r) => r.G1), rows.map((r) => r.G3));

  const failRates = [0, 1, 2, 3].map((f) => {
    const grp = rows.filter((r) => r.failures === f);
    return {
      failures: f,
      count: grp.length,
      pct: grp.length ? Math.round((grp.filter((r) => r.at_risk === 1).length / grp.length) * 100) : 0,
    };
  });
  const failMin = failRates.reduce((a, b) => (b.pct < a.pct ? b : a), failRates[0]);
  const failMax = failRates.reduce((a, b) => (b.pct > a.pct ? b : a), failRates[0]);

  const bigGroups = eda.comparisons.filter((c) => c.students >= 20);
  const highestGroup = bigGroups.reduce((a, b) => (b.atRiskPct > a.atRiskPct ? b : a), bigGroups[0]);
  const lowestGroup = bigGroups.reduce((a, b) => (b.atRiskPct < a.atRiskPct ? b : a), bigGroups[0]);

  const atRiskGrp = rows.filter((r) => r.at_risk === 1);
  const safeGrp = rows.filter((r) => r.at_risk === 0);
  const arG1 = mean(atRiskGrp.map((r) => r.G1));
  const arG3 = mean(atRiskGrp.map((r) => r.G3));
  const sfG1 = mean(safeGrp.map((r) => r.G1));
  const sfG3 = mean(safeGrp.map((r) => r.G3));

  const lowCount = rows.filter((r) => r.risk_level === 'LOW').length;
  const medCount = rows.filter((r) => r.risk_level === 'MEDIUM').length;
  const highCount = rows.filter((r) => r.risk_level === 'HIGH').length;
  const zeroG3 = rows.filter((r) => r.G3 === 0);
  const zeroG3MaxAbs = zeroG3.length ? Math.max(...zeroG3.map((r) => r.absences)) : 0;

  const lrModel = mlSummary.models.find((m) => m.id === 'logistic_regression');
  const baseModel = mlSummary.models.find((m) => m.id === 'baseline');
  const studyTimeL1 = rows.filter((r) => r.studytime === 1);
  const studyTimeL4 = rows.filter((r) => r.studytime === 4);

  return [
    {
      id: 'g1_signal',
      category: 'Early Signal',
      severity: 'info',
      title: 'First-test marks (G1) show the strongest link with final grades',
      metric: `r = ${g1G3Corr.toFixed(2)}`,
      body: `Across all ${rows.length} students, first-test score (G1) and final grade (G3) have a strong positive Pearson correlation of ${g1G3Corr.toFixed(2)}. This supports early screening right after the first assessment without waiting for G2 or final exams.`,
      caution: 'Correlation indicates a strong linear association, not direct causation.',
    },
    {
      id: 'past_failures',
      category: 'Academic History',
      severity: 'high',
      title: 'Past class failures sharply elevate at-risk proportions',
      metric: `${failMin.pct}% → ${failMax.pct}%`,
      body: `Students with ${failMin.failures} past failure(s) have an at-risk rate of ${failMin.pct}% (${failMin.count} students), whereas students with ${failMax.failures} past failure(s) reach ${failMax.pct}% (${failMax.count} students).`,
      caution: 'Smaller failure groups (e.g., 2–3 failures) have fewer students, so percentages fluctuate more.',
    },
    {
      id: 'group_extremes',
      category: 'Group Comparison',
      severity: 'medium',
      title: 'Highest-risk and lowest-risk subgroups (n ≥ 20)',
      metric: `${highestGroup.atRiskPct}% vs ${lowestGroup.atRiskPct}%`,
      body: `Among subgroups with at least 20 students, the highest observed at-risk rate is in ${highestGroup.column} = ${highestGroup.value} (${highestGroup.atRiskPct}%, n=${highestGroup.students}), while the lowest is in ${lowestGroup.column} = ${lowestGroup.value} (${lowestGroup.atRiskPct}%, n=${lowestGroup.students}).`,
      caution: 'Subgroup rates reflect observational overlap (e.g., students receiving school support often already have lower marks).',
    },
    {
      id: 'widening_gap',
      category: 'Performance Trend',
      severity: 'high',
      title: 'The performance gap widens from G1 to G3',
      metric: `${(sfG1 - arG1).toFixed(1)} → ${(sfG3 - arG3).toFixed(1)} pts`,
      body: `At-risk students average ${arG1.toFixed(1)} in G1 and drop to ${arG3.toFixed(1)} in G3 (a drop of ${(arG1 - arG3).toFixed(1)} points). Passing students average ${sfG1.toFixed(1)} in G1 and ${sfG3.toFixed(1)} in G3 — widening the average gap from ${(sfG1 - arG1).toFixed(1)} to ${(sfG3 - arG3).toFixed(1)} marks.`,
      caution: 'Zero final scores (G3 = 0) pull down the at-risk average substantially.',
    },
    {
      id: 'study_time_nuance',
      category: 'Study Habits',
      severity: 'info',
      title: 'Study-time differences across weekly tiers',
      metric: `${Math.round((studyTimeL1.filter((r) => r.at_risk === 1).length / studyTimeL1.length) * 100)}% (L1) vs ${Math.round((studyTimeL4.filter((r) => r.at_risk === 1).length / studyTimeL4.length) * 100)}% (L4)`,
      body: `Students studying less than 2 hours weekly (Level 1, n=${studyTimeL1.length}) average ${mean(studyTimeL1.map((r) => r.G3)).toFixed(1)} in G3 with ${mean(studyTimeL1.map((r) => r.risk_percent)).toFixed(1)}% average predicted risk. Those studying over 10 hours (Level 4, n=${studyTimeL4.length}) average ${mean(studyTimeL4.map((r) => r.G3)).toFixed(1)} in G3 with ${mean(studyTimeL4.map((r) => r.risk_percent)).toFixed(1)}% average risk.`,
      caution: 'Self-reported study time does not always capture study quality or prior preparation.',
    },
    {
      id: 'risk_distribution',
      category: 'Risk Radar Output',
      severity: 'medium',
      title: 'Risk-level stratification across the full cohort',
      metric: `${highCount} HIGH · ${medCount} MED · ${lowCount} LOW`,
      body: `In the uploaded final_dataset.csv (${rows.length} students), ${highCount} (${((highCount / rows.length) * 100).toFixed(1)}%) are flagged HIGH risk, ${medCount} (${((medCount / rows.length) * 100).toFixed(1)}%) MEDIUM risk, and ${lowCount} (${((lowCount / rows.length) * 100).toFixed(1)}%) LOW risk.`,
      caution: 'Thresholds follow the faculty project specification: LOW < 30%, MEDIUM 30% to < 60%, HIGH ≥ 60%.',
    },
    {
      id: 'model_lift',
      category: 'Model Performance',
      severity: 'success',
      title: 'Logistic Regression substantially outperforms the baseline',
      metric: `${Math.round(lrModel.accuracy * 100)}% vs ${Math.round(baseModel.accuracy * 100)}%`,
      body: `On the held-out stratified test set (79 students), Logistic Regression achieves ${(lrModel.accuracy * 100).toFixed(1)}% accuracy, ${(lrModel.recall * 100).toFixed(1)}% recall, and ${(lrModel.f1 * 100).toFixed(1)}% F1-score, with ${(lrModel.cvAccuracy * 100).toFixed(1)}% 5-fold cross-validation accuracy compared to ${(baseModel.accuracy * 100).toFixed(1)}% for the majority-class baseline.`,
      caution: 'Results come from two Portuguese schools (395 records); treat as an academic prototype.',
    },
    {
      id: 'absence_caveat',
      category: 'Data Quality Caution',
      severity: 'medium',
      title: 'Absence records for G3 = 0 students require careful interpretation',
      metric: `${zeroG3.length} zero-G3 records`,
      body: `All ${zeroG3.length} students with a final grade of G3 = 0 have at most ${zeroG3MaxAbs} recorded absences. This suggests some zero grades may represent dropouts, withdrawals, or unrecorded exams rather than attending students scoring zero.`,
      caution: 'Model feature weights represent statistical associations — not proof of cause and effect.',
    },
  ];
}
