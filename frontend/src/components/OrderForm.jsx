import { useState } from "react";
import api from "../api/axios";

export default function OrderForm({
  refreshOrderBook,
}) {
  const [symbol, setSymbol] =
    useState("AAPL");

  const [type, setType] =
    useState("BUY");

  const [price, setPrice] =
    useState("");

  const [quantity, setQuantity] =
    useState("");

  const placeOrder = async () => {
    try {
       console.log("Before API");
    const res = await api.post("/orders/place", {
  symbol,
  type,
  price: Number(price),
  quantity: Number(quantity),
});

     console.log("After API", res.data);
      setPrice("");
      setQuantity("");

      refreshOrderBook();

    } catch (err) {
  alert(
    err.response?.data?.message ||
    "Failed to place order"
  );
}
  };

  return (
    <div className="bg-white rounded-xl p-5 shadow">

      <h2 className="font-semibold mb-4">
        Place Order
      </h2>

      <div className="flex mb-4">

        <button
          onClick={() => setType("BUY")}
          className={`flex-1 py-2 ${
            type === "BUY"
              ? "bg-green-600 text-white"
              : "bg-gray-100"
          }`}
        >
          BUY
        </button>

        <button
          onClick={() => setType("SELL")}
          className={`flex-1 py-2 ${
            type === "SELL"
              ? "bg-red-600 text-white"
              : "bg-gray-100"
          }`}
        >
          SELL
        </button>

      </div>

      <div className="space-y-3">

        <input
          className="w-full border p-2 rounded"
          value={symbol}
          onChange={(e) =>
            setSymbol(e.target.value)
          }
        />

        <input
          className="w-full border p-2 rounded"
          placeholder="Quantity"
          value={quantity}
          onChange={(e) =>
            setQuantity(e.target.value)
          }
        />

        <input
          className="w-full border p-2 rounded"
          placeholder="Price"
          value={price}
          onChange={(e) =>
            setPrice(e.target.value)
          }
        />

        <button
          onClick={placeOrder}
          className="w-full bg-green-600 text-white py-3 rounded"
        >
          Place Order
        </button>

      </div>
    </div>
  );
}