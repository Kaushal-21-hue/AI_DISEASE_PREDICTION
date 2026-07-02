export const getRiskLevel = (score) => {
    if (score >= 71) {
        return {
            level: "High Risk",
            description: "Consult a specialist immediately.",
            color: "#dc2626",
        };
    }

    if (score >= 31) {
        return {
            level: "Medium Risk",
            description: "Watch your symptoms and seek advice soon.",
            color: "#f59e0b",
        };
    }

    return {
        level: "Low Risk",
        description: "Continue healthy habits and monitor regularly.",
        color: "#16a34a",
    };
};

export const formatConfidence = (probability) => {
    const value = Number(probability ?? 0);
    if (Number.isNaN(value)) return 0;
    const normalized = value > 1 ? value : value * 100;
    return Number(Math.min(Math.max(normalized, 0), 100).toFixed(1));
};

export const getConfidenceBadge = (confidence) => {
    const score = Number(confidence);

    if (score >= 70) return { label: "High", color: "#16a34a" };
    if (score >= 40) return { label: "Medium", color: "#f59e0b" };
    return { label: "Low", color: "#dc2626" };
};
