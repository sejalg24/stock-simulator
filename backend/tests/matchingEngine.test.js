const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

const PriorityQueue = require("../src/services/PriorityQueue");
const {
  getBook,
  removeOrder,
  getSortedOrders,
  clearBooks,
} = require("../src/services/OrderBook");
const {
  executeMatchPass,
  withSymbolLock,
} = require("../src/services/matchingEngine");

function makeOrder(overrides) {
  return {
    _id: overrides._id || `ord_${Math.random().toString(36).slice(2, 10)}`,
    userId: overrides.userId || "user_1",
    symbol: overrides.symbol || "AAPL",
    type: overrides.type || "BUY",
    price: overrides.price ?? 100,
    quantity: overrides.quantity ?? 10,
    remainingQty: overrides.remainingQty ?? overrides.quantity ?? 10,
    status: overrides.status || "OPEN",
    createdAt: overrides.createdAt || new Date(),
  };
}

describe("PriorityQueue", () => {
  it("maintains min-heap ordering for arbitrary pushes and pops", () => {
    const pq = new PriorityQueue((a, b) => a - b);
    const values = [42, 7, 19, 3, 99, 15, 1, 28];
    for (const v of values) pq.push(v);

    assert.equal(pq.size(), values.length);
    assert.equal(pq.peek(), 1);

    const popped = [];
    while (!pq.isEmpty()) popped.push(pq.pop());
    assert.deepEqual(popped, [1, 3, 7, 15, 19, 28, 42, 99]);
    assert.equal(pq.pop(), null);
  });
});

describe("Price-Time Priority Matching Engine", () => {
  beforeEach(() => {
    clearBooks();
  });

  it("matches crossing buy/sell orders at resting order price (price priority)", () => {
    const sellLow = makeOrder({
      _id: "s1",
      userId: "seller1",
      type: "SELL",
      price: 150,
      quantity: 10,
      createdAt: new Date("2026-06-01T10:00:00Z"),
    });
    const sellHigh = makeOrder({
      _id: "s2",
      userId: "seller2",
      type: "SELL",
      price: 155,
      quantity: 10,
      createdAt: new Date("2026-06-01T09:59:00Z"),
    });

    executeMatchPass(sellHigh);
    executeMatchPass(sellLow);

    const buy = makeOrder({
      _id: "b1",
      userId: "buyer1",
      type: "BUY",
      price: 160,
      quantity: 10,
    });

    const result = executeMatchPass(buy);

    assert.equal(result.trades.length, 1);
    assert.equal(result.trades[0].price, 150);
    assert.equal(result.trades[0].quantity, 10);
    assert.equal(result.trades[0].sellerId, "seller1");
    assert.equal(buy.status, "FILLED");
    assert.equal(buy.remainingQty, 0);
  });

  it("enforces FIFO time priority at identical price levels", () => {
    const earlierSell = makeOrder({
      _id: "s_early",
      userId: "seller_early",
      type: "SELL",
      price: 200,
      quantity: 5,
      createdAt: new Date("2026-06-01T10:00:00Z"),
    });
    const laterSell = makeOrder({
      _id: "s_late",
      userId: "seller_late",
      type: "SELL",
      price: 200,
      quantity: 5,
      createdAt: new Date("2026-06-01T10:01:00Z"),
    });

    // Push out of chronological order to verify heap comparator
    executeMatchPass(laterSell);
    executeMatchPass(earlierSell);

    const buy = makeOrder({
      _id: "b1",
      userId: "buyer1",
      type: "BUY",
      price: 200,
      quantity: 5,
    });

    const result = executeMatchPass(buy);
    assert.equal(result.trades.length, 1);
    assert.equal(result.trades[0].sellerId, "seller_early");
  });

  it("handles partial fills across multiple resting orders and aggregates wallet deltas", () => {
    executeMatchPass(
      makeOrder({
        _id: "s1",
        userId: "seller1",
        type: "SELL",
        price: 100,
        quantity: 4,
        createdAt: new Date("2026-06-01T10:00:00Z"),
      })
    );
    executeMatchPass(
      makeOrder({
        _id: "s2",
        userId: "seller2",
        type: "SELL",
        price: 102,
        quantity: 6,
        createdAt: new Date("2026-06-01T10:01:00Z"),
      })
    );

    const buy = makeOrder({
      _id: "b1",
      userId: "buyer1",
      type: "BUY",
      price: 102,
      quantity: 12,
    });

    const result = executeMatchPass(buy);
    assert.equal(result.trades.length, 2);
    assert.equal(buy.remainingQty, 2);
    assert.equal(buy.status, "PARTIALLY_FILLED");
    assert.equal(result.walletDeltas.get("buyer1"), -(4 * 100 + 6 * 102));
    assert.equal(result.walletDeltas.get("seller1"), 400);
    assert.equal(result.walletDeltas.get("seller2"), 612);

    const { buyOrders, sellOrders } = getSortedOrders("AAPL");
    assert.equal(buyOrders.length, 1);
    assert.equal(buyOrders[0].remainingQty, 2);
    assert.equal(sellOrders.length, 0);
  });

  it("skips lazily cancelled orders in O(1) without matching them", () => {
    const s1 = makeOrder({
      _id: "s_cancel",
      userId: "seller1",
      type: "SELL",
      price: 100,
      quantity: 10,
      createdAt: new Date("2026-06-01T10:00:00Z"),
    });
    const s2 = makeOrder({
      _id: "s_valid",
      userId: "seller2",
      type: "SELL",
      price: 105,
      quantity: 10,
      createdAt: new Date("2026-06-01T10:01:00Z"),
    });

    executeMatchPass(s1);
    executeMatchPass(s2);

    assert.equal(removeOrder("AAPL", "s_cancel"), true);

    const buy = makeOrder({
      _id: "b1",
      userId: "buyer1",
      type: "BUY",
      price: 110,
      quantity: 10,
    });

    const result = executeMatchPass(buy);
    assert.equal(result.trades.length, 1);
    assert.equal(result.trades[0].sellerId, "seller2");
    assert.equal(result.trades[0].price, 105);
  });

  it("isolates order books per symbol and serializes concurrent symbol tasks", async () => {
    const log = [];
    await Promise.all([
      withSymbolLock("TSLA", async () => {
        await new Promise((r) => setTimeout(r, 15));
        log.push("tsla-1");
      }),
      withSymbolLock("TSLA", async () => {
        log.push("tsla-2");
      }),
    ]);

    assert.deepEqual(log, ["tsla-1", "tsla-2"]);

    executeMatchPass(
      makeOrder({ symbol: "TSLA", type: "SELL", price: 250, quantity: 5 })
    );
    executeMatchPass(
      makeOrder({ symbol: "AAPL", type: "BUY", price: 300, quantity: 5 })
    );

    assert.equal(getBook("TSLA").sellBook.size(), 1);
    assert.equal(getBook("AAPL").buyBook.size(), 1);
  });
});
