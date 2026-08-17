import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="fn-navbar">
      <div className="container d-flex align-items-center justify-content-between">
        <Link to="/" className="fn-brand">
          Foodnest
        </Link>

        <div className="d-flex align-items-center flex-wrap">
          <Link className="nav-link d-inline" to="/menu">Menu</Link>
          <Link className="nav-link d-inline" to="/reservations">Reserve a Table</Link>

          {user && user.role === "customer" && (
            <>
              <Link className="nav-link d-inline" to="/cart">
                Cart
                {cartCount > 0 && <span className="fn-cart-badge">{cartCount}</span>}
              </Link>
              <Link className="nav-link d-inline" to="/orders">My Orders</Link>
            </>
          )}

          {user && user.role === "admin" && (
            <Link className="nav-link d-inline" to="/admin">Admin Dashboard</Link>
          )}

          {!user && (
            <>
              <Link className="nav-link d-inline" to="/login">Login</Link>
              <Link className="nav-link d-inline" to="/register">Register</Link>
            </>
          )}

          {user && (
            <button
              onClick={handleLogout}
              className="btn btn-sm btn-fn-gold ms-2"
              style={{ padding: "0.3rem 0.9rem" }}
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
