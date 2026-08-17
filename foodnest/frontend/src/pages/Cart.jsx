import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, clearCart, cartTotal } = useCart();
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const navigate = useNavigate();

  async function handleCheckout() {
    setError("");
    setPlacing(true);
    try {
      const payload = {
        items: cart.map((c) => ({ menu_item_id: c.id, quantity: c.quantity })),
        notes,
      };
      const res = await api.post("/orders", payload);
      clearCart();
      navigate(`/orders/${res.data.orderId}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not place order. Please try again.");
    } finally {
      setPlacing(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="container fn-section text-center">
        <h3>Your cart is empty</h3>
        <p className="text-muted">Browse the menu and add a few dishes to get started.</p>
        <button className="btn btn-fn-primary" onClick={() => navigate("/menu")}>
          Go to Menu
        </button>
      </div>
    );
  }

  return (
    <div className="container fn-section">
      <h2 className="mb-4">Your Cart</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="fn-card p-3 mb-3">
        {cart.map((item) => (
          <div
            key={item.id}
            className="d-flex justify-content-between align-items-center py-2 border-bottom"
          >
            <div>
              <div className="fw-semibold">{item.name}</div>
              <div className="text-muted small">৳{item.price.toFixed(2)} each</div>
            </div>
            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
              >
                −
              </button>
              <span>{item.quantity}</span>
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
              >
                +
              </button>
              <span className="fn-price-tag ms-3" style={{ minWidth: 70, textAlign: "right" }}>
                ৳{(item.price * item.quantity).toFixed(2)}
              </span>
              <button
                className="btn btn-sm btn-outline-danger ms-2"
                onClick={() => removeFromCart(item.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="fn-card p-3 mb-3">
        <label className="form-label">Order notes (optional)</label>
        <textarea
          className="form-control"
          rows={2}
          placeholder="e.g. less spicy, no onions..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="d-flex justify-content-between align-items-center">
        <h4 className="mb-0">Total: <span className="fn-price-tag">৳{cartTotal.toFixed(2)}</span></h4>
        <button className="btn btn-fn-gold px-4" onClick={handleCheckout} disabled={placing}>
          {placing ? "Placing order..." : "Place Order"}
        </button>
      </div>
    </div>
  );
}
