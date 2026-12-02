const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    symbol: {
      type: String,
      required: true,
      uppercase: true,
    },

    type: {
      type: String,
      enum: ["BUY", "SELL"],
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    remainingQty: {
      type: Number,
      required: true,
      min: 0,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: [
        "OPEN",
        "PARTIALLY_FILLED",
        "FILLED",
        "CANCELLED",
      ],
      default: "OPEN",
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ symbol: 1, status: 1, type: 1, price: -1, createdAt: 1 });
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, type: 1, price: 1, createdAt: 1 });

module.exports = mongoose.model("Order", orderSchema);