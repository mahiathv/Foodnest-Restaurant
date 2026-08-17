import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const TIME_SLOTS = ["12:00", "13:00", "14:00", "18:00", "19:00", "20:00", "21:00"];

export default function Reservation() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ reservation_date: "", reservation_time: "", party_size: 2 });
  const [myReservations, setMyReservations] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && user.role === "customer") {
      loadReservations();
    }
  }, [user]);

  async function loadReservations() {
    try {
      const res = await api.get("/reservations/my");
      setMyReservations(res.data);
    } catch (err) {
      // silent - not critical for the booking form
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await api.post("/reservations", form);
      setMessage(`Table #${res.data.table_number} reserved successfully!`);
      setForm({ reservation_date: "", reservation_time: "", party_size: 2 });
      loadReservations();
    } catch (err) {
      setError(err.response?.data?.message || "Could not complete the reservation.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(id) {
    try {
      await api.delete(`/reservations/${id}`);
      loadReservations();
    } catch (err) {
      // ignore
    }
  }

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="container fn-section">
      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <p className="fn-eyebrow">Book Ahead</p>
          <h2 className="mb-4">Reserve a Table</h2>

          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit} className="fn-card p-4">
            <div className="mb-3">
              <label className="form-label">Date</label>
              <input
                type="date"
                name="reservation_date"
                className="form-control"
                min={todayStr}
                value={form.reservation_date}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Time Slot</label>
              <select
                name="reservation_time"
                className="form-select"
                value={form.reservation_time}
                onChange={handleChange}
                required
              >
                <option value="">Choose a time</option>
                {TIME_SLOTS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label">Party Size</label>
              <input
                type="number"
                name="party_size"
                className="form-control"
                min={1}
                max={20}
                value={form.party_size}
                onChange={handleChange}
                required
              />
            </div>
            <button type="submit" className="btn btn-fn-primary w-100" disabled={loading}>
              {loading ? "Booking..." : "Confirm Reservation"}
            </button>
          </form>
        </div>

        {user && user.role === "customer" && (
          <div className="col-12 col-lg-6">
            <h4 className="mb-3">Your Reservations</h4>
            {myReservations.length === 0 ? (
              <p className="text-muted">No reservations yet.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {myReservations.map((r) => (
                  <div key={r.id} className="fn-card p-3 d-flex justify-content-between align-items-center">
                    <div>
                      <div className="fw-semibold">{r.reservation_date} at {r.reservation_time}</div>
                      <div className="small text-muted">
                        Party of {r.party_size} · Table #{r.table_number} · {r.status}
                      </div>
                    </div>
                    {r.status === "Confirmed" && (
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleCancel(r.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
