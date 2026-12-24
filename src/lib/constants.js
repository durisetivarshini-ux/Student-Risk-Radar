export const COLORS = {
  navy: '#0F1E3A',
  navyMid: '#1F3864',
  royal: '#2563EB',
  royalLight: '#3B82F6',
  purple: '#7C3AED',
  indigo: '#4F46E5',
  low: '#10B981',
  medium: '#F59E0B',
  high: '#EF4444',
  slate: '#64748B',
};

export const LEVEL_META = {
  LOW: {
    label: 'LOW',
    range: '< 30%',
    color: COLORS.low,
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  MEDIUM: {
    label: 'MEDIUM',
    range: '30% to < 60%',
    color: COLORS.medium,
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  HIGH: {
    label: 'HIGH',
    range: '≥ 60%',
    color: COLORS.high,
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
  },
};

export const PROJECT_INFO = {
  title: 'Student Risk Radar',
  subtitle: 'An Early Warning System for At-Risk Students',
  studentName: 'Duriseti Varshini',
  studentNameUpper: 'DURISETI VARSHINI',
  regNumber: '252U1R5040',
  className: 'CSE-AIDE-2A/106',
  subject: 'Foundation of Data Science',
  kaggleLink: 'https://www.kaggle.com/datasets/uciml/student-alcohol-consumption',
  doi: '10.24432/C5TG7T',
  authors: 'P. Cortez and A. Silva (2008), UCI Machine Learning Repository, CC BY 4.0',
};

/**
 * Faculty's exact official workflow (preserving the skipped Step 7!).
 */
export const FACULTY_WORKFLOW = [
  { step: 1, title: 'Select Problem', page: 'introduction', desc: 'Define real-world problem statement, objectives, and motivation.', output: 'Problem & 5 objectives' },
  { step: 2, title: 'Collect Dataset from Kaggle', page: 'introduction', desc: 'Source UCI student-mat.csv from Kaggle, verify rows/cols and license.', output: '395 × 33 raw CSV' },
  { step: 3, title: 'Understand Dataset', page: 'explorer', desc: 'Inspect dimensions, data types, sample records, and summary statistics.', output: 'Schema & describe()' },
  { step: 4, title: 'Data Cleaning', page: 'cleaning', desc: 'Verify missing values, duplicates, wrong ranges, types, and IQR outliers.', output: '0 nulls · 0 dups' },
  { step: 5, title: 'Data Transformation', page: 'transformation', desc: 'Target creation, feature engineering, encoding, scaling, and 80/20 split.', output: '14 clean features' },
  { step: 6, title: 'Exploratory Data Analysis', page: 'eda', desc: 'Analyze distributions, subgroup comparisons, trends, and correlations.', output: 'EDA tables & links' },
  { step: 8, title: 'Create Visualizations', page: 'visualizations', desc: 'Build bar, line, histogram, pie, donut, scatter, box plot, and heatmap.', output: '9 interactive charts' },
  { step: 9, title: 'Prepare Final Dataset', page: 'explorer', desc: 'Attach out-of-fold risk scores, retain required fields, save CSV.', output: 'final_dataset.csv (395×24)' },
  { step: 10, title: 'Build Dashboard', page: 'dashboard', desc: '10 KPIs, interactive charts, 6 slicers, table, and automated tests.', output: 'Live BI Dashboard' },
  { step: 11, title: 'Extract Insights', page: 'insights', desc: 'Derive plain-English trends, extremes, implications, and caveats.', output: '8 live insights' },
  { step: 12, title: 'Report + Presentation', page: 'about', desc: 'Structured report, 10-slide deck outline, conclusion, and references.', output: 'Final submission' },
];

/**
 * Exact 15 Sidebar navigation items requested in Part 5.
 */
export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: 'Home', section: 'Core' },
  { id: 'introduction', label: 'Project Introduction', icon: 'BookOpen', stepBadge: '1–2', section: 'Workflow' },
  { id: 'workflow', label: 'Project Workflow', icon: 'GitBranch', stepBadge: 'All', section: 'Workflow' },
  { id: 'explorer', label: 'Dataset Explorer', icon: 'Database', stepBadge: '3 & 9', section: 'Workflow' },
  { id: 'cleaning', label: 'Data Cleaning', icon: 'ShieldCheck', stepBadge: '4', section: 'Workflow' },
  { id: 'transformation', label: 'Data Transformation', icon: 'Sliders', stepBadge: '5', section: 'Workflow' },
  { id: 'eda', label: 'Exploratory Data Analysis', icon: 'SearchCheck', stepBadge: '6', section: 'Workflow' },
  { id: 'visualizations', label: 'Data Visualizations', icon: 'BarChart3', stepBadge: '8', section: 'Workflow' },
  { id: 'models', label: 'Machine Learning Models', icon: 'BrainCircuit', stepBadge: 'ML', section: 'Intelligence' },
  { id: 'evaluation', label: 'Model Evaluation', icon: 'Gauge', stepBadge: 'Eval', section: 'Intelligence' },
  { id: 'dashboard', label: 'Student Risk Dashboard', icon: 'LayoutDashboard', stepBadge: '10', section: 'Intelligence', highlight: true },
  { id: 'predict', label: 'Live Risk Prediction', icon: 'Radar', stepBadge: 'Live', section: 'Intelligence' },
  { id: 'insights', label: 'Insights & Findings', icon: 'Lightbulb', stepBadge: '11', section: 'Conclusion' },
  { id: 'ethics', label: 'Ethics & Responsible AI', icon: 'Scale', stepBadge: 'FDS', section: 'Conclusion' },
  { id: 'about', label: 'Report & Conclusion', icon: 'FileText', stepBadge: '12', section: 'Conclusion' },
];

export const DEFAULT_FILTERS = {
  school: 'All',
  sex: 'All',
  risk_level: 'All',
  failures: 'All',
  studytime: 'All',
  g1_min: 0,
  g1_max: 20,
};

export const STUDY_TIME_DESC = {
  1: '< 2 hrs / week',
  2: '2 – 5 hrs / week',
  3: '5 – 10 hrs / week',
  4: '> 10 hrs / week',
};

/**
 * Foundation of Data Science Syllabus Integration (Modules I–IX)
 * Strictly distinguishes IMPLEMENTED concepts from RELATED syllabus concepts.
 */
export const FDS_SYLLABUS_MODULES = [
  {
    module: 'Module I',
    title: 'Basics of Data Science',
    implemented: [
      'AI / ML / Data Science workflow framing',
      'Data types (numeric vs categorical) & collection from Kaggle',
      'Data preprocessing & NumPy array operations',
    ],
    syllabusOnly: [],
    linkedPage: 'introduction',
  },
  {
    module: 'Module II',
    title: 'Toolboxes for Data Scientists',
    implemented: [
      'NumPy, Pandas, Matplotlib, Seaborn & Scikit-learn',
      'Data loading, filtering, sorting, grouping & aggregation',
      'Standardization (StandardScaler z-score)',
    ],
    syllabusOnly: [],
    linkedPage: 'explorer',
  },
  {
    module: 'Module III',
    title: 'Data Analysis and Data Analytics',
    implemented: [
      'Descriptive statistics (mean, median, std, quartiles)',
      'Frequency distributions & Pearson correlation analysis',
      'EDA, predictive analytics & interactive dashboard',
    ],
    syllabusOnly: [],
    linkedPage: 'eda',
  },
  {
    module: 'Module IV',
    title: 'Dimensionality Reduction & Feature Engineering',
    implemented: [
      'Feature selection (14 early-warning columns; excluding G2/G3)',
      'Feature creation (alcohol & social composite indices)',
      'Data cleaning, binary encoding & transformation',
    ],
    syllabusOnly: ['PCA, LDA, t-SNE, SVD (covered in syllabus, not executed in this notebook)'],
    linkedPage: 'transformation',
  },
  {
    module: 'Module V',
    title: 'Data Models',
    implemented: [
      'Binary Classification framing (at_risk = G3 < 10)',
      'Logistic Regression (primary probabilistic model)',
      'Decision Tree (max_depth = 3) & Dummy Baseline comparison',
    ],
    syllabusOnly: ['Linear Regression & Clustering (K-Means) — syllabus concepts not used here'],
    linkedPage: 'models',
  },
  {
    module: 'Module VI',
    title: 'Model Evaluation',
    implemented: [
      'Stratified Train/Test split (80/20: 316 train / 79 test)',
      'Accuracy, Precision, Recall, F1-score & Confusion Matrix',
      '5-Fold Cross-Validation & Overfitting depth analysis (1–8)',
    ],
    syllabusOnly: [],
    linkedPage: 'evaluation',
  },
  {
    module: 'Module VII',
    title: 'Recommendation Systems',
    implemented: [],
    syllabusOnly: [
      'Collaborative Filtering, Content-Based Filtering & Hybrid Recommenders',
      'Note: Student Risk Radar is a classification & early-warning system — NOT a movie or product recommender.',
    ],
    linkedPage: 'ethics',
  },
  {
    module: 'Module VIII',
    title: 'Data Visualization',
    implemented: [
      'Matplotlib, Seaborn & Plotly visualizations',
      'Interactive EDA charts (bar, line, histogram, pie, scatter, box plot)',
    ],
    syllabusOnly: ['Time-series forecasting charts & Geospatial maps (not applicable to this dataset)'],
    linkedPage: 'visualizations',
  },
  {
    module: 'Module IX',
    title: 'Advanced Data Visualization',
    implemented: [
      'Multi-panel subplots & diverging correlation heatmap',
      'Interactive BI dashboard with 6 cross-filters & animated risk gauge',
    ],
    syllabusOnly: ['3D plots, Tableau & Power BI desktop tools (conceptual alternatives to this web BI app)'],
    linkedPage: 'dashboard',
  },
];

export const FIVE_CS = [
  {
    c: 'Consent',
    desc: 'Student data should only be collected and analyzed with transparent institutional consent and clear academic purpose.',
  },
  {
    c: 'Clarity',
    desc: 'Every student and educator should understand what data is used (G1, attendance, study habits) and why a risk score is shown.',
  },
  {
    c: 'Consistency',
    desc: 'Apply the exact same 14-feature preprocessing pipeline and risk thresholds (30% / 60%) to every learner without arbitrary overrides.',
  },
  {
    c: 'Control',
    desc: 'Direct public downloads of raw CSV data are blocked. Records use anonymized numeric IDs behind authenticated access.',
  },
  {
    c: 'Consequences',
    desc: 'Risk scores are strictly decision-support estimates to offer extra help early — never to label, penalize, or discourage students.',
  },
];
