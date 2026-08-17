import { useEffect, useState } from "react";
import api from "../api/axios";
import OrderStatusBadge from "../components/OrderStatusBadge";

const STATUSES = ["Pending", "Preparing", "Delivered", "Cancelled"];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const res = await api.get("/orders");
      setOrders(res.data);
    } catch (err) {
      setError("Could not load orders.");
    }
  }

  async function handleStatusChange(id, status) {
    try {
      await api.put(`/orders/${id}/status`, { status });
      load();
    } catch (err) {
      setError("Could not update status.");
    }
  }

  const filtered = filter === "All" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="container fn-section">
      <p className="fn-eyebrow">Admin</p>
      <h2 className="mb-4">Manage Orders</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="d-flex gap-2 mb-3 flex-wrap">
        {["All", ...STATUSES].map((s) => (
          <button
            key={s}
            className={`btn btn-sm ${filter === s ? "btn-fn-primary" : "btn-outline-secondary"}`}
            onClick={() => setFilter(s)}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="fn-card p-3">
        <table className="table table-sm align-middle mb-0">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id}>
                <td>
                  #{o.id}
                  <div className="text-muted small">{new Date(o.created_at).toLocaleString()}</div>
                </td>
                <td>
                  {o.customer_name}
                  <div className="text-muted small">{o.customer_email}</div>
                </td>
                <td>৳{parseFloat(o.total_amount).toFixed(2)}</td>
                <td><OrderStatusBadge status={o.status} /></td>
                <td>
                  <select
                    className="form-select form-select-sm"
                    value={o.status}
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    style={{ maxWidth: 150 }}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-muted mb-0 mt-2">No orders in this category.</p>}
      </div>
    </div>
  );
}
