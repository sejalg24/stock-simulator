const Order = require("../models/Order");
const { matchOrder } = require("../services/matchingEngine");
const { getIO } = require("../socket/socket");
const Wallet = require("../models/Wallet");
const Holding = require("../models/Holding");

exports.placeOrder = async (req, res) => {
  try {
    const {
      symbol,
      type,
      price,
      quantity,
    } = req.body;

    if (
      !symbol ||
      !type ||
      !price ||
      !quantity
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields",
      });
    }

    if (
      !["BUY", "SELL"].includes(
        type
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid order type",
      });
    }

  

    if (type === "BUY") {
      const wallet =
        await Wallet.findOne({
          userId: req.user.id,
        });

      const requiredAmount =
        price * quantity;

      if (
        !wallet ||
        wallet.balance <
          requiredAmount
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Insufficient balance",
        });
      }
    }

  

    if (type === "SELL") {
      const holding =
        await Holding.findOne({
          userId: req.user.id,
          symbol:
            symbol.toUpperCase(),
        });

      if (
        !holding ||
        holding.quantity <
          quantity
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Insufficient holdings",
        });
      }
    }

    // ======================
    // CREATE ORDER
    // ======================

    const order =
      await Order.create({
        userId: req.user.id,
        symbol:
          symbol.toUpperCase(),
        type,
        price,
        quantity,
        remainingQty:
          quantity,
        status: "OPEN",
      });
      getIO().emit("newOrder",order);
    setImmediate(() => {
  matchOrder(order);
});

    const updatedOrder =
      await Order.findById(
        order._id
      );

    return res.status(201).json({
      success: true,
      order: updatedOrder,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message:
        "Order placement failed",
    });
  }
};


 
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.user.id,
    }).sort({
      createdAt: -1,
    });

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
    const buyOrders = await Order.find({
      type: "BUY",
      status: {
        $in: ["OPEN", "PARTIALLY_FILLED"],
      },
    }).sort({
      price: -1,
      createdAt: 1,
    });

    const sellOrders = await Order.find({
      type: "SELL",
      status: {
        $in: ["OPEN", "PARTIALLY_FILLED"],
      },
    }).sort({
      price: 1,
      createdAt: 1,
    });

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

/**
 * GET ORDER BY ID
 * GET /api/orders/:id
 */
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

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