import React, { useState } from "react";
import {
  ArrowLeft, MapPin, RotateCcw, ShieldCheck, Pill,
  TrendingUp, AlertTriangle, CheckCircle2, HeartPulse,
  ChevronDown, ChevronUp, Star
} from "lucide-react";
import { type PredictionResult } from "../api/healthApi";

interface Props {
  result: PredictionResult;
  userInfo: { name: string; age: number; gender: string };
  onBack: () => void;
  onFindDoctors: () => void;
  onRestart: () => void;
}

const SEVERITY_CONFIG = {
  mild: { color: "#34d399", bg: "rgba(52,211,153,0.12)", label: "Mild", icon: CheckCircle2 },
  moderate: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", label: "Moderate", icon: AlertTriangle },
  severe: { color: "#ef4444", bg: "rgba(239,68,68,0.12)", label: "Severe", icon: AlertTriangle },
};

export function ResultsPage({ result, userInfo, onBack, onFindDoctors, onRestart }: Props) {
  const [showAllPredictions, setShowAllPredictions] = useState(false);
  const severity = SEVERITY_CONFIG[result.severity || "mild"];
  const SevIcon = severity.icon;

  const topPredictions = result.top_predictions || [
    { disease: result.disease, probability: result.confidence },
  ];

  return (
    <div className="results-root">
      <div className="results-blob rb1" />
      <div className="results-blob rb2" />

      {/* Header */}
      <div className="results-header">
        <button onClick={onBack} className="back-btn">
          <ArrowLeft size={18} /> Back
        </button>
        <div className="results-logo">
          <HeartPulse size={18} /> MediScan AI
        </div>
        <button onClick={onRestart} className="restart-btn">
          <RotateCcw size={15} /> New Check
        </button>
      </div>

      <div className="results-container">
        {/* Greeting */}
        <div className="results-greeting">
          <p className="greeting-text">
            Analysis complete for <strong>{userInfo.name}</strong>
          </p>
          <p className="greeting-sub">
            Based on your symptoms, our AI has identified the following condition.
            This is for informational purposes only — always consult a doctor.
          </p>
        </div>

        {/* Main prediction card */}
        <div className="main-pred-card">
          <div className="pred-card-top">
            <div className="pred-badge" style={{ background: severity.bg, borderColor: severity.color + "44" }}>
              <SevIcon size={13} style={{ color: severity.color }} />
              <span style={{ color: severity.color }}>{severity.label} Condition</span>
            </div>
            <div className="confidence-ring">
              <svg viewBox="0 0 80 80" className="ring-svg">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
                <circle
                  cx="40" cy="40" r="34" fill="none"
                  stroke="#34d399" strokeWidth="6"
                  strokeDasharray={`${2 * Math.PI * 34 * result.confidence / 100} 999`}
                  strokeLinecap="round"
                  transform="rotate(-90 40 40)"
                  style={{ transition: "stroke-dasharray 1s ease" }}
                />
              </svg>
              <div className="ring-label">
                <span className="ring-pct">{result.confidence}%</span>
                <span className="ring-sub">confidence</span>
              </div>
            </div>
          </div>

          <h1 className="disease-name">{result.disease}</h1>
          <p className="disease-desc">{result.description}</p>
        </div>

        {/* Two-column layout */}
        <div className="results-grid">
          {/* Precautions */}
          <div className="result-section-card">
            <div className="section-header">
              <div className="section-icon-wrap green">
                <ShieldCheck size={18} className="section-icon" />
              </div>
              <h3 className="section-title">Precautions</h3>
            </div>
            <ul className="precaution-list">
              {result.precautions.map((p, i) => (
                <li key={i} className="precaution-item">
                  <span className="prec-num">{i + 1}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Medicines */}
          {result.medicines && result.medicines.length > 0 && (
            <div className="result-section-card">
              <div className="section-header">
                <div className="section-icon-wrap teal">
                  <Pill size={18} className="section-icon" />
                </div>
                <h3 className="section-title">Common Medications</h3>
              </div>
              <p className="med-disclaimer">
                ⚠️ Consult a doctor before taking any medication.
              </p>
              <ul className="med-list">
                {result.medicines.map((m, i) => (
                  <li key={i} className="med-item">
                    <Pill size={13} className="med-icon" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Probability chart */}
          {topPredictions.length > 1 && (
            <div className="result-section-card wide">
              <div className="section-header">
                <div className="section-icon-wrap purple">
                  <TrendingUp size={18} className="section-icon" />
                </div>
                <h3 className="section-title">Other Possibilities</h3>
                <button
                  className="toggle-btn"
                  onClick={() => setShowAllPredictions((v) => !v)}
                >
                  {showAllPredictions ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  {showAllPredictions ? "Show less" : "Show all"}
                </button>
              </div>
              <div className="prob-list">
                {(showAllPredictions ? topPredictions : topPredictions.slice(0, 3)).map((p, i) => (
                  <div key={p.disease} className={`prob-item ${i === 0 ? "top" : ""}`}>
                    <div className="prob-meta">
                      <span className="prob-rank">#{i + 1}</span>
                      <span className="prob-disease">{p.disease}</span>
                      <span className="prob-pct">{p.probability.toFixed(1)}%</span>
                    </div>
                    <div className="prob-bar-wrap">
                      <div
                        className={`prob-bar ${i === 0 ? "top-bar" : ""}`}
                        style={{ width: `${p.probability}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Disclaimer */}
        <div className="disclaimer-card">
          <AlertTriangle size={16} className="disclaimer-icon" />
          <p>
            <strong>Medical Disclaimer:</strong> This tool provides informational guidance only.
            It is not a substitute for professional medical advice, diagnosis, or treatment.
            If you are experiencing a medical emergency, call your local emergency services immediately.
          </p>
        </div>

        {/* Action buttons */}
        <div className="results-actions">
          <button onClick={onFindDoctors} className="find-doc-btn">
            <MapPin size={18} />
            Find Doctors Near Me
          </button>
          <button onClick={onRestart} className="check-again-btn">
            <RotateCcw size={16} />
            Check Again
          </button>
        </div>
      </div>

      <style>{resultsStyles}</style>
    </div>
  );
}

const resultsStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap');

  .results-root {
    font-family: 'DM Sans', sans-serif;
    background: #050d1a;
    min-height: 100vh;
    color: #e8f4f8;
    padding: 1rem 1rem 4rem;
    position: relative; overflow-x: hidden;
  }
  .results-blob {
    position: fixed; border-radius: 50%;
    filter: blur(100px); opacity: 0.07; pointer-events: none;
  }
  .rb1 { width: 500px; height: 500px; background: #34d399; top: -100px; right: -100px; }
  .rb2 { width: 400px; height: 400px; background: #818cf8; bottom: -100px; left: -100px; }

  /* HEADER */
  .results-header {
    display: flex; align-items: center; justify-content: space-between;
    max-width: 900px; margin: 0 auto 2rem; padding: 0.5rem 0;
  }
  .back-btn {
    display: flex; align-items: center; gap: 0.4rem;
    background: none; border: 1px solid rgba(255,255,255,0.1);
    color: #94a3b8; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-size: 0.9rem;
    padding: 0.5rem 1rem; border-radius: 8px; transition: all 0.2s;
  }
  .back-btn:hover { color: #e2e8f0; border-color: rgba(255,255,255,0.2); }
  .results-logo {
    display: flex; align-items: center; gap: 0.5rem;
    font-family: 'Syne', sans-serif; font-weight: 700; color: #34d399;
  }
  .restart-btn {
    display: flex; align-items: center; gap: 0.4rem;
    background: none; border: 1px solid rgba(255,255,255,0.1);
    color: #94a3b8; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-size: 0.85rem;
    padding: 0.5rem 1rem; border-radius: 8px; transition: all 0.2s;
  }
  .restart-btn:hover { color: #e2e8f0; border-color: rgba(255,255,255,0.2); }

  /* CONTAINER */
  .results-container { max-width: 900px; margin: 0 auto; }

  .results-greeting { margin-bottom: 1.5rem; }
  .greeting-text {
    font-family: 'Syne', sans-serif; font-size: 1.3rem;
    font-weight: 700; color: #f0f9ff; margin-bottom: 0.4rem;
  }
  .greeting-sub { color: #64748b; font-size: 0.9rem; line-height: 1.6; }

  /* MAIN CARD */
  .main-pred-card {
    background: rgba(15,25,40,0.95);
    border: 1px solid rgba(52,211,153,0.15);
    border-radius: 20px; padding: 2rem;
    margin-bottom: 1.5rem;
    position: relative; overflow: hidden;
  }
  .main-pred-card::before {
    content: ''; position: absolute;
    top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, #34d399, #06b6d4, #818cf8);
  }
  .pred-card-top {
    display: flex; justify-content: space-between; align-items: flex-start;
    margin-bottom: 1.5rem;
  }
  .pred-badge {
    display: inline-flex; align-items: center; gap: 0.5rem;
    border: 1px solid; border-radius: 999px;
    padding: 0.4rem 1rem; font-size: 0.8rem; font-weight: 600;
    text-transform: uppercase; letter-spacing: 0.04em;
  }

  /* CONFIDENCE RING */
  .confidence-ring {
    position: relative; width: 80px; height: 80px;
    display: flex; align-items: center; justify-content: center;
  }
  .ring-svg {
    width: 80px; height: 80px;
    position: absolute; top: 0; left: 0;
  }
  .ring-label {
    display: flex; flex-direction: column; align-items: center;
    position: relative; z-index: 1;
  }
  .ring-pct {
    font-family: 'Syne', sans-serif; font-weight: 800;
    font-size: 1.1rem; color: #34d399;
  }
  .ring-sub { font-size: 0.6rem; color: #64748b; }

  .disease-name {
    font-family: 'Syne', sans-serif; font-weight: 800;
    font-size: clamp(1.75rem, 4vw, 2.5rem);
    color: #f0f9ff; margin-bottom: 0.75rem;
  }
  .disease-desc { color: #94a3b8; line-height: 1.7; font-size: 0.95rem; }

  /* GRID */
  .results-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.25rem;
    margin-bottom: 1.5rem;
  }
  .result-section-card {
    background: rgba(15,25,40,0.9);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px; padding: 1.5rem;
  }
  .result-section-card.wide { grid-column: 1 / -1; }

  .section-header {
    display: flex; align-items: center; gap: 0.75rem;
    margin-bottom: 1.25rem;
  }
  .section-icon-wrap {
    width: 38px; height: 38px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .section-icon-wrap.green { background: rgba(52,211,153,0.12); }
  .section-icon-wrap.green .section-icon { color: #34d399; }
  .section-icon-wrap.teal { background: rgba(6,182,212,0.12); }
  .section-icon-wrap.teal .section-icon { color: #06b6d4; }
  .section-icon-wrap.purple { background: rgba(129,140,248,0.12); }
  .section-icon-wrap.purple .section-icon { color: #818cf8; }
  .section-title {
    font-family: 'Syne', sans-serif; font-weight: 700;
    font-size: 1rem; color: #f0f9ff; flex: 1;
  }
  .toggle-btn {
    display: flex; align-items: center; gap: 0.3rem;
    background: none; border: none; cursor: pointer;
    color: #64748b; font-size: 0.8rem; transition: color 0.2s;
  }
  .toggle-btn:hover { color: #94a3b8; }

  /* PRECAUTIONS */
  .precaution-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.75rem; }
  .precaution-item {
    display: flex; align-items: flex-start; gap: 0.75rem;
    font-size: 0.9rem; color: #94a3b8; line-height: 1.5;
  }
  .prec-num {
    width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0;
    background: rgba(52,211,153,0.15); color: #34d399;
    font-size: 0.75rem; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
  }

  /* MEDICINES */
  .med-disclaimer {
    font-size: 0.8rem; color: #f59e0b; margin-bottom: 1rem;
    background: rgba(245,158,11,0.08); border-radius: 8px;
    padding: 0.5rem 0.75rem; border: 1px solid rgba(245,158,11,0.15);
  }
  .med-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.65rem; }
  .med-item {
    display: flex; align-items: center; gap: 0.65rem;
    font-size: 0.9rem; color: #94a3b8;
  }
  .med-icon { color: #06b6d4; flex-shrink: 0; }

  /* PROBABILITIES */
  .prob-list { display: flex; flex-direction: column; gap: 1rem; }
  .prob-item {}
  .prob-meta {
    display: flex; align-items: center; gap: 0.75rem;
    margin-bottom: 0.4rem;
  }
  .prob-rank {
    font-size: 0.75rem; color: #475569; font-weight: 600;
    width: 24px; text-align: center;
  }
  .prob-disease { flex: 1; font-size: 0.9rem; color: #cbd5e1; }
  .prob-pct {
    font-family: 'Syne', sans-serif; font-weight: 700;
    font-size: 0.9rem; color: #94a3b8;
  }
  .prob-item.top .prob-disease { color: #f0f9ff; font-weight: 600; }
  .prob-item.top .prob-pct { color: #34d399; }
  .prob-bar-wrap {
    height: 6px; background: rgba(255,255,255,0.06);
    border-radius: 999px; overflow: hidden;
  }
  .prob-bar {
    height: 100%; background: rgba(100,116,139,0.6);
    border-radius: 999px; transition: width 1s ease;
  }
  .prob-bar.top-bar { background: linear-gradient(90deg, #34d399, #06b6d4); }

  /* DISCLAIMER */
  .disclaimer-card {
    display: flex; align-items: flex-start; gap: 0.75rem;
    background: rgba(245,158,11,0.06);
    border: 1px solid rgba(245,158,11,0.15);
    border-radius: 12px; padding: 1rem 1.25rem;
    margin-bottom: 1.5rem;
    font-size: 0.85rem; color: #94a3b8; line-height: 1.6;
  }
  .disclaimer-card strong { color: #f59e0b; }
  .disclaimer-icon { color: #f59e0b; flex-shrink: 0; margin-top: 2px; }

  /* ACTIONS */
  .results-actions { display: flex; gap: 1rem; flex-wrap: wrap; }
  .find-doc-btn {
    display: flex; align-items: center; gap: 0.6rem;
    background: linear-gradient(135deg, #34d399, #059669);
    border: none; color: #fff; cursor: pointer;
    font-family: 'Syne', sans-serif; font-weight: 700;
    font-size: 1rem; padding: 0.9rem 2rem;
    border-radius: 12px; transition: all 0.2s;
    box-shadow: 0 6px 24px rgba(52,211,153,0.25);
  }
  .find-doc-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 32px rgba(52,211,153,0.35); }
  .check-again-btn {
    display: flex; align-items: center; gap: 0.6rem;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.12);
    color: #94a3b8; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-weight: 500;
    font-size: 1rem; padding: 0.9rem 1.75rem;
    border-radius: 12px; transition: all 0.2s;
  }
  .check-again-btn:hover { background: rgba(255,255,255,0.08); color: #e2e8f0; }

  @media (max-width: 640px) {
    .results-grid { grid-template-columns: 1fr; }
    .result-section-card.wide { grid-column: 1; }
    .pred-card-top { flex-direction: column; gap: 1rem; }
  }
`;
