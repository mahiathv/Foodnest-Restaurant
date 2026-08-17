import { useEffect, useState } from "react";
import api from "../api/axios";

const EMPTY_FORM = { id: null, category_id: "", name: "", description: "", price: "", is_available: 1 };

export default function AdminMenuManage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [itemsRes, catRes] = await Promise.all([api.get("/menu"), api.get("/menu/categories")]);
    setItems(itemsRes.data);
    setCategories(catRes.data);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function startEdit(item) {
    setForm({
      id: item.id,
      category_id: item.category_id,
      name: item.name,
      description: item.description,
      price: item.price,
      is_available: item.is_available,
    });
    setEditing(true);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditing(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      if (editing) {
        await api.put(`/menu/${form.id}`, form);
        setMessage("Menu item updated.");
      } else {
        await api.post("/menu", form);
        setMessage("Menu item created.");
      }
      resetForm();
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this menu item?")) return;
    try {
      await api.delete(`/menu/${id}`);
      loadData();
    } catch (err) {
      setError("Could not delete this item.");
    }
  }

  return (
    <div className="container fn-section">
      <p className="fn-eyebrow">Admin</p>
      <h2 className="mb-4">Manage Menu</h2>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="fn-card p-3">
            <h5>{editing ? "Edit Item" : "Add New Item"}</h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-2">
                <label className="form-label small">Category</label>
                <select
                  name="category_id"
                  className="form-select form-select-sm"
                  value={form.category_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="mb-2">
                <label className="form-label small">Name</label>
                <input
                  name="name"
                  className="form-control form-control-sm"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-2">
                <label className="form-label small">Description</label>
                <textarea
                  name="description"
                  className="form-control form-control-sm"
                  rows={2}
                  value={form.description}
                  onChange={handleChange}
                />
              </div>
              <div className="mb-2">
                <label className="form-label small">Price (৳)</label>
                <input
                  type="number"
                  step="0.01"
                  name="price"
                  className="form-control form-control-sm"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3 form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  name="is_available"
                  checked={!!Number(form.is_available)}
                  onChange={(e) => setForm({ ...form, is_available: e.target.checked ? 1 : 0 })}
                />
                <label className="form-check-label small">Available</label>
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-sm btn-fn-primary flex-fill">
                  {editing ? "Save Changes" : "Add Item"}
                </button>
                {editing && (
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="fn-card p-3">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td className="small text-muted">{item.category_name}</td>
                    <td>৳{parseFloat(item.price).toFixed(2)}</td>
                    <td>
                      <span className={`fn-status ${item.is_available ? "fn-status-delivered" : "fn-status-cancelled"}`}>
                        {item.is_available ? "Available" : "Hidden"}
                      </span>
                    </td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => startEdit(item)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(item.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
