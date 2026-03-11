import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib
import os

# Configuration
DATA_PATH = 'Crop_recommendation.csv'
MODEL_PATH = 'crop_recommendation_model.pkl'

def train_model():
    if os.path.exists(DATA_PATH):
        print(f"Loading dataset from {DATA_PATH}...")
        df = pd.read_csv(DATA_PATH)
    else:
        print("Dataset not found. Generating synthetic data for demonstration purposes...")
        # Create synthetic data if file is missing
        crops = ['rice', 'maize', 'chickpea', 'kidneybeans', 'pigeonpeas', 'mothbeans', 'mungbean', 'blackgram', 'lentil', 'pomegranate', 'banana', 'mango', 'grapes', 'watermelon', 'muskmelon', 'apple', 'orange', 'papaya', 'coconut', 'cotton', 'jute', 'coffee']
        data = {
            'N': np.random.randint(0, 140, 2200),
            'P': np.random.randint(5, 145, 2200),
            'K': np.random.randint(5, 205, 2200),
            'temperature': np.random.uniform(8, 45, 2200),
            'humidity': np.random.uniform(14, 100, 2200),
            'rainfall': np.random.uniform(20, 300, 2200),
            'label': np.random.choice(crops, 2200)
        }
        df = pd.DataFrame(data)

    # Features and target
    # The user provided N, P, K in their initial request but also mentioned weather data.
    # We will use N, P, K, temperature, humidity, rainfall to match typical datasets.
    features = ['N', 'P', 'K', 'temperature', 'humidity', 'rainfall']
    
    # Ensure all required features exist in df
    available_features = [f for f in features if f in df.columns]
    X = df[available_features]
    y = df['label']

    print(f"Training on features: {available_features}")

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    # Save model and feature list for prediction consistency
    joblib.dump({
        'model': model,
        'features': available_features
    }, MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")

if __name__ == "__main__":
    train_model()
