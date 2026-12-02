const { performance } = require("node:perf_hooks");
const PriorityQueue = require("../src/services/PriorityQueue");
const { clearBooks } = require("../src/services/OrderBook");
const { executeMatchPass } = require("../src/services/matchingEngine");

function percentile(sorted, p) {
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)
  );
  return sorted[idx];
}

function runPriorityQueueBenchmark(count = 100000) {
  const pq = new PriorityQueue((a, b) => a - b);
  const start = performance.now();

  for (let i = 0; i < count; i++) {
    pq.push((i * 2654435761) % count);
  }
  while (!pq.isEmpty()) {
    pq.pop();
  }

  const elapsedMs = performance.now() - start;
  const opsPerSec = Math.round(((count * 2) / elapsedMs) * 1000);
  return { count, elapsedMs, opsPerSec };
}

function runMatchingBenchmark(orderCount = 50000) {
  clearBooks();
  const symbols = ["AAPL", "TSLA", "GOOGL", "MSFT", "NVDA"];
  const latenciesUs = new Float64Array(orderCount);
  let totalTrades = 0;

  const baseTime = Date.now();
  const orders = new Array(orderCount);
  for (let i = 0; i < orderCount; i++) {
    const isBuy = i % 2 === 0;
    const basePrice = 100 + (i % 25);
    orders[i] = {
      _id: `bench_${i}`,
      userId: `user_${i % 50}`,
      symbol: symbols[i % symbols.length],
      type: isBuy ? "BUY" : "SELL",
      price: isBuy ? basePrice + 2 : basePrice,
      quantity: 10,
      remainingQty: 10,
      status: "OPEN",
      createdAt: baseTime + i,
      _ts: baseTime + i,
    };
  }

  const start = performance.now();
  for (let i = 0; i < orderCount; i++) {
    const t0 = performance.now();
    const res = executeMatchPass(orders[i]);
    latenciesUs[i] = (performance.now() - t0) * 1000;
    totalTrades += res.trades.length;
  }
  const totalMs = performance.now() - start;

  const sorted = Array.from(latenciesUs).sort((a, b) => a - b);
  return {
    orderCount,
    totalTrades,
    totalMs,
    ordersPerSec: Math.round((orderCount / totalMs) * 1000),
    tradesPerSec: Math.round((totalTrades / totalMs) * 1000),
    p50Us: percentile(sorted, 50),
    p95Us: percentile(sorted, 95),
    p99Us: percentile(sorted, 99),
  };
}

console.log("=== StockSim Matching Engine Benchmark ===");
const pqStats = runPriorityQueueBenchmark(100000);
console.log(
  `PriorityQueue (100k push + 100k pop): ${pqStats.elapsedMs.toFixed(2)} ms | ${pqStats.opsPerSec.toLocaleString()} ops/sec`
);

const matchStats = runMatchingBenchmark(50000);
console.log(
  `Matching Engine (50,000 orders -> ${matchStats.totalTrades.toLocaleString()} trades): ${matchStats.totalMs.toFixed(2)} ms`
);
console.log(
  `Throughput: ${matchStats.ordersPerSec.toLocaleString()} orders/sec | ${matchStats.tradesPerSec.toLocaleString()} trades/sec`
);
console.log(
  `Per-order Latency: p50=${matchStats.p50Us.toFixed(2)} µs | p95=${matchStats.p95Us.toFixed(2)} µs | p99=${matchStats.p99Us.toFixed(2)} µs`
);
