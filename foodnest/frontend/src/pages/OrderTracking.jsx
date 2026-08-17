import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import OrderStatusBadge from "../components/OrderStatusBadge";

const STEPS = ["Pending", "Preparing", "Delivered"];

export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get(`/orders/${id}`);
        setOrder(res.data);
      } catch (err) {
        setError("Could not load this order.");
      }
    }
    load();
    // poll every 8s so status updates from admin show up without a manual refresh
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, [id]);

  if (error) return <div className="container fn-section"><div className="alert alert-danger">{error}</div></div>;
  if (!order) return <div className="container fn-section">Loading order...</div>;

  const activeStepIndex = STEPS.indexOf(order.status);

  return (
    <div className="container fn-section" style={{ maxWidth: 640 }}>
      <p className="fn-eyebrow">Order Confirmed</p>
      <h2 className="mb-4">Order #{order.id}</h2>

      {order.status !== "Cancelled" && (
        <div className="d-flex justify-content-between mb-4">
          {STEPS.map((step, idx) => (
            <div key={step} className="text-center flex-fill">
              <div
                className="mx-auto mb-1 d-flex align-items-center justify-content-center"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  background: idx <= activeStepIndex ? "var(--fn-pine)" : "var(--fn-paper-dark)",
                  color: idx <= activeStepIndex ? "var(--fn-white)" : "var(--fn-ink-soft)",
                  fontWeight: 700,
                }}
              >
                {idx + 1}
              </div>
              <div className="small">{step}</div>
            </div>
          ))}
        </div>
      )}

      <div className="fn-ticket mb-4">
        <div className="d-flex justify-content-between mb-2">
          <span className="text-muted small">Status</span>
          <OrderStatusBadge status={order.status} />
        </div>
        <hr />
        {order.items.map((item, idx) => (
          <div key={idx} className="d-flex justify-content-between small mb-1">
            <span>{item.quantity} × {item.item_name}</span>
            <span>৳{(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
        <hr />
        <div className="d-flex justify-content-between fw-bold">
          <span>Total</span>
          <span>৳{parseFloat(order.total_amount).toFixed(2)}</span>
        </div>
        {order.notes && (
          <p className="small text-muted mt-2 mb-0">Note: {order.notes}</p>
        )}
      </div>

      <Link to="/orders" className="btn btn-fn-primary">View All Orders</Link>
    </div>
  );
}
