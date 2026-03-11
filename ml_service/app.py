from flask import Flask, request, jsonify
import joblib
import pandas as pd
import os

app = Flask(__name__)
MODEL_PATH = 'crop_recommendation_model.pkl'

# Load model
if os.path.exists(MODEL_PATH):
    data = joblib.load(MODEL_PATH)
    model = data['model']
    model_features = data['features']
else:
    model = None
    model_features = []

@app.route('/predict', methods=['POST'])
def predict():
    if not model:
        return jsonify({'error': 'Model not trained'}), 500
    
    try:
        data = request.get_json()
        
        # Extract inputs
        inputs = {
            'N': data.get('N', 0),
            'P': data.get('P', 0),
            'K': data.get('K', 0),
            'temperature': data.get('temperature', 25.0),
            'humidity': data.get('humidity', 50.0),
            'rainfall': data.get('rainfall', 100.0)
        }
        
        # Prepare DataFrame
        input_df = pd.DataFrame([inputs])[model_features]
        
        # Predict
        prediction = model.predict(input_df)[0]
        
        # If classifier supports probability, get confidence
        confidence = 0.0
        if hasattr(model, 'predict_proba'):
            probs = model.predict_proba(input_df)[0]
            confidence = float(max(probs))

        return jsonify({
            'recommendation': prediction,
            'confidence': confidence
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(port=5001)
