from flask import Flask, request, jsonify
from predict import predict_disease
from flask_cors import CORS
import logging

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("ml_api")


@app.route("/")
def home():
    return jsonify({"message": "Disease Prediction API Running"})


@app.route("/predict/<disease>", methods=["POST"])
def predict_route(disease):
    data = request.get_json(force=True, silent=True)
    if data is None:
        return jsonify({
            "success": False,
            "error": "Invalid or missing JSON body",
        }), 400

    logger.info("Predict request for %s with data keys: %s", disease, list(data.keys()))

    try:
        result = predict_disease(disease, data)
        return jsonify({
            "success": True,
            "disease": disease,
            "result": result
        })
    except ValueError as e:
        # Input/validation errors should be 4xx, not 5xx.
        logger.warning("Prediction validation error: %s", e)
        payload = {"success": False, "error": str(e)}
        return jsonify(payload), 400
    except Exception as e:
        logger.exception("Prediction error: %s", e)
        return jsonify({
            "success": False,
            "error": "Internal ML service error",
            "details": str(e),
        }), 500


if __name__ == "__main__":
    # Bind to all interfaces for container friendliness; change host in development if needed
    app.run(host="0.0.0.0", debug=True, port=5001)