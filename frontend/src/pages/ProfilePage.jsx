import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

export default function ProfilePage() {
  const [wallet, setWallet] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      setError("");

      const results = await Promise.allSettled([
        api.get("/portfolio/wallet"),
        api.get("/portfolio/holdings"),
        api.get("/orders"),
        api.get("/trades/my-trades"),
      ]);

      if (results[0].status === "fulfilled") setWallet(results[0].value.data);
      if (results[1].status === "fulfilled") setHoldings(results[1].value.data || []);
      if (results[2].status === "fulfilled") setOrders(results[2].value.data.orders || []);
      if (results[3].status === "fulfilled") setTrades(results[3].value.data.trades || []);

      if (results.every((r) => r.status === "rejected")) {
        setError("Failed to load profile data");
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchProfileData();
  }, []);

  const holdingsValue = useMemo(
    () =>
      holdings.reduce(
        (sum, h) => sum + (h.quantity || 0) * (h.avgPrice || 0),
        0
      ),
    [holdings]
  );

  const portfolioValue = useMemo(
    () => (wallet?.balance || 0) + holdingsValue,
    [wallet, holdingsValue]
  );

  const openOrdersCount = useMemo(
    () =>
      orders.filter(
        (o) => o.status === "OPEN" || o.status === "PARTIALLY_FILLED"
      ).length,
    [orders]
  );

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-8 text-slate-400 text-sm">
        Loading portfolio...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-8 text-rose-400 text-sm">
        {error}
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Portfolio Overview
        </h1>
        <p className="text-xs text-slate-400">
          Account valuation, equity allocation, and trading activity summary
        </p>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Wallet Balance">
          ₹{(wallet?.balance || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
        </StatCard>
        <StatCard title="Holdings Value">
          ₹{holdingsValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
        </StatCard>
        <StatCard title="Total Portfolio Value" highlight>
          ₹{portfolioValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
        </StatCard>
        <StatCard title="Assets Held">{holdings.length}</StatCard>
      </div>

      {/* Activity Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Total Orders">{orders.length}</StatCard>
        <StatCard title="Executed Trades">{trades.length}</StatCard>
        <StatCard title="Active Open Orders">{openOrdersCount}</StatCard>
      </div>

      {/* Holdings Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            Current Holdings
          </h2>
          <span className="text-xs text-slate-500 font-mono-num">
            {holdings.length} positions
          </span>
        </div>

        {holdings.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No holdings found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="p-4 text-left font-medium">Symbol</th>
                  <th className="p-4 text-right font-medium">Quantity</th>
                  <th className="p-4 text-right font-medium">Avg Cost</th>
                  <th className="p-4 text-right font-medium">Position Value</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/60">
                {holdings.map((h) => (
                  <tr key={h._id} className="hover:bg-slate-800/40 transition">
                    <td className="p-4 font-semibold text-white">{h.symbol}</td>
                    <td className="p-4 text-right font-mono-num text-slate-200">
                      {h.quantity}
                    </td>
                    <td className="p-4 text-right font-mono-num text-slate-400">
                      ₹{Number(h.avgPrice).toFixed(2)}
                    </td>
                    <td className="p-4 text-right font-mono-num font-semibold text-emerald-400">
                      ₹{(h.quantity * h.avgPrice).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, children, highlight }) {
  return (
    <div
      className={`bg-slate-900/90 rounded-2xl p-5 shadow-xl border ${
        highlight
          ? "border-emerald-500/40 bg-gradient-to-br from-slate-900 to-emerald-950/20"
          : "border-slate-800/80"
      }`}
    >
      <p className="text-xs uppercase tracking-wider text-slate-400">{title}</p>
      <h2
        className={`text-2xl font-bold font-mono-num mt-2 ${
          highlight ? "text-emerald-400" : "text-white"
        }`}
      >
        {children}
      </h2>
    </div>
  );
}
