const Order = require("../models/Order");
const { matchOrder } = require("../services/matchingEngine");

/**
 * PLACE ORDER
 * POST /api/orders/place
 */
exports.placeOrder = async (req, res) => {
  try {
    const { symbol, type, price, quantity } = req.body;

    // validation
    if (!symbol || !type || !price || !quantity) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    // 1. create order in DB
    const order = await Order.create({
      userId: req.user.id,
      symbol: symbol.toUpperCase(),
      type,
      price,
      quantity,
      status: "PENDING",
    });

    // 2. send to matching engine
    await matchOrder(order);

    return res.status(201).json({
      success: true,
      order,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "Order placement failed",
    });
  }
};

/**
 * GET USER ORDERS
 * GET /api/orders
 */
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ status: "PENDING" }).sort({
      createdAt: -1,
    });

    return res.json({
      success: true,
      orders,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed to fetch orders",
    });
  }
};

/**
 * GET ORDER BY ID
 * GET /api/orders/:id
 */
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.json({
      success: true,
      order,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Error fetching order",
    });
  }
};