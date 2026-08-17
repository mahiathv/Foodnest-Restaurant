import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function MenuItemCard({ item }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  function handleAdd() {
    if (!user) {
      navigate("/login");
      return;
    }
    addToCart({ id: item.id, name: item.name, price: parseFloat(item.price) });
  }

  return (
    <div className="fn-menu-card">
      <div className="fn-menu-thumb">{item.name}</div>
      <div className="p-3">
        <div className="d-flex justify-content-between align-items-start">
          <h5 className="mb-1" style={{ fontSize: "1.05rem" }}>{item.name}</h5>
        </div>
        <p className="text-muted small mb-2">{item.description}</p>
        <div className="d-flex justify-content-between align-items-center">
          <span className="fn-price-tag">৳{parseFloat(item.price).toFixed(2)}</span>
          {item.is_available ? (
            <button className="btn btn-sm btn-fn-primary" onClick={handleAdd}>
              Add to Cart
            </button>
          ) : (
            <span className="text-muted small">Unavailable</span>
          )}
        </div>
      </div>
    </div>
  );
}
