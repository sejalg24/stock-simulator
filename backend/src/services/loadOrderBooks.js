const Order =
  require("../models/Order");

const {
  getBook,
} = require("./OrderBook");

async function loadOrderBooks() {
  const orders =
    await Order.find({
      status: {
        $in: [
          "OPEN",
          "PARTIALLY_FILLED",
        ],
      },
    });

  for (const order of orders) {
    const {
      buyBook,
      sellBook,
    } = getBook(order.symbol);

    if (order.type === "BUY") {
      buyBook.push(order);
    } else {
      sellBook.push(order);
    }
  }

  console.log(
    "Order books restored"
  );
}

module.exports =
  loadOrderBooks;