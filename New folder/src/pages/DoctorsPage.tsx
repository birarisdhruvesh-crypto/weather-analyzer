import React, { useState, useEffect } from "react";
import {
  ArrowLeft, MapPin, Phone, Star, Clock, Filter,
  List, Map as MapIcon, Search, HeartPulse, Navigation,
  Loader2, RefreshCw
} from "lucide-react";
import { getDoctorsNearby, type Doctor } from "../api/healthApi";

interface Props {
  onBack: () => void;
}

const SPECIALTIES = [
  "All", "General Physician", "Cardiologist", "Dermatologist",
  "Neurologist", "Orthopedist", "Pediatrician", "Psychiatrist",
  "Gastroenterologist", "ENT Specialist"
];

// Mock doctor data for demo/fallback
const MOCK_DOCTORS: Doctor[] = [
  {
    id: "1", name: "Dr. Priya Sharma", specialty: "General Physician",
    address: "15 Civil Lines, Kolhapur, Maharashtra 416001",
    phone: "+91-231-265-4321", rating: 4.8, distance: "0.8 km",
    available: true, lat: 16.7030, lng: 74.2433,
  },
  {
    id: "2", name: "Dr. Ramesh Kulkarni", specialty: "Cardiologist",
    address: "32 Rajaram Road, Kolhapur, Maharashtra 416002",
    phone: "+91-231-265-8765", rating: 4.6, distance: "1.2 km",
    available: true, lat: 16.6953, lng: 74.2333,
  },
  {
    id: "3", name: "Dr. Anita Desai", specialty: "Dermatologist",
    address: "7 Shivaji Park, Kolhapur, Maharashtra 416003",
    phone: "+91-231-265-2200", rating: 4.9, distance: "2.1 km",
    available: false, lat: 16.7100, lng: 74.2550,
  },
  {
    id: "4", name: "Dr. Sunil Patil", specialty: "Neurologist",
    address: "88 Laxmipuri, Kolhapur, Maharashtra 416001",
    phone: "+91-231-265-5544", rating: 4.5, distance: "2.8 km",
    available: true, lat: 16.6880, lng: 74.2210,
  },
  {
    id: "5", name: "Dr. Meera Joshi", specialty: "Pediatrician",
    address: "3 Tarabai Park, Kolhapur, Maharashtra 416003",
    phone: "+91-231-265-9900", rating: 4.7, distance: "3.4 km",
    available: true, lat: 16.7200, lng: 74.2650,
  },
  {
    id: "6", name: "Dr. Kiran Bhosale", specialty: "Orthopedist",
    address: "22 Station Road, Kolhapur, Maharashtra 416001",
    phone: "+91-231-265-7788", rating: 4.4, distance: "1.9 km",
    available: false, lat: 16.6990, lng: 74.2380,
  },
];

export function DoctorsPage({ onBack }: Props) {
  const [doctors, setDoctors] = useState<Doctor[]>(MOCK_DOCTORS);
  const [filtered, setFiltered] = useState<Doctor[]>(MOCK_DOCTORS);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [locationError, setLocationError] = useState("");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [availableOnly, setAvailableOnly] = useState(false);

  // Filter doctors
  useEffect(() => {
    let result = doctors;
    if (selectedSpecialty !== "All") {
      result = result.filter((d) => d.specialty === selectedSpecialty);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q) ||
          d.address.toLowerCase().includes(q)
      );
    }
    if (availableOnly) {
      result = result.filter((d) => d.available);
    }
    setFiltered(result);
  }, [doctors, selectedSpecialty, searchQuery, availableOnly]);

  const fetchLocation = () => {
    setLoading(true);
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setUserLocation({ lat, lng });
        try {
          const data = await getDoctorsNearby(lat, lng, selectedSpecialty === "All" ? undefined : selectedSpecialty);
          setDoctors(data);
        } catch {
          // Keep mock data on failure
        }
        setLoading(false);
      },
      () => {
        setLocationError("Could not get your location. Showing demo results.");
        setLoading(false);
      }
    );
  };

  const StarRating = ({ rating }: { rating: number }) => (
    <div className="star-row">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={12}
          className={n <= Math.round(rating) ? "star-filled" : "star-empty"}
        />
      ))}
      <span className="rating-num">{rating.toFixed(1)}</span>
    </div>
  );

  return (
    <div className="doctors-root">
      <div className="doctors-blob db1" />
      <div className="doctors-blob db2" />

      {/* Header */}
      <div className="doctors-header">
        <button onClick={onBack} className="back-btn">
          <ArrowLeft size={18} /> Back
        </button>
        <div className="doctors-logo">
          <HeartPulse size={18} /> MediScan AI
        </div>
        <div className="view-toggle">
          <button
            className={`view-btn ${viewMode === "list" ? "active" : ""}`}
            onClick={() => setViewMode("list")}
          >
            <List size={15} /> List
          </button>
          <button
            className={`view-btn ${viewMode === "map" ? "active" : ""}`}
            onClick={() => setViewMode("map")}
          >
            <MapIcon size={15} /> Map
          </button>
        </div>
      </div>

      <div className="doctors-container">
        {/* Page title */}
        <div className="page-title-area">
          <h1 className="page-title">Find Doctors Near You</h1>
          <p className="page-sub">
            {userLocation
              ? `Showing doctors near your location`
              : "Enable location to find doctors near you, or browse the demo list below."}
          </p>
          <button onClick={fetchLocation} className="locate-btn" disabled={loading}>
            {loading ? (
              <><Loader2 size={15} className="spin" /> Locating...</>
            ) : (
              <><Navigation size={15} /> Use My Location</>
            )}
          </button>
          {locationError && <p className="loc-error">{locationError}</p>}
        </div>

        {/* Filters */}
        <div className="filters-row">
          {/* Search */}
          <div className="search-wrap">
            <Search size={15} className="search-icon" />
            <input
              type="text"
              placeholder="Search by name, specialty, area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Available toggle */}
          <button
            className={`avail-toggle ${availableOnly ? "active" : ""}`}
            onClick={() => setAvailableOnly((v) => !v)}
          >
            <Clock size={14} />
            Available only
          </button>
        </div>

        {/* Specialty pills */}
        <div className="specialty-pills">
          {SPECIALTIES.map((s) => (
            <button
              key={s}
              className={`spec-pill ${selectedSpecialty === s ? "active" : ""}`}
              onClick={() => setSelectedSpecialty(s)}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Results count */}
        <div className="results-count">
          <span>{filtered.length} doctor{filtered.length !== 1 ? "s" : ""} found</span>
          {selectedSpecialty !== "All" && (
            <button className="clear-filter" onClick={() => setSelectedSpecialty("All")}>
              Clear filter ×
            </button>
          )}
        </div>

        {/* LIST VIEW */}
        {viewMode === "list" && (
          <div className="doctors-list">
            {filtered.length === 0 ? (
              <div className="empty-state">
                <MapPin size={40} className="empty-icon" />
                <p>No doctors found matching your criteria.</p>
                <button onClick={() => { setSearchQuery(""); setSelectedSpecialty("All"); setAvailableOnly(false); }} className="reset-btn">
                  <RefreshCw size={14} /> Reset Filters
                </button>
              </div>
            ) : (
              filtered.map((doc) => (
                <div
                  key={doc.id}
                  className={`doctor-card ${selectedDoctor?.id === doc.id ? "selected" : ""}`}
                  onClick={() => setSelectedDoctor(doc.id === selectedDoctor?.id ? null : doc)}
                >
                  <div className="doc-card-top">
                    {/* Avatar */}
                    <div className="doc-avatar">
                      {doc.name.split(" ").slice(1).map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    <div className="doc-info">
                      <div className="doc-name-row">
                        <h3 className="doc-name">{doc.name}</h3>
                        <span className={`avail-badge ${doc.available ? "avail" : "unavail"}`}>
                          {doc.available ? "Available" : "Busy"}
                        </span>
                      </div>
                      <span className="doc-specialty">{doc.specialty}</span>
                      <StarRating rating={doc.rating} />
                    </div>
                    <div className="doc-distance">
                      <MapPin size={12} />
                      {doc.distance}
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {selectedDoctor?.id === doc.id && (
                    <div className="doc-expanded">
                      <div className="doc-detail-row">
                        <MapPin size={14} className="detail-icon" />
                        <span>{doc.address}</span>
                      </div>
                      <div className="doc-detail-row">
                        <Phone size={14} className="detail-icon" />
                        <a href={`tel:${doc.phone}`} className="doc-phone">{doc.phone}</a>
                      </div>
                      <div className="doc-actions">
                        <a href={`tel:${doc.phone}`} className="call-btn">
                          <Phone size={15} /> Call Now
                        </a>
                        <a
                          href={`https://maps.google.com/?q=${doc.lat},${doc.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="directions-btn"
                        >
                          <Navigation size={15} /> Directions
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* MAP VIEW */}
        {viewMode === "map" && (
          <div className="map-container">
            <div className="map-placeholder">
              <div className="map-grid">
                {filtered.map((doc) => (
                  <div
                    key={doc.id}
                    className={`map-doc-pin ${selectedDoctor?.id === doc.id ? "pin-selected" : ""}`}
                    style={{
                      left: `${((doc.lng - 74.21) / 0.06) * 100}%`,
                      top: `${((16.73 - doc.lat) / 0.05) * 100}%`,
                    }}
                    onClick={() => setSelectedDoctor(doc.id === selectedDoctor?.id ? null : doc)}
                    title={doc.name}
                  >
                    <MapPin size={20} className="pin-icon" />
                    <span className="pin-label">{doc.name.split(" ")[1]}</span>
                  </div>
                ))}
                {userLocation && (
                  <div
                    className="user-pin"
                    style={{
                      left: `${((userLocation.lng - 74.21) / 0.06) * 100}%`,
                      top: `${((16.73 - userLocation.lat) / 0.05) * 100}%`,
                    }}
                  >
                    <div className="user-dot" />
                    <span className="user-pin-label">You</span>
                  </div>
                )}
              </div>
              <p className="map-note">
                <MapPin size={13} /> Interactive map — click pins to view doctor details.
                For full maps, connect Google Maps API.
              </p>
            </div>

            {selectedDoctor && (
              <div className="map-detail-card">
                <div className="doc-avatar sm">{selectedDoctor.name.split(" ").slice(1).map(n => n[0]).join("").slice(0, 2)}</div>
                <div className="map-doc-info">
                  <h4 className="map-doc-name">{selectedDoctor.name}</h4>
                  <span className="map-doc-spec">{selectedDoctor.specialty}</span>
                  <StarRating rating={selectedDoctor.rating} />
                  <p className="map-doc-addr">{selectedDoctor.address}</p>
                  <div className="doc-actions">
                    <a href={`tel:${selectedDoctor.phone}`} className="call-btn">
                      <Phone size={14} /> Call
                    </a>
                    <a
                      href={`https://maps.google.com/?q=${selectedDoctor.lat},${selectedDoctor.lng}`}
                      target="_blank" rel="noopener noreferrer"
                      className="directions-btn"
                    >
                      <Navigation size={14} /> Directions
                    </a>
                  </div>
                </div>
                <button className="map-card-close" onClick={() => setSelectedDoctor(null)}>×</button>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{doctorsStyles}</style>
    </div>
  );
}

const doctorsStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap');

  .doctors-root {
    font-family: 'DM Sans', sans-serif;
    background: #050d1a;
    min-height: 100vh; color: #e8f4f8;
    padding: 1rem 1rem 4rem;
    position: relative; overflow-x: hidden;
  }
  .doctors-blob {
    position: fixed; border-radius: 50%;
    filter: blur(100px); opacity: 0.07; pointer-events: none;
  }
  .db1 { width: 500px; height: 500px; background: #34d399; top: -100px; left: -150px; }
  .db2 { width: 400px; height: 400px; background: #06b6d4; bottom: 0; right: -100px; }

  /* HEADER */
  .doctors-header {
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
  .doctors-logo {
    display: flex; align-items: center; gap: 0.5rem;
    font-family: 'Syne', sans-serif; font-weight: 700; color: #34d399;
  }
  .view-toggle {
    display: flex; gap: 0.25rem;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px; padding: 0.25rem;
  }
  .view-btn {
    display: flex; align-items: center; gap: 0.4rem;
    background: none; border: none; cursor: pointer;
    color: #64748b; font-size: 0.85rem;
    padding: 0.4rem 0.9rem; border-radius: 7px; transition: all 0.2s;
  }
  .view-btn.active { background: rgba(52,211,153,0.15); color: #34d399; }

  /* CONTAINER */
  .doctors-container { max-width: 900px; margin: 0 auto; }

  /* PAGE TITLE */
  .page-title-area { margin-bottom: 2rem; }
  .page-title {
    font-family: 'Syne', sans-serif; font-weight: 800;
    font-size: clamp(1.75rem, 4vw, 2.5rem);
    color: #f0f9ff; margin-bottom: 0.5rem;
  }
  .page-sub { color: #64748b; font-size: 0.95rem; margin-bottom: 1rem; }
  .locate-btn {
    display: inline-flex; align-items: center; gap: 0.5rem;
    background: rgba(52,211,153,0.12);
    border: 1px solid rgba(52,211,153,0.25);
    color: #34d399; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-size: 0.9rem;
    padding: 0.6rem 1.25rem; border-radius: 10px; transition: all 0.2s;
  }
  .locate-btn:hover:not(:disabled) { background: rgba(52,211,153,0.2); }
  .locate-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .loc-error { font-size: 0.85rem; color: #f59e0b; margin-top: 0.5rem; }

  /* FILTERS */
  .filters-row {
    display: flex; gap: 1rem; align-items: center;
    margin-bottom: 1rem; flex-wrap: wrap;
  }
  .search-wrap {
    flex: 1; min-width: 200px; position: relative;
    display: flex; align-items: center;
  }
  .search-icon {
    position: absolute; left: 0.9rem; color: #475569; pointer-events: none;
  }
  .search-input {
    width: 100%; background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px; padding: 0.65rem 1rem 0.65rem 2.5rem;
    color: #e2e8f0; font-family: 'DM Sans', sans-serif; font-size: 0.9rem;
    outline: none; transition: border-color 0.2s; box-sizing: border-box;
  }
  .search-input:focus { border-color: #34d399; }
  .search-input::placeholder { color: #475569; }
  .avail-toggle {
    display: flex; align-items: center; gap: 0.4rem;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    color: #64748b; cursor: pointer; white-space: nowrap;
    font-size: 0.85rem; padding: 0.65rem 1rem;
    border-radius: 10px; transition: all 0.2s;
  }
  .avail-toggle.active {
    background: rgba(52,211,153,0.12);
    border-color: rgba(52,211,153,0.3); color: #34d399;
  }

  /* SPECIALTY PILLS */
  .specialty-pills {
    display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1.25rem;
  }
  .spec-pill {
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
    color: #64748b; cursor: pointer; font-size: 0.8rem;
    padding: 0.4rem 1rem; border-radius: 999px; transition: all 0.2s;
    white-space: nowrap;
  }
  .spec-pill:hover { border-color: rgba(52,211,153,0.2); color: #94a3b8; }
  .spec-pill.active {
    background: rgba(52,211,153,0.12);
    border-color: rgba(52,211,153,0.35); color: #34d399;
  }

  .results-count {
    display: flex; align-items: center; gap: 1rem;
    font-size: 0.85rem; color: #475569; margin-bottom: 1rem;
  }
  .clear-filter {
    background: none; border: none; cursor: pointer;
    color: #34d399; font-size: 0.85rem;
  }

  /* DOCTOR CARDS */
  .doctors-list { display: flex; flex-direction: column; gap: 1rem; }
  .doctor-card {
    background: rgba(15,25,40,0.9);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px; padding: 1.25rem;
    cursor: pointer; transition: all 0.2s;
  }
  .doctor-card:hover { border-color: rgba(52,211,153,0.2); }
  .doctor-card.selected { border-color: rgba(52,211,153,0.35); }
  .doc-card-top { display: flex; align-items: flex-start; gap: 1rem; }
  .doc-avatar {
    width: 48px; height: 48px; border-radius: 12px;
    background: linear-gradient(135deg, #34d399, #059669);
    display: flex; align-items: center; justify-content: center;
    font-family: 'Syne', sans-serif; font-weight: 700;
    font-size: 1rem; color: #fff; flex-shrink: 0;
    text-transform: uppercase;
  }
  .doc-avatar.sm { width: 40px; height: 40px; border-radius: 10px; font-size: 0.85rem; }
  .doc-info { flex: 1; min-width: 0; }
  .doc-name-row { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 0.25rem; }
  .doc-name {
    font-family: 'Syne', sans-serif; font-weight: 700;
    font-size: 1rem; color: #f0f9ff; margin: 0;
  }
  .avail-badge {
    font-size: 0.7rem; font-weight: 600; padding: 0.2rem 0.65rem;
    border-radius: 999px; text-transform: uppercase; letter-spacing: 0.04em;
  }
  .avail-badge.avail { background: rgba(52,211,153,0.12); color: #34d399; border: 1px solid rgba(52,211,153,0.25); }
  .avail-badge.unavail { background: rgba(100,116,139,0.12); color: #64748b; border: 1px solid rgba(100,116,139,0.2); }
  .doc-specialty { font-size: 0.85rem; color: #64748b; display: block; margin-bottom: 0.4rem; }
  .doc-distance {
    display: flex; align-items: center; gap: 0.3rem;
    font-size: 0.8rem; color: #475569; white-space: nowrap;
    margin-left: auto;
  }

  /* STAR RATING */
  .star-row { display: flex; align-items: center; gap: 0.2rem; }
  .star-filled { color: #f59e0b; fill: #f59e0b; }
  .star-empty { color: #334155; }
  .rating-num { font-size: 0.8rem; color: #94a3b8; margin-left: 0.25rem; }

  /* EXPANDED DOCTOR */
  .doc-expanded {
    margin-top: 1rem; padding-top: 1rem;
    border-top: 1px solid rgba(255,255,255,0.06);
    display: flex; flex-direction: column; gap: 0.6rem;
  }
  .doc-detail-row {
    display: flex; align-items: flex-start; gap: 0.6rem;
    font-size: 0.875rem; color: #94a3b8;
  }
  .detail-icon { color: #34d399; flex-shrink: 0; margin-top: 2px; }
  .doc-phone { color: #34d399; text-decoration: none; }
  .doc-phone:hover { text-decoration: underline; }
  .doc-actions { display: flex; gap: 0.75rem; margin-top: 0.5rem; flex-wrap: wrap; }
  .call-btn {
    display: inline-flex; align-items: center; gap: 0.4rem;
    background: rgba(52,211,153,0.12);
    border: 1px solid rgba(52,211,153,0.25);
    color: #34d399; text-decoration: none; cursor: pointer;
    font-size: 0.875rem; padding: 0.5rem 1.1rem;
    border-radius: 8px; transition: all 0.2s;
  }
  .call-btn:hover { background: rgba(52,211,153,0.2); }
  .directions-btn {
    display: inline-flex; align-items: center; gap: 0.4rem;
    background: rgba(6,182,212,0.1);
    border: 1px solid rgba(6,182,212,0.2);
    color: #06b6d4; text-decoration: none;
    font-size: 0.875rem; padding: 0.5rem 1.1rem;
    border-radius: 8px; transition: all 0.2s;
  }
  .directions-btn:hover { background: rgba(6,182,212,0.2); }

  /* EMPTY STATE */
  .empty-state {
    text-align: center; padding: 4rem 2rem;
    color: #475569;
  }
  .empty-icon { color: #334155; margin-bottom: 1rem; }
  .reset-btn {
    display: inline-flex; align-items: center; gap: 0.5rem;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    color: #94a3b8; cursor: pointer; font-size: 0.9rem;
    padding: 0.6rem 1.25rem; border-radius: 10px;
    margin-top: 1rem; transition: all 0.2s;
  }

  /* MAP VIEW */
  .map-container { display: flex; flex-direction: column; gap: 1rem; }
  .map-placeholder {
    background: rgba(10,20,35,0.95);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px; padding: 1rem;
    position: relative; height: 420px; overflow: hidden;
  }
  .map-grid {
    width: 100%; height: 100%; position: relative;
    background: repeating-linear-gradient(
      0deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 40px
    ),
    repeating-linear-gradient(
      90deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 40px
    );
  }
  .map-doc-pin {
    position: absolute; transform: translate(-50%, -100%);
    display: flex; flex-direction: column; align-items: center;
    cursor: pointer; transition: transform 0.2s;
    z-index: 2;
  }
  .map-doc-pin:hover { transform: translate(-50%, -100%) scale(1.1); z-index: 10; }
  .map-doc-pin.pin-selected { z-index: 10; }
  .pin-icon { color: #34d399; filter: drop-shadow(0 2px 6px rgba(52,211,153,0.5)); }
  .map-doc-pin.pin-selected .pin-icon { color: #f59e0b; filter: drop-shadow(0 2px 6px rgba(245,158,11,0.5)); }
  .pin-label {
    font-size: 0.7rem; color: #f0f9ff;
    background: rgba(15,25,40,0.9); border: 1px solid rgba(255,255,255,0.1);
    padding: 0.15rem 0.4rem; border-radius: 4px; white-space: nowrap;
    margin-top: 2px;
  }
  .user-pin {
    position: absolute; transform: translate(-50%, -50%);
    display: flex; flex-direction: column; align-items: center; gap: 4px;
    z-index: 5;
  }
  .user-dot {
    width: 14px; height: 14px; border-radius: 50%;
    background: #3b82f6;
    box-shadow: 0 0 0 4px rgba(59,130,246,0.25), 0 0 0 8px rgba(59,130,246,0.1);
  }
  .user-pin-label {
    font-size: 0.7rem; color: #60a5fa;
    background: rgba(15,25,40,0.9); border: 1px solid rgba(59,130,246,0.3);
    padding: 0.1rem 0.4rem; border-radius: 4px;
  }
  .map-note {
    position: absolute; bottom: 0.75rem; left: 50%; transform: translateX(-50%);
    display: flex; align-items: center; gap: 0.4rem;
    font-size: 0.75rem; color: #475569; white-space: nowrap;
  }
  .map-detail-card {
    background: rgba(15,25,40,0.95);
    border: 1px solid rgba(52,211,153,0.2);
    border-radius: 16px; padding: 1.25rem;
    display: flex; gap: 1rem; align-items: flex-start;
    position: relative;
  }
  .map-doc-info { flex: 1; }
  .map-doc-name {
    font-family: 'Syne', sans-serif; font-weight: 700;
    font-size: 1rem; color: #f0f9ff; margin-bottom: 0.2rem;
  }
  .map-doc-spec { font-size: 0.85rem; color: #64748b; display: block; margin-bottom: 0.4rem; }
  .map-doc-addr { font-size: 0.8rem; color: #475569; margin: 0.5rem 0; }
  .map-card-close {
    position: absolute; top: 0.75rem; right: 0.75rem;
    background: none; border: none; color: #475569; cursor: pointer;
    font-size: 1.2rem; line-height: 1; transition: color 0.2s;
  }
  .map-card-close:hover { color: #94a3b8; }

  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
`;
