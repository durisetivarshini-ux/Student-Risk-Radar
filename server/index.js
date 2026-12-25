import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadAndValidateDataset } from './csvParser.js';
import { buildMLEngine, STUDY_FEATURES, FEATURE_LABELS } from './mlEngine.js';
import {
  filterRows,
  computeDashboardPayload,
  computeEdaPayload,
  computeInsights,
} from './analytics.js';
import {
  authenticateUser,
  registerUser,
  updateUserProfile,
  updateUserPassword,
  isValidEmail,
  isStrongPassword,
  sanitizeUser,
  signToken,
  requireAuth,
  setAuthCookie,
  clearAuthCookie,
  findUserById,
} from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CSV_PATH = fs.existsSync(path.join(process.cwd(), 'data', 'final_dataset.csv'))
  ? path.join(process.cwd(), 'data', 'final_dataset.csv')
  : path.join(ROOT_DIR, 'data', 'final_dataset.csv');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '1mb' }));

// Dynamically load and validate the real uploaded CSV and train ML models on startup
const dataset = loadAndValidateDataset(CSV_PATH);
const mlEngine = buildMLEngine(dataset.rows);
const SERVER_BOOT_TIME = new Date().toISOString();

// ==================== PUBLIC HEALTH ====================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    engine: 'Node.js Express + Exact Scikit-Learn-Equivalent ML Pipeline',
    recordsLoaded: dataset.rows.length,
    columnsLoaded: dataset.headers.length,
    schemaValid: dataset.validation.schemaValid,
    lastUpdated: SERVER_BOOT_TIME,
  });
});

// ==================== AUTHENTICATION ====================
app.post('/api/auth/login', (req, res) => {
  const { email, password, remember } = req.body || {};
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!password || String(password).length < 1) {
    return res.status(400).json({ error: 'Please enter your password.' });
  }
  const user = authenticateUser(email, password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password. If you are new here, switch to the Register tab to create an account.' });
  }
  const token = signToken(user, Boolean(remember));
  setAuthCookie(res, token, Boolean(remember));
  return res.json({
    message: `Welcome back, ${user.name}!`,
    token,
    user: sanitizeUser(user),
  });
});

app.post('/api/auth/demo/:demoKey', (req, res) => {
  const demoIds = {
    student: 'usr_demo_01',
    faculty: 'usr_faculty_01',
  };
  const user = findUserById(demoIds[req.params.demoKey]);
  if (!user || !user.isDemo) {
    return res.status(404).json({ error: 'The requested demo account is unavailable.' });
  }
  const token = signToken(user, true);
  setAuthCookie(res, token, true);
  return res.json({
    message: `Welcome back, ${user.name}!`,
    token,
    user: sanitizeUser(user),
  });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, confirmPassword } = req.body || {};
  if (!name || String(name).trim().length < 2 || String(name).trim().length > 100) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!isStrongPassword(password)) {
    return res.status(400).json({
      error: 'Password must be at least 8 characters and include uppercase, lowercase, and a number.',
    });
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).json({ error: 'Password and confirmation do not match.' });
  }
  const result = registerUser({ name, email, password });
  if (result.error) {
    return res.status(409).json({ error: result.error });
  }
  const token = signToken(result.user, false);
  setAuthCookie(res, token, false);
  return res.status(201).json({
    message: 'Account created successfully.',
    token,
    user: sanitizeUser(result.user),
  });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body || {};
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  return res.json({
    message:
      'Password reset email is not configured for this local deployment. Contact the platform administrator to reset your account.',
  });
});

app.post('/api/auth/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Signed out successfully.' });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.put('/api/auth/profile', requireAuth, (req, res) => {
  const { name, email } = req.body || {};
  const cleanName = String(name || '').trim();
  if (cleanName.length < 2 || cleanName.length > 100) {
    return res.status(400).json({ error: 'Full name must be between 2 and 100 characters.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const result = updateUserProfile(req.user.id, { name: cleanName, email });
  if (result.error) return res.status(409).json({ error: result.error });
  const token = signToken(result.user, false);
  setAuthCookie(res, token, false);
  return res.json({ message: 'Profile updated successfully.', token, user: sanitizeUser(result.user) });
});

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body || {};
  if (!isStrongPassword(newPassword)) {
    return res.status(400).json({
      error: 'New password must be at least 8 characters and include uppercase, lowercase, and a number.',
    });
  }
  if (newPassword !== confirmPassword) {
    return res.status(400).json({ error: 'New password and confirmation do not match.' });
  }

  const result = updateUserPassword(req.user.id, currentPassword, newPassword);
  if (result.error) return res.status(400).json({ error: result.error });
  return res.json({ message: 'Password changed successfully.' });
});

// ==================== PROTECTED ANALYTICS & DATA ENDPOINTS ====================
app.get('/api/dataset/summary', requireAuth, (req, res) => {
  const { validation, headers, rows } = dataset;
  const schools = {
    GP: rows.filter((r) => r.school === 'GP').length,
    MS: rows.filter((r) => r.school === 'MS').length,
  };
  const sexDist = {
    F: rows.filter((r) => r.sex === 'F').length,
    M: rows.filter((r) => r.sex === 'M').length,
  };

  res.json({
    headers,
    validation,
    schools,
    sexDist,
    samplePreview: rows.slice(0, 8),
    lastUpdated: SERVER_BOOT_TIME,
    sourceMeta: {
      datasetName: 'Student Alcohol Consumption (student performance data)',
      owner: 'UCI Machine Learning',
      kaggleLink: 'https://www.kaggle.com/datasets/uciml/student-alcohol-consumption',
      rawFile: 'student-mat.csv (Mathematics course students)',
      processedFile: 'final_dataset.csv',
      originalAuthors: 'P. Cortez and A. Silva (2008), UCI Machine Learning Repository, CC BY 4.0',
      doi: '10.24432/C5TG7T',
      rawShape: { rows: 395, cols: 33 },
      finalShape: { rows: rows.length, cols: headers.length },
      removedRawColsCount: 15,
    },
    transformationSummary: {
      targetRule: 'at_risk = 1 if G3 < 10 else 0',
      engineeredFeatures: [
        { name: 'alcohol', formula: '(Dalc + Walc) / 2', description: 'Combined weekday and weekend alcohol consumption index (1.0–5.0).' },
        { name: 'social', formula: '(goout + freetime) / 2', description: 'Combined going-out and free-time activity index (1.0–5.0).' },
      ],
      encodedBinaryFeatures: [
        { raw: 'schoolsup', encoded: 'schoolsup_yes', mapping: 'yes → 1, no → 0' },
        { raw: 'famsup', encoded: 'famsup_yes', mapping: 'yes → 1, no → 0' },
        { raw: 'paid', encoded: 'paid_yes', mapping: 'yes → 1, no → 0' },
        { raw: 'activities', encoded: 'activities_yes', mapping: 'yes → 1, no → 0' },
        { raw: 'higher', encoded: 'higher_yes', mapping: 'yes → 1, no → 0' },
        { raw: 'internet', encoded: 'internet_yes', mapping: 'yes → 1, no → 0' },
      ],
      excludedForPrediction: [
        { column: 'G2', reason: 'Second-term mark occurs after the early-warning checkpoint (data leakage).' },
        { column: 'G3', reason: 'Final exam grade defines the target label at_risk (data leakage).' },
        { column: 'school, sex, age', reason: 'Excluded from the fair prediction model so students are judged on study habits and marks.' },
      ],
      selectedFeatures: STUDY_FEATURES.map((f) => ({ feature: f, label: FEATURE_LABELS[f] })),
      scalerParams: mlEngine.summary.scalerParams,
      split: mlEngine.summary.split,
    },
  });
});

app.get('/api/dashboard', requireAuth, (req, res) => {
  const filtered = filterRows(dataset.rows, req.query);
  const payload = computeDashboardPayload(filtered, dataset.rows);
  res.json({
    lastUpdated: new Date().toISOString(),
    filters: {
      school: req.query.school || 'All',
      sex: req.query.sex || 'All',
      risk_level: req.query.risk_level || 'All',
      failures: req.query.failures || 'All',
      studytime: req.query.studytime || 'All',
      g1_min: req.query.g1_min !== undefined ? Number(req.query.g1_min) : 0,
      g1_max: req.query.g1_max !== undefined ? Number(req.query.g1_max) : 20,
    },
    ...payload,
  });
});

// Notifications feed generated from real high-risk records & verification state
app.get('/api/notifications', requireAuth, (req, res) => {
  const highRiskCount = dataset.rows.filter((r) => r.risk_level === 'HIGH').length;
  const zeroG3 = dataset.rows.filter((r) => r.G3 === 0).length;
  const topStudent = dataset.rows.slice().sort((a, b) => b.risk_percent - a.risk_percent)[0];
  res.json({
    notifications: [
      {
        id: 'n1',
        type: 'alert',
        title: `${highRiskCount} HIGH-Risk Students Flagged`,
        detail: `Predicted risk ≥ 60% across ${dataset.rows.length} records in final_dataset.csv.`,
        page: 'dashboard',
        time: 'Live',
      },
      {
        id: 'n2',
        type: 'student',
        title: `Highest Risk Record: Student #${topStudent.student_id} (${topStudent.risk_percent}%)`,
        detail: `G1 = ${topStudent.G1}, failures = ${topStudent.failures}, G3 = ${topStudent.G3}. Click to inspect.`,
        studentId: topStudent.student_id,
        time: 'Priority',
      },
      {
        id: 'n3',
        type: 'info',
        title: `Data Audit: ${zeroG3} Zero Final Grades (G3 = 0)`,
        detail: 'All G3 = 0 records have 0 recorded absences — review cautiously in Data Cleaning.',
        page: 'cleaning',
        time: 'Step 4',
      },
      {
        id: 'n4',
        type: 'success',
        title: `ML Parity Verified (${mlEngine.summary.csvParity.levelAgreementPercent}%)`,
        detail: `Out-of-fold MAE vs uploaded CSV risk_percent is only ${mlEngine.summary.csvParity.meanAbsDiffPercent}%.`,
        page: 'evaluation',
        time: 'Verified',
      },
    ],
  });
});

function queryStudents(query) {
  const { search = '', sortBy = 'risk_percent', sortDir = 'desc' } = query;
  let rows = filterRows(dataset.rows, query);

  if (search && String(search).trim() !== '') {
    const q = String(search).trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        String(r.student_id) === q ||
        `#${r.student_id}`.includes(q) ||
        String(r.student_id).includes(q) ||
        r.school.toLowerCase().includes(q) ||
        r.top_reasons.toLowerCase().includes(q)
    );
  }

  const allowedSorts = ['student_id', 'G1', 'G2', 'G3', 'failures', 'absences', 'studytime', 'risk_percent', 'risk_level'];
  const safeSort = allowedSorts.includes(sortBy) ? sortBy : 'risk_percent';
  const dir = sortDir === 'asc' ? 1 : -1;
  const riskRank = { LOW: 0, MEDIUM: 1, HIGH: 2 };

  rows = rows.slice().sort((a, b) => {
    if (safeSort === 'risk_level') {
      return (riskRank[a.risk_level] - riskRank[b.risk_level]) * dir || a.student_id - b.student_id;
    }
    const va = a[safeSort];
    const vb = b[safeSort];
    if (va === vb) return a.student_id - b.student_id;
    return (va < vb ? -1 : 1) * dir;
  });

  return rows;
}

// Authenticated CSV Export (filtered or full final_dataset.csv)
app.get('/api/students/export', requireAuth, (req, res) => {
  const rows = queryStudents(req.query);
  const cols = dataset.headers;
  const escapeCsv = (val) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csvLines = [
    cols.join(','),
    ...rows.map((r) => cols.map((c) => escapeCsv(r[c])).join(',')),
  ];
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="student_risk_radar_filtered.csv"');
  res.send(csvLines.join('\r\n'));
});

app.get('/api/students', requireAuth, (req, res) => {
  const { page = '1', pageSize = '15' } = req.query;
  const rows = queryStudents(req.query);
  const pSize = Math.min(Math.max(Number(pageSize) || 15, 5), 50);
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pSize));
  const currentPage = Math.min(Math.max(Number(page) || 1, 1), totalPages);
  const start = (currentPage - 1) * pSize;

  res.json({
    data: rows.slice(start, start + pSize),
    pagination: { page: currentPage, pageSize: pSize, total, totalPages },
  });
});

app.get('/api/students/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const student = dataset.rows.find((r) => r.student_id === id);
  if (!student) {
    return res.status(404).json({ error: `Student ID ${req.params.id} not found.` });
  }
  const liveEval = mlEngine.predictStudent({
    G1: student.G1,
    failures: student.failures,
    absences: student.absences,
    studytime: student.studytime,
    health: student.health,
    famrel: student.famrel,
    alcohol: student.alcohol,
    social: student.social,
    schoolsup: student.schoolsup === 'yes',
    famsup: student.famsup === 'yes',
    paid: student.paid === 'yes',
    activities: student.activities === 'yes',
    higher: student.higher === 'yes',
    internet: student.internet === 'yes',
  });
  return res.json({
    student,
    modelBreakdown: {
      liveProbabilityPercent: liveEval.riskPercent,
      topContributions: liveEval.topReasons,
      explanation: liveEval.explanation,
    },
  });
});

app.get('/api/eda', requireAuth, (req, res) => {
  res.json(computeEdaPayload(dataset.rows));
});

app.get('/api/models', requireAuth, (req, res) => {
  res.json(mlEngine.summary);
});

app.get('/api/insights', requireAuth, (req, res) => {
  res.json({
    insights: computeInsights(dataset.rows, mlEngine.summary),
    generatedFrom: { students: dataset.rows.length, columns: dataset.headers.length },
  });
});

app.post('/api/predict', requireAuth, (req, res) => {
  const body = req.body || {};
  const numRules = [
    { key: 'G1', min: 0, max: 20, label: 'First Test Marks (G1)' },
    { key: 'failures', min: 0, max: 3, label: 'Past Failures' },
    { key: 'absences', min: 0, max: 93, label: 'Absences' },
    { key: 'studytime', min: 1, max: 4, label: 'Study Time' },
    { key: 'health', min: 1, max: 5, label: 'Health Rating' },
    { key: 'famrel', min: 1, max: 5, label: 'Family Relationship' },
    { key: 'alcohol', min: 1, max: 5, label: 'Alcohol Feature' },
    { key: 'social', min: 1, max: 5, label: 'Social Feature' },
  ];

  const errors = [];
  const clean = {};

  for (const rule of numRules) {
    const val = Number(body[rule.key]);
    if (body[rule.key] === undefined || body[rule.key] === '' || !Number.isFinite(val)) {
      errors.push(`${rule.label} must be a valid number.`);
    } else if (val < rule.min || val > rule.max) {
      errors.push(`${rule.label} must be between ${rule.min} and ${rule.max}.`);
    } else {
      clean[rule.key] = val;
    }
  }

  const boolKeys = ['schoolsup', 'famsup', 'paid', 'activities', 'higher', 'internet'];
  for (const key of boolKeys) {
    const raw = body[key];
    if (typeof raw === 'boolean') clean[key] = raw;
    else if (raw === 'yes' || raw === 'true' || raw === 1) clean[key] = true;
    else if (raw === 'no' || raw === 'false' || raw === 0) clean[key] = false;
    else errors.push(`Field "${key}" must be yes/no or boolean.`);
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const prediction = mlEngine.predictStudent(clean);
  return res.json({ inputs: clean, ...prediction });
});

// Block unauthenticated/direct static access to raw dataset folder
app.get('/data/*', (req, res) => {
  res.status(403).json({ error: 'Direct access to raw student dataset files is disabled to protect privacy.' });
});

// Serve production Vite build
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

export { app };

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
  console.log(`[Student Risk Radar API] Listening on http://localhost:${PORT}`);
  console.log(
    `[Dataset] Loaded ${dataset.rows.length} records × ${dataset.headers.length} columns (missing: ${dataset.validation.missingCells}, dups: ${dataset.validation.duplicateRows})`
  );
  const lr = mlEngine.summary.models[0];
  console.log(
    `[ML Ready] Logistic Regression test acc=${(lr.accuracy * 100).toFixed(1)}%, 5-fold CV=${(lr.cvAccuracy * 100).toFixed(1)}% | CSV risk_percent MAE=${mlEngine.summary.csvParity.meanAbsDiffPercent}%`
  );
  });
}
