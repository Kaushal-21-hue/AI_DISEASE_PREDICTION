import React from "react";

const DoctorSuggestion = ({ disease }) => {
  const doctors = {
    Diabetes: {
      specialist: "Endocrinologist",
      advice: "Consult a diabetes specialist for proper treatment.",
    },

    "Heart Disease": {
      specialist: "Cardiologist",
      advice: "Schedule a heart health checkup immediately.",
    },

    Cancer: {
      specialist: "Oncologist",
      advice: "Consult a cancer specialist for diagnosis and treatment.",
    },

    General: {
      specialist: "General Physician",
      advice: "Consult a doctor for further evaluation.",
    },
  };

  const doctor =
    doctors[disease] || doctors["General"];

  return (
    <div className="doctor-card">
      <h2>👨‍⚕️ Doctor Recommendation</h2>

      <h3>{doctor.specialist}</h3>

      <p>{doctor.advice}</p>

      <button onClick={() => window.dispatchEvent(new CustomEvent("open-book-appointment"))}>
        Book Appointment
      </button>


      <style>{`
        .doctor-card {
          max-width: 600px;
          margin: 20px auto;
          background: white;
          padding: 25px;
          border-radius: 15px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          text-align: center;
        }

        .doctor-card h2 {
          color: #2563eb;
        }

        .doctor-card h3 {
          margin-top: 15px;
          color: #16a34a;
        }

        .doctor-card p {
          margin: 15px 0;
          color: #555;
        }

        .doctor-card button {
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          background: #2563eb;
          color: white;
          cursor: pointer;
        }

        .doctor-card button:hover {
          background: #1d4ed8;
        }
      `}</style>
    </div>
  );
};

export default DoctorSuggestion;