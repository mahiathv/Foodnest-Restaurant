const express = require("express");
const router = express.Router();
const {
  getAllMenuItems,
  getCategories,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require("../controllers/menuController");
const { verifyToken, isAdmin } = require("../middleware/auth");

// public - anyone can view the menu
router.get("/", getAllMenuItems);
router.get("/categories", getCategories);
router.get("/:id", getMenuItemById);

// admin only - CRUD management
router.post("/", verifyToken, isAdmin, createMenuItem);
router.put("/:id", verifyToken, isAdmin, updateMenuItem);
router.delete("/:id", verifyToken, isAdmin, deleteMenuItem);

module.exports = router;
