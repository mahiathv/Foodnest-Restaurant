import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div>
      <div className="fn-hero">
        <div className="container">
          <p className="fn-eyebrow" style={{ color: "var(--fn-gold-light)" }}>Foodnest</p>
          <h1 className="mb-3" style={{ maxWidth: 560 }}>
            Order your favorites. Reserve your table. All in one place.
          </h1>
          <p className="mb-4" style={{ maxWidth: 520, color: "var(--fn-paper)" }}>
            Browse the daily menu, track your order from the kitchen to your table,
            and book a spot ahead of time — no more waiting at the door.
          </p>
          <div className="d-flex gap-2">
            <Link to="/menu" className="btn btn-fn-gold px-4">View Menu</Link>
            <Link to="/reservations" className="btn btn-outline-light px-4">Reserve a Table</Link>
          </div>
        </div>
      </div>

      <div className="container fn-section">
        <div className="row g-4 text-center">
          <div className="col-12 col-md-4">
            <div className="fn-card p-4 h-100">
              <h5>Digital Menu</h5>
              <p className="text-muted small mb-0">
                Starters, mains, and desserts — browse and order in a few taps.
              </p>
            </div>
          </div>
          <div className="col-12 col-md-4">
            <div className="fn-card p-4 h-100">
              <h5>Live Order Tracking</h5>
              <p className="text-muted small mb-0">
                Watch your order move from Pending to Preparing to Delivered.
              </p>
            </div>
          </div>
          <div className="col-12 col-md-4">
            <div className="fn-card p-4 h-100">
              <h5>Table Reservations</h5>
              <p className="text-muted small mb-0">
                Pick a date and time slot — we'll hold your table.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
