import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import OrderStatusBadge from "../components/OrderStatusBadge";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/admin/dashboard");
        setData(res.data);
      } catch (err) {
        setError("Could not load dashboard data.");
      }
    }
    load();
  }, []);

  if (error) return <div className="container fn-section"><div className="alert alert-danger">{error}</div></div>;
  if (!data) return <div className="container fn-section">Loading dashboard...</div>;

  const statCards = [
    { label: "Today's Orders", value: data.todayOrders },
    { label: "Today's Revenue", value: `৳${parseFloat(data.todayRevenue).toFixed(2)}` },
    { label: "Total Orders", value: data.totalOrders },
    { label: "Total Revenue", value: `৳${parseFloat(data.totalRevenue).toFixed(2)}` },
  ];

  return (
    <div className="container fn-section">
      <p className="fn-eyebrow">Admin</p>
      <h2 className="mb-4">Dashboard</h2>

      <div className="row g-3 mb-4">
        {statCards.map((s) => (
          <div className="col-6 col-lg-3" key={s.label}>
            <div className="fn-card p-3 text-center">
              <div className="fn-price-tag" style={{ fontSize: "1.5rem" }}>{s.value}</div>
              <div className="text-muted small">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex gap-2 mb-4">
        <Link to="/admin/menu" className="btn btn-fn-primary">Manage Menu</Link>
        <Link to="/admin/orders" className="btn btn-fn-primary">Manage Orders</Link>
        <Link to="/admin/reservations" className="btn btn-fn-primary">All Reservations</Link>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <h5 className="mb-3">Recent Orders</h5>
          <div className="fn-card p-3">
            {data.recentOrders.length === 0 ? (
              <p className="text-muted mb-0">No orders yet.</p>
            ) : (
              data.recentOrders.map((o) => (
                <div key={o.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                  <div>
                    <div className="fw-semibold small">#{o.id} — {o.customer_name}</div>
                    <div className="text-muted small">{new Date(o.created_at).toLocaleString()}</div>
                  </div>
                  <div className="text-end">
                    <div className="small">৳{parseFloat(o.total_amount).toFixed(2)}</div>
                    <OrderStatusBadge status={o.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <h5 className="mb-3">Today's Reservations</h5>
          <div className="fn-card p-3">
            {data.todayReservations.length === 0 ? (
              <p className="text-muted mb-0">No reservations for today.</p>
            ) : (
              data.todayReservations.map((r) => (
                <div key={r.id} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                  <div>
                    <div className="fw-semibold small">{r.customer_name}</div>
                    <div className="text-muted small">Table #{r.table_number} · Party of {r.party_size}</div>
                  </div>
                  <div className="small">{r.reservation_time}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
