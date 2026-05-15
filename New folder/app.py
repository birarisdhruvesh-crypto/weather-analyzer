"""
Flask REST API backend for MediScan AI
Wraps the ML model (Random Forest) and exposes endpoints for the frontend.

Run: pip install flask flask-cors && python app.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import re
import random
import pandas as pd
import numpy as np
import csv
from sklearn import preprocessing
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from difflib import get_close_matches
import warnings

warnings.filterwarnings("ignore", category=DeprecationWarning)

app = Flask(__name__)
CORS(app)  # Allow requests from React frontend

# ─── Load & Train Model ──────────────────────────────────────────────────────

training = pd.read_csv("Training.csv")
training.columns = training.columns.str.replace(r"\.\d+$", "", regex=True)
training = training.loc[:, ~training.columns.duplicated()]

cols = training.columns[:-1]
x = training[cols]
y = training["prognosis"]

le = preprocessing.LabelEncoder()
y = le.fit_transform(y)

x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.33, random_state=42)

model = RandomForestClassifier(n_estimators=300, random_state=42)
model.fit(x_train, y_train)

symptoms_dict = {symptom: idx for idx, symptom in enumerate(cols)}

# ─── Load Dictionaries ───────────────────────────────────────────────────────

severity_dict = {}
description_list = {}
precaution_dict = {}
medicines_dict = {}  # optional: add a medicines CSV

def load_data():
    with open("symptom_Description.csv") as f:
        for row in csv.reader(f):
            if len(row) >= 2:
                description_list[row[0]] = row[1]

    with open("symptom_severity.csv") as f:
        for row in csv.reader(f):
            try:
                severity_dict[row[0]] = int(row[1])
            except:
                pass

    with open("symptom_precaution.csv") as f:
        for row in csv.reader(f):
            if len(row) >= 5:
                precaution_dict[row[0]] = [row[1], row[2], row[3], row[4]]

load_data()

# ─── Symptom Extraction ───────────────────────────────────────────────────────

SYMPTOM_SYNONYMS = {
    "stomach ache": "stomach_pain",
    "belly pain": "stomach_pain",
    "tummy pain": "stomach_pain",
    "loose motion": "diarrhea",
    "motions": "diarrhea",
    "high temperature": "fever",
    "temperature": "fever",
    "feaver": "fever",
    "coughing": "cough",
    "throat pain": "sore_throat",
    "cold": "chills",
    "breathing issue": "breathlessness",
    "shortness of breath": "breathlessness",
    "body ache": "muscle_pain",
}

def extract_symptoms(user_input, all_symptoms):
    extracted = []
    text = user_input.lower().replace("-", " ")
    for phrase, mapped in SYMPTOM_SYNONYMS.items():
        if phrase in text:
            extracted.append(mapped)
    for symptom in all_symptoms:
        if symptom.replace("_", " ") in text:
            extracted.append(symptom)
    words = re.findall(r"\w+", text)
    for word in words:
        close = get_close_matches(word, [s.replace("_", " ") for s in all_symptoms], n=1, cutoff=0.8)
        if close:
            for sym in all_symptoms:
                if sym.replace("_", " ") == close[0]:
                    extracted.append(sym)
    return list(set(extracted))

def predict_disease(symptom_list):
    input_vector = np.zeros(len(symptoms_dict))
    for symptom in symptom_list:
        if symptom in symptoms_dict:
            input_vector[symptoms_dict[symptom]] = 1

    pred_proba = model.predict_proba([input_vector])[0]
    pred_class = np.argmax(pred_proba)
    disease = le.inverse_transform([pred_class])[0]
    confidence = round(float(pred_proba[pred_class]) * 100, 2)

    # Top 5 predictions
    top_indices = np.argsort(pred_proba)[::-1][:5]
    top_predictions = [
        {"disease": le.inverse_transform([i])[0], "probability": round(float(pred_proba[i]) * 100, 2)}
        for i in top_indices
    ]

    return disease, confidence, top_predictions

def determine_severity(symptom_list, severity_scale, num_days):
    """Compute severity level from symptoms, scale, and duration."""
    total_severity = sum(severity_dict.get(s, 3) for s in symptom_list)
    avg_severity = total_severity / max(len(symptom_list), 1)
    score = (avg_severity * 0.4) + (severity_scale * 0.4) + (min(num_days, 14) / 14 * 10 * 0.2)
    if score < 4:
        return "mild"
    elif score < 7:
        return "moderate"
    else:
        return "severe"

# ─── Endpoints ───────────────────────────────────────────────────────────────

@app.route("/symptoms", methods=["GET"])
def get_symptoms():
    """Return all valid symptoms."""
    return jsonify(list(cols))


@app.route("/predict", methods=["POST"])
def predict():
    """
    Predict disease from symptoms.
    Body (JSON):
      {
        name, age, gender,
        symptoms: [...],          # list of symptom strings
        symptoms_text: "...",     # optional free-text (will be parsed too)
        num_days: int,
        severity_scale: int (1-10),
        pre_existing_conditions: str,
        lifestyle: str,
        family_history: str
      }
    """
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data provided"}), 400

    symptom_list = data.get("symptoms", [])
    symptoms_text = data.get("symptoms_text", "")

    # Extract additional symptoms from free text
    if symptoms_text:
        extracted = extract_symptoms(symptoms_text, list(cols))
        symptom_list = list(set(symptom_list + extracted))

    if not symptom_list:
        return jsonify({"error": "No valid symptoms detected"}), 422

    num_days = int(data.get("num_days", 1))
    severity_scale = int(data.get("severity_scale", 5))

    disease, confidence, top_predictions = predict_disease(symptom_list)

    # Build response
    precautions = precaution_dict.get(disease, [])
    description = description_list.get(disease, "No description available.")
    severity = determine_severity(symptom_list, severity_scale, num_days)

    # Guided refinement: get disease-specific symptoms
    if disease in training["prognosis"].values:
        disease_row = training[training["prognosis"] == disease].iloc[0][:-1]
        disease_symptoms = list(disease_row.index[disease_row == 1])
        missing_symptoms = [s for s in disease_symptoms if s not in symptom_list]
    else:
        missing_symptoms = []

    return jsonify({
        "disease": disease,
        "confidence": confidence,
        "description": description,
        "precautions": [p for p in precautions if p],
        "medicines": [],  # populate from medicines CSV if available
        "severity": severity,
        "top_predictions": top_predictions,
        "suggested_symptoms": missing_symptoms[:5],  # for follow-up questions
    })


@app.route("/doctors", methods=["GET"])
def get_doctors():
    """
    Return nearby doctors (mock data — integrate Google Places API for real data).
    Params: lat, lng, specialty (optional)
    """
    lat = float(request.args.get("lat", 16.703))
    lng = float(request.args.get("lng", 74.243))
    specialty = request.args.get("specialty", None)

    # TODO: Replace with Google Places API call
    # For now returns mock data
    mock_doctors = [
        {
            "id": "1", "name": "Dr. Priya Sharma",
            "specialty": "General Physician",
            "address": "15 Civil Lines, Kolhapur, MH 416001",
            "phone": "+91-231-265-4321", "rating": 4.8,
            "distance": "0.8 km", "available": True,
            "lat": lat + 0.005, "lng": lng + 0.008,
        },
        {
            "id": "2", "name": "Dr. Ramesh Kulkarni",
            "specialty": "Cardiologist",
            "address": "32 Rajaram Road, Kolhapur, MH 416002",
            "phone": "+91-231-265-8765", "rating": 4.6,
            "distance": "1.2 km", "available": True,
            "lat": lat - 0.008, "lng": lng - 0.01,
        },
    ]

    if specialty:
        mock_doctors = [d for d in mock_doctors if d["specialty"] == specialty]

    return jsonify(mock_doctors)


@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok", "model": "RandomForest", "diseases": len(le.classes_)})


# ─── Run ──────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print(f"✅ MediScan AI Backend ready — {len(le.classes_)} diseases, {len(symptoms_dict)} symptoms")
    app.run(debug=True, port=5000)
