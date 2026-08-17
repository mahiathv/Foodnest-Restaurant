import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import OrderStatusBadge from "../components/OrderStatusBadge";
import { useCart } from "../context/CartContext";

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/orders/my");
        setOrders(res.data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function reorder(order) {
    order.items.forEach((item) => {
      // note: uses the price/name snapshot from the past order; menu_item_id isn't
      // stored on order_items response here, so this re-adds by name/price for simplicity
      addToCart({ id: `${order.id}-${item.item_name}`, name: item.item_name, price: parseFloat(item.price) });
    });
  }

  if (loading) return <div className="container fn-section">Loading your orders...</div>;

  return (
    <div className="container fn-section">
      <h2 className="mb-4">My Orders</h2>

      {orders.length === 0 ? (
        <p className="text-muted">You haven't placed any orders yet. <Link to="/menu">Browse the menu</Link></p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {orders.map((order) => (
            <div key={order.id} className="fn-card p-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div>
                  <span className="fw-semibold">Order #{order.id}</span>{" "}
                  <span className="text-muted small">
                    {new Date(order.created_at).toLocaleString()}
                  </span>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
              <div className="small text-muted mb-2">
                {order.items.map((i) => `${i.quantity}× ${i.item_name}`).join(", ")}
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="fn-price-tag">৳{parseFloat(order.total_amount).toFixed(2)}</span>
                <div className="d-flex gap-2">
                  <button className="btn btn-sm btn-outline-secondary" onClick={() => reorder(order)}>
                    Reorder
                  </button>
                  <Link to={`/orders/${order.id}`} className="btn btn-sm btn-fn-primary">
                    Track
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
