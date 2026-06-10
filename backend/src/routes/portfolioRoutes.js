const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getWallet,
  getHoldings,
  getOrders,
  getTrades,
} = require("../controllers/portfolioController");

router.get("/wallet", authMiddleware, getWallet);

router.get("/holdings", authMiddleware, getHoldings);

router.get("/orders", authMiddleware, getOrders);

router.get("/trades", authMiddleware, getTrades);


module.exports = router;