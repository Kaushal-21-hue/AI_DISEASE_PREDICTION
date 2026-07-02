// Simple recommendation generator.
// Current frontend renders recommendations passed in the prediction response.

const recommendationsByDisease = {
    "Diabetes": [
        "Monitor blood glucose regularly and follow your diet plan.",
        "Maintain a healthy weight and include regular physical activity.",
        "Take prescribed medications as directed by your physician.",
    ],
    "Heart Disease": [
        "Adopt a heart-healthy diet low in saturated fats and sugars.",
        "Engage in regular aerobic exercise as advised by your doctor.",
        "Avoid smoking and manage stress levels.",
    ],
    "Cancer": [
        "Consult an oncologist for diagnosis and personalized treatment.",
        "Follow recommended screening and follow-up tests.",
        "Maintain a balanced diet and healthy lifestyle.",
    ],
};

export const generateRecommendations = (disease) => {
    if (!disease) return [];

    const key = String(disease).trim();

    if (recommendationsByDisease[key]) {
        return recommendationsByDisease[key];
    }

    // Fallback
    return [
        "Consult a healthcare professional for further evaluation.",
        "Maintain a healthy diet and exercise regularly.",
        "Keep track of symptoms and follow up for appropriate tests.",
    ];
};

