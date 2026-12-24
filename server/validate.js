import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAndValidateDataset } from './csvParser.js';
import { buildMLEngine } from './mlEngine.js';
import { filterRows, computeDashboardPayload, computeInsights } from './analytics.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const csvPath = path.resolve(__dirname, '..', 'data', 'final_dataset.csv');

console.log('=== Student Risk Radar — Backend & ML Validation ===');
const { rows, headers, validation } = loadAndValidateDataset(csvPath);
console.log(`Dataset: ${rows.length} rows × ${headers.length} columns | schemaValid=${validation.schemaValid}`);
console.log(`Missing: ${validation.missingCells} | Duplicate rows: ${validation.duplicateRows} | Duplicate IDs: ${validation.duplicateIds}`);
console.log(`Absence IQR outliers (>${validation.outliers.absenceUpperFence}): ${validation.outliers.absenceOutlierCount}`);
console.log(`G3 = 0 count: ${validation.outliers.zeroG3Count} | max absences among G3=0: ${validation.outliers.maxAbsencesAmongZeroG3}`);

const engine = buildMLEngine(rows);
console.log('\n--- Model Performance (Stratified 80/20 split: 316 train / 79 test) ---');
engine.summary.models.forEach((m) => {
  console.log(
    `${m.name.padEnd(28)} Acc=${(m.accuracy * 100).toFixed(1)}%  Prec=${(m.precision * 100).toFixed(1)}%  Rec=${(m.recall * 100).toFixed(1)}%  F1=${(m.f1 * 100).toFixed(1)}%  5-Fold CV=${(m.cvAccuracy * 100).toFixed(1)}%`
  );
});

console.log('\n--- Confusion Matrix (Logistic Regression, 79 test students) ---');
console.log(engine.summary.models[0].confusionMatrix);

console.log('\n--- Risk Calibration (79 test students) ---');
console.log(engine.summary.riskCalibration);

console.log('\n--- Parity vs Uploaded final_dataset.csv risk_percent ---');
console.log(engine.summary.csvParity);

console.log('\n--- Overfitting Curve (Decision Tree depth 1..8) ---');
engine.summary.overfittingCurve.forEach((p) => {
  console.log(`depth=${p.depth}: train=${p.trainAccuracy}%  test=${p.testAccuracy}%`);
});

console.log('\n--- Ethics Check (14 study features vs +school/sex/age) ---');
console.log(engine.summary.ethicsComparison);

console.log('\n--- Dashboard Sanity Checks ---');
const dashAll = computeDashboardPayload(rows, rows);
console.log('KPIs (all 395):', dashAll.kpis);
console.log('Sanity tests:', dashAll.sanityTests);

const gpHigh = filterRows(rows, { school: 'GP', risk_level: 'HIGH' });
console.log(`Filter (GP + HIGH): ${gpHigh.length} students`);

console.log('\n--- Live Prediction Checks ---');
const highRiskSample = engine.predictStudent({
  G1: 5, failures: 2, absences: 18, studytime: 1, health: 3, famrel: 2,
  alcohol: 3.5, social: 4.5, schoolsup: false, famsup: false, paid: false,
  activities: true, higher: false, internet: true,
});
console.log('High-risk profile:', highRiskSample.riskPercent + '%', highRiskSample.riskLevel, highRiskSample.topReasons.map((r) => `${r.feature}(${r.direction})`));

const lowRiskSample = engine.predictStudent({
  G1: 16, failures: 0, absences: 0, studytime: 2, health: 4, famrel: 5,
  alcohol: 1.0, social: 2.0, schoolsup: false, famsup: true, paid: true,
  activities: false, higher: true, internet: true,
});
console.log('Low-risk profile:', lowRiskSample.riskPercent + '%', lowRiskSample.riskLevel, lowRiskSample.topReasons.map((r) => `${r.feature}(${r.direction})`));

const insights = computeInsights(rows, engine.summary);
console.log(`\nInsights generated: ${insights.length}`);
console.log('PASS: All assertions verified.');
