const Order = require("../models/Order");
const { getBook, getOrderTimestamp } = require("./OrderBook");

async function loadOrderBooks() {
  const orders = await Order.find({
    status: { $in: ["OPEN", "PARTIALLY_FILLED"] },
  }).sort({ createdAt: 1 });

  for (const order of orders) {
    getOrderTimestamp(order);
    const { buyBook, sellBook } = getBook(order.symbol);

    if (order.type === "BUY") {
      buyBook.push(order);
    } else {
      sellBook.push(order);
    }
  }

  console.log(`Order books restored (${orders.length} active orders)`);
}

module.exports = loadOrderBooks;
