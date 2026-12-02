import { useState } from "react";
import api from "../api/axios";

const POPULAR_SYMBOLS = ["AAPL", "TSLA", "GOOGL", "MSFT", "NVDA", "AMZN"];

export default function OrderForm({
  selectedSymbol = "AAPL",
  onSymbolChange,
  price = "",
  onPriceChange,
  walletBalance = 0,
  refreshOrderBook,
}) {
  const [type, setType] = useState("BUY");
  const [quantity, setQuantity] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const numericPrice = Number(price) || 0;
  const numericQty = Number(quantity) || 0;
  const estimatedTotal = numericPrice * numericQty;

  const handleSymbolSelect = (sym) => {
    onSymbolChange?.(sym.toUpperCase());
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!selectedSymbol.trim() || numericPrice <= 0 || numericQty < 1) {
      setFeedback({
        kind: "error",
        text: "Enter a valid symbol, price (> 0), and quantity (>= 1).",
      });
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post("/orders/place", {
        symbol: selectedSymbol.trim().toUpperCase(),
        type,
        price: numericPrice,
        quantity: Math.floor(numericQty),
      });

      const tradesCount = res.data?.tradesExecuted || 0;
      setFeedback({
        kind: "success",
        text:
          tradesCount > 0
            ? `${type} order placed & matched (${tradesCount} trade${tradesCount > 1 ? "s" : ""})`
            : `${type} limit order added to book`,
      });
      onPriceChange?.("");
      setQuantity("");
      refreshOrderBook?.();
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err.response?.data?.message || "Failed to place order",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const isBuy = type === "BUY";

  return (
    <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          Order Ticket
        </h2>
        <span className="text-xs text-slate-400 font-mono-num">
          Cash: ₹{walletBalance.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
        </span>
      </div>

      {/* Segmented BUY / SELL */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800 mb-4">
        <button
          type="button"
          onClick={() => setType("BUY")}
          className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
            isBuy
              ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
              : "text-slate-400 hover:text-white"
          }`}
        >
          BUY
        </button>
        <button
          type="button"
          onClick={() => setType("SELL")}
          className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
            !isBuy
              ? "bg-rose-500 text-white shadow-md shadow-rose-500/20"
              : "text-slate-400 hover:text-white"
          }`}
        >
          SELL
        </button>
      </div>

      {/* Quick Symbol Pills */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {POPULAR_SYMBOLS.map((sym) => (
          <button
            key={sym}
            type="button"
            onClick={() => handleSymbolSelect(sym)}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
              selectedSymbol === sym
                ? "bg-slate-700 text-white border border-slate-500"
                : "bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-slate-200"
            }`}
          >
            {sym}
          </button>
        ))}
      </div>

      <form onSubmit={placeOrder} className="space-y-3">
        <div>
          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">
            Ticker Symbol
          </label>
          <input
            className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white uppercase tracking-wide"
            value={selectedSymbol}
            onChange={(e) => handleSymbolSelect(e.target.value)}
            placeholder="e.g. AAPL"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">
              Limit Price (₹)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm font-mono-num text-white"
              placeholder="0.00"
              value={price}
              onChange={(e) => onPriceChange?.(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1">
              Quantity
            </label>
            <input
              type="number"
              step="1"
              min="1"
              className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none rounded-xl px-3.5 py-2.5 text-sm font-mono-num text-white"
              placeholder="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
        </div>

        {/* Order Summary */}
        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800/70 text-xs">
          <span className="text-slate-400">Estimated Total</span>
          <span className="font-mono-num font-semibold text-slate-100">
            ₹{estimatedTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {feedback && (
          <div
            className={`px-3.5 py-2.5 rounded-xl text-xs font-medium border ${
              feedback.kind === "success"
                ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                : "bg-rose-500/10 text-rose-300 border-rose-500/30"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={`w-full py-3 rounded-xl font-semibold text-sm transition cursor-pointer disabled:opacity-50 ${
            isBuy
              ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20"
              : "bg-rose-500 hover:bg-rose-400 text-white shadow-lg shadow-rose-500/20"
          }`}
        >
          {submitting ? "Executing..." : `${type} ${selectedSymbol || "STOCK"}`}
        </button>
      </form>
    </div>
  );
}
