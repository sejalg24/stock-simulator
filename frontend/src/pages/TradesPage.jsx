import { useEffect, useState } from "react";
import api from "../api/axios";

export default function TradesPage() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrades();
  }, []);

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

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6 md:p-8">
        <div className="bg-white rounded-xl shadow p-6">
          Loading trades...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">
        My Trades
      </h1>

      {trades.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-6">
          No trades executed yet.
        </div>
      ) : (
        <>
          {/* ================= TABLE (DESKTOP) ================= */}
          <div className="hidden md:block bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-4 text-left">Symbol</th>
                  <th className="p-4 text-left">Quantity</th>
                  <th className="p-4 text-left">Price</th>
                  <th className="p-4 text-left">Total Amount</th>
                  <th className="p-4 text-left">Executed At</th>
                </tr>
              </thead>

              <tbody>
                {trades.map((trade) => (
                  <tr key={trade._id} className="border-t hover:bg-slate-50">
                    <td className="p-4 font-medium">
                      {trade.symbol}
                    </td>

                    <td className="p-4">
                      {trade.quantity}
                    </td>

                    <td className="p-4">
                      ₹{trade.price?.toFixed(2)}
                    </td>

                    <td className="p-4 font-medium">
                      ₹{trade.totalAmount?.toFixed(2)}
                    </td>

                    <td className="p-4 text-slate-500">
                      {new Date(trade.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ================= CARDS (MOBILE) ================= */}
          <div className="md:hidden space-y-4">
            {trades.map((trade) => (
              <div
                key={trade._id}
                className="bg-white rounded-xl shadow p-4"
              >
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-lg font-bold">
                    {trade.symbol}
                  </h2>

                  <span className="text-xs text-slate-500">
                    {new Date(trade.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p>
                    <span className="text-slate-500">Qty:</span>{" "}
                    {trade.quantity}
                  </p>

                  <p>
                    <span className="text-slate-500">Price:</span>{" "}
                    ₹{trade.price?.toFixed(2)}
                  </p>

                  <p className="col-span-2">
                    <span className="text-slate-500">
                      Total:
                    </span>{" "}
                    <span className="font-semibold">
                      ₹{trade.totalAmount?.toFixed(2)}
                    </span>
                  </p>

                  <p className="col-span-2 text-slate-500 text-xs">
                    {new Date(trade.createdAt).toLocaleString()}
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