// controllers/menuController.js
// Handles menu CRUD. Read is public, Create/Update/Delete are admin-only (enforced in routes).

const pool = require("../config/db");

// GET /api/menu  -> all items grouped is done on frontend; here we just return flat list + category name
async function getAllMenuItems(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT mi.id, mi.name, mi.description, mi.price, mi.image_url,
              mi.is_available, mc.id AS category_id, mc.name AS category_name
       FROM menu_items mi
       JOIN menu_categories mc ON mi.category_id = mc.id
       ORDER BY mc.id, mi.name`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch menu items." });
  }
}

// GET /api/menu/categories
async function getCategories(req, res) {
  try {
    const [rows] = await pool.query("SELECT * FROM menu_categories ORDER BY id");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch categories." });
  }
}

// GET /api/menu/:id
async function getMenuItemById(req, res) {
  try {
    const [rows] = await pool.query("SELECT * FROM menu_items WHERE id = ?", [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Menu item not found." });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error." });
  }
}

// POST /api/menu  (admin)
async function createMenuItem(req, res) {
  try {
    const { category_id, name, description, price, image_url, is_available } = req.body;

    if (!category_id || !name || !price) {
      return res.status(400).json({ message: "category_id, name and price are required." });
    }
    if (isNaN(price) || price <= 0) {
      return res.status(400).json({ message: "Price must be a positive number." });
    }

    const [result] = await pool.query(
      `INSERT INTO menu_items (category_id, name, description, price, image_url, is_available)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [category_id, name, description || "", price, image_url || "", is_available ?? 1]
    );

    res.status(201).json({ message: "Menu item created.", id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not create menu item." });
  }
}

// PUT /api/menu/:id  (admin)
async function updateMenuItem(req, res) {
  try {
    const { category_id, name, description, price, image_url, is_available } = req.body;
    const { id } = req.params;

    const [existing] = await pool.query("SELECT id FROM menu_items WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Menu item not found." });
    }

    if (price !== undefined && (isNaN(price) || price <= 0)) {
      return res.status(400).json({ message: "Price must be a positive number." });
    }

    await pool.query(
      `UPDATE menu_items SET
        category_id = COALESCE(?, category_id),
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        price = COALESCE(?, price),
        image_url = COALESCE(?, image_url),
        is_available = COALESCE(?, is_available)
       WHERE id = ?`,
      [category_id, name, description, price, image_url, is_available, id]
    );

    res.json({ message: "Menu item updated." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not update menu item." });
  }
}

// DELETE /api/menu/:id  (admin)
async function deleteMenuItem(req, res) {
  try {
    const [result] = await pool.query("DELETE FROM menu_items WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Menu item not found." });
    }
    res.json({ message: "Menu item deleted." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not delete menu item." });
  }
}

module.exports = {
  getAllMenuItems,
  getCategories,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
