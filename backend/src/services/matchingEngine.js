const Order = require("../models/Order");

/**
 * GLOBAL ORDER BOOK (symbol-wise isolation)
 */
const orderBook = {};

/**
 * Get best price from a side of book
 */
function getBestPrice(book, type) {
  const prices = Array.from(book[type].keys()).map(Number);

  if (prices.length === 0) return null;

  if (type === "SELL") return Math.min(...prices); // best ask
  if (type === "BUY") return Math.max(...prices);  // best bid
}

/**
 * Add order to book
 */
function addToBook(book, order) {
  const side = book[order.type];

  if (!side.has(order.price)) {
    side.set(order.price, []);
  }

  side.get(order.price).push(order);
}

/**
 * MAIN MATCHING ENGINE
 */
async function matchOrder(order) {
  const { symbol } = order;

  // 1. create book for symbol if not exists
  if (!orderBook[symbol]) {
    orderBook[symbol] = {
      BUY: new Map(),
      SELL: new Map(),
    };
  }

  const book = orderBook[symbol];

  const opposite = order.type === "BUY" ? "SELL" : "BUY";

  // 2. try matching
  while (order.quantity > 0) {
    const bestPrice = getBestPrice(book, opposite);

    if (!bestPrice) break;

    // price condition check
    if (
      (order.type === "BUY" && bestPrice > order.price) ||
      (order.type === "SELL" && bestPrice < order.price)
    ) {
      break;
    }

    const queue = book[opposite].get(bestPrice);
    const existingOrder = queue[0];

    const tradeQty = Math.min(order.quantity, existingOrder.quantity);

    order.quantity -= tradeQty;
    existingOrder.quantity -= tradeQty;

    // 3. update DB status (simple version)
    await Order.updateMany(
      { _id: { $in: [order._id, existingOrder._id] } },
      { status: "EXECUTED" }
    );

    // 4. emit trade
    if (global.io) {
      global.io.emit("trade", {
        symbol,
        price: bestPrice,
        quantity: tradeQty,
        buyOrder: order.type === "BUY" ? order : existingOrder,
        sellOrder: order.type === "SELL" ? order : existingOrder,
      });
    }

    // 5. cleanup filled order
    if (existingOrder.quantity === 0) {
      queue.shift();
    }

    if (queue.length === 0) {
      book[opposite].delete(bestPrice);
    }
  }

  // 6. remaining order goes to book
  if (order.quantity > 0) {
    addToBook(book, order);
  }

  // 7. emit orderbook update
  if (global.io) {
    global.io.emit("orderbook:update", {
      symbol,
      book,
    });
  }
}

module.exports = {
  matchOrder,
};