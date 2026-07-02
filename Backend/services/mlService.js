import axios from "axios";

// ML service wrapper.
// Tries to call the Python service (ml-model/api) over HTTP.
// You can run the python api and set ML_API_URL accordingly.

// NOTE: ml-model/api/app.py runs on port 5001 by default.
const DEFAULT_ML_API_URL = "http://localhost:5001";
const USE_MOCK_ML = process.env.USE_MOCK_ML === "true";

const normalizeResult = (result) => {
    if (!result) return null;

    // Support multiple response shapes. Also handle the new ML API shape:
    // { disease: 'cancer', result: { mock: false, prediction: 0 } }
    const raw = result;
    let disease = raw.disease || raw.Disease || raw.label || raw.name;

    // If wrapper shape provided (result inside), unwrap
    if (!disease && raw.result && typeof raw.result === "object") {
        disease = raw.disease || raw.result.disease || raw.result.name;
    }

    // prediction may be inside result or at top level
    let prediction = raw.prediction || raw.Prediction || raw.pred || raw.class;
    if ((prediction === undefined || prediction === null) && raw.result) {
        prediction = raw.result.prediction ?? raw.result.pred ?? raw.result.class ?? raw.result;
    }

    // confidence/probability
    let confidence = 0;
    if (typeof raw.confidence !== "undefined") confidence = Number(raw.confidence);
    else if (typeof raw.probability !== "undefined") confidence = Number(raw.probability) * 100;
    else if (typeof raw.confidenceScore !== "undefined") confidence = Number(raw.confidenceScore);
    else if (raw.result && typeof raw.result.probability !== "undefined") confidence = Number(raw.result.probability) * 100;

    const explanation = raw.explanation || raw.shap || (raw.result && raw.result.explanation) || [];

    return {
        disease: disease || (typeof prediction === "string" ? prediction.toString() : undefined),
        prediction,
        confidence: Number((confidence || 0).toFixed(1)),
        explanation,
    };
};

const getMockPrediction = (payload) => {
    const disease = (payload.disease || "diabetes").toLowerCase();
    const confidence = Math.min(100, Math.max(0, 50 + Math.random() * 40));
    const prediction = confidence > 70 ? "Positive" : confidence > 40 ? "At Risk" : "Negative";

    return {
        disease,
        prediction,
        confidence: Number(confidence.toFixed(1)),
        explanation: [
            { feature: "Age", impact: "+20%" },
            { feature: "BMI", impact: "+15%" },
            { feature: "Glucose", impact: "+25%" },
        ],
    };
};

export const predictDisease = async (payload) => {
    if (USE_MOCK_ML) {
        console.log("Using mock ML predictions");
        return getMockPrediction(payload);
    }

    const mlApiUrl = process.env.ML_API_URL || DEFAULT_ML_API_URL;

    // ml-model/api/app.py exposes: POST /predict/<disease>
    const diseaseSlug = (payload?.disease || "diabetes").toString().toLowerCase();

    const candidates = [
        `${mlApiUrl}/predict/${encodeURIComponent(diseaseSlug)}`,
    ];

    let lastErr;

    for (const url of candidates) {
        try {
            console.log(`Trying ML service at: ${url}`);
            console.log("ML request payload:", payload);
            const resp = await axios.post(url, payload, {
                timeout: 15000,
            });

            console.log("ML service response received");
            console.log("ML Response:", resp.data);
            const normalized = normalizeResult(resp.data);
            if (!normalized || !normalized.disease) {
                throw new Error(`Unexpected ML response from ${url}`);
            }

            return normalized;
        } catch (err) {
            console.error(`ML service error at ${url}:`, err.message);
            lastErr = err;
        }
    }

    console.warn("ML service unavailable, using mock predictions");
    return getMockPrediction(payload);
};

