// controllers/reservationController.js

const pool = require("../config/db");

// POST /api/reservations  (customer)
async function createReservation(req, res) {
  try {
    const { reservation_date, reservation_time, party_size } = req.body;
    const userId = req.user.id;

    if (!reservation_date || !reservation_time || !party_size) {
      return res.status(400).json({ message: "Date, time and party size are required." });
    }
    if (party_size <= 0 || party_size > 20) {
      return res.status(400).json({ message: "Party size must be between 1 and 20." });
    }

    // simple date validation: no bookings in the past
    const requestedDateTime = new Date(`${reservation_date}T${reservation_time}`);
    if (requestedDateTime < new Date()) {
      return res.status(400).json({ message: "Cannot reserve a table in the past." });
    }

    // auto-assign a table number (simple round robin among 10 tables per slot)
    const [existingForSlot] = await pool.query(
      "SELECT COUNT(*) AS cnt FROM reservations WHERE reservation_date = ? AND reservation_time = ? AND status = 'Confirmed'",
      [reservation_date, reservation_time]
    );
    const count = existingForSlot[0].cnt;
    if (count >= 10) {
      return res.status(409).json({ message: "This time slot is fully booked. Please choose another slot." });
    }
    const tableNumber = count + 1;

    const [result] = await pool.query(
      `INSERT INTO reservations (user_id, reservation_date, reservation_time, party_size, table_number, status)
       VALUES (?, ?, ?, ?, ?, 'Confirmed')`,
      [userId, reservation_date, reservation_time, party_size, tableNumber]
    );

    res.status(201).json({
      message: "Table reserved successfully.",
      reservationId: result.insertId,
      table_number: tableNumber,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not create reservation." });
  }
}

// GET /api/reservations/my  (customer)
async function getMyReservations(req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM reservations WHERE user_id = ? ORDER BY reservation_date DESC, reservation_time DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch reservations." });
  }
}

// DELETE /api/reservations/:id  (customer - cancel own reservation)
async function cancelReservation(req, res) {
  try {
    const [result] = await pool.query(
      "UPDATE reservations SET status = 'Cancelled' WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Reservation not found." });
    }
    res.json({ message: "Reservation cancelled." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not cancel reservation." });
  }
}

// GET /api/reservations  (admin) - full reservation list
async function getAllReservations(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, u.name AS customer_name, u.email AS customer_email
       FROM reservations r JOIN users u ON r.user_id = u.id
       ORDER BY r.reservation_date DESC, r.reservation_time DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch reservations." });
  }
}

module.exports = {
  createReservation,
  getMyReservations,
  cancelReservation,
  getAllReservations,
};
