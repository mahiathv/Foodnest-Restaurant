const express = require("express");
const router = express.Router();
const { getDashboardSummary } = require("../controllers/adminController");
const { verifyToken, isAdmin } = require("../middleware/auth");

router.get("/dashboard", verifyToken, isAdmin, getDashboardSummary);

module.exports = router;
