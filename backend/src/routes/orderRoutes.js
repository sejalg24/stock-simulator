const express = require("express");
const router = express.Router();

const {
  placeOrder,
  getUserOrders,
  getOrderById,
} = require("../controllers/orderController");

const auth = require("../middleware/authMiddleware");

/**
 * PLACE ORDER
 */
router.post("/place", auth, placeOrder);

/**
 * GET ALL USER ORDERS
 */
router.get("/book", auth, getUserOrders);

/**
 * GET SINGLE ORDER
 */
router.get("/:id", auth, getOrderById);

module.exports = router;