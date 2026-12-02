const Order = require("../models/Order");
const { matchOrder } = require("../services/matchingEngine");
const { getIO } = require("../socket/socket");
const Wallet = require("../models/Wallet");
const Holding = require("../models/Holding");
const { removeOrder, getSortedOrders } = require("../services/OrderBook");

exports.placeOrder = async (req, res) => {
  try {
    const { symbol, type, price, quantity } = req.body;

    if (!symbol || !type || price === undefined || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const normalizedSymbol = String(symbol).trim().toUpperCase();
    const numericPrice = Number(price);
    const numericQty = Number(quantity);

    if (!normalizedSymbol || !["BUY", "SELL"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid symbol or order type",
      });
    }

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0 ||
      !Number.isInteger(numericQty) ||
      numericQty < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be > 0 and quantity must be a positive integer",
      });
    }

    if (type === "BUY") {
      const wallet = await Wallet.findOne({ userId: req.user.id }).lean();
      const requiredAmount = numericPrice * numericQty;

      if (!wallet || wallet.balance < requiredAmount) {
        return res.status(400).json({
          success: false,
          message: "Insufficient balance",
        });
      }
    }

    if (type === "SELL") {
      const holding = await Holding.findOne({
        userId: req.user.id,
        symbol: normalizedSymbol,
      }).lean();

      if (!holding || holding.quantity < numericQty) {
        return res.status(400).json({
          success: false,
          message: "Insufficient holdings",
        });
      }
    }

    const order = await Order.create({
      userId: req.user.id,
      symbol: normalizedSymbol,
      type,
      price: numericPrice,
      quantity: numericQty,
      remainingQty: numericQty,
      status: "OPEN",
    });

    const io = getIO();
    if (io) {
      io.emit("newOrder", order);
    }

    const { order: matchedOrder, trades } = await matchOrder(order);

    return res.status(201).json({
      success: true,
      order: matchedOrder,
      tradesExecuted: trades.length,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Order placement failed",
    });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      orders,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

exports.getOrderBook = async (req, res) => {
  try {
    const symbolFilter = req.query.symbol
      ? { symbol: String(req.query.symbol).trim().toUpperCase() }
      : {};

    const [buyOrders, sellOrders] = await Promise.all([
      Order.find({
        ...symbolFilter,
        type: "BUY",
        status: { $in: ["OPEN", "PARTIALLY_FILLED"] },
      })
        .sort({ price: -1, createdAt: 1 })
        .limit(100)
        .lean(),
      Order.find({
        ...symbolFilter,
        type: "SELL",
        status: { $in: ["OPEN", "PARTIALLY_FILLED"] },
      })
        .sort({ price: 1, createdAt: 1 })
        .limit(100)
        .lean(),
    ]);

    return res.json({
      success: true,
      buyOrders,
      sellOrders,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch order book",
    });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      userId,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status === "FILLED") {
      return res.status(400).json({
        message: "Cannot cancel filled order",
      });
    }

    if (order.status === "CANCELLED") {
      return res.status(400).json({
        message: "Already cancelled",
      });
    }

    order.status = "CANCELLED";
    order.remainingQty = 0;

    await order.save();
    removeOrder(order.symbol, order._id);

    const io = getIO();
    if (io) {
      const { buyOrders, sellOrders } = getSortedOrders(order.symbol);
      io.emit("orderBookUpdated", {
        symbol: order.symbol,
        buyOrders,
        sellOrders,
      });
    }

    return res.json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.json({
      success: true,
      order,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Error fetching order",
    });
  }
};
