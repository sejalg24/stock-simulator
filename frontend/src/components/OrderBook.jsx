export default function OrderBook({
  buyOrders,
  sellOrders,
}) {
  return (
    <div className="bg-white rounded-xl p-5 shadow">

      <h2 className="font-semibold mb-4">
        Live Order Book
      </h2>

      <div className="grid grid-cols-2 gap-6">

        <div>

          <h3 className="text-green-600 font-semibold mb-2">
            Buy Orders
          </h3>

          {buyOrders.map((o) => (
            <div
              key={o._id}
              className="flex justify-between py-1"
            >
                <span>
                    {o.symbol}
                </span>
              <span>
                ₹{o.price}
              </span>

              <span>
                {o.remainingQty}
              </span>
            </div>
          ))}

        </div>

        <div>

          <h3 className="text-red-600 font-semibold mb-2">
            Sell Orders
          </h3>

          {sellOrders.map((o) => (
            <div
              key={o._id}
              className="flex justify-between py-1"
            >
              <span>
                {o.symbol}
                </span>  
              <span>
                ₹{o.price}
              </span>

              <span>
                {o.remainingQty}
              </span>
            </div>
          ))}

        </div>

      </div>

    </div>
  );
}