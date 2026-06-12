const PriorityQueue = require("./PriorityQueue");

const orderBooks = {};

const buyComparator = (a, b) => {
  // higher price first

  if (a.price !== b.price) {
    return b.price - a.price;
  }

  // earlier order first

  return (
    new Date(a.createdAt) -
    new Date(b.createdAt)
  );
};

const sellComparator = (a, b) => {
  // lower price first

  if (a.price !== b.price) {
    return a.price - b.price;
  }

  // earlier order first

  return (
    new Date(a.createdAt) -
    new Date(b.createdAt)
  );
};

function getBook(symbol) {
  symbol = symbol.toUpperCase();

  if (!orderBooks[symbol]) {
    orderBooks[symbol] = {
      buyBook: new PriorityQueue(
        buyComparator
      ),
      sellBook: new PriorityQueue(
        sellComparator
      ),
    };
  }

  return orderBooks[symbol];
}

module.exports = {
  getBook,
  orderBooks,
};