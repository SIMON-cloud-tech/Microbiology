# model-service/main.py
from flask import Flask, request, jsonify  # type: ignore
import importlib

try:
    flask_cors = importlib.import_module('flask_cors')
    CORS = flask_cors.CORS
except ImportError:
    # Flask-CORS is optional; disable CORS if the package is not installed.
    def CORS(app):  # pylint: disable=invalid-name
        return app

from counts import count_colonies  # Import the counting function

app = Flask(__name__)
CORS(app)  # Allow requests from Node backend


@app.route('/analyze', methods=['POST'])
def analyze():
    """
    Endpoint that Node.js calls.
    Expects: { "jobNumber": "...", "alphabet": "A|B|F", "imagePaths": [...] }
    Returns: { "jobNumber": "...", "alphabet": "...", "counts": {...} }
    """
    try:
        data = request.get_json()
        job_number = data.get('jobNumber')
        alphabet = data.get('alphabet')
        image_paths = data.get('imagePaths', [])
        
        # Validation
        if not job_number:
            return jsonify({'error': 'Missing jobNumber'}), 400
        if not alphabet:
            return jsonify({'error': 'Missing alphabet'}), 400
        if alphabet not in ['A', 'B', 'F']:
            return jsonify({'error': 'Invalid alphabet. Must be A, B, or F'}), 400
        if not image_paths:
            return jsonify({'error': 'No image paths provided'}), 400
        
        # Call the counting function
        result = count_colonies(job_number, alphabet, image_paths)
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "ok"}), 200


if __name__ == '__main__':
    # Run on port 8000
    app.run(host='0.0.0.0', port=8000, debug=True)