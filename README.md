# Student Risk Radar — An Early Warning System for At-Risk Students

A full-stack Data Science web application transforming the **Foundation of Data Science** project into a modern, interactive analytics platform.

**Learning Group - 2:**
- Duriseti Varshini - 252U1R5040
- Bollina Nithya Sri - 252U1R5028
- Kakumani Charitha - 252U1R5062
- Dadi Hemkesh - 252U1R5034
- Illendula Manish - 252U1R5054

**Class:** CSE-AIDE-2A/106 · **Subject:** Foundation of Data Science

## Features & Official Faculty Workflow

Follows the faculty workflow exactly (**preserving the skipped Step 7**):

| Step | Stage | Website Section |
|---|---|---|
| 1 | Select Problem | Project Introduction |
| 2 | Collect Dataset from Kaggle | Project Introduction |
| 3 | Understand Dataset | Dataset Explorer |
| 4 | Data Cleaning | Data Cleaning |
| 5 | Data Transformation | Data Transformation |
| 6 | Exploratory Data Analysis (EDA) | Exploratory Data Analysis |
| 8 | Create Visualizations | Visualizations |
| 9 | Prepare Final Dataset | Dataset Explorer |
| 10 | Build Dashboard | **Student Risk Dashboard** |
| 11 | Extract Insights | Insights and Findings |
| 12 | Report + Presentation | About Project |

### Key Highlights
- **Real Dataset (`data/final_dataset.csv`)**: Exact 395 student records × 24 columns loaded dynamically with validation. Raw CSV direct access is blocked (`/data/*` → `403`).
- **Exact ML Engine (`server/mlEngine.js`)**:
  - Trained strictly on 14 early-warning features (**excludes `G2` and `G3`** to prevent leakage).
  - Exact `StandardScaler`, L2-regularized `LogisticRegression`, CART `DecisionTreeClassifier (max_depth=3)`, `DummyClassifier`, Stratified 80/20 split, and Stratified 5-Fold Cross-Validation.
  - **100.0% risk-level agreement** (`0.03%` mean absolute difference) against the uploaded `final_dataset.csv` `risk_percent` column!
- **Main Dashboard (Step 10)**: 10 animated KPIs, 6 real-time slicers (`School`, `Sex`, `Risk Level`, `Past Failures`, `Study Time`, `G1 Range`), 9 interactive charts, model comparison, dataset-derived insights, top-risk student records, and live automated sanity checks.
- **Live Risk Prediction**: A responsive Academic Intelligence input studio for all 14 trained features, with live backend Logistic Regression results, an animated probability visualization, all 14 model contributions, plain-language explanations, and supportive next-step ideas based on the entered indicators.
- **Light and dark themes**: Persistent theme selection, themed charts and controls, and responsive layouts.
- **Account security**: Passwords are stored as salted scrypt hashes. The local account store (`data/users.json`) is generated at runtime and intentionally excluded from version control.
- **Optional Python FastAPI Backend**: Included at `backend_python/main.py` using `scikit-learn` + `pandas` for Python environments.

## Quick Start (Local)

```bash
# 1. Install dependencies
npm install

# 2. Validate dataset & ML parity against final_dataset.csv
npm run test:ml

# 3. Run in development (API on :3001 + Vite web on :5173)
npm run dev

# Or build & serve production bundle from Express (:3001)
npm run build
npm start
```

The first API start initializes the local demo accounts in `data/users.json`. That file contains account records and password hashes; it is deliberately ignored by Git. Keep it local, and use environment variables such as `SESSION_SECRET` and `DEMO_PASSWORD` when configuring a deployment.

### Optional Python FastAPI Backend
```bash
pip install -r backend_python/requirements.txt
uvicorn backend_python.main:app --host 0.0.0.0 --port 3001 --reload
```

## Project Structure
```
data/final_dataset.csv       # Uploaded dataset (395 × 24, unchanged)
server/
  csvParser.js               # Dynamic CSV parser & Step 4 validation
  mlEngine.js                # Exact ML pipeline & live predictor
  analytics.js               # KPIs, 9 charts, EDA, insights
  index.js                   # Express REST API & SPA server
  validate.js                # Automated parity & sanity tests
backend_python/
  main.py                    # Optional FastAPI + scikit-learn API
  requirements.txt
src/
  components/                # Sidebar, Topbar, Charts, Heatmap, BoxPlot, Tree SVG, RiskGauge, Modal
  pages/                     # All 12 navigation sections
  lib/                       # API client & constants
```

## Dataset Source
- Kaggle: [Student Alcohol Consumption (UCI Machine Learning)](https://www.kaggle.com/datasets/uciml/student-alcohol-consumption)
- P. Cortez and A. Silva (2008), UCI Machine Learning Repository, DOI: `10.24432/C5TG7T` (CC BY 4.0)
