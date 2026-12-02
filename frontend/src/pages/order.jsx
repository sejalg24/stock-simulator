import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const STATUS_FILTERS = ["ALL", "OPEN", "PARTIALLY_FILLED", "FILLED", "CANCELLED"];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchOrders = async () => {
    try {
      const res = await api.get("/orders");
      setOrders(res.data.orders || []);
    } catch (err) {
      console.error("Failed to fetch orders", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    try {
      setCancellingId(orderId);
      await api.patch(`/orders/cancel/${orderId}`);

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? { ...order, status: "CANCELLED", remainingQty: 0 }
            : order
        )
      );
    } catch (err) {
      console.error("Failed to cancel order", err);
    } finally {
      setCancellingId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    if (statusFilter === "ALL") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const getStatusClass = (status) => {
    switch (status) {
      case "FILLED":
        return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
      case "PARTIALLY_FILLED":
        return "bg-amber-500/15 text-amber-400 border-amber-500/30";
      case "CANCELLED":
        return "bg-rose-500/15 text-rose-400 border-rose-500/30";
      default:
        return "bg-cyan-500/15 text-cyan-400 border-cyan-500/30";
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-8 text-slate-400 text-sm">
        Loading orders...
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Order Blotter
          </h1>
          <p className="text-xs text-slate-400">
            Track open limit orders, partial fills, and execution history
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                statusFilter === s
                  ? "bg-emerald-500 text-slate-950"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
              }`}
            >
              {s.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-400">
          No orders match the selected filter.
        </div>
      ) : (
        <>
          <div className="hidden md:block bg-slate-900/90 border border-slate-800 rounded-2xl overflow-x-auto shadow-xl">
            <table className="w-full text-sm">
              <thead className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="p-4 text-left font-medium">Symbol</th>
                  <th className="p-4 text-left font-medium">Side</th>
                  <th className="p-4 text-right font-medium">Price</th>
                  <th className="p-4 text-right font-medium">Qty</th>
                  <th className="p-4 text-right font-medium">Remaining</th>
                  <th className="p-4 text-left font-medium">Status</th>
                  <th className="p-4 text-left font-medium">Created</th>
                  <th className="p-4 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/60">
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-800/40 transition">
                    <td className="p-4 font-semibold text-white">
                      {order.symbol}
                    </td>
                    <td className="p-4">
                      <span
                        className={`font-semibold text-xs px-2 py-0.5 rounded ${
                          order.type === "BUY"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-rose-500/15 text-rose-400"
                        }`}
                      >
                        {order.type}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono-num text-slate-200">
                      ₹{Number(order.price).toFixed(2)}
                    </td>
                    <td className="p-4 text-right font-mono-num text-slate-200">
                      {order.quantity}
                    </td>
                    <td className="p-4 text-right font-mono-num text-slate-400">
                      {order.remainingQty}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getStatusClass(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 text-xs font-mono-num">
                      {new Date(order.createdAt).toLocaleString()}
                    </td>
                    <td className="p-4 text-right">
                      {(order.status === "OPEN" ||
                        order.status === "PARTIALLY_FILLED") && (
                        <button
                          disabled={cancellingId === order._id}
                          onClick={() => handleCancelOrder(order._id)}
                          className="bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/30 disabled:opacity-50 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
                        >
                          {cancellingId === order._id ? "Cancelling..." : "Cancel"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {filteredOrders.map((order) => (
              <div
                key={order._id}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4"
              >
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-white">
                      {order.symbol}
                    </h2>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        order.type === "BUY"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-rose-500/15 text-rose-400"
                      }`}
                    >
                      {order.type}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                  <p>
                    <span className="text-slate-500">Price:</span>{" "}
                    <span className="font-mono-num">₹{order.price}</span>
                  </p>
                  <p>
                    <span className="text-slate-500">Qty:</span>{" "}
                    <span className="font-mono-num">{order.quantity}</span>
                  </p>
                  <p>
                    <span className="text-slate-500">Remaining:</span>{" "}
                    <span className="font-mono-num">{order.remainingQty}</span>
                  </p>
                  <p className="text-slate-500 font-mono-num">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {(order.status === "OPEN" ||
                  order.status === "PARTIALLY_FILLED") && (
                  <button
                    disabled={cancellingId === order._id}
                    onClick={() => handleCancelOrder(order._id)}
                    className="mt-3 w-full bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/30 py-2 rounded-xl text-xs font-semibold transition"
                  >
                    {cancellingId === order._id ? "Cancelling..." : "Cancel Order"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
