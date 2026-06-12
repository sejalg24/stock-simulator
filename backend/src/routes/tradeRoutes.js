const express = require("express");

const router = express.Router();

const {
  getTrades,
  getMyTrades,
} = require("../controllers/tradeController");

const authMiddleware =
  require("../middleware/authMiddleware");

router.get("/", getTrades);

router.get(
  "/my-trades",
  authMiddleware,
  getMyTrades
);

module.exports = router;