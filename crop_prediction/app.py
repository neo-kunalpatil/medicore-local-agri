from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os

app = Flask(__name__)
CORS(app)

# Load model and scaler
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'crop_model.pkl')
SCALER_PATH = os.path.join(os.path.dirname(__file__), 'scaler.pkl')

MODEL_LOADED = False

# Load model on startup
if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
    try:
        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)
        MODEL_LOADED = True
        print('✅ Model loaded successfully')
    except Exception as e:
        print(f'❌ Error loading model: {e}')
else:
    print('⚠️  Model files not found')
    print('   Run: python train_model.py')

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'OK',
        'model_loaded': MODEL_LOADED
    })

@app.route('/predict', methods=['POST'])
def predict():
    """Predict crop based on soil and climate parameters"""
    try:
        if not MODEL_LOADED:
            return jsonify({
                'error': 'Model not loaded',
                'success': False
            }), 500
        
        data = request.get_json()
        
        # Extract features
        features = [
            float(data.get('nitrogen', 0)),
            float(data.get('phosphorus', 0)),
            float(data.get('potassium', 0)),
            float(data.get('temperature', 25)),
            float(data.get('humidity', 60)),
            float(data.get('ph', 6.5)),
            float(data.get('rainfall', 200))
        ]
        
        # Scale and predict
        features_scaled = scaler.transform([features])
        prediction = model.predict(features_scaled)[0]
        
        # Get probabilities
        probabilities = model.predict_proba(features_scaled)[0]
        confidence = float(max(probabilities))
        
        return jsonify({
            'crop': str(prediction),
            'confidence': confidence,
            'success': True
        })
    
    except Exception as e:
        return jsonify({
            'error': str(e),
            'success': False
        }), 400

@app.route('/crops', methods=['GET'])
def get_crops():
    """Get list of all crops the model can predict"""
    try:
        if not MODEL_LOADED:
            return jsonify({
                'crops': [],
                'count': 0
            }), 200
        
        crops = list(model.classes_)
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
