// controllers/orderController.js

const pool = require("../config/db");

// POST /api/orders  (customer) - place a new order from cart items
// body: { items: [{ menu_item_id, quantity }], notes }
async function createOrder(req, res) {
  const connection = await pool.getConnection();
  try {
    const { items, notes } = req.body;
    const userId = req.user.id;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Cart is empty. Add items before placing an order." });
    }

    await connection.beginTransaction();

    // fetch current prices from DB (never trust price sent from client)
    let total = 0;
    const lineItems = [];

    for (const item of items) {
      const [rows] = await connection.query(
        "SELECT id, name, price, is_available FROM menu_items WHERE id = ?",
        [item.menu_item_id]
      );
      if (rows.length === 0) {
        throw new Error(`Menu item ${item.menu_item_id} does not exist.`);
      }
      const menuItem = rows[0];
      if (!menuItem.is_available) {
        throw new Error(`"${menuItem.name}" is currently unavailable.`);
      }
      const qty = parseInt(item.quantity, 10) || 1;
      total += qty * parseFloat(menuItem.price);
      lineItems.push({ id: menuItem.id, name: menuItem.name, price: menuItem.price, qty });
    }

    const [orderResult] = await connection.query(
      "INSERT INTO orders (user_id, status, total_amount, notes) VALUES (?, 'Pending', ?, ?)",
      [userId, total.toFixed(2), notes || null]
    );
    const orderId = orderResult.insertId;

    for (const li of lineItems) {
      await connection.query(
        `INSERT INTO order_items (order_id, menu_item_id, item_name, quantity, price)
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, li.id, li.name, li.qty, li.price]
      );
    }

    await connection.commit();
    res.status(201).json({ message: "Order placed successfully.", orderId, total: total.toFixed(2) });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(400).json({ message: err.message || "Could not place order." });
  } finally {
    connection.release();
  }
}

// GET /api/orders/my  (customer) - order history for logged-in user
async function getMyOrders(req, res) {
  try {
    const [orders] = await pool.query(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );

    for (const order of orders) {
      const [items] = await pool.query(
        "SELECT item_name, quantity, price FROM order_items WHERE order_id = ?",
        [order.id]
      );
      order.items = items;
    }

    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch order history." });
  }
}

// GET /api/orders/:id  (customer) - single order for status tracking
async function getOrderById(req, res) {
  try {
    const [orders] = await pool.query("SELECT * FROM orders WHERE id = ? AND user_id = ?", [
      req.params.id,
      req.user.id,
    ]);
    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found." });
    }
    const [items] = await pool.query(
      "SELECT item_name, quantity, price FROM order_items WHERE order_id = ?",
      [req.params.id]
    );
    orders[0].items = items;
    res.json(orders[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error." });
  }
}

// GET /api/orders  (admin) - all orders
async function getAllOrders(req, res) {
  try {
    const [orders] = await pool.query(
      `SELECT o.*, u.name AS customer_name, u.email AS customer_email
       FROM orders o JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC`
    );
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch orders." });
  }
}

// PUT /api/orders/:id/status  (admin) - Pending -> Preparing -> Delivered
async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    const allowed = ["Pending", "Preparing", "Delivered", "Cancelled"];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowed.join(", ")}` });
    }

    const [result] = await pool.query("UPDATE orders SET status = ? WHERE id = ?", [
      status,
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Order not found." });
    }

    res.json({ message: `Order status updated to ${status}.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not update order status." });
  }
}

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
