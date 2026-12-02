export default function RecentTrades({ trades = [], selectedSymbol }) {
  const filteredTrades = selectedSymbol
    ? trades.filter((t) => t.symbol === selectedSymbol)
    : trades;

  return (
    <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 shadow-xl h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          Market Tape
        </h2>
        <span className="text-xs text-slate-500 font-mono-num">
          {filteredTrades.length} fills
        </span>
      </div>

      <div className="grid grid-cols-3 text-[11px] uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-800">
        <span>Symbol</span>
        <span className="text-right">Price</span>
        <span className="text-right">Qty</span>
      </div>

      {filteredTrades.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500">
          Waiting for executed trades...
        </div>
      ) : (
        <div className="mt-1 divide-y divide-slate-800/50 overflow-y-auto max-h-[540px] pr-1">
          {filteredTrades.slice(0, 35).map((trade, idx) => (
            <div
              key={trade._id || `${trade.symbol}-${idx}`}
              className="grid grid-cols-3 items-center py-2 text-xs hover:bg-slate-800/40 rounded px-1 transition"
            >
              <div>
                <span className="font-semibold text-slate-100">
                  {trade.symbol}
                </span>
                {trade.createdAt && (
                  <p className="text-[10px] text-slate-500 font-mono-num">
                    {new Date(trade.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </p>
                )}
              </div>

              <span className="text-right font-mono-num font-semibold text-emerald-400">
                ₹{Number(trade.price).toFixed(2)}
              </span>

              <span className="text-right font-mono-num text-slate-300">
                {trade.quantity}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
