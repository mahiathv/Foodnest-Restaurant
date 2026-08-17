import { useEffect, useState } from "react";
import api from "../api/axios";

export default function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/reservations");
        setReservations(res.data);
      } catch (err) {
        setError("Could not load reservations.");
      }
    }
    load();
  }, []);

  return (
    <div className="container fn-section">
      <p className="fn-eyebrow">Admin</p>
      <h2 className="mb-4">All Reservations</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="fn-card p-3">
        <table className="table table-sm align-middle mb-0">
          <thead>
            <tr>
              <th>Date &amp; Time</th>
              <th>Customer</th>
              <th>Party Size</th>
              <th>Table</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((r) => (
              <tr key={r.id}>
                <td>{r.reservation_date} · {r.reservation_time}</td>
                <td>
                  {r.customer_name}
                  <div className="text-muted small">{r.customer_email}</div>
                </td>
                <td>{r.party_size}</td>
                <td>#{r.table_number}</td>
                <td>
                  <span className={`fn-status ${r.status === "Confirmed" ? "fn-status-delivered" : "fn-status-cancelled"}`}>
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {reservations.length === 0 && <p className="text-muted mb-0 mt-2">No reservations yet.</p>}
      </div>
    </div>
  );
}
