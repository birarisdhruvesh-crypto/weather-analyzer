import React from "react";
import {
  Activity,
  Brain,
  MapPin,
  ShieldCheck,
  Zap,
  HeartPulse,
  ArrowRight,
  Stethoscope,
} from "lucide-react";

interface Props {
  onStart: () => void;
  onDoctors: () => void;
}

const features = [
  {
    icon: Brain,
    title: "AI-Powered Analysis",
    desc: "Random Forest ML model trained on 130+ diseases with 300 decision trees for accurate predictions.",
  },
  {
    icon: ShieldCheck,
    title: "Precaution Guidance",
    desc: "Get personalized precautions and safe medication suggestions based on your symptoms.",
  },
  {
    icon: MapPin,
    title: "Doctors Near You",
    desc: "Find qualified specialists nearby using live location and specialty filters.",
  },
  {
    icon: Zap,
    title: "Instant Results",
    desc: "Get comprehensive health insights in seconds — no registration needed.",
  },
];

export function LandingPage({ onStart, onDoctors }: Props) {
  return (
    <div className="landing-root">
      {/* Navbar */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-logo">
            <HeartPulse className="logo-icon" />
            <span>MediScan AI</span>
          </div>
          <div className="landing-nav-links">
            <button onClick={onDoctors} className="nav-link">
              <MapPin size={14} /> Find Doctors
            </button>
            <button onClick={onStart} className="nav-cta-btn">
              Check Symptoms
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero-section">
        <div className="hero-blob blob-1" />
        <div className="hero-blob blob-2" />
        <div className="hero-blob blob-3" />

        <div className="hero-inner">
          <div className="hero-badge">
            <Activity size={12} />
            AI Health Assistant
          </div>
          <h1 className="hero-title">
            Understand Your <br />
            <span className="hero-title-accent">Health Instantly</span>
          </h1>
          <p className="hero-subtitle">
            Describe your symptoms and let our AI analyze them against 130+
            conditions — with precautions, medications, and doctor referrals.
          </p>
          <div className="hero-actions">
            <button onClick={onStart} className="hero-primary-btn">
              Start Symptom Check
              <ArrowRight size={18} />
            </button>
            <button onClick={onDoctors} className="hero-secondary-btn">
              <MapPin size={16} />
              Find Doctors Nearby
            </button>
          </div>

          {/* Stats */}
          <div className="hero-stats">
            {[
              { val: "130+", label: "Diseases" },
              { val: "97%", label: "Accuracy" },
              { val: "< 5s", label: "Response" },
              { val: "Free", label: "Always" },
            ].map((s) => (
              <div key={s.label} className="stat-item">
                <div className="stat-val">{s.val}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating card */}
        <div className="hero-card">
          <div className="hero-card-header">
            <Stethoscope size={18} className="hero-card-icon" />
            <span>Live Analysis</span>
          </div>
          <div className="hero-card-body">
            <div className="pulse-ring">
              <HeartPulse size={32} className="pulse-icon" />
            </div>
            <div className="symptom-tags">
              {["fever", "headache", "fatigue", "cough"].map((s) => (
                <span key={s} className="symptom-tag">{s}</span>
              ))}
            </div>
            <div className="card-result">
              <span className="result-label">Predicted</span>
              <span className="result-disease">Common Cold</span>
              <span className="result-confidence">87% confidence</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <h2 className="section-title">Why MediScan AI?</h2>
        <div className="features-grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon-wrap">
                <f.icon size={22} className="feature-icon" />
              </div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-section">
        <div className="cta-inner">
          <h2 className="cta-title">Ready to check your symptoms?</h2>
          <p className="cta-sub">Takes less than 2 minutes. No sign-up needed.</p>
          <button onClick={onStart} className="cta-btn">
            Get Started Free <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <HeartPulse size={16} className="footer-icon" />
        <span>MediScan AI — For informational purposes only. Always consult a doctor.</span>
      </footer>

      <style>{landingStyles}</style>
    </div>
  );
}

const landingStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap');

  .landing-root {
    font-family: 'DM Sans', sans-serif;
    background: #050d1a;
    color: #e8f4f8;
    min-height: 100vh;
    overflow-x: hidden;
  }

  /* NAV */
  .landing-nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    backdrop-filter: blur(20px);
    background: rgba(5,13,26,0.8);
    border-bottom: 1px solid rgba(52,211,153,0.1);
  }
  .landing-nav-inner {
    max-width: 1200px; margin: 0 auto;
    padding: 1rem 2rem;
    display: flex; align-items: center; justify-content: space-between;
  }
  .landing-logo {
    display: flex; align-items: center; gap: 0.6rem;
    font-family: 'Syne', sans-serif; font-weight: 800;
    font-size: 1.25rem; color: #34d399;
  }
  .logo-icon { color: #34d399; }
  .landing-nav-links { display: flex; align-items: center; gap: 1rem; }
  .nav-link {
    background: none; border: none; cursor: pointer;
    color: #94a3b8; font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem; display: flex; align-items: center; gap: 0.4rem;
    transition: color 0.2s;
  }
  .nav-link:hover { color: #34d399; }
  .nav-cta-btn {
    background: #34d399; color: #050d1a;
    border: none; cursor: pointer;
    font-family: 'Syne', sans-serif; font-weight: 700;
    font-size: 0.85rem; padding: 0.55rem 1.2rem;
    border-radius: 8px; transition: background 0.2s, transform 0.1s;
  }
  .nav-cta-btn:hover { background: #10b981; transform: translateY(-1px); }

  /* HERO */
  .hero-section {
    position: relative; overflow: hidden;
    min-height: 100vh;
    display: flex; align-items: center;
    padding: 7rem 2rem 4rem;
    max-width: 1200px; margin: 0 auto;
  }
  .hero-blob {
    position: absolute; border-radius: 50%;
    filter: blur(80px); opacity: 0.15; pointer-events: none;
  }
  .blob-1 {
    width: 600px; height: 600px;
    background: #34d399;
    top: -100px; left: -200px;
  }
  .blob-2 {
    width: 400px; height: 400px;
    background: #06b6d4;
    bottom: 0; right: -100px;
  }
  .blob-3 {
    width: 300px; height: 300px;
    background: #818cf8;
    top: 50%; left: 40%;
  }
  .hero-inner {
    position: relative; z-index: 2;
    max-width: 580px;
  }
  .hero-badge {
    display: inline-flex; align-items: center; gap: 0.5rem;
    background: rgba(52,211,153,0.1);
    border: 1px solid rgba(52,211,153,0.3);
    color: #34d399; font-size: 0.75rem; font-weight: 600;
    padding: 0.4rem 1rem; border-radius: 999px;
    margin-bottom: 1.5rem; text-transform: uppercase; letter-spacing: 0.05em;
  }
  .hero-title {
    font-family: 'Syne', sans-serif; font-weight: 800;
    font-size: clamp(2.5rem, 5vw, 4rem);
    line-height: 1.1; margin: 0 0 1.25rem;
    color: #f0f9ff;
  }
  .hero-title-accent {
    background: linear-gradient(135deg, #34d399, #06b6d4);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .hero-subtitle {
    font-size: 1.1rem; color: #94a3b8;
    line-height: 1.7; margin: 0 0 2rem;
  }
  .hero-actions { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 3rem; }
  .hero-primary-btn {
    display: inline-flex; align-items: center; gap: 0.6rem;
    background: linear-gradient(135deg, #34d399, #059669);
    color: #fff; border: none; cursor: pointer;
    font-family: 'Syne', sans-serif; font-weight: 700;
    font-size: 1rem; padding: 0.85rem 2rem;
    border-radius: 12px; transition: all 0.2s;
    box-shadow: 0 8px 32px rgba(52,211,153,0.3);
  }
  .hero-primary-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(52,211,153,0.4); }
  .hero-secondary-btn {
    display: inline-flex; align-items: center; gap: 0.6rem;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.15);
    color: #e2e8f0; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-weight: 500;
    font-size: 1rem; padding: 0.85rem 1.75rem;
    border-radius: 12px; transition: all 0.2s;
  }
  .hero-secondary-btn:hover { background: rgba(255,255,255,0.1); border-color: rgba(52,211,153,0.4); }

  /* STATS */
  .hero-stats {
    display: flex; gap: 2rem; flex-wrap: wrap;
  }
  .stat-item { text-align: left; }
  .stat-val {
    font-family: 'Syne', sans-serif; font-weight: 800;
    font-size: 1.75rem; color: #34d399;
  }
  .stat-label { font-size: 0.8rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }

  /* HERO CARD */
  .hero-card {
    position: absolute; right: 0; top: 50%;
    transform: translateY(-50%);
    background: rgba(15,25,40,0.9);
    border: 1px solid rgba(52,211,153,0.2);
    border-radius: 20px; padding: 1.5rem;
    width: 260px; z-index: 2;
    backdrop-filter: blur(20px);
    box-shadow: 0 20px 60px rgba(0,0,0,0.5);
    animation: floatCard 4s ease-in-out infinite;
  }
  @keyframes floatCard {
    0%,100% { transform: translateY(-50%) translateX(0); }
    50% { transform: translateY(-52%) translateX(-4px); }
  }
  .hero-card-header {
    display: flex; align-items: center; gap: 0.5rem;
    font-size: 0.8rem; font-weight: 600; color: #34d399;
    margin-bottom: 1rem;
  }
  .hero-card-icon { color: #34d399; }
  .hero-card-body { display: flex; flex-direction: column; align-items: center; gap: 1rem; }
  .pulse-ring {
    width: 64px; height: 64px; border-radius: 50%;
    background: rgba(52,211,153,0.1);
    border: 2px solid rgba(52,211,153,0.3);
    display: flex; align-items: center; justify-content: center;
    animation: pulse 2s ease-in-out infinite;
  }
  @keyframes pulse {
    0%,100% { box-shadow: 0 0 0 0 rgba(52,211,153,0.3); }
    50% { box-shadow: 0 0 0 10px rgba(52,211,153,0); }
  }
  .pulse-icon { color: #34d399; }
  .symptom-tags { display: flex; flex-wrap: wrap; gap: 0.4rem; justify-content: center; }
  .symptom-tag {
    background: rgba(52,211,153,0.1); color: #34d399;
    border: 1px solid rgba(52,211,153,0.2);
    font-size: 0.7rem; padding: 0.2rem 0.6rem; border-radius: 999px;
  }
  .card-result {
    width: 100%; background: rgba(52,211,153,0.08);
    border-radius: 10px; padding: 0.75rem;
    display: flex; flex-direction: column; gap: 0.2rem;
  }
  .result-label { font-size: 0.7rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  .result-disease { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 1rem; color: #f0f9ff; }
  .result-confidence { font-size: 0.75rem; color: #34d399; }

  /* FEATURES */
  .features-section {
    max-width: 1200px; margin: 0 auto;
    padding: 5rem 2rem;
  }
  .section-title {
    font-family: 'Syne', sans-serif; font-weight: 800;
    font-size: 2rem; color: #f0f9ff;
    text-align: center; margin-bottom: 3rem;
  }
  .features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
  }
  .feature-card {
    background: rgba(15,25,40,0.8);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 16px; padding: 1.75rem;
    transition: border-color 0.2s, transform 0.2s;
  }
  .feature-card:hover { border-color: rgba(52,211,153,0.3); transform: translateY(-4px); }
  .feature-icon-wrap {
    width: 48px; height: 48px; border-radius: 12px;
    background: rgba(52,211,153,0.1);
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 1rem;
  }
  .feature-icon { color: #34d399; }
  .feature-title {
    font-family: 'Syne', sans-serif; font-weight: 700;
    font-size: 1rem; color: #f0f9ff; margin-bottom: 0.5rem;
  }
  .feature-desc { font-size: 0.9rem; color: #64748b; line-height: 1.6; }

  /* CTA */
  .cta-section {
    margin: 0 2rem 4rem;
    background: linear-gradient(135deg, rgba(52,211,153,0.15), rgba(6,182,212,0.1));
    border: 1px solid rgba(52,211,153,0.2);
    border-radius: 24px; padding: 4rem 2rem;
    text-align: center;
    max-width: 1160px; margin: 0 auto 4rem;
  }
  .cta-title {
    font-family: 'Syne', sans-serif; font-weight: 800;
    font-size: 2rem; color: #f0f9ff; margin-bottom: 0.75rem;
  }
  .cta-sub { color: #94a3b8; margin-bottom: 2rem; }
  .cta-btn {
    display: inline-flex; align-items: center; gap: 0.6rem;
    background: #34d399; color: #050d1a;
    border: none; cursor: pointer;
    font-family: 'Syne', sans-serif; font-weight: 700;
    font-size: 1rem; padding: 0.9rem 2.2rem;
    border-radius: 12px; transition: all 0.2s;
  }
  .cta-btn:hover { background: #10b981; transform: translateY(-2px); }

  /* FOOTER */
  .landing-footer {
    text-align: center; padding: 2rem;
    color: #334155; font-size: 0.8rem;
    display: flex; align-items: center; justify-content: center; gap: 0.5rem;
    border-top: 1px solid rgba(255,255,255,0.04);
  }
  .footer-icon { color: #475569; }

  @media (max-width: 768px) {
    .hero-card { display: none; }
    .hero-section { padding-top: 6rem; min-height: auto; }
  }
`;
