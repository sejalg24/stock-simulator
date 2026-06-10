import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Dashboard() {
  const [wallet, setWallet] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [orders, setOrders] = useState([]);

  const [symbol, setSymbol] = useState("AAPL");
  const [type, setType] = useState("BUY");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");

  useEffect(() => {
    fetchData();
    fetchOrders();
  }, []);

  const fetchData = async () => {
    try {
      const [walletRes, holdingsRes] = await Promise.all([
        api.get("/portfolio/wallet"),
        api.get("/portfolio/holdings"),
      ]);

      setWallet(walletRes.data);
      setHoldings(holdingsRes.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await api.get("/orders/book");
      setOrders(res.data.orders);
    } catch (err) {
      console.log(err);
    }
  };

  const placeOrder = async () => {
    try {
      await api.post("/orders/place", {
        symbol,
        type,
        price: Number(price),
        quantity: Number(quantity),
      });

      setPrice("");
      setQuantity("");
      fetchOrders();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6 space-y-6">

      {/* HEADER */}
      <h1 className="text-3xl font-bold">Trading Dashboard</h1>

      {/* WALLET */}
      <div className="bg-gray-900 p-5 rounded-xl shadow">
        <h2 className="text-gray-400">Available Balance</h2>
        <p className="text-2xl font-semibold text-green-400">
          ₹ {wallet?.balance?.toLocaleString()}
        </p>
      </div>

      {/* PLACE ORDER */}
      <div className="bg-gray-900 p-5 rounded-xl space-y-3">
        <h2 className="text-xl font-semibold">Place Order</h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <input
            className="p-2 rounded bg-gray-800 outline-none"
            placeholder="Symbol"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
          />

          <select
            className="p-2 rounded bg-gray-800"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="BUY">BUY</option>
            <option value="SELL">SELL</option>
          </select>

          <input
            className="p-2 rounded bg-gray-800"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />

          <input
            className="p-2 rounded bg-gray-800"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </div>

        <button
          onClick={placeOrder}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded font-semibold"
        >
          Place Order
        </button>
      </div>

      {/* HOLDINGS */}
      <div className="bg-gray-900 p-5 rounded-xl">
        <h2 className="text-xl font-semibold mb-3">My Holdings</h2>

        <table className="w-full text-left">
          <thead className="text-gray-400 border-b border-gray-700">
            <tr>
              <th>Stock</th>
              <th>Qty</th>
              <th>Avg Price</th>
            </tr>
          </thead>

          <tbody>
            {holdings.map((h) => (
              <tr key={h._id} className="border-b border-gray-800">
                <td>{h.symbol}</td>
                <td>{h.quantity}</td>
                <td>₹ {h.avgPrice}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ORDER BOOK */}
      <div className="bg-gray-900 p-5 rounded-xl">
        <h2 className="text-xl font-semibold mb-3">Live Order Book</h2>

        <table className="w-full text-left">
          <thead className="text-gray-400 border-b border-gray-700">
            <tr>
              <th>Symbol</th>
              <th>Type</th>
              <th>Price</th>
              <th>Qty</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((o) => (
              <tr key={o._id} className="border-b border-gray-800">
                <td>{o.symbol}</td>
                <td className={o.type === "BUY" ? "text-green-400" : "text-red-400"}>
                  {o.type}
                </td>
                <td>₹ {o.price}</td>
                <td>{o.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}