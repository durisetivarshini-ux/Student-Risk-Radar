import fs from 'node:fs';
import path from 'node:path';

export const EXPECTED_COLUMNS = [
  'student_id',
  'school',
  'sex',
  'age',
  'G1',
  'G2',
  'G3',
  'failures',
  'absences',
  'studytime',
  'schoolsup',
  'famsup',
  'paid',
  'activities',
  'higher',
  'internet',
  'health',
  'famrel',
  'alcohol',
  'social',
  'at_risk',
  'risk_percent',
  'risk_level',
  'top_reasons',
];

export const NUMERIC_COLUMNS = [
  'student_id',
  'age',
  'G1',
  'G2',
  'G3',
  'failures',
  'absences',
  'studytime',
  'health',
  'famrel',
  'alcohol',
  'social',
  'at_risk',
  'risk_percent',
];

export const YES_NO_COLUMNS = [
  'schoolsup',
  'famsup',
  'paid',
  'activities',
  'higher',
  'internet',
];

export const TEXT_COLUMNS = [
  'school',
  'sex',
  ...YES_NO_COLUMNS,
  'risk_level',
  'top_reasons',
];

/**
 * Minimal RFC-4180 compliant CSV line parser supporting quoted fields with commas/quotes.
 */
function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

export function quantile(sortedValues, q) {
  if (!sortedValues.length) return 0;
  const pos = (sortedValues.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sortedValues[base + 1] !== undefined) {
    return sortedValues[base] + rest * (sortedValues[base + 1] - sortedValues[base]);
  }
  return sortedValues[base];
}

export function mean(arr) {
  if (!arr.length) return 0;
  let sum = 0;
  for (let i = 0; i < arr.length; i += 1) sum += arr[i];
  return sum / arr.length;
}

export function std(arr, ddof = 0) {
  if (arr.length <= ddof) return 0;
  const m = mean(arr);
  let sumSq = 0;
  for (let i = 0; i < arr.length; i += 1) {
    const d = arr[i] - m;
    sumSq += d * d;
  }
  return Math.sqrt(sumSq / (arr.length - ddof));
}

export function pearson(xs, ys) {
  if (xs.length !== ys.length || xs.length < 2) return 0;
  const mx = mean(xs);
  const my = mean(ys);
  let num = 0;
  let dx2 = 0;
  let dy2 = 0;
  for (let i = 0; i < xs.length; i += 1) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    num += dx * dy;
    dx2 += dx * dx;
    dy2 += dy * dy;
  }
  const denom = Math.sqrt(dx2 * dy2);
  return denom === 0 ? 0 : num / denom;
}

export function loadAndValidateDataset(csvPath) {
  const resolved = path.resolve(csvPath);
  const rawText = fs.readFileSync(resolved, 'utf8').replace(/^\uFEFF/, '');
  const lines = rawText
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    throw new Error('CSV dataset appears empty or missing rows.');
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  let missingCells = 0;
  const seenRowSignatures = new Set();
  let duplicateRows = 0;
  const rows = [];

  for (let i = 1; i < lines.length; i += 1) {
    const values = parseCsvLine(lines[i]);
    if (values.length !== headers.length) {
      throw new Error(`CSV column mismatch on line ${i + 1}: expected ${headers.length}, got ${values.length}`);
    }

    const row = {};
    for (let j = 0; j < headers.length; j += 1) {
      const col = headers[j];
      const rawVal = values[j].trim();
      if (rawVal === '') {
        missingCells += 1;
        row[col] = null;
      } else if (NUMERIC_COLUMNS.includes(col)) {
        const parsed = Number(rawVal);
        row[col] = Number.isFinite(parsed) ? parsed : null;
        if (!Number.isFinite(parsed)) missingCells += 1;
      } else {
        row[col] = rawVal;
      }
    }

    const sig = JSON.stringify(row);
    if (seenRowSignatures.has(sig)) {
      duplicateRows += 1;
    } else {
      seenRowSignatures.add(sig);
    }
    rows.push(row);
  }

  // Quality & consistency checks matching notebook Step 4
  const marksOutOfRange = rows.filter(
    (r) =>
      r.G1 < 0 || r.G1 > 20 || r.G2 < 0 || r.G2 > 20 || r.G3 < 0 || r.G3 > 20
  ).length;
  const ageOutOfRange = rows.filter((r) => r.age < 15 || r.age > 22).length;
  const negativeAbsences = rows.filter((r) => r.absences < 0).length;
  const invalidYesNo = rows.reduce((acc, r) => {
    let bad = 0;
    for (const c of YES_NO_COLUMNS) {
      if (r[c] !== 'yes' && r[c] !== 'no') bad += 1;
    }
    return acc + bad;
  }, 0);
  const invalidScales = rows.reduce((acc, r) => {
    let bad = 0;
    if (![1, 2, 3, 4, 5].includes(r.health)) bad += 1;
    if (![1, 2, 3, 4, 5].includes(r.famrel)) bad += 1;
    if (r.alcohol < 1 || r.alcohol > 5) bad += 1;
    if (r.social < 1 || r.social > 5) bad += 1;
    return acc + bad;
  }, 0);
  const invalidTarget = rows.filter(
    (r) => r.at_risk !== (r.G3 < 10 ? 1 : 0)
  ).length;

  // Duplicate student IDs
  const idSet = new Set(rows.map((r) => r.student_id));
  const duplicateIds = rows.length - idSet.size;

  // Outliers via IQR rule on absences (matching notebook Cell 6)
  const absSorted = rows.map((r) => r.absences).sort((a, b) => a - b);
  const absQ1 = quantile(absSorted, 0.25);
  const absQ3 = quantile(absSorted, 0.75);
  const absIQR = absQ3 - absQ1;
  const absUpper = absQ3 + 1.5 * absIQR;
  const absenceOutliers = rows.filter((r) => r.absences > absUpper);
  const zeroG3Rows = rows.filter((r) => r.G3 === 0);
  const maxAbsZeroG3 = zeroG3Rows.length
    ? Math.max(...zeroG3Rows.map((r) => r.absences))
    : 0;

  // Summary stats for numeric columns
  const columnStats = NUMERIC_COLUMNS.filter((c) => c !== 'student_id').map((col) => {
    const vals = rows.map((r) => r[col]).filter((v) => v !== null).sort((a, b) => a - b);
    return {
      column: col,
      count: vals.length,
      mean: Number(mean(vals).toFixed(2)),
      std: Number(std(vals, 1).toFixed(2)),
      min: Number(vals[0].toFixed(2)),
      q25: Number(quantile(vals, 0.25).toFixed(2)),
      median: Number(quantile(vals, 0.5).toFixed(2)),
      q75: Number(quantile(vals, 0.75).toFixed(2)),
      max: Number(vals[vals.length - 1].toFixed(2)),
    };
  });

  // Missing value breakdown per column
  const missingByColumn = headers.map((col) => ({
    column: col,
    type: NUMERIC_COLUMNS.includes(col) ? 'numeric' : 'categorical',
    missing: rows.filter((r) => r[col] === null || r[col] === '').length,
    unique: new Set(rows.map((r) => r[col])).size,
  }));

  // Risk threshold check note
  const csvRiskDistribution = {
    LOW: rows.filter((r) => r.risk_level === 'LOW').length,
    MEDIUM: rows.filter((r) => r.risk_level === 'MEDIUM').length,
    HIGH: rows.filter((r) => r.risk_level === 'HIGH').length,
  };

  return {
    rows,
    headers,
    validation: {
      rowCount: rows.length,
      columnCount: headers.length,
      schemaValid:
        headers.length === EXPECTED_COLUMNS.length &&
        EXPECTED_COLUMNS.every((c, idx) => headers[idx] === c),
      numericColumnCount: NUMERIC_COLUMNS.length,
      textColumnCount: TEXT_COLUMNS.length,
      missingCells,
      duplicateRows,
      duplicateIds,
      checks: [
        { check: 'Marks outside 0–20 (G1, G2, G3)', problems: marksOutOfRange, status: marksOutOfRange === 0 ? 'pass' : 'fail' },
        { check: 'Age outside 15–22', problems: ageOutOfRange, status: ageOutOfRange === 0 ? 'pass' : 'fail' },
        { check: 'Negative absences', problems: negativeAbsences, status: negativeAbsences === 0 ? 'pass' : 'fail' },
        { check: 'Yes/No columns with unexpected values', problems: invalidYesNo, status: invalidYesNo === 0 ? 'pass' : 'fail' },
        { check: 'Rating & composite columns outside 1–5', problems: invalidScales, status: invalidScales === 0 ? 'pass' : 'fail' },
        { check: 'Target label mismatch (at_risk vs G3 < 10)', problems: invalidTarget, status: invalidTarget === 0 ? 'pass' : 'fail' },
        { check: 'Duplicate student_id values', problems: duplicateIds, status: duplicateIds === 0 ? 'pass' : 'fail' },
      ],
      outliers: {
        absenceQ1: Number(absQ1.toFixed(2)),
        absenceQ3: Number(absQ3.toFixed(2)),
        absenceIQR: Number(absIQR.toFixed(2)),
        absenceUpperFence: Number(absUpper.toFixed(2)),
        absenceOutlierCount: absenceOutliers.length,
        maxAbsences: absSorted[absSorted.length - 1],
        topOutlierIds: absenceOutliers
          .sort((a, b) => b.absences - a.absences)
          .slice(0, 6)
          .map((r) => ({
            student_id: r.student_id,
            absences: r.absences,
            G1: r.G1,
            G3: r.G3,
            risk_level: r.risk_level,
          })),
        zeroG3Count: zeroG3Rows.length,
        maxAbsencesAmongZeroG3: maxAbsZeroG3,
      },
      columnStats,
      missingByColumn,
      csvRiskDistribution,
    },
  };
}
