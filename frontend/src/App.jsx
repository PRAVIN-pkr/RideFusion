import { useState } from "react";
import {
  ArrowRight,
  Banknote,
  Car,
  CheckCircle2,
  Clock,
  CreditCard,
  History,
  Home,
  KeyRound,
  LogOut,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Smartphone,
  User,
} from "lucide-react";
import ProviderLogo from "./components/ProviderLogo";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function App() {
  const [page, setPage] = useState("home"); // home | auth | compare | payment | booked | profile
  const [userMobile, setUserMobile] = useState("");
  const [mobileInput, setMobileInput] = useState("");
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [distance, setDistance] = useState(null);
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [booking, setBooking] = useState(null);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleBookNowClick = () => {
    setError("");
    if (userMobile) {
      setPage("compare");
    } else {
      setPage("auth");
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: mobileInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      setOtpSent(true);
      setDemoOtp(data.demo_otp || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: mobileInput, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP");
      setUserMobile(data.mobile);
      setPage("compare");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCompare = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/rides/compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pickup, drop }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to compare rides");
      setDistance(data.distance);
      setOptions(data.options || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRide = (option) => {
    setSelectedOption(option);
    setPage("payment");
  };

  const handleConfirmPayment = async () => {
    if (!selectedOption) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/rides/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...selectedOption,
          mobile: userMobile || "guest",
          pickup,
          drop,
          payment_method: paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");
      setBooking(data);
      setPage("booked");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openProfile = async () => {
    setError("");
    if (!userMobile) {
      setPage("auth");
      return;
    }
    setPage("profile");
    try {
      const res = await fetch(
        `${API_BASE}/api/rides/history?mobile=${encodeURIComponent(userMobile)}`
      );
      const data = await res.json();
      if (res.ok) setHistory(data.bookings || []);
    } catch {
      // ignore network error on history fetch
    }
  };

  const handleLogout = () => {
    setUserMobile("");
    setMobileInput("");
    setOtp("");
    setDemoOtp("");
    setOtpSent(false);
    setOptions([]);
    setBooking(null);
    setHistory([]);
    setPage("home");
  };

  return (
    <>
      <nav className="navbar">
        <div className="nav-brand" onClick={() => setPage("home")}>
          <Car size={22} color="#facc15" />
          <span>RideFusion</span>
        </div>
        <div className="nav-links">
          <button
            className={`nav-btn ${page === "home" ? "active" : ""}`}
            onClick={() => setPage("home")}
          >
            <Home size={15} />
            Home
          </button>
          <button
            className={`nav-btn ${
              page === "compare" || page === "payment" ? "active" : ""
            }`}
            onClick={handleBookNowClick}
          >
            <Navigation size={15} />
            Book Now
          </button>
          {userMobile ? (
            <button
              className={`nav-btn ${page === "profile" ? "active" : ""}`}
              onClick={openProfile}
            >
              <User size={15} />
              Profile
            </button>
          ) : (
            <button
              className={`nav-btn ${page === "auth" ? "active" : ""}`}
              onClick={() => setPage("auth")}
            >
              <ShieldCheck size={15} />
              Login / Sign Up
            </button>
          )}
        </div>
      </nav>

      <main className="app-shell">
        {page === "home" && (
          <section className="hero-card">
            <h1>Compare Uber, Ola & Rapido in One Place</h1>
            <p className="subtitle">
              RideFusion brings multiple ride-hailing platforms together so you
              can compare live fares, estimated arrival times, and vehicle
              options—Bike, Auto, EV, and Car—before you book.
            </p>

            <div className="features-grid">
              <div className="feature-box">
                <Car size={20} color="#facc15" />
                <h3>Multi-Platform Fares</h3>
                <p>
                  Side-by-side pricing across Rapido, Ola, and Uber for every
                  route.
                </p>
              </div>
              <div className="feature-box">
                <Clock size={20} color="#38bdf8" />
                <h3>Instant ETA & Distance</h3>
                <p>
                  See estimated pickup time and trip distance before confirming.
                </p>
              </div>
              <div className="feature-box">
                <History size={20} color="#4ade80" />
                <h3>Booking History</h3>
                <p>
                  Sign in with your mobile number to track all your past rides.
                </p>
              </div>
            </div>

            <button
              className="btn btn-primary"
              style={{ maxWidth: 240 }}
              onClick={handleBookNowClick}
            >
              Book Now
              <ArrowRight size={16} />
            </button>
          </section>
        )}

        {page === "auth" && (
          <section className="glass-card">
            <h1>Login or Sign Up</h1>
            <p className="subtitle">
              Enter your mobile number to receive a 4-digit OTP.
            </p>

            {error && <div className="alert alert-error">{error}</div>}
            {demoOtp && (
              <div className="alert alert-info">
                Demo OTP: <strong>{demoOtp}</strong>
              </div>
            )}

            <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}>
              <div className="field">
                <label>Mobile Number</label>
                <div className="input-wrap">
                  <Phone size={16} color="#94a3b8" />
                  <input
                    type="tel"
                    placeholder="Enter 10-digit mobile number"
                    value={mobileInput}
                    onChange={(e) => setMobileInput(e.target.value)}
                    required
                  />
                </div>
              </div>

              {otpSent && (
                <div className="field">
                  <label>4-Digit OTP</label>
                  <div className="input-wrap">
                    <KeyRound size={16} color="#94a3b8" />
                    <input
                      type="text"
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                <ShieldCheck size={16} />
                {loading
                  ? "Please wait..."
                  : otpSent
                  ? "Verify & Continue"
                  : "Send OTP"}
              </button>
            </form>
          </section>
        )}

        {page === "compare" && (
          <section className="glass-card wide">
            <h1>Book a Ride</h1>
            <p className="subtitle">
              Enter your pickup and drop locations to compare fares.
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleCompare}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 12,
                }}
              >
                <div className="field">
                  <label>Pickup Location</label>
                  <div className="input-wrap">
                    <MapPin size={16} color="#facc15" />
                    <input
                      type="text"
                      placeholder="e.g. Indiranagar Metro"
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Drop Location</label>
                  <div className="input-wrap">
                    <Navigation size={16} color="#38bdf8" />
                    <input
                      type="text"
                      placeholder="e.g. Koramangala 4th Block"
                      value={drop}
                      onChange={(e) => setDrop(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? "Calculating Fares..." : "Compare Fares"}
              </button>
            </form>

            {options.length > 0 && (
              <>
                <p style={{ marginTop: 18, fontSize: 13, color: "#cbd5e1" }}>
                  Estimated distance: <strong>{distance} km</strong> — Select a
                  ride to proceed to payment
                </p>
                <div className="rides-grid">
                  {options.map((opt, idx) => (
                    <div
                      key={opt.id}
                      className="ride-card"
                      onClick={() => handleSelectRide(opt)}
                    >
                      <div className="ride-card-top">
                        <ProviderLogo provider={opt.provider} />
                        {idx === 0 && (
                          <span
                            style={{
                              fontSize: 11,
                              color: "#4ade80",
                              fontWeight: 600,
                            }}
                          >
                            Best Price
                          </span>
                        )}
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>
                        {opt.vehicle}
                      </div>
                      <div className="fare-amount">₹{opt.fare}</div>
                      <div className="ride-meta">
                        <span>ETA: {opt.eta} min</span>
                        <span>Select →</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {page === "payment" && selectedOption && (
          <section className="glass-card">
            <h1>Payment Options</h1>
            <p className="subtitle">
              {selectedOption.provider} • {selectedOption.vehicle} (₹
              {selectedOption.fare})
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="alert alert-info">
              <strong>Route:</strong> {pickup} → {drop}
            </div>

            <div className="payment-options">
              <button
                type="button"
                className={`payment-pill ${
                  paymentMethod === "UPI" ? "selected" : ""
                }`}
                onClick={() => setPaymentMethod("UPI")}
              >
                <Smartphone size={20} />
                UPI
              </button>
              <button
                type="button"
                className={`payment-pill ${
                  paymentMethod === "Card" ? "selected" : ""
                }`}
                onClick={() => setPaymentMethod("Card")}
              >
                <CreditCard size={20} />
                Card
              </button>
              <button
                type="button"
                className={`payment-pill ${
                  paymentMethod === "Cash" ? "selected" : ""
                }`}
                onClick={() => setPaymentMethod("Cash")}
              >
                <Banknote size={20} />
                Cash
              </button>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setPage("compare")}
              >
                Back
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={loading}
                onClick={handleConfirmPayment}
              >
                {loading
                  ? "Confirming..."
                  : `Pay ₹${selectedOption.fare} via ${paymentMethod}`}
              </button>
            </div>
          </section>
        )}

        {page === "booked" && booking && (
          <section className="glass-card" style={{ textAlign: "center" }}>
            <CheckCircle2
              size={48}
              color="#4ade80"
              style={{ marginBottom: 12 }}
            />
            <h1>Ride Confirmed!</h1>
            <p className="subtitle">
              Your {booking.provider} {booking.vehicle} is on the way.
            </p>

            <div
              className="alert alert-info"
              style={{ textAlign: "left", marginBottom: 20 }}
            >
              <div>
                <strong>Booking ID:</strong> {booking.booking_id}
              </div>
              <div>
                <strong>Route:</strong> {booking.pickup} → {booking.drop}
              </div>
              <div>
                <strong>Payment:</strong> ₹{booking.fare} (
                {booking.payment_method})
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={openProfile}
              >
                View History
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setPage("compare")}
              >
                Book Another
              </button>
            </div>
          </section>
        )}

        {page === "profile" && (
          <section className="glass-card wide">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div>
                <h1>Your Profile</h1>
                <p className="subtitle" style={{ marginBottom: 0 }}>
                  Mobile: <strong>{userMobile}</strong>
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>

            <h2 style={{ fontSize: 18, marginTop: 12 }}>Booking History</h2>
            {history.length === 0 ? (
              <p className="subtitle" style={{ marginTop: 8 }}>
                No rides booked yet. Click "Book Now" to compare and book a
                ride.
              </p>
            ) : (
              <div className="history-list">
                {history.map((item) => (
                  <div key={item.booking_id} className="history-item">
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          marginBottom: 4,
                        }}
                      >
                        <ProviderLogo provider={item.provider} />
                        <strong>{item.vehicle}</strong>
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>
                          • {item.booking_id}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: "#cbd5e1" }}>
                        {item.pickup} → {item.drop}
                      </div>
                      <div style={{ fontSize: 12, color: "#94a3b8" }}>
                        {item.booked_at} • Paid via {item.payment_method}
                      </div>
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>
                      ₹{item.fare}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
}
