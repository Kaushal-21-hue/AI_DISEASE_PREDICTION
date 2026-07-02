import os
import pickle
import logging
import traceback
from typing import Any, Dict, List, Optional, Tuple

import numpy as np

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

logger = logging.getLogger("ml_predict")
logger.setLevel(logging.INFO)
if not logger.handlers:
    ch = logging.StreamHandler()
    ch.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
    logger.addHandler(ch)


def try_load(path: str):
    try:
        return pickle.load(open(path, "rb"))
    except Exception as e:
        logger.warning("Could not load model %s: %s", path, e)
        return None


models = {
    "diabetes": try_load(os.path.join(BASE_DIR, "models", "diabetes_model.pkl")),
    "heart": try_load(os.path.join(BASE_DIR, "models", "heart_model.pkl")),
    "cancer": try_load(os.path.join(BASE_DIR, "models", "cancer_model.pkl")),
}


# Expected feature order per disease. Keys are matched case-insensitively against incoming JSON.
FEATURE_MAPS: Dict[str, List[str]] = {
    "diabetes": [
        "Pregnancies",
        "Glucose",
        "BloodPressure",
        "SkinThickness",
        "Insulin",
        "BMI",
        "DiabetesPedigreeFunction",
        "Age",
    ],
    "heart": [
        "age",
        "glucose",
        "bloodPressure",
        "bmi",
    ],
    "cancer": [f"f{i}" for i in range(30)],
}

# For this application, we validate the heart inputs required by the React frontend.
REQUIRED_FEATURES: Dict[str, List[str]] = {
    "heart": FEATURE_MAPS["heart"],
}



def _get_value_case_insensitive(data: Dict[str, Any], key: str, default: Any = None) -> Any:
    """Fetch data[key] even if casing differs; return default if not found."""
    if key in data:
        return data[key]

    lk = key.lower()
    for k, v in data.items():
        if isinstance(k, str) and k.lower() == lk:
            return v
    return default


def _is_numeric_value(v: Any) -> bool:
    try:
        float(v)
        return True
    except Exception:
        return False


def _validate_features_or_raise(disease: str, data: Dict[str, Any]) -> Tuple[List[str], List[str]]:
    """Validate required features exist, are numeric, and (for some inputs) fall in sane ranges.

    Raises:
        ValueError with attributes:
          - missingFeatures: List[str]
          - invalidFeatures: List[str]
          - invalidSamples: List[dict]
    """
    if data is None or not isinstance(data, dict):
        raise ValueError("Invalid input: expected JSON object")

    disease = disease.lower()
    required = REQUIRED_FEATURES.get(disease, [])

    missing: List[str] = []
    invalid: List[str] = []
    invalid_samples: List[Dict[str, Any]] = []

    # Optional range validation for heart features.
    # These bounds are intentionally broad; they exist to catch UI/unit mistakes.
    HEART_RANGES = {
        "age": (0.0, 120.0),
        "glucose": (0.0, 500.0),
        "bloodPressure": (0.0, 300.0),
        "bmi": (0.0, 80.0),
    }

    for feat in required:
        val = _get_value_case_insensitive(data, feat, default=None)
        if val is None:
            missing.append(feat)
            continue

        if not _is_numeric_value(val):
            invalid.append(feat)
            invalid_samples.append({"feature": feat, "value": val})
            continue

        # Range check
        if disease == "heart" and feat in HEART_RANGES:
            low, high = HEART_RANGES[feat]
            fv = float(val)
            if fv < low or fv > high:
                invalid.append(feat)
                invalid_samples.append({"feature": feat, "value": val})

    if missing or invalid:
        msg_parts = ["Feature validation failed"]
        if missing:
            msg_parts.append(f"Missing required features: {missing}")
        if invalid:
            msg_parts.append(f"Invalid (non-numeric or out-of-range) features: {invalid}")

        err = ValueError(". ".join(msg_parts))
        err.missingFeatures = missing
        err.invalidFeatures = invalid
        err.invalidSamples = invalid_samples
        raise err

    return missing, invalid



def _build_feature_vector(disease: str, data: Dict[str, Any]) -> Tuple[List[float], np.ndarray]:
    """Build feature vector in the exact expected order."""
    disease = disease.lower()
    expected = FEATURE_MAPS.get(disease)

    if not expected:
        # Fallback (should rarely happen): use numeric values in insertion order.
        vals: List[float] = []
        for v in data.values():
            if _is_numeric_value(v):
                vals.append(float(v))
        if not vals:
            raise ValueError("No numeric features provided")

        X = np.array(vals, dtype=float).reshape(1, -1)
        return vals, X

    features: List[float] = []
    for name in expected:
        # default is None; validation should have caught missing values.
        val = _get_value_case_insensitive(data, name, default=None)
        if val is None:
            # Fail fast to avoid calling model with incorrect semantics.
            raise ValueError(f"Missing required feature for vector build: {name}")
        features.append(float(val))

    X = np.array(features, dtype=float).reshape(1, -1)
    return features, X


def _extract_probability(model: Any, X: np.ndarray) -> Optional[float]:
    if not hasattr(model, "predict_proba"):
        return None

    proba = model.predict_proba(X)

    # Typical: binary => (n_samples, 2)
    if isinstance(proba, np.ndarray) and proba.ndim == 2:
        if proba.shape[1] >= 2:
            return float(proba[0][1])
        return float(proba[0][0])

    # Fallback if proba is list-like
    try:
        arr = np.array(proba)
        if arr.ndim == 2 and arr.shape[1] >= 2:
            return float(arr[0][1])
        if arr.ndim == 2 and arr.shape[1] == 1:
            return float(arr[0][0])
        if arr.ndim == 1 and arr.shape[0] >= 2:
            # Sometimes estimators return (n_classes,) for a single sample
            return float(arr[1])
        return float(np.max(arr[0] if arr.ndim > 1 else arr))
    except Exception:
        return None



def predict_disease(disease: str, data: Dict[str, Any]) -> Dict[str, Any]:
    disease = (disease or "").lower()
    logger.info("predict_disease called: disease=%s", disease)

    if disease not in models:
        raise ValueError("Invalid disease type")

    model = models[disease]
    if model is None:
        raise ValueError(f"Model for '{disease}' is not available")

    if not isinstance(data, dict):
        raise ValueError("Invalid input: expected JSON object")

    logger.info("Incoming request keys: %s", list(data.keys()))

    # Expected features
    expected_features = FEATURE_MAPS.get(disease, [])
    expected_count = len(expected_features) if expected_features else None

    logger.info("Expected features: %s", expected_features)

    # Validate required fields for robustness
    missing, invalid = _validate_features_or_raise(disease, data)
    if missing:
        # Should not happen due to raise, but keep safe.
        raise ValueError(f"Missing required features: {missing}")
    if invalid:
        raise ValueError(f"Invalid required features: {invalid}")

    # Build feature vector
    features, X = _build_feature_vector(disease, data)

    logger.info("Generated feature vector: %s", features)
    logger.info("X.shape: %s", X.shape)

    # Enforce exact expected feature count to prevent sklearn runtime errors.
    if expected_count is not None and X.shape[1] != expected_count:
        raise ValueError(
            f"Feature count mismatch. Expected {expected_count} features but got {X.shape[1]}"
        )

    try:
        pred = model.predict(X)
        proba = _extract_probability(model, X)

        logger.info("Model prediction output: %s", pred)
        logger.info("Model probability output: %s", proba)

    except Exception as e:
        tb = traceback.format_exc()
        logger.error("Model prediction failed. Traceback:\n%s", tb)
        # Re-raise so Flask can return 500, but with full logs.
        raise

    out = pred[0] if hasattr(pred, "__len__") else pred

    response: Dict[str, Any] = {
        "mock": False,
        "prediction": out,
    }
    if proba is not None:
        response["probability"] = float(proba)

    return response

