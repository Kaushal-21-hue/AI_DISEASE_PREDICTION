import Prediction from "../models/Prediction.js";

const DISCLAIMER =
    "Medical disclaimer: I’m an AI assistant and not a doctor. This information may be incomplete or inaccurate. For serious symptoms, worsening conditions, or emergencies, consult a healthcare professional or call your local emergency number.";

const clamp01 = (n) => Math.max(0, Math.min(1, n));

const normalizeText = (s) => String(s || "").trim().toLowerCase();

const detectLanguage = (text) => {
    const t = normalizeText(text);

    // Very light heuristics; expand later.
    const spanishHints = ["que", "como", "por que", "riesgo", "diabetes", "corazon", "cancer", "riñon", "doctor"];
    const frenchHints = ["pourquoi", "risque", "diabete", "coeur", "cancer", "rein", "docteur"];
    const hindiHints = ["क", "जोखिम", "डायबिटीज", "डॉक्टर"];

    const score = (hints) => hints.reduce((acc, w) => acc + (t.includes(w) ? 1 : 0), 0);

    const es = score(spanishHints);
    const fr = score(frenchHints);
    const hi = score(hindiHints);

    if (hi >= 1) return "hi";
    if (es >= 2) return "es";
    if (fr >= 2) return "fr";
    return "en";
};

const detectSentiment = (text) => {
    const t = normalizeText(text);
    const urgent = ["chest pain", "shortness of breath", "bleeding", "stroke", "seizure", "suicid", "can't breathe", "can't breath"];
    const anxiety = ["worried", "anxious", "scared", "terrified", "panic", "fear"];

    if (urgent.some((w) => t.includes(w))) return "urgent";
    if (anxiety.some((w) => t.includes(w))) return "anxious";

    const positive = ["thanks", "thank you", "great", "good"];
    if (positive.some((w) => t.includes(w))) return "positive";

    const negative = ["bad", "worse", "pain", "hurts", "terrible", "worried"];
    if (negative.some((w) => t.includes(w))) return "negative";

    return "neutral";
};

const detectIntent = (text) => {
    const t = normalizeText(text);

    const intents = [
        { id: "why_risk", keys: ["why", "why is my", "reason", "what causes", "why am i", "risk high"] },
        { id: "what_does_it_mean", keys: ["what does", "what does my", "meaning", "interpret", "explain my", "result"] },
        { id: "reduce_risk", keys: ["reduce", "lower", "improve", "how to", "what can i do", "lifestyle", "prevent"] },
        { id: "foods_avoid", keys: ["foods", "avoid", "what should i avoid", "diet", "eat", "foods to avoid"] },
        { id: "when_to_doctor", keys: ["when should i consult", "when to see", "doctor", "urgent", "emergency", "serious"] },
        { id: "medical_terms", keys: ["term", "means", "definition", "what is"] },
        { id: "faq_general", keys: ["faq", "common", "is it", "symptoms", "signs"] },
        { id: "risk_level", keys: ["low", "medium", "high", "risk level"] },
        { id: "confidence", keys: ["confidence", "probability"] },
    ];

    const found = intents.find((i) => i.keys.some((k) => t.includes(k)));
    if (found) return found.id;

    // Fallback: treat as general health question.
    return "general";
};

const englishResponses = {
    low_risk: {
        headline: "Low risk",
        body: [
            "Your result suggests a lower likelihood compared to typical risk levels.",
            "This doesn’t guarantee you won’t develop the condition—continued healthy habits and regular checkups matter.",
        ],
    },
    medium_risk: {
        headline: "Medium risk",
        body: [
            "Your result suggests a moderate likelihood.",
            "Consider lifestyle changes and discuss the result with a healthcare professional, especially if you have symptoms or risk factors.",
        ],
    },
    high_risk: {
        headline: "High risk",
        body: [
            "Your result suggests a higher likelihood.",
            "Consider following up with a healthcare professional for assessment, confirmatory tests (if appropriate), and a personalized plan.",
        ],
    },
};

const riskToKey = (riskLevel) => {
    const r = normalizeText(riskLevel);
    if (r.includes("high")) return "high_risk";
    if (r.includes("medium")) return "medium_risk";
    return "low_risk";
};

const formatConfidence = (c) => {
    const v = Number(c);
    if (Number.isNaN(v)) return "~0%";
    return `~${Math.round(v)}%`;
};

const buildDiseaseContext = (prediction) => {
    if (!prediction) return null;

    return {
        disease: prediction.disease,
        prediction: prediction.prediction,
        riskLevel: prediction.riskLevel,
        confidence: prediction.confidence,
        inputs: prediction.inputs || {},
        recommendations: prediction.recommendations || [],
        createdAt: prediction.createdAt,
        recommendedDoctor: prediction.recommendedDoctor,
    };
};

const fetchLatestAndHistory = async (userId) => {
    const latest = await Prediction.findOne({ userId }).sort({ createdAt: -1 });
    const history = await Prediction.find({ userId }).sort({ createdAt: -1 }).limit(20);

    const trend = {
        total: history.length,
        byDisease: {},
        avgRisk: 0,
    };

    if (history.length) {
        history.forEach((p) => {
            trend.byDisease[p.disease] = (trend.byDisease[p.disease] || 0) + 1;
            trend.avgRisk += Number(p.riskScore ?? p.confidence ?? 0);
        });
        trend.avgRisk = Number((trend.avgRisk / history.length).toFixed(2));
    }

    return { latest: buildDiseaseContext(latest), history, trend };
};

const extractRiskFactorsFromInputs = (inputs = {}) => {
    // Best-effort: map common feature names to human readable factors.
    const factors = [];
    const tKeys = Object.keys(inputs).map((k) => k.toLowerCase());

    const addIfPresent = (keys, label) => {
        if (keys.some((k) => tKeys.includes(k.toLowerCase()))) factors.push(label);
    };

    addIfPresent(["bmi"], "BMI indicates weight may be above the healthy range");
    addIfPresent(["glucose", "blood_glucose", "sugar"], "glucose level is higher than typical healthy ranges");
    addIfPresent(["age"], "age-related risk may be higher");
    addIfPresent(["bloodpressure", "blood_pressure", "bp", "systolic", "diastolic"], "blood pressure may be above target");
    addIfPresent(["cholesterol", "ldl", "hdl", "triglycerides"], "lipid profile may affect cardiovascular risk");

    // If nothing detected, provide generic factor suggestions.
    if (factors.length === 0) {
        factors.push(
            "the model’s risk estimate is influenced by the pattern in your entered inputs"
        );
    }

    // De-dup
    return Array.from(new Set(factors));
};

const buildWhyHighRisk = (ctx) => {
    const { latest } = ctx;
    if (!latest) {
        return {
            answer:
                "I can help explain risk levels, but I don’t see any saved predictions for your account yet. Run a prediction first, then ask again.",
            disclaimer: DISCLAIMER,
        };
    }

    const factors = extractRiskFactorsFromInputs(latest.inputs);
    const conf = formatConfidence(latest.confidence);

    const riskExplain = (() => {
        const key = riskToKey(latest.riskLevel);
        const templates = englishResponses[key];
        return templates?.body?.[0] || "";
    })();

    const why = [
        `Your diabetes/health risk is categorized as **${latest.riskLevel}** (confidence ${conf}).`,
        riskExplain,
        "\nWhy this can happen:",
        ...factors.map((f) => `• ${f}`),
        "\nNext steps:",
        "• Regularly track relevant health metrics.",
        "• Consider a check-in with your healthcare professional for personalized guidance.",
    ].join("\n");

    return { answer: why, disclaimer: DISCLAIMER };
};

const buildWhatDoesItMean = (ctx) => {
    const { latest } = ctx;
    if (!latest) {
        return {
            answer:
                "I can explain prediction results, but I don’t see any saved predictions for your account yet. Please run a prediction first.",
            disclaimer: DISCLAIMER,
        };
    }

    const key = riskToKey(latest.riskLevel);
    const template = englishResponses[key];

    const rec = (latest.recommendations || []).slice(0, 3);

    const msg = [
        `${template.headline} for **${latest.disease}** (${latest.prediction || "result"}).`,
        "\nIn simple terms:",
        ...template.body,
        "\nConfidence:",
        `• The model confidence is **${formatConfidence(latest.confidence)}**. This is not a certainty—think of it as the model’s estimated likelihood based on your inputs.`,
        "\nSuggested actions:",
        ...(rec.length ? rec.map((r) => `• ${r}`) : ["• Follow your recommended plan and discuss with a healthcare professional."]),
    ].join("\n");

    return { answer: msg, disclaimer: DISCLAIMER };
};

const buildReduceRisk = (ctx) => {
    const { latest } = ctx;
    const disease = latest?.disease || "your condition";

    const msg = [
        `Here are practical ways to reduce risk for **${disease}**:`,
        "",
        "• Eat a balanced diet (more whole foods like vegetables, lean proteins, and fiber).",
        "• Stay physically active (walks, aerobic activity, and strength exercises—adapt to your ability).",
        "• Aim for healthy sleep and stress management.",
        "• Avoid tobacco and limit alcohol (if applicable).",
        "• Track your key health metrics and follow your clinician’s plan.",
        "",
        "If you have specific symptoms, worsening discomfort, or concerns, contact a healthcare professional.",
    ].join("\n");

    return { answer: msg, disclaimer: DISCLAIMER };
};

const buildFoodsAvoid = (ctx) => {
    const disease = ctx?.latest?.disease || "this condition";
    const msg = [
        `Foods to limit/avoid when managing risk for **${disease}** (general guidance):`,
        "",
        "• Sugary drinks and sweets",
        "• Highly processed foods (chips, fast food, packaged snacks)",
        "• Foods high in saturated/trans fats",
        "• Excess salt (especially if blood pressure is a concern)",
        "• Alcohol (limit as advised by your clinician)",
        "",
        "Choose whole foods and consider portion control. For a personalized diet plan, ask a clinician or registered dietitian.",
    ].join("\n");

    return { answer: msg, disclaimer: DISCLAIMER };
};

const buildWhenToDoctor = () => {
    const msg = [
        "When to consult a doctor:",
        "",
        "• If symptoms are new, severe, or getting worse",
        "• If you have chest pain, trouble breathing, fainting, or signs of stroke—seek emergency care immediately",
        "• If your risk level is **High** and you haven’t had a recent clinical evaluation",
        "• If you need medication adjustments or confirmatory testing",
        "",
        "If you’re not sure, it’s always safer to get professional medical advice.",
    ].join("\n");

    return { answer: msg, disclaimer: DISCLAIMER };
};

const buildGeneral = (ctx, userText) => {
    const latest = ctx.latest;

    const msgParts = [];
    if (latest) {
        msgParts.push(
            `Based on your latest saved prediction (**${latest.disease}**, **${latest.riskLevel}**, confidence ${formatConfidence(latest.confidence)}), here’s how we can think about your question:`
        );
    } else {
        msgParts.push(
            "I can answer health questions and explain your prediction results. To personalize, run a prediction first so I can use your latest saved results."
        );
    }

    msgParts.push(
        "\nPlease ask something specific (e.g., what to do next, foods to avoid, how to reduce risk, or what the terms mean)."
    );

    // Small echo/ack.
    const t = normalizeText(userText);
    if (t.includes("diabetes")) {
        msgParts.push("\nIf you’re asking about diabetes: focus on glucose monitoring, balanced meals, and regular activity.");
    }

    return { answer: msgParts.join("\n"), disclaimer: DISCLAIMER };
};

export const generateAssistantReply = async ({ userId, message, language }) => {
    const lang = language || detectLanguage(message);

    const sentiment = detectSentiment(message);
    const intent = detectIntent(message);

    const ctx = await fetchLatestAndHistory(userId);

    // Safety: if urgent sentiment, prioritize emergency guidance.
    if (sentiment === "urgent") {
        return {
            reply:
                "I’m concerned by what you described. If you have severe symptoms (like chest pain, trouble breathing, stroke symptoms, or severe bleeding), seek emergency medical care now.",
            disclaimer: DISCLAIMER,
            meta: { sentiment, intent },
        };
    }

    let result;
    switch (intent) {
        case "why_risk":
            result = buildWhyHighRisk(ctx);
            break;
        case "what_does_it_mean":
            result = buildWhatDoesItMean(ctx);
            break;
        case "reduce_risk":
            result = buildReduceRisk(ctx);
            break;
        case "foods_avoid":
            result = buildFoodsAvoid(ctx);
            break;
        case "when_to_doctor":
            result = buildWhenToDoctor();
            break;
        case "confidence":
            result = {
                answer:
                    ctx.latest
                        ? `Your prediction confidence is **${formatConfidence(ctx.latest.confidence)}**. Confidence is the model’s estimated likelihood based on your inputs; it’s not a certainty and should be interpreted with clinical judgment.\n\n${DISCLAIMER}`
                        : `I don’t see a saved prediction yet. Run a prediction first and ask about confidence.\n\n${DISCLAIMER}`,
                disclaimer: DISCLAIMER,
            };
            break;
        default:
            result = buildGeneral(ctx, message);
            break;
    }

    return {
        reply: `${result.answer}`,
        disclaimer: result.disclaimer || DISCLAIMER,
        meta: { sentiment, intent, language: lang, hasLatest: !!ctx.latest, riskLevel: ctx.latest?.riskLevel },
    };
};

