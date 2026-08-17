const express = require("express");
const router = express.Router();
const {
  createReservation,
  getMyReservations,
  cancelReservation,
  getAllReservations,
} = require("../controllers/reservationController");
const { verifyToken, isAdmin } = require("../middleware/auth");

// customer routes
router.post("/", verifyToken, createReservation);
router.get("/my", verifyToken, getMyReservations);
router.delete("/:id", verifyToken, cancelReservation);

// admin route
router.get("/", verifyToken, isAdmin, getAllReservations);

module.exports = router;
