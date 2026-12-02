const Trade = require("../models/Trade");
const Order = require("../models/Order");
const Holding = require("../models/Holding");
const Wallet = require("../models/Wallet");
const { getIO } = require("../socket/socket");
const {
  getBook,
  peekBest,
  getSortedOrders,
  getOrderTimestamp,
} = require("./OrderBook");

// Per-symbol async mutex to serialize matching per ticker without blocking other symbols
const symbolLocks = new Map();

function withSymbolLock(symbol, task) {
  const key = symbol.toUpperCase();
  const prev = symbolLocks.get(key) || Promise.resolve();
  const next = prev.then(task, task);

  symbolLocks.set(
    key,
    next.finally(() => {
      if (symbolLocks.get(key) === next) {
        symbolLocks.delete(key);
      }
    })
  );

  return next;
}

/**
 * Pure synchronous price-time priority matching pass on the in-memory order book.
 * Returns { trades, updatedRestingOrders, walletDeltas, holdingDeltas }.
 */
function executeMatchPass(incomingOrder) {
  const symbol = incomingOrder.symbol.toUpperCase();
  getOrderTimestamp(incomingOrder);

  const book = getBook(symbol);
  const oppositeBook =
    incomingOrder.type === "BUY" ? book.sellBook : book.buyBook;

  const trades = [];
  const updatedRestingOrders = new Map();
  const walletDeltas = new Map();
  const holdingDeltas = new Map();

  const addWalletDelta = (userId, delta) => {
    const key = String(userId);
    walletDeltas.set(key, (walletDeltas.get(key) || 0) + delta);
  };

  const addHoldingDelta = (userId, qtyDelta, costDelta) => {
    const key = `${String(userId)}:${symbol}`;
    const existing = holdingDeltas.get(key) || {
      userId,
      symbol,
      qtyDelta: 0,
      costDelta: 0,
    };
    existing.qtyDelta += qtyDelta;
    existing.costDelta += costDelta;
    holdingDeltas.set(key, existing);
  };

  while (incomingOrder.remainingQty > 0) {
    const bestOrder = peekBest(book, oppositeBook);
    if (!bestOrder) break;

    const canMatch =
      incomingOrder.type === "BUY"
        ? incomingOrder.price >= bestOrder.price
        : incomingOrder.price <= bestOrder.price;

    if (!canMatch) break;

    const tradeQty = Math.min(
      incomingOrder.remainingQty,
      bestOrder.remainingQty
    );
    const tradePrice = bestOrder.price;
    const totalAmount = tradeQty * tradePrice;

    const buyerId =
      incomingOrder.type === "BUY" ? incomingOrder.userId : bestOrder.userId;
    const sellerId =
      incomingOrder.type === "SELL" ? incomingOrder.userId : bestOrder.userId;

    trades.push({
      symbol,
      quantity: tradeQty,
      price: tradePrice,
      totalAmount,
      buyerId,
      sellerId,
    });

    addWalletDelta(buyerId, -totalAmount);
    addWalletDelta(sellerId, totalAmount);
    addHoldingDelta(buyerId, tradeQty, totalAmount);
    addHoldingDelta(sellerId, -tradeQty, 0);

    incomingOrder.remainingQty -= tradeQty;
    bestOrder.remainingQty -= tradeQty;

    incomingOrder.status =
      incomingOrder.remainingQty === 0 ? "FILLED" : "PARTIALLY_FILLED";

    if (bestOrder.remainingQty === 0) {
      bestOrder.status = "FILLED";
      oppositeBook.pop();
    } else {
      bestOrder.status = "PARTIALLY_FILLED";
    }

    const bestId = String(bestOrder._id || bestOrder.id);
    updatedRestingOrders.set(bestId, bestOrder);
  }

  if (incomingOrder.remainingQty > 0) {
    if (incomingOrder.type === "BUY") {
      book.buyBook.push(incomingOrder);
    } else {
      book.sellBook.push(incomingOrder);
    }
  }

  return {
    trades,
    updatedRestingOrders: Array.from(updatedRestingOrders.values()),
    walletDeltas,
    holdingDeltas,
  };
}

async function applyHoldingDeltas(holdingDeltas) {
  if (holdingDeltas.size === 0) return;

  const tasks = [];
  for (const { userId, symbol, qtyDelta, costDelta } of holdingDeltas.values()) {
    if (qtyDelta === 0) continue;

    tasks.push(
      (async () => {
        const holding = await Holding.findOne({ userId, symbol });
        if (qtyDelta > 0) {
          if (!holding) {
            await Holding.create({
              userId,
              symbol,
              quantity: qtyDelta,
              avgPrice: costDelta / qtyDelta,
            });
          } else {
            const newQty = holding.quantity + qtyDelta;
            holding.avgPrice =
              (holding.quantity * holding.avgPrice + costDelta) / newQty;
            holding.quantity = newQty;
            await holding.save();
          }
        } else if (holding) {
          holding.quantity += qtyDelta;
          if (holding.quantity <= 0) {
            await holding.deleteOne();
          } else {
            await holding.save();
          }
        }
      })()
    );
  }

  await Promise.all(tasks);
}

async function persistMatchResults(incomingOrder, result) {
  const { trades, updatedRestingOrders, walletDeltas, holdingDeltas } = result;

  const orderOps = [];
  if (trades.length > 0) {
    orderOps.push({
      updateOne: {
        filter: { _id: incomingOrder._id },
        update: {
          $set: {
            remainingQty: incomingOrder.remainingQty,
            status: incomingOrder.status,
          },
        },
      },
    });
  }

  for (const ord of updatedRestingOrders) {
    orderOps.push({
      updateOne: {
        filter: { _id: ord._id },
        update: {
          $set: {
            remainingQty: ord.remainingQty,
            status: ord.status,
          },
        },
      },
    });
  }

  const walletOps = [];
  for (const [userId, delta] of walletDeltas.entries()) {
    if (delta === 0) continue;
    walletOps.push({
      updateOne: {
        filter: { userId },
        update: { $inc: { balance: delta } },
      },
    });
  }

  const [createdTrades] = await Promise.all([
    trades.length > 0
      ? Trade.insertMany(trades, { ordered: false })
      : Promise.resolve([]),
    orderOps.length > 0
      ? Order.bulkWrite(orderOps, { ordered: false })
      : Promise.resolve(),
    walletOps.length > 0
      ? Wallet.bulkWrite(walletOps, { ordered: false })
      : Promise.resolve(),
    applyHoldingDeltas(holdingDeltas),
  ]);

  return createdTrades;
}

exports.matchOrder = async (incomingOrder) => {
  return withSymbolLock(incomingOrder.symbol, async () => {
    const result = executeMatchPass(incomingOrder);
    const createdTrades = await persistMatchResults(incomingOrder, result);

    const io = getIO();
    if (io) {
      for (const trade of createdTrades) {
        io.emit("tradeExecuted", trade);
      }

      const { buyOrders, sellOrders } = getSortedOrders(incomingOrder.symbol);
      io.emit("orderBookUpdated", {
        symbol: incomingOrder.symbol,
        buyOrders,
        sellOrders,
      });
    }

    return {
      order: incomingOrder,
      trades: createdTrades,
    };
  });
};

exports.executeMatchPass = executeMatchPass;
exports.withSymbolLock = withSymbolLock;
