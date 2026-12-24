"""
Optional Python FastAPI + scikit-learn backend for Student Risk Radar.
Replicates the exact Student_Risk_Radar_Project.ipynb ML pipeline.

Run on any machine with Python 3.10+:
    pip install -r backend_python/requirements.txt
    uvicorn backend_python.main:app --host 0.0.0.0 --port 3001 --reload
"""
from pathlib import Path
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score
from sklearn.model_selection import cross_val_predict, cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = ROOT / "data" / "final_dataset.csv"

STUDY_COLS = [
    "G1", "failures", "absences", "studytime", "health", "famrel", "alcohol", "social",
    "schoolsup_yes", "famsup_yes", "paid_yes", "activities_yes", "higher_yes", "internet_yes",
]

df = pd.read_csv(CSV_PATH)
X_df = pd.DataFrame({
    "G1": df["G1"],
    "failures": df["failures"],
    "absences": df["absences"],
    "studytime": df["studytime"],
    "health": df["health"],
    "famrel": df["famrel"],
    "alcohol": df["alcohol"],
    "social": df["social"],
    "schoolsup_yes": (df["schoolsup"] == "yes").astype(int),
    "famsup_yes": (df["famsup"] == "yes").astype(int),
    "paid_yes": (df["paid"] == "yes").astype(int),
    "activities_yes": (df["activities"] == "yes").astype(int),
    "higher_yes": (df["higher"] == "yes").astype(int),
    "internet_yes": (df["internet"] == "yes").astype(int),
})
y = df["at_risk"].astype(int)

Xtr, Xte, ytr, yte = train_test_split(X_df, y, test_size=0.20, stratify=y, random_state=42)
scaler = StandardScaler().fit(Xtr)
Xtr_s = pd.DataFrame(scaler.transform(Xtr), columns=STUDY_COLS, index=Xtr.index)
Xte_s = pd.DataFrame(scaler.transform(Xte), columns=STUDY_COLS, index=Xte.index)

baseline = DummyClassifier(strategy="most_frequent").fit(Xtr, ytr)
lr = LogisticRegression(max_iter=1000).fit(Xtr_s, ytr)
tree = DecisionTreeClassifier(max_depth=3, random_state=42).fit(Xtr, ytr)
coef = pd.Series(lr.coef_[0], index=STUDY_COLS)

cv_lr = float(cross_val_score(make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)), X_df, y, cv=5).mean())
cv_dt = float(cross_val_score(DecisionTreeClassifier(max_depth=3, random_state=42), X_df, y, cv=5).mean())
oof_risk = cross_val_predict(make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)), X_df, y, cv=5, method="predict_proba")[:, 1]

app = FastAPI(title="Student Risk Radar API (Python FastAPI)")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


class StudentInput(BaseModel):
    G1: float = Field(..., ge=0, le=20)
    failures: int = Field(..., ge=0, le=3)
    absences: int = Field(..., ge=0, le=93)
    studytime: int = Field(..., ge=1, le=4)
    health: int = Field(..., ge=1, le=5)
    famrel: int = Field(..., ge=1, le=5)
    alcohol: float = Field(..., ge=1, le=5)
    social: float = Field(..., ge=1, le=5)
    schoolsup: bool
    famsup: bool
    paid: bool
    activities: bool
    higher: bool
    internet: bool


def _classify(prob: float) -> str:
    return "LOW" if prob < 0.30 else "MEDIUM" if prob < 0.60 else "HIGH"


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "engine": "Python FastAPI + scikit-learn",
        "recordsLoaded": int(len(df)),
        "columnsLoaded": int(df.shape[1]),
        "csvParityMAE": round(float(np.mean(np.abs(oof_risk * 100 - df["risk_percent"]))), 2),
    }


@app.post("/api/predict")
def predict(payload: StudentInput):
    row = pd.DataFrame([{
        "G1": payload.G1,
        "failures": payload.failures,
        "absences": payload.absences,
        "studytime": payload.studytime,
        "health": payload.health,
        "famrel": payload.famrel,
        "alcohol": payload.alcohol,
        "social": payload.social,
        "schoolsup_yes": int(payload.schoolsup),
        "famsup_yes": int(payload.famsup),
        "paid_yes": int(payload.paid),
        "activities_yes": int(payload.activities),
        "higher_yes": int(payload.higher),
        "internet_yes": int(payload.internet),
    }])[STUDY_COLS]
    row_s = pd.DataFrame(scaler.transform(row), columns=STUDY_COLS)
    prob = float(lr.predict_proba(row_s)[0, 1])
    contrib = (row_s.iloc[0] * coef).sort_values(key=abs, ascending=False)
    top3 = [
        {
            "feature": k,
            "contribution": round(float(v), 3),
            "direction": "raises" if v > 0 else "lowers",
        }
        for k, v in contrib.head(3).items()
    ]
    return {
        "probability": round(prob, 4),
        "riskPercent": round(prob * 100, 1),
        "riskLevel": _classify(prob),
        "topReasons": top3,
    }


@app.get("/api/students/{student_id}")
def student_detail(student_id: int):
    match = df[df["student_id"] == student_id]
    if match.empty:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"student": match.iloc[0].to_dict()}
