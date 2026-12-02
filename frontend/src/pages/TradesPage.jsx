import { useEffect, useState } from "react";
import api from "../api/axios";

export default function TradesPage() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTrades = async () => {
    try {
      const res = await api.get("/trades/my-trades");
      setTrades(res.data.trades || []);
    } catch (err) {
      console.error("Failed to fetch trades", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchTrades();
  }, []);

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-8 text-slate-400 text-sm">
        Loading executed trades...
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Executed Trades
        </h1>
        <p className="text-xs text-slate-400">
          Complete settlement history of your matched buy and sell fills
        </p>
      </div>

      {trades.length === 0 ? (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-400">
          No trades executed yet.
        </div>
      ) : (
        <>
          <div className="hidden md:block bg-slate-900/90 border border-slate-800 rounded-2xl overflow-x-auto shadow-xl">
            <table className="w-full text-sm">
              <thead className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="p-4 text-left font-medium">Symbol</th>
                  <th className="p-4 text-right font-medium">Quantity</th>
                  <th className="p-4 text-right font-medium">Fill Price</th>
                  <th className="p-4 text-right font-medium">Total Value</th>
                  <th className="p-4 text-right font-medium">Executed At</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/60">
                {trades.map((trade) => (
                  <tr key={trade._id} className="hover:bg-slate-800/40 transition">
                    <td className="p-4 font-semibold text-white">
                      {trade.symbol}
                    </td>
                    <td className="p-4 text-right font-mono-num text-slate-200">
                      {trade.quantity}
                    </td>
                    <td className="p-4 text-right font-mono-num text-emerald-400 font-semibold">
                      ₹{trade.price?.toFixed(2)}
                    </td>
                    <td className="p-4 text-right font-mono-num text-slate-100 font-semibold">
                      ₹{trade.totalAmount?.toFixed(2)}
                    </td>
                    <td className="p-4 text-right text-slate-400 text-xs font-mono-num">
                      {new Date(trade.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {trades.map((trade) => (
              <div
                key={trade._id}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4"
              >
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-base font-bold text-white">
                    {trade.symbol}
                  </h2>
                  <span className="text-xs text-slate-500 font-mono-num">
                    {new Date(trade.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                  <p>
                    <span className="text-slate-500">Qty:</span>{" "}
                    <span className="font-mono-num">{trade.quantity}</span>
                  </p>
                  <p>
                    <span className="text-slate-500">Price:</span>{" "}
                    <span className="font-mono-num text-emerald-400">
                      ₹{trade.price?.toFixed(2)}
                    </span>
                  </p>
                  <p className="col-span-2">
                    <span className="text-slate-500">Total:</span>{" "}
                    <span className="font-mono-num font-semibold text-white">
                      ₹{trade.totalAmount?.toFixed(2)}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
