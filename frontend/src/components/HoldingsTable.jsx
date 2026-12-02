export default function HoldingsTable({ holdings = [], selectedSymbol, onSelectSymbol }) {
  return (
    <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          Holdings
        </h2>
        <span className="text-xs text-slate-500 font-mono-num">
          {holdings.length} {holdings.length === 1 ? "asset" : "assets"}
        </span>
      </div>

      {holdings.length === 0 ? (
        <div className="py-8 text-center text-sm text-slate-500 border border-dashed border-slate-800 rounded-xl">
          No open positions yet
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="pb-2.5 text-left font-medium">Stock</th>
                <th className="pb-2.5 text-right font-medium">Qty</th>
                <th className="pb-2.5 text-right font-medium">Avg</th>
                <th className="pb-2.5 text-right font-medium">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {holdings.map((h) => {
                const isSelected = selectedSymbol === h.symbol;
                const value = (h.quantity || 0) * (h.avgPrice || 0);
                return (
                  <tr
                    key={h._id}
                    onClick={() => onSelectSymbol?.(h.symbol)}
                    className={`transition cursor-pointer ${
                      isSelected
                        ? "bg-emerald-500/10"
                        : "hover:bg-slate-800/50"
                    }`}
                  >
                    <td className="py-2.5 font-semibold text-white">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? "bg-emerald-400" : "bg-slate-600"
                          }`}
                        />
                        {h.symbol}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono-num text-slate-200">
                      {h.quantity}
                    </td>
                    <td className="py-2.5 text-right font-mono-num text-slate-400">
                      ₹{Number(h.avgPrice || 0).toFixed(2)}
                    </td>
                    <td className="py-2.5 text-right font-mono-num text-slate-200 font-medium">
                      ₹{value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
