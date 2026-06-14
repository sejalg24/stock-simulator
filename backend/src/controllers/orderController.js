const Order = require("../models/Order");
const { matchOrder } = require("../services/matchingEngine");
const { getIO } = require("../socket/socket");
const Wallet = require("../models/Wallet");
const Holding = require("../models/Holding");
const {removeOrder} = require("../services/OrderBook")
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

exports.cancelOrder = async (req, res) => {
  try {
    const userId = req.user._id;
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
    return res.json({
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