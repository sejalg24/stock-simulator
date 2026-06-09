const Wallet = require("../models/Wallet");
const Holding = require("../models/Holding");
const Order = require("../models/Order");
const Trade = require("../models/Trade");

const getWallet = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({
      userId: req.user.id,
    });

    res.status(200).json(wallet);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

const getHoldings = async (req, res) => {
  try {
    const holdings = await Holding.find({
      userId: req.user.id,
    });

    res.status(200).json(holdings);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.user.id,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

const getTrades = async (req, res) => {
  try {
    const trades = await Trade.find({
      userId: req.user.id,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json(trades);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

module.exports = {
  getWallet,
  getHoldings,
  getOrders,
  getTrades,
};