from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os

app = Flask(__name__)
CORS(app)

# ✅ Correct file names (match train_model.py)
BASE_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(BASE_DIR, 'model.pkl')
SCALER_PATH = os.path.join(BASE_DIR, 'minmaxscaler.pkl')
LE_PATH = os.path.join(BASE_DIR, 'label_encoder.pkl')

MODEL_LOADED = False

# Load model on startup
if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH) and os.path.exists(LE_PATH):
    try:
        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)
        label_encoder = joblib.load(LE_PATH)
        MODEL_LOADED = True
        print('✅ Model loaded successfully')
    except Exception as e:
        print(f'❌ Error loading model: {e}')
else:
    print('⚠️ Model files not found')
    print('   Run: python train_model.py')

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'OK',
        'model_loaded': MODEL_LOADED
    })

@app.route('/predict', methods=['POST'])
def predict():
    try:
        if not MODEL_LOADED:
            return jsonify({
                'error': 'Model not loaded',
                'success': False
            }), 500

        # ✅ Handle JSON or form-data
        data = request.get_json() or request.form

        # ✅ Use N, P, K (match training CSV)
        features = [
            float(data.get('N', 0)),
            float(data.get('P', 0)),
            float(data.get('K', 0)),
            float(data.get('temperature', 25)),
            float(data.get('humidity', 60)),
            float(data.get('ph', 6.5)),
            float(data.get('rainfall', 200))
        ]

        # Scale and predict
        features_scaled = scaler.transform([features])
        prediction_encoded = model.predict(features_scaled)[0]

        # ✅ Decode label
        prediction = label_encoder.inverse_transform([prediction_encoded])[0]

        probabilities = model.predict_proba(features_scaled)[0]
        confidence = float(max(probabilities))

        return jsonify({
            'crop': prediction,
            'confidence': round(confidence, 4),
            'success': True
        })

    except Exception as e:
        return jsonify({
            'error': str(e),
            'success': False
        }), 400

@app.route('/crops', methods=['GET'])
def get_crops():
    try:
        if not MODEL_LOADED:
            return jsonify({
                'crops': [],
                'count': 0
            })

        # ✅ Use label encoder classes
        crops = list(label_encoder.classes_)
        return jsonify({
            'crops': crops,
            'count': len(crops)
        })

    except Exception as e:
        return jsonify({
            'error': str(e),
            'success': False
        }), 400

if __name__ == '__main__':
    app.run(debug=True, port=5001)