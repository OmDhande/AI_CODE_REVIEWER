import os
import joblib
from pathlib import Path

# Load the pre-trained ML model
model_path = Path(__file__).parent / "bug_model.pkl"

# Check if model exists, if not, create a dummy predictor
try:
    model = joblib.load(model_path)
    MODEL_AVAILABLE = True
except Exception:
    MODEL_AVAILABLE = False
    model = None

def predict_bug(features_dict):
    """
    Predicts the probability of a bug based on given code features.

    Args:
        features_dict (dict): A dictionary containing code features

    Returns:
        tuple: (prediction, probability)
    """
    if not MODEL_AVAILABLE or model is None:
        # Return dummy prediction if model is not available
        # Simple heuristic: high complexity = higher bug probability
        complexity = features_dict.get("complexity", 1)
        loops = features_dict.get("loops", 0)
        conditionals = features_dict.get("conditionals", 0)
        
        # Simple scoring
        score = (complexity * 0.3) + (loops * 0.2) + (conditionals * 0.2)
        probability = min(score / 20, 0.95)  # Cap at 95%
        prediction = 1 if probability > 0.5 else 0
        
        return prediction, probability
    
    # Use actual ML model
    features = [[
        features_dict["num_functions"],
        features_dict["loops"],
        features_dict["conditionals"],
        features_dict["complexity"]
    ]]

    prediction = model.predict(features)[0]
    probability = model.predict_proba(features)[0][1]

    return prediction, probability
