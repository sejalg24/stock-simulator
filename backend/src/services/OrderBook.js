const PriorityQueue = require("./PriorityQueue");

const orderBooks = {};

function getOrderTimestamp(order) {
  if (typeof order._ts === "number") return order._ts;
  const ts = order.createdAt ? new Date(order.createdAt).getTime() : Date.now();
  order._ts = ts;
  return ts;
}

const buyComparator = (a, b) => {
  // Higher price first
  if (a.price !== b.price) {
    return b.price - a.price;
  }
  // Earlier order first (FIFO price-time priority)
  return getOrderTimestamp(a) - getOrderTimestamp(b);
};

const sellComparator = (a, b) => {
  // Lower price first
  if (a.price !== b.price) {
    return a.price - b.price;
  }
  // Earlier order first (FIFO price-time priority)
  return getOrderTimestamp(a) - getOrderTimestamp(b);
};

function getBook(symbol) {
  const key = symbol.toUpperCase();

  if (!orderBooks[key]) {
    orderBooks[key] = {
      buyBook: new PriorityQueue(buyComparator),
      sellBook: new PriorityQueue(sellComparator),
      cancelledIds: new Set(),
    };
  }

  return orderBooks[key];
}

/**
 * O(1) lazy cancellation: marks an order ID as cancelled so it is skipped
 * when it reaches the top of the priority queue.
 */
function removeOrder(symbol, orderId) {
  if (!symbol || !orderId) return false;
  const key = symbol.toUpperCase();
  const book = orderBooks[key];
  if (!book) return false;

  book.cancelledIds.add(String(orderId));
  return true;
}

function isOrderActive(book, order) {
  if (!order) return false;
  const id = String(order._id || order.id || "");
  if (book.cancelledIds.has(id)) return false;
  if (order.status === "CANCELLED" || order.status === "FILLED") return false;
  return order.remainingQty > 0;
}

/**
 * Pops stale/cancelled orders from the top of a queue and returns the best active order.
 */
function peekBest(book, queue) {
  while (!queue.isEmpty()) {
    const top = queue.peek();
    if (isOrderActive(book, top)) {
      return top;
    }
    const popped = queue.pop();
    const id = String(popped._id || popped.id || "");
    book.cancelledIds.delete(id);
  }
  return null;
}

/**
 * Returns sorted active orders for a symbol (or all symbols if omitted)
 * without mutating the underlying heaps.
 */
function getSortedOrders(symbol) {
  const symbols = symbol ? [symbol.toUpperCase()] : Object.keys(orderBooks);
  const buyOrders = [];
  const sellOrders = [];

  for (const sym of symbols) {
    const book = orderBooks[sym];
    if (!book) continue;

    for (const o of book.buyBook.heap) {
      if (isOrderActive(book, o)) buyOrders.push(o);
    }
    for (const o of book.sellBook.heap) {
      if (isOrderActive(book, o)) sellOrders.push(o);
    }
  }

  buyOrders.sort(buyComparator);
  sellOrders.sort(sellComparator);

  return { buyOrders, sellOrders };
}

function clearBooks() {
  for (const key of Object.keys(orderBooks)) {
    delete orderBooks[key];
  }
}

module.exports = {
  getBook,
  orderBooks,
  removeOrder,
  peekBest,
  isOrderActive,
  getSortedOrders,
  getOrderTimestamp,
  clearBooks,
};
