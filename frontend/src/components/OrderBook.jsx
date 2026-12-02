export default function OrderBook({
  buyOrders = [],
  sellOrders = [],
  selectedSymbol,
  onSelectPrice,
}) {
  const filteredBuys = selectedSymbol
    ? buyOrders.filter((o) => o.symbol === selectedSymbol)
    : buyOrders;
  const filteredSells = selectedSymbol
    ? sellOrders.filter((o) => o.symbol === selectedSymbol)
    : sellOrders;

  const maxQty = Math.max(
    1,
    ...filteredBuys.map((o) => o.remainingQty || 0),
    ...filteredSells.map((o) => o.remainingQty || 0)
  );

  const bestBid = filteredBuys[0]?.price;
  const bestAsk = filteredSells[0]?.price;
  const spread =
    bestBid !== undefined && bestAsk !== undefined
      ? (bestAsk - bestBid).toFixed(2)
      : null;

  return (
    <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            Live Order Book
          </h2>
          {selectedSymbol && (
            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-800 text-slate-200 border border-slate-700">
              {selectedSymbol}
            </span>
          )}
        </div>
        {spread !== null && (
          <span className="text-xs text-slate-400 font-mono-num">
            Spread: <span className="text-slate-200 font-semibold">₹{spread}</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Bids */}
        <div>
          <div className="flex justify-between text-[11px] uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-800">
            <span>Bid Price</span>
            <span>Qty</span>
          </div>

          {filteredBuys.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              No active bids
            </div>
          ) : (
            <div className="mt-1 space-y-1 max-h-72 overflow-y-auto pr-1">
              {filteredBuys.slice(0, 15).map((o) => {
                const depthPct = Math.min(100, ((o.remainingQty || 0) / maxQty) * 100);
                return (
                  <button
                    key={o._id}
                    type="button"
                    onClick={() => onSelectPrice?.(o.price)}
                    className="w-full relative flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-800/70 transition overflow-hidden cursor-pointer"
                  >
                    <div
                      className="absolute inset-y-0 right-0 bg-emerald-500/12 pointer-events-none transition-all"
                      style={{ width: `${depthPct}%` }}
                    />
                    <span className="relative font-mono-num font-semibold text-emerald-400">
                      ₹{Number(o.price).toFixed(2)}
                    </span>
                    <span className="relative text-[10px] text-slate-500 font-medium">
                      {!selectedSymbol ? o.symbol : ""}
                    </span>
                    <span className="relative font-mono-num text-slate-200">
                      {o.remainingQty}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Asks */}
        <div>
          <div className="flex justify-between text-[11px] uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-800">
            <span>Ask Price</span>
            <span>Qty</span>
          </div>

          {filteredSells.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              No active asks
            </div>
          ) : (
            <div className="mt-1 space-y-1 max-h-72 overflow-y-auto pr-1">
              {filteredSells.slice(0, 15).map((o) => {
                const depthPct = Math.min(100, ((o.remainingQty || 0) / maxQty) * 100);
                return (
                  <button
                    key={o._id}
                    type="button"
                    onClick={() => onSelectPrice?.(o.price)}
                    className="w-full relative flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-800/70 transition overflow-hidden cursor-pointer"
                  >
                    <div
                      className="absolute inset-y-0 right-0 bg-rose-500/12 pointer-events-none transition-all"
                      style={{ width: `${depthPct}%` }}
                    />
                    <span className="relative font-mono-num font-semibold text-rose-400">
                      ₹{Number(o.price).toFixed(2)}
                    </span>
                    <span className="relative text-[10px] text-slate-500 font-medium">
                      {!selectedSymbol ? o.symbol : ""}
                    </span>
                    <span className="relative font-mono-num text-slate-200">
                      {o.remainingQty}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
