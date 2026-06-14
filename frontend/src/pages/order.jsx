import { useEffect, useState } from "react";
import api from "../api/axios";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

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

  const handleCancelOrder = async (orderId) => {
    try {
      setCancellingId(orderId);

      await api.patch(`/orders/cancel/${orderId}`);

      // Instant UI update
      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? {
                ...order,
                status: "CANCELLED",
                remainingQty: 0,
              }
            : order
        )
      );
    } catch (err) {
      console.error("Failed to cancel order", err);
      alert(
        err?.response?.data?.message ||
          "Failed to cancel order"
      );
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "FILLED":
        return "bg-green-100 text-green-700";

      case "PARTIALLY_FILLED":
        return "bg-yellow-100 text-yellow-700";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6 md:p-8">
        Loading orders...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">
        My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-6">
          No orders placed yet.
        </div>
      ) : (
        <>
          {/* ================= DESKTOP TABLE ================= */}
          <div className="hidden md:block bg-white rounded-xl shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-4 text-left">
                    Symbol
                  </th>
                  <th className="p-4 text-left">
                    Type
                  </th>
                  <th className="p-4 text-left">
                    Price
                  </th>
                  <th className="p-4 text-left">
                    Quantity
                  </th>
                  <th className="p-4 text-left">
                    Remaining
                  </th>
                  <th className="p-4 text-left">
                    Status
                  </th>
                  <th className="p-4 text-left">
                    Created
                  </th>
                  <th className="p-4 text-left">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-t hover:bg-slate-50"
                  >
                    <td className="p-4 font-medium">
                      {order.symbol}
                    </td>

                    <td
                      className={`p-4 font-semibold ${
                        order.type === "BUY"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {order.type}
                    </td>

                    <td className="p-4">
                      ₹{order.price}
                    </td>

                    <td className="p-4">
                      {order.quantity}
                    </td>

                    <td className="p-4">
                      {order.remainingQty}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusClass(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td className="p-4 text-slate-500">
                      {new Date(
                        order.createdAt
                      ).toLocaleString()}
                    </td>

                    <td className="p-4">
                      {(order.status ===
                        "OPEN" ||
                        order.status ===
                          "PARTIALLY_FILLED") && (
                        <button
                          disabled={
                            cancellingId ===
                            order._id
                          }
                          onClick={() =>
                            handleCancelOrder(
                              order._id
                            )
                          }
                          className="bg-red-500 hover:bg-red-600 disabled:bg-slate-400 text-white px-3 py-1 rounded text-sm"
                        >
                          {cancellingId ===
                          order._id
                            ? "Cancelling..."
                            : "Cancel"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ================= MOBILE CARDS ================= */}
          <div className="md:hidden space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-xl shadow p-4"
              >
                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-lg font-bold">
                    {order.symbol}
                  </h2>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p>
                    <span className="text-slate-500">
                      Type:
                    </span>{" "}
                    <span
                      className={
                        order.type === "BUY"
                          ? "text-green-600 font-semibold"
                          : "text-red-600 font-semibold"
                      }
                    >
                      {order.type}
                    </span>
                  </p>

                  <p>
                    <span className="text-slate-500">
                      Price:
                    </span>{" "}
                    ₹{order.price}
                  </p>

                  <p>
                    <span className="text-slate-500">
                      Qty:
                    </span>{" "}
                    {order.quantity}
                  </p>

                  <p>
                    <span className="text-slate-500">
                      Remaining:
                    </span>{" "}
                    {order.remainingQty}
                  </p>

                  <p className="col-span-2 text-slate-500 text-xs">
                    {new Date(
                      order.createdAt
                    ).toLocaleString()}
                  </p>
                </div>

                {(order.status ===
                  "OPEN" ||
                  order.status ===
                    "PARTIALLY_FILLED") && (
                  <button
                    disabled={
                      cancellingId ===
                      order._id
                    }
                    onClick={() =>
                      handleCancelOrder(
                        order._id
                      )
                    }
                    className="mt-4 w-full bg-red-500 hover:bg-red-600 disabled:bg-slate-400 text-white py-2 rounded"
                  >
                    {cancellingId ===
                    order._id
                      ? "Cancelling..."
                      : "Cancel Order"}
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