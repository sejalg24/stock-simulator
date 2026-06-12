const Trade = require("../models/Trade");
const Order = require("../models/Order");
const Holding = require("../models/Holding");
const Wallet = require("../models/Wallet");
const { getIO } = require("../socket/socket");

const {
  getBook,
} = require("./OrderBook");

const updatePortfolio = async ({
  buyerId,
  sellerId,
  symbol,
  tradeQty,
  tradePrice,
}) => {
  const tradeValue =
    tradeQty * tradePrice;

  // Buyer wallet
  await Wallet.findOneAndUpdate(
    { userId: buyerId },
    {
      $inc: {
        balance: -tradeValue,
      },
    }
  );

  // Seller wallet
  await Wallet.findOneAndUpdate(
    { userId: sellerId },
    {
      $inc: {
        balance: tradeValue,
      },
    }
  );

  // Buyer holding
  let buyerHolding =
    await Holding.findOne({
      userId: buyerId,
      symbol,
    });

  if (!buyerHolding) {
    await Holding.create({
      userId: buyerId,
      symbol,
      quantity: tradeQty,
      avgPrice: tradePrice,
    });
  } else {
    const totalQty =
      buyerHolding.quantity +
      tradeQty;

    buyerHolding.avgPrice =
      (
        buyerHolding.quantity *
          buyerHolding.avgPrice +
        tradeQty *
          tradePrice
      ) / totalQty;

    buyerHolding.quantity =
      totalQty;

    await buyerHolding.save();
  }

  // Seller holding
  const sellerHolding =
    await Holding.findOne({
      userId: sellerId,
      symbol,
    });

  if (sellerHolding) {
    sellerHolding.quantity -=
      tradeQty;

    if (
      sellerHolding.quantity <= 0
    ) {
      await sellerHolding.deleteOne();
    } else {
      await sellerHolding.save();
    }
  }
};

exports.matchOrder = async (
  incomingOrder
) => {
  const {
    buyBook,
    sellBook,
  } = getBook(
    incomingOrder.symbol
  );

  const oppositeBook =
    incomingOrder.type === "BUY"
      ? sellBook
      : buyBook;

  while (
    incomingOrder.remainingQty > 0 &&
    oppositeBook.size() > 0
  ) {
    const bestOrder =
      oppositeBook.peek();

    const canMatch =
      incomingOrder.type === "BUY"
        ? incomingOrder.price >=
          bestOrder.price
        : incomingOrder.price <=
          bestOrder.price;

    if (!canMatch) break;

    const tradeQty = Math.min(
      incomingOrder.remainingQty,
      bestOrder.remainingQty
    );

    const tradePrice =
      bestOrder.price;

    const trade =
      await Trade.create({
        symbol:
          incomingOrder.symbol,

        quantity: tradeQty,

        price: tradePrice,

        totalAmount:
          tradeQty *
          tradePrice,

        buyerId:
          incomingOrder.type ===
          "BUY"
            ? incomingOrder.userId
            : bestOrder.userId,

        sellerId:
          incomingOrder.type ===
          "SELL"
            ? incomingOrder.userId
            : bestOrder.userId,
      });
await updatePortfolio({
  buyerId:
    incomingOrder.type ===
    "BUY"
      ? incomingOrder.userId
      : bestOrder.userId,

  sellerId:
    incomingOrder.type ===
    "SELL"
      ? incomingOrder.userId
      : bestOrder.userId,

  symbol:
    incomingOrder.symbol,

  tradeQty,

  tradePrice,
});
    getIO().emit(
      "tradeExecuted",
      trade
    );

    incomingOrder.remainingQty -=
      tradeQty;

    bestOrder.remainingQty -=
      tradeQty;

    if (
      incomingOrder.remainingQty ===
      0
    ) {
      incomingOrder.status =
        "FILLED";
    } else {
      incomingOrder.status =
        "PARTIALLY_FILLED";
    }

    if (
      bestOrder.remainingQty === 0
    ) {
      bestOrder.status =
        "FILLED";

      oppositeBook.pop();
    } else {
      bestOrder.status =
        "PARTIALLY_FILLED";
    }

    await incomingOrder.save();

    await Order.findByIdAndUpdate(
      bestOrder._id,
      {
        remainingQty:
          bestOrder.remainingQty,
        status:
          bestOrder.status,
      }
    );

    getIO().emit(
      "orderBookUpdated",
      {
        symbol:
          incomingOrder.symbol,

        buyOrders:
          buyBook.heap,

        sellOrders:
          sellBook.heap,
      }
    );
  }

  if (
    incomingOrder.remainingQty > 0
  ) {
    if (
      incomingOrder.type ===
      "BUY"
    ) {
      buyBook.push(
        incomingOrder
      );
    } else {
      sellBook.push(
        incomingOrder
      );
    }

    getIO().emit(
      "orderBookUpdated",
      {
        symbol:
          incomingOrder.symbol,

        buyOrders:
          buyBook.heap,

        sellOrders:
          sellBook.heap,
      }
    );
  }
};