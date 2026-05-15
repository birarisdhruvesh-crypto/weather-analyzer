import React, { useState, useCallback } from "react";
import {
  ArrowLeft, ArrowRight, User, Activity, Stethoscope,
  Plus, X, HeartPulse, Loader2, AlertCircle
} from "lucide-react";
import {
  MOCK_SYMPTOMS, MOCK_RESULT,
  predictDisease, type PredictionResult
} from "../api/healthApi";

interface Props {
  onBack: () => void;
  onComplete: (
    result: PredictionResult,
    userInfo: { name: string; age: number; gender: string }
  ) => void;
}

const ALL_SYMPTOMS = MOCK_SYMPTOMS;

type Step = 0 | 1 | 2;

interface FormData {
  name: string;
  age: string;
  gender: string;
  symptomsText: string;
  selectedSymptoms: string[];
  numDays: string;
  severityScale: number;
  preExisting: string;
  lifestyle: string;
  familyHistory: string;
}

const STEP_LABELS = ["Personal Info", "Your Symptoms", "Health Context"];

export function SymptomChecker({ onBack, onComplete }: Props) {
  const [step, setStep] = useState<Step>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [form, setForm] = useState<FormData>({
    name: "",
    age: "",
    gender: "",
    symptomsText: "",
    selectedSymptoms: [],
    numDays: "",
    severityScale: 5,
    preExisting: "",
    lifestyle: "",
    familyHistory: "",
  });

  const update = (field: keyof FormData, value: string | number | string[]) =>
    setForm((f) => ({ ...f, [field]: value }));

  // Symptom search & selection
  const filteredSymptoms = searchQuery.length >= 2
    ? ALL_SYMPTOMS.filter((s) =>
        s.replace(/_/g, " ").includes(searchQuery.toLowerCase())
      ).slice(0, 20)
    : [];

  const addSymptom = (s: string) => {
    if (!form.selectedSymptoms.includes(s)) {
      update("selectedSymptoms", [...form.selectedSymptoms, s]);
    }
    setSearchQuery("");
  };

  const removeSymptom = (s: string) =>
    update("selectedSymptoms", form.selectedSymptoms.filter((x) => x !== s));

  // Extract from free text
  const extractFromText = useCallback(() => {
    const text = form.symptomsText.toLowerCase();
    const found = ALL_SYMPTOMS.filter((s) =>
      text.includes(s.replace(/_/g, " "))
    );
    if (found.length > 0) {
      const merged = [...new Set([...form.selectedSymptoms, ...found])];
      update("selectedSymptoms", merged);
    }
  }, [form.symptomsText, form.selectedSymptoms]);

  // Validation
  const canProceed = () => {
    if (step === 0) return form.name && form.age && form.gender;
    if (step === 1) return form.selectedSymptoms.length >= 1;
    return form.numDays;
  };

  const handleNext = () => {
    if (step < 2) {
      if (step === 1) extractFromText();
      setStep((s) => (s + 1) as Step);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await predictDisease({
        name: form.name,
        age: Number(form.age),
        gender: form.gender,
        symptoms: form.selectedSymptoms,
        num_days: Number(form.numDays),
        severity_scale: form.severityScale,
        pre_existing_conditions: form.preExisting,
        lifestyle: form.lifestyle,
        family_history: form.familyHistory,
      });
      onComplete(result, { name: form.name, age: Number(form.age), gender: form.gender });
    } catch {
      // Demo fallback
      onComplete(MOCK_RESULT, { name: form.name, age: Number(form.age), gender: form.gender });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checker-root">
      <div className="checker-blob b1" />
      <div className="checker-blob b2" />

      {/* Header */}
      <div className="checker-header">
        <button onClick={onBack} className="back-btn">
          <ArrowLeft size={18} /> Back
        </button>
        <div className="checker-logo">
          <HeartPulse size={18} /> MediScan AI
        </div>
      </div>

      {/* Progress */}
      <div className="checker-progress-wrap">
        <div className="checker-progress-bar">
          <div
            className="checker-progress-fill"
            style={{ width: `${((step + 1) / 3) * 100}%` }}
          />
        </div>
        <div className="step-labels">
          {STEP_LABELS.map((label, i) => (
            <div
              key={label}
              className={`step-label ${i === step ? "active" : ""} ${i < step ? "done" : ""}`}
            >
              <span className="step-dot">{i < step ? "✓" : i + 1}</span>
              <span className="step-text">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Card */}
      <div className="checker-card">
        {/* STEP 0: Personal Info */}
        {step === 0 && (
          <div className="step-content">
            <div className="step-icon-wrap">
              <User size={22} className="step-icon" />
            </div>
            <h2 className="step-title">Let's get to know you</h2>
            <p className="step-sub">Basic info helps us personalize your health analysis.</p>

            <div className="form-grid">
              <div className="form-field full">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Raj Kumar"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  className="form-input"
                />
              </div>
              <div className="form-field">
                <label>Age</label>
                <input
                  type="number"
                  placeholder="e.g. 28"
                  min="1" max="120"
                  value={form.age}
                  onChange={(e) => update("age", e.target.value)}
                  className="form-input"
                />
              </div>
              <div className="form-field">
                <label>Gender</label>
                <div className="gender-group">
                  {["Male", "Female", "Other"].map((g) => (
                    <button
                      key={g}
                      className={`gender-btn ${form.gender === g ? "selected" : ""}`}
                      onClick={() => update("gender", g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 1: Symptoms */}
        {step === 1 && (
          <div className="step-content">
            <div className="step-icon-wrap">
              <Activity size={22} className="step-icon" />
            </div>
            <h2 className="step-title">What symptoms are you experiencing?</h2>
            <p className="step-sub">Type naturally or search from the list below.</p>

            {/* Free text */}
            <div className="form-field full">
              <label>Describe in your words (optional)</label>
              <textarea
                rows={3}
                placeholder="e.g. I've been having fever and stomach pain since yesterday..."
                value={form.symptomsText}
                onChange={(e) => update("symptomsText", e.target.value)}
                className="form-textarea"
              />
            </div>

            {/* Symptom search */}
            <div className="form-field full">
              <label>Search and add symptoms</label>
              <div className="search-wrap">
                <input
                  type="text"
                  placeholder="Type symptom name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="form-input"
                />
                {filteredSymptoms.length > 0 && (
                  <div className="symptom-dropdown">
                    {filteredSymptoms.map((s) => (
                      <button
                        key={s}
                        className="symptom-drop-item"
                        onClick={() => addSymptom(s)}
                      >
                        <Plus size={12} />
                        {s.replace(/_/g, " ")}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Selected symptoms */}
            {form.selectedSymptoms.length > 0 && (
              <div className="selected-symptoms">
                <label>Selected symptoms ({form.selectedSymptoms.length})</label>
                <div className="symptom-chips">
                  {form.selectedSymptoms.map((s) => (
                    <span key={s} className="symptom-chip">
                      {s.replace(/_/g, " ")}
                      <button onClick={() => removeSymptom(s)} className="chip-remove">
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {form.selectedSymptoms.length === 0 && (
              <p className="hint-text">Add at least 1 symptom to continue.</p>
            )}
          </div>
        )}

        {/* STEP 2: Health Context */}
        {step === 2 && (
          <div className="step-content">
            <div className="step-icon-wrap">
              <Stethoscope size={22} className="step-icon" />
            </div>
            <h2 className="step-title">A bit more context</h2>
            <p className="step-sub">This helps our AI give more accurate results.</p>

            <div className="form-grid">
              <div className="form-field">
                <label>Days with symptoms</label>
                <input
                  type="number"
                  placeholder="e.g. 3"
                  min="1"
                  value={form.numDays}
                  onChange={(e) => update("numDays", e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-field">
                <label>Severity (1–10): <strong>{form.severityScale}</strong></label>
                <input
                  type="range" min="1" max="10" step="1"
                  value={form.severityScale}
                  onChange={(e) => update("severityScale", Number(e.target.value))}
                  className="form-range"
                />
                <div className="range-labels">
                  <span>Mild</span><span>Moderate</span><span>Severe</span>
                </div>
              </div>

              <div className="form-field full">
                <label>Pre-existing conditions (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. diabetes, hypertension, asthma"
                  value={form.preExisting}
                  onChange={(e) => update("preExisting", e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-field full">
                <label>Lifestyle (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. smoker, irregular sleep, sedentary"
                  value={form.lifestyle}
                  onChange={(e) => update("lifestyle", e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-field full">
                <label>Family history (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. heart disease, diabetes in family"
                  value={form.familyHistory}
                  onChange={(e) => update("familyHistory", e.target.value)}
                  className="form-input"
                />
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="error-banner">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="checker-actions">
          {step > 0 && (
            <button
              className="prev-btn"
              onClick={() => setStep((s) => (s - 1) as Step)}
            >
              <ArrowLeft size={16} /> Previous
            </button>
          )}
          <button
            className={`next-btn ${!canProceed() ? "disabled" : ""}`}
            onClick={handleNext}
            disabled={!canProceed() || loading}
          >
            {loading ? (
              <><Loader2 size={16} className="spin" /> Analyzing...</>
            ) : step === 2 ? (
              <><Stethoscope size={16} /> Analyze Symptoms</>
            ) : (
              <>Continue <ArrowRight size={16} /></>
            )}
          </button>
        </div>
      </div>

      <style>{checkerStyles}</style>
    </div>
  );
}

const checkerStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap');

  .checker-root {
    font-family: 'DM Sans', sans-serif;
    background: #050d1a;
    min-height: 100vh;
    color: #e8f4f8;
    padding: 1rem 1rem 3rem;
    position: relative; overflow-x: hidden;
  }
  .checker-blob {
    position: fixed; border-radius: 50%;
    filter: blur(100px); opacity: 0.08; pointer-events: none;
  }
  .b1 { width: 500px; height: 500px; background: #34d399; top: -100px; left: -150px; }
  .b2 { width: 400px; height: 400px; background: #06b6d4; bottom: -100px; right: -100px; }

  .checker-header {
    display: flex; align-items: center; justify-content: space-between;
    max-width: 700px; margin: 0 auto 2rem; padding: 0.5rem 0;
  }
  .back-btn {
    display: flex; align-items: center; gap: 0.4rem;
    background: none; border: 1px solid rgba(255,255,255,0.1);
    color: #94a3b8; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-size: 0.9rem;
    padding: 0.5rem 1rem; border-radius: 8px; transition: all 0.2s;
  }
  .back-btn:hover { color: #e2e8f0; border-color: rgba(255,255,255,0.2); }
  .checker-logo {
    display: flex; align-items: center; gap: 0.5rem;
    font-family: 'Syne', sans-serif; font-weight: 700; color: #34d399;
  }

  /* PROGRESS */
  .checker-progress-wrap { max-width: 700px; margin: 0 auto 2rem; }
  .checker-progress-bar {
    height: 4px; background: rgba(255,255,255,0.08);
    border-radius: 999px; margin-bottom: 1rem; overflow: hidden;
  }
  .checker-progress-fill {
    height: 100%; background: linear-gradient(90deg, #34d399, #06b6d4);
    border-radius: 999px; transition: width 0.4s ease;
  }
  .step-labels { display: flex; gap: 0.5rem; }
  .step-label {
    display: flex; align-items: center; gap: 0.5rem;
    font-size: 0.8rem; color: #475569; flex: 1;
    transition: color 0.2s;
  }
  .step-label.active { color: #34d399; }
  .step-label.done { color: #10b981; }
  .step-dot {
    width: 22px; height: 22px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    background: rgba(255,255,255,0.06);
    font-size: 0.7rem; font-weight: 700; flex-shrink: 0;
    border: 1px solid rgba(255,255,255,0.1);
  }
  .step-label.active .step-dot {
    background: rgba(52,211,153,0.15); border-color: #34d399; color: #34d399;
  }
  .step-label.done .step-dot { background: #10b981; border-color: #10b981; color: #fff; }
  .step-text { display: none; }
  @media (min-width: 480px) { .step-text { display: inline; } }

  /* CARD */
  .checker-card {
    max-width: 700px; margin: 0 auto;
    background: rgba(15,25,40,0.9);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 20px; padding: 2.5rem;
    backdrop-filter: blur(20px);
  }

  .step-content { margin-bottom: 2rem; }
  .step-icon-wrap {
    width: 50px; height: 50px; border-radius: 14px;
    background: rgba(52,211,153,0.1);
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 1.25rem;
  }
  .step-icon { color: #34d399; }
  .step-title {
    font-family: 'Syne', sans-serif; font-weight: 800;
    font-size: 1.5rem; color: #f0f9ff; margin-bottom: 0.5rem;
  }
  .step-sub { color: #64748b; font-size: 0.95rem; margin-bottom: 1.75rem; }

  /* FORM */
  .form-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem;
  }
  .form-field { display: flex; flex-direction: column; gap: 0.5rem; }
  .form-field.full { grid-column: 1 / -1; }
  .form-field label { font-size: 0.85rem; color: #94a3b8; font-weight: 500; }
  .form-input {
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px; padding: 0.75rem 1rem;
    color: #e2e8f0; font-family: 'DM Sans', sans-serif; font-size: 0.95rem;
    outline: none; transition: border-color 0.2s;
    width: 100%; box-sizing: border-box;
  }
  .form-input:focus { border-color: #34d399; }
  .form-input::placeholder { color: #475569; }
  .form-textarea {
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px; padding: 0.75rem 1rem;
    color: #e2e8f0; font-family: 'DM Sans', sans-serif; font-size: 0.95rem;
    outline: none; transition: border-color 0.2s;
    width: 100%; box-sizing: border-box; resize: vertical;
  }
  .form-textarea:focus { border-color: #34d399; }
  .form-textarea::placeholder { color: #475569; }

  .gender-group { display: flex; gap: 0.5rem; flex-wrap: wrap; }
  .gender-btn {
    flex: 1; padding: 0.6rem 1rem;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 8px; color: #94a3b8; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-size: 0.9rem;
    transition: all 0.2s;
  }
  .gender-btn.selected {
    background: rgba(52,211,153,0.15);
    border-color: #34d399; color: #34d399;
  }

  .form-range {
    -webkit-appearance: none; appearance: none;
    height: 4px; background: rgba(255,255,255,0.1);
    border-radius: 999px; outline: none; width: 100%;
    accent-color: #34d399;
  }
  .range-labels {
    display: flex; justify-content: space-between;
    font-size: 0.75rem; color: #475569; margin-top: 0.25rem;
  }

  /* SEARCH & SYMPTOMS */
  .search-wrap { position: relative; }
  .symptom-dropdown {
    position: absolute; top: 100%; left: 0; right: 0;
    background: #0f1928; border: 1px solid rgba(52,211,153,0.2);
    border-radius: 10px; z-index: 20;
    max-height: 200px; overflow-y: auto;
    box-shadow: 0 10px 40px rgba(0,0,0,0.5);
    margin-top: 4px;
  }
  .symptom-drop-item {
    display: flex; align-items: center; gap: 0.5rem;
    width: 100%; padding: 0.65rem 1rem;
    background: none; border: none; color: #94a3b8;
    font-family: 'DM Sans', sans-serif; font-size: 0.9rem;
    cursor: pointer; text-align: left; transition: background 0.1s;
    text-transform: capitalize;
  }
  .symptom-drop-item:hover { background: rgba(52,211,153,0.1); color: #34d399; }

  .selected-symptoms { margin-top: 1rem; }
  .selected-symptoms label { font-size: 0.85rem; color: #94a3b8; display: block; margin-bottom: 0.75rem; }
  .symptom-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .symptom-chip {
    display: inline-flex; align-items: center; gap: 0.4rem;
    background: rgba(52,211,153,0.12);
    border: 1px solid rgba(52,211,153,0.25);
    color: #34d399; font-size: 0.8rem;
    padding: 0.3rem 0.75rem; border-radius: 999px;
    text-transform: capitalize;
  }
  .chip-remove {
    background: none; border: none; cursor: pointer;
    color: #34d399; display: flex; align-items: center; padding: 0;
    opacity: 0.7; transition: opacity 0.1s;
  }
  .chip-remove:hover { opacity: 1; }
  .hint-text { font-size: 0.85rem; color: #475569; margin-top: 0.5rem; }

  /* ACTIONS */
  .checker-actions {
    display: flex; justify-content: flex-end; gap: 1rem;
    padding-top: 1.5rem;
    border-top: 1px solid rgba(255,255,255,0.06);
  }
  .prev-btn {
    display: flex; align-items: center; gap: 0.5rem;
    background: none; border: 1px solid rgba(255,255,255,0.1);
    color: #94a3b8; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-size: 0.9rem;
    padding: 0.75rem 1.5rem; border-radius: 10px; transition: all 0.2s;
  }
  .prev-btn:hover { border-color: rgba(255,255,255,0.2); color: #e2e8f0; }
  .next-btn {
    display: flex; align-items: center; gap: 0.5rem;
    background: linear-gradient(135deg, #34d399, #059669);
    border: none; color: #fff; cursor: pointer;
    font-family: 'Syne', sans-serif; font-weight: 700;
    font-size: 0.95rem; padding: 0.75rem 1.75rem;
    border-radius: 10px; transition: all 0.2s;
  }
  .next-btn:hover:not(.disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(52,211,153,0.3); }
  .next-btn.disabled { opacity: 0.4; cursor: not-allowed; }
  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

  .error-banner {
    display: flex; align-items: center; gap: 0.5rem;
    background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25);
    color: #f87171; border-radius: 10px; padding: 0.75rem 1rem;
    font-size: 0.9rem; margin-bottom: 1rem;
  }

  @media (max-width: 600px) {
    .checker-card { padding: 1.5rem; }
    .form-grid { grid-template-columns: 1fr; }
    .form-field.full { grid-column: 1; }
  }
`;
