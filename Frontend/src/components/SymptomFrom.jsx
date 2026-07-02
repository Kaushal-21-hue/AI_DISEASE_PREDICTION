import React, { useState } from "react";
import api from "../services/api";

const SymptomForm = ({ onResult }) => {
    const [formData, setFormData] = useState({
        disease: "",
        age: "",
        glucose: "",
        bloodPressure: "",
        bmi: "",
        symptoms: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Validate required fields
        if (!formData.disease) {
            setError("Please select a disease type");
            return;
        }

        if (!formData.symptoms.trim()) {
            setError("Please enter symptoms");
            return;
        }

        try {
            setLoading(true);

            const token = localStorage.getItem("token");
            if (!token) {
                setError("Please login to predict disease.");
                return;
            }

            // Convert symptoms string to array
            const payload = {
                disease: formData.disease,
                age: formData.age ? parseFloat(formData.age) : undefined,
                glucose: formData.glucose ? parseFloat(formData.glucose) : undefined,
                bloodPressure: formData.bloodPressure ? parseFloat(formData.bloodPressure) : undefined,
                bmi: formData.bmi ? parseFloat(formData.bmi) : undefined,
                symptoms: formData.symptoms.split(",").map((s) => s.trim()),
            };

            const response = await api.post("/predict", payload);
            console.log("Frontend API Response:", response.data);

            if (onResult) {
                onResult(response.data);
            }

            // Reset form
            setFormData({
                disease: "",
                age: "",
                glucose: "",
                bloodPressure: "",
                bmi: "",
                symptoms: "",
            });

            alert("Prediction Completed!");
        } catch (error) {
            console.error(error);
            setError(error.response?.data?.message || "Prediction Failed. Please try again.");
            alert(error.response?.data?.message || "Prediction Failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="symptom-container">
            <h2>Disease Prediction Form</h2>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit}>
                <select
                    name="disease"
                    value={formData.disease}
                    onChange={handleChange}
                    required
                >
                    <option value="">-- Select Disease Type --</option>
                    <option value="diabetes">Diabetes</option>
                    <option value="heart">Heart Disease</option>
                    <option value="cancer">Cancer</option>
                </select>

                <input
                    type="number"
                    name="age"
                    placeholder="Age"
                    value={formData.age}
                    onChange={handleChange}
                />

                <input
                    type="number"
                    name="glucose"
                    placeholder="Glucose Level"
                    value={formData.glucose}
                    onChange={handleChange}
                />

                <input
                    type="number"
                    name="bloodPressure"
                    placeholder="Blood Pressure"
                    value={formData.bloodPressure}
                    onChange={handleChange}
                />

                <input
                    type="number"
                    step="0.1"
                    name="bmi"
                    placeholder="BMI"
                    value={formData.bmi}
                    onChange={handleChange}
                />

                <textarea
                    name="symptoms"
                    placeholder="Enter Symptoms (comma-separated, e.g., fever, headache, fatigue)"
                    rows="4"
                    value={formData.symptoms}
                    onChange={handleChange}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Predicting..." : "Predict Disease"}
                </button>
            </form>

            <style>{`
        .symptom-container {
          max-width: 700px;
          margin: auto;
          background: white;
          padding: 30px;
          border-radius: 15px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        }

        .symptom-container h2 {
          text-align: center;
          margin-bottom: 20px;
          color: #2563eb;
        }

        .error-message {
          background: #fee;
          color: #c33;
          padding: 12px;
          border-radius: 8px;
          margin-bottom: 15px;
          border-left: 4px solid #c33;
        }

        form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        input,
        textarea,
        select {
          padding: 12px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 16px;
          font-family: inherit;
        }

        select {
          cursor: pointer;
          background-color: white;
        }

        input:focus,
        textarea:focus,
        select:focus {
          outline: none;
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }

        button {
          padding: 12px;
          background: #2563eb;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 16px;
          font-weight: 600;
        }

        button:hover:not(:disabled) {
          background: #1d4ed8;
        }

        button:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }
      `}</style>
        </div>
    );
};

export default SymptomForm;