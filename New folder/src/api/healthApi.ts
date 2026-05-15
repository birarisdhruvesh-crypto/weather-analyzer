/**
 * Health API - connects to Python Flask backend
 * Base URL should match your backend server address
 */

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export interface PredictionRequest {
  name: string;
  age: number;
  gender: string;
  symptoms: string[];
  num_days: number;
  severity_scale: number;
  pre_existing_conditions?: string;
  lifestyle?: string;
  family_history?: string;
}

export interface PredictionResult {
  disease: string;
  confidence: number;
  description: string;
  precautions: string[];
  medicines?: string[];
  severity: "mild" | "moderate" | "severe";
  top_predictions?: Array<{ disease: string; probability: number }>;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  address: string;
  phone: string;
  rating: number;
  distance: string;
  available: boolean;
  lat: number;
  lng: number;
}

// Predict disease from symptoms
export async function predictDisease(
  payload: PredictionRequest
): Promise<PredictionResult> {
  const res = await fetch(`${BASE_URL}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Prediction failed");
  }
  return res.json();
}

// Get all valid symptoms list from backend
export async function getSymptoms(): Promise<string[]> {
  const res = await fetch(`${BASE_URL}/symptoms`);
  if (!res.ok) throw new Error("Failed to fetch symptoms");
  return res.json();
}

// Get doctors near a location
export async function getDoctorsNearby(
  lat: number,
  lng: number,
  specialty?: string
): Promise<Doctor[]> {
  const params = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
    ...(specialty ? { specialty } : {}),
  });
  const res = await fetch(`${BASE_URL}/doctors?${params}`);
  if (!res.ok) throw new Error("Failed to fetch doctors");
  return res.json();
}

// Mock fallback for development/demo
export const MOCK_SYMPTOMS = [
  "fever", "cough", "fatigue", "headache", "nausea", "vomiting",
  "diarrhea", "stomach_pain", "chest_pain", "breathlessness",
  "muscle_pain", "joint_pain", "skin_rash", "itching", "chills",
  "sweating", "loss_of_appetite", "weight_loss", "dizziness",
  "sore_throat", "runny_nose", "congestion", "back_pain", "neck_pain",
  "yellowish_skin", "dark_urine", "swollen_lymph_nodes", "blurred_vision",
  "excessive_thirst", "frequent_urination", "burning_micturition",
  "anxiety", "mood_swings", "irritability", "insomnia", "depression",
  "high_fever", "mild_fever", "swelled_lymph_nodes", "malaise",
  "phlegm", "throat_irritation", "redness_of_eyes", "watering_from_eyes",
  "indigestion", "bloating", "acidity", "ulcers_on_tongue",
  "muscle_weakness", "stiff_neck", "swelling_joints", "movement_stiffness",
];

export const MOCK_RESULT: PredictionResult = {
  disease: "Common Cold",
  confidence: 87.4,
  description:
    "The common cold is a viral infection of your nose and throat (upper respiratory tract). It's usually harmless, although it might not feel that way.",
  precautions: [
    "Rest and get plenty of sleep",
    "Stay hydrated — drink fluids like water, juice, or broth",
    "Soothe a sore throat with warm saltwater gargles",
    "Use a humidifier or steam inhalation for congestion",
  ],
  medicines: [
    "Paracetamol (for fever & pain)",
    "Cetirizine (for runny nose)",
    "Dextromethorphan (for cough)",
    "Vitamin C supplements",
  ],
  severity: "mild",
  top_predictions: [
    { disease: "Common Cold", probability: 87.4 },
    { disease: "Influenza", probability: 8.2 },
    { disease: "Allergic Rhinitis", probability: 3.1 },
    { disease: "Sinusitis", probability: 1.3 },
  ],
};
