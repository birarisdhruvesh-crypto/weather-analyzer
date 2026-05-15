# MediScan AI — Smart Health Assistant

A full-stack AI-powered symptom checker with a polished React frontend and a Python ML backend.

---

## Project Structure

```
smart-health-assistant/
├── app.py                        # Flask backend (NEW)
├── Training.csv                  # ML training data (your existing file)
├── symptom_Description.csv       # (your existing file)
├── symptom_severity.csv          # (your existing file)
├── symptom_precaution.csv        # (your existing file)
│
└── src/
    ├── main.tsx                  # React entry point (NEW)
    ├── App.tsx                   # Root router component (NEW)
    ├── index.css                 # Global styles (NEW)
    │
    ├── api/
    │   └── healthApi.ts          # Backend API layer (NEW)
    │
    └── pages/
        ├── LandingPage.tsx       # Hero / home page (NEW)
        ├── SymptomChecker.tsx    # 3-step symptom form (NEW)
        ├── ResultsPage.tsx       # Prediction results display (NEW)
        └── DoctorsPage.tsx       # Find doctors page (NEW)
```

---

## Setup

### 1. Backend (Python)

```bash
# Install dependencies
pip install flask flask-cors scikit-learn pandas numpy

# Make sure your CSV files are in the same directory as app.py:
#   Training.csv, symptom_Description.csv,
#   symptom_severity.csv, symptom_precaution.csv

# Run the server
python app.py
# → Starts on http://localhost:5000
```

### 2. Frontend (React)

```bash
# Install dependencies
npm install

# Create environment file
echo "VITE_API_URL=http://localhost:5000" > .env

# Start dev server
npm run dev
# → Starts on http://localhost:5173
```

---

## API Endpoints

| Method | Endpoint     | Description                        |
|--------|--------------|------------------------------------|
| GET    | `/health`    | Health check                       |
| GET    | `/symptoms`  | All valid symptom strings          |
| POST   | `/predict`   | Predict disease from symptoms      |
| GET    | `/doctors`   | Nearby doctors (mock / Google API) |

### POST `/predict` Request Body

```json
{
  "name": "Raj Kumar",
  "age": 28,
  "gender": "Male",
  "symptoms": ["fever", "cough", "fatigue"],
  "symptoms_text": "I have fever and a bad cough",
  "num_days": 3,
  "severity_scale": 6,
  "pre_existing_conditions": "none",
  "lifestyle": "non-smoker",
  "family_history": "none"
}
```

### POST `/predict` Response

```json
{
  "disease": "Common Cold",
  "confidence": 87.4,
  "description": "...",
  "precautions": ["Rest", "Stay hydrated", ...],
  "medicines": [],
  "severity": "mild",
  "top_predictions": [
    { "disease": "Common Cold", "probability": 87.4 },
    { "disease": "Influenza", "probability": 8.2 },
    ...
  ],
  "suggested_symptoms": ["runny_nose", "sore_throat"]
}
```

---

## Pages

| Page              | Route / State  | Description                                  |
|-------------------|----------------|----------------------------------------------|
| Landing           | `landing`      | Hero, features, CTA                         |
| Symptom Checker   | `checker`      | 3-step form: personal info → symptoms → context |
| Results           | `results`      | Disease prediction, precautions, medicines   |
| Doctors Near Me   | `doctors`      | List + map view, specialty filter, call/directions |

---

## Customization

### Adding Real Doctor Data
Replace the mock data in `app.py → /doctors` with a Google Places API call:

```python
import requests

def get_doctors_from_google(lat, lng, specialty="doctor"):
    url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    params = {
        "location": f"{lat},{lng}",
        "radius": 5000,
        "type": "doctor",
        "keyword": specialty,
        "key": "YOUR_GOOGLE_PLACES_API_KEY"
    }
    res = requests.get(url, params=params)
    return res.json()["results"]
```

### Adding Medicines
Create a `symptom_medicines.csv` file:
```
Disease,Medicine1,Medicine2,Medicine3,Medicine4
Common Cold,Paracetamol,Cetirizine,Vitamin C,
Influenza,Oseltamivir,Ibuprofen,Zinc supplements,
```

Then load it in `app.py` like the other CSVs and add to the predict response.

---

## Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS        |
| UI       | Custom CSS-in-JS components (no library lock-in)|
| Backend  | Python, Flask, Flask-CORS                       |
| ML Model | scikit-learn RandomForestClassifier (300 trees) |
| Maps     | Custom SVG map (swap with Leaflet/Google Maps)  |

---

## Disclaimer

This application is for **informational purposes only**. It does not provide medical diagnosis or replace professional medical advice. Always consult a qualified healthcare provider.
