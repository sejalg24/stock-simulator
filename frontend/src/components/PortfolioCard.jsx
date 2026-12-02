export default function PortfolioCard({ wallet, holdings = [] }) {
  const cashBalance = wallet?.balance ?? 0;
  const holdingsValue = holdings.reduce(
    (sum, h) => sum + (h.quantity || 0) * (h.avgPrice || 0),
    0
  );
  const totalValue = cashBalance + holdingsValue;

  return (
    <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-5 shadow-xl relative overflow-hidden">
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
          Net Account Value
        </span>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
          VIRTUAL
        </span>
      </div>

      <p className="text-3xl font-bold text-white font-mono-num tracking-tight mt-1">
        ₹{totalValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
      </p>

      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-800/80">
        <div>
          <p className="text-[11px] text-slate-400 uppercase tracking-wider">
            Buying Power
          </p>
          <p className="text-sm font-semibold text-emerald-400 font-mono-num mt-0.5">
            ₹{cashBalance.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-400 uppercase tracking-wider">
            Holdings Value
          </p>
          <p className="text-sm font-semibold text-slate-200 font-mono-num mt-0.5">
            ₹{holdingsValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>
    </div>
  );
}
