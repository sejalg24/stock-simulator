// src/pages/TradesPage.jsx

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
      <div className="max-w-7xl mx-auto p-8">
        <div className="bg-white rounded-xl shadow p-6">
          Loading trades...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">
        My Trades
      </h1>

      {trades.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-6">
          No trades executed yet.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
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
                <tr
                  key={trade._id}
                  className="border-t hover:bg-slate-50"
                >
                  <td className="p-4 font-medium">
                    {trade.symbol}
                  </td>

                  <td className="p-4">
                    {trade.quantity}
                  </td>

                  <td className="p-4">
                    ₹{trade.price.toFixed(2)}
                  </td>

                  <td className="p-4 font-medium">
                    ₹{trade.totalAmount.toFixed(2)}
                  </td>

                  <td className="p-4 text-slate-500">
                    {new Date(
                      trade.createdAt
                    ).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}