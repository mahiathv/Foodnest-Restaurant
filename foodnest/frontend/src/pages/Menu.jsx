import { useEffect, useState } from "react";
import api from "../api/axios";
import MenuItemCard from "../components/MenuItemCard";

export default function Menu() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [itemsRes, catRes] = await Promise.all([
          api.get("/menu"),
          api.get("/menu/categories"),
        ]);
        setItems(itemsRes.data);
        setCategories(catRes.data);
      } catch (err) {
        setError("Could not load the menu. Is the backend server running?");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filteredItems =
    activeCategory === "All"
      ? items
      : items.filter((i) => i.category_name === activeCategory);

  return (
    <div>
      <div className="fn-hero">
        <div className="container">
          <p className="fn-eyebrow" style={{ color: "var(--fn-gold-light)" }}>Today's Menu</p>
          <h1 className="mb-0">What are you craving?</h1>
        </div>
      </div>

      <div className="container fn-section">
        {error && <div className="alert alert-danger">{error}</div>}

        <div className="d-flex gap-2 mb-4 flex-wrap">
          <button
            className={`btn btn-sm ${activeCategory === "All" ? "btn-fn-primary" : "btn-outline-secondary"}`}
            onClick={() => setActiveCategory("All")}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={`btn btn-sm ${activeCategory === c.name ? "btn-fn-primary" : "btn-outline-secondary"}`}
              onClick={() => setActiveCategory(c.name)}
            >
              {c.name}
            </button>
          ))}
        </div>

        {loading ? (
          <p>Loading menu...</p>
        ) : filteredItems.length === 0 ? (
          <p className="text-muted">No items in this category yet.</p>
        ) : (
          <div className="row g-4">
            {filteredItems.map((item) => (
              <div className="col-12 col-sm-6 col-lg-4" key={item.id}>
                <MenuItemCard item={item} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
