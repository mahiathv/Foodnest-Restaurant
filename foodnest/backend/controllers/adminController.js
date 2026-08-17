// controllers/adminController.js
// Aggregated stats for the admin dashboard

const pool = require("../config/db");

// GET /api/admin/dashboard
async function getDashboardSummary(req, res) {
  try {
    const [[todayOrders]] = await pool.query(
      "SELECT COUNT(*) AS count FROM orders WHERE DATE(created_at) = CURDATE()"
    );

    const [[todayRevenue]] = await pool.query(
      `SELECT COALESCE(SUM(total_amount), 0) AS revenue FROM orders
       WHERE DATE(created_at) = CURDATE() AND status != 'Cancelled'`
    );

    const [[totalOrders]] = await pool.query("SELECT COUNT(*) AS count FROM orders");

    const [[totalRevenue]] = await pool.query(
      "SELECT COALESCE(SUM(total_amount), 0) AS revenue FROM orders WHERE status != 'Cancelled'"
    );

    const [statusBreakdown] = await pool.query(
      "SELECT status, COUNT(*) AS count FROM orders GROUP BY status"
    );

    const [todayReservations] = await pool.query(
      `SELECT r.*, u.name AS customer_name FROM reservations r
       JOIN users u ON r.user_id = u.id
       WHERE r.reservation_date = CURDATE() AND r.status = 'Confirmed'
       ORDER BY r.reservation_time`
    );

    const [recentOrders] = await pool.query(
      `SELECT o.id, o.status, o.total_amount, o.created_at, u.name AS customer_name
       FROM orders o JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC LIMIT 5`
    );

    res.json({
      todayOrders: todayOrders.count,
      todayRevenue: todayRevenue.revenue,
      totalOrders: totalOrders.count,
      totalRevenue: totalRevenue.revenue,
      statusBreakdown,
      todayReservations,
      recentOrders,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load dashboard summary." });
  }
}

module.exports = { getDashboardSummary };
