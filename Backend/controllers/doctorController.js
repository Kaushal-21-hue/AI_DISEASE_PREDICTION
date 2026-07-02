import Doctor from "../models/Doctor.js";

// Since the current frontend uses a static mapping for doctor suggestions,
// this controller provides a basic endpoint for future extension.
// GET /api/doctors?disease=Diabetes

export const getDoctorsByDisease = async (req, res) => {
    try {
        const { disease } = req.query;

        // If DB is not seeded, return a sensible default.
        if (!disease) {
            return res.json({
                doctors: [],
            });
        }

        const docs = await Doctor.find({ disease });

        res.json({
            doctors: docs,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

