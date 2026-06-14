const express = require("express");
const router = express.Router();

const {
  placeOrder,
  getUserOrders,
  getOrderById,
  getOrderBook, cancelOrder
} = require("../controllers/orderController");

const auth = require("../middleware/authMiddleware");

router.post("/place", auth, placeOrder);

router.get("/", auth, getUserOrders);

router.get("/book", auth, getOrderBook);

router.get("/:id", auth, getOrderById);

module.exports = router;