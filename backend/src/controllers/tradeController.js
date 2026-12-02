const Trade = require("../models/Trade");

/**
 * GET ALL RECENT TRADES
 */
exports.getTrades = async (req, res) => {
  try {
    const trades = await Trade.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.json({
      success: true,
      trades,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch trades",
    });
  }
};

/**
 * GET MY TRADES
 */
exports.getMyTrades = async (req, res) => {
  try {
    const trades = await Trade.find({
      $or: [
        { buyerId: req.user.id },
        { sellerId: req.user.id },
      ],
    })
      .sort({
        createdAt: -1,
      })
      .lean();

    return res.json({
      success: true,
      trades,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user trades",
    });
  }
};