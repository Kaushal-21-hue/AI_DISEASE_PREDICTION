"""Train a Heart Disease risk model using only:
  - age
  - glucose
  - bloodPressure
  - bmi

Saves best model to: ml-model/models/heart_model.pkl

Note:
- This repository previously had a heart model trained with 13 features.
- The React frontend sends only the four fields above.
- This script generates a realistic synthetic dataset for those four fields.

"""

import os
import pickle
import logging

import numpy as np
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    precision_recall_fscore_support,
    roc_auc_score,
)
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier


logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("train_heart_model")


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "datasets")
MODEL_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(MODEL_DIR, exist_ok=True)


DATA_PATH = os.path.join(DATA_DIR, "heart_age_glucose_bloodpressure_bmi.csv")
MODEL_PATH = os.path.join(MODEL_DIR, "heart_model.pkl")


def generate_synthetic_dataset(path: str, n: int = 4000, seed: int = 42) -> pd.DataFrame:
    """Generate a dataset where target correlates with the four inputs.

    target = 0 -> Low Risk
    target = 1 -> Heart Disease Risk
    """
    rng = np.random.default_rng(seed)

    # Age: 18-85
    age = rng.integers(18, 86, size=n)

    # Glucose: mg/dL, 70-200 with some higher values
    glucose = rng.normal(105, 18, size=n)
    glucose = np.clip(glucose, 70, 200)

    # Blood pressure (trestbps): 90-170
    blood_pressure = rng.normal(122, 15, size=n)
    blood_pressure = np.clip(blood_pressure, 90, 170)

    # BMI: 16-45
    bmi = rng.normal(26, 4.5, size=n)
    bmi = np.clip(bmi, 16, 45)

    # Create a risk score that increases with age/glucose/blood_pressure/bmi.
    # Add noise so it's not trivial.
    z = (
        0.035 * (age - 50)
        + 0.020 * (glucose - 100)
        + 0.015 * (blood_pressure - 120)
        + 0.050 * (bmi - 25)
        + rng.normal(0, 1.8, size=n)
    )

    # Convert to probability via logistic function.
    p = 1.0 / (1.0 + np.exp(-z / 10.0))

    # Sample target from probability.
    target = rng.binomial(1, p)

    df = pd.DataFrame(
        {
            "age": age.astype(float),
            "glucose": glucose.astype(float),
            "bloodPressure": blood_pressure.astype(float),
            "bmi": bmi.astype(float),
            "target": target.astype(int),
        }
    )

    df.to_csv(path, index=False)
    logger.info("Generated synthetic dataset at %s (%d rows)", path, n)
    return df


def evaluate_binary_model(name: str, model, X_test, y_test) -> dict:
    y_pred = model.predict(X_test)

    # probability for ROC AUC
    proba = None
    if hasattr(model, "predict_proba"):
        proba = model.predict_proba(X_test)[:, 1]
    elif hasattr(model, "decision_function"):
        # Not guaranteed, but could help.
        scores = model.decision_function(X_test)
        proba = (scores - scores.min()) / (scores.max() - scores.min() + 1e-9)

    acc = accuracy_score(y_test, y_pred)
    prec, rec, f1, _ = precision_recall_fscore_support(y_test, y_pred, average="binary", zero_division=0)

    roc_auc = None
    if proba is not None:
        try:
            roc_auc = float(roc_auc_score(y_test, proba))
        except Exception:
            roc_auc = None

    metrics = {
        "model": name,
        "accuracy": float(acc),
        "precision": float(prec),
        "recall": float(rec),
        "f1": float(f1),
        "roc_auc": roc_auc,
    }
    return metrics


def main():
    if not os.path.exists(DATA_PATH) or os.path.getsize(DATA_PATH) == 0:
        df = generate_synthetic_dataset(DATA_PATH)
    else:
        df = pd.read_csv(DATA_PATH)

    required_cols = ["age", "glucose", "bloodPressure", "bmi", "target"]
    missing = [c for c in required_cols if c not in df.columns]
    if missing:
        raise ValueError(f"Dataset missing required columns: {missing}")

    X = df[["age", "glucose", "bloodPressure", "bmi"]].astype(float)
    y = df["target"].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    candidates = []

    # Logistic Regression
    lr = LogisticRegression(max_iter=2000)
    lr.fit(X_train, y_train)
    candidates.append(lr)

    # Random Forest
    rf = RandomForestClassifier(
        n_estimators=300,
        max_depth=None,
        min_samples_split=2,
        min_samples_leaf=1,
        random_state=42,
        n_jobs=-1,
    )
    rf.fit(X_train, y_train)
    candidates.append(rf)

    results = []
    # Evaluate and choose best model by F1, then ROC AUC, then accuracy
    for model in candidates:
        name = model.__class__.__name__
        m = evaluate_binary_model(name, model, X_test, y_test)
        results.append(m)
        logger.info("%s metrics: %s", name, m)

    # Pick best based on tuple ordering
    def score_key(m: dict):
        return (
            m["f1"],
            m["roc_auc"] if m["roc_auc"] is not None else -1.0,
            m["accuracy"],
        )

    best_metrics = max(results, key=score_key)
    best_model = None
    for model in candidates:
        if model.__class__.__name__ == best_metrics["model"]:
            best_model = model
            break

    if best_model is None:
        raise RuntimeError("Failed to select best model")

    with open(MODEL_PATH, "wb") as f:
        pickle.dump(best_model, f)

    logger.info("Saved best model %s to %s", best_metrics["model"], MODEL_PATH)
    logger.info("All model results: %s", results)


if __name__ == "__main__":
    main()

