import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

export default function ProfilePage() {
  const [wallet, setWallet] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProfileData();
  }, []);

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

      const walletRes = results[0];
      const holdingsRes = results[1];
      const ordersRes = results[2];
      const tradesRes = results[3];

      if (walletRes.status === "fulfilled") {
        setWallet(walletRes.value.data);
      }

      if (holdingsRes.status === "fulfilled") {
        setHoldings(holdingsRes.value.data || []);
      }

      if (ordersRes.status === "fulfilled") {
        setOrders(ordersRes.value.data.orders || []);
      }

      if (tradesRes.status === "fulfilled") {
        setTrades(tradesRes.value.data.trades || []);
      }

      if (results.every(r => r.status === "rejected")) {
        setError("Failed to load profile data");
      }
    } catch (err) {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Optimized calculations
  const holdingsValue = useMemo(() => {
    return holdings.reduce(
      (sum, h) => sum + (h.quantity || 0) * (h.avgPrice || 0),
      0
    );
  }, [holdings]);

  const portfolioValue = useMemo(() => {
    return (wallet?.balance || 0) + holdingsValue;
  }, [wallet, holdingsValue]);

  const openOrdersCount = useMemo(() => {
    return orders.filter(
      (o) =>
        o.status === "OPEN" ||
        o.status === "PARTIALLY_FILLED"
    ).length;
  }, [orders]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-8">
        Loading profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-8 text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">
        Profile
      </h1>

      {/* Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

        <Card title="Wallet Balance">
          ₹{(wallet?.balance || 0).toLocaleString()}
        </Card>

        <Card title="Holdings Value">
          ₹{holdingsValue.toLocaleString()}
        </Card>

        <Card title="Portfolio Value" highlight>
          ₹{portfolioValue.toLocaleString()}
        </Card>

        <Card title="Stocks Owned">
          {holdings.length}
        </Card>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

        <Card title="Total Orders">
          {orders.length}
        </Card>

        <Card title="Executed Trades">
          {trades.length}
        </Card>

        <Card title="Open Orders">
          {openOrdersCount}
        </Card>
      </div>

      {/* Holdings Table */}
      <div className="bg-white rounded-xl shadow">
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold">
            Current Holdings
          </h2>
        </div>

        {holdings.length === 0 ? (
          <div className="p-6 text-slate-500">
            No holdings found.
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-4 text-left">Symbol</th>
                <th className="p-4 text-left">Quantity</th>
                <th className="p-4 text-left">Avg Price</th>
                <th className="p-4 text-left">Value</th>
              </tr>
            </thead>

            <tbody>
              {holdings.map((h) => (
                <tr key={h._id} className="border-t">
                  <td className="p-4 font-medium">
                    {h.symbol}
                  </td>
                  <td className="p-4">
                    {h.quantity}
                  </td>
                  <td className="p-4">
                    ₹{h.avgPrice}
                  </td>
                  <td className="p-4 font-semibold">
                    ₹{(h.quantity * h.avgPrice).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* Reusable Card */
function Card({ title, children, highlight }) {
  return (
    <div className={`bg-white rounded-xl shadow p-6 ${highlight ? "border-2 border-green-500" : ""}`}>
      <p className="text-slate-500 text-sm">{title}</p>
      <h2 className="text-3xl font-bold mt-2">
        {children}
      </h2>
    </div>
  );
}