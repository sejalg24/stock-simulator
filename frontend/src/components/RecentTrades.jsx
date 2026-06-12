export default function RecentTrades({
  trades,
}) {
  return (
    <div className="bg-white rounded-xl p-5 shadow">

      <h2 className="font-semibold mb-4">
        Recent Trades
      </h2>

      <div className="space-y-2">

        {trades.map((trade) => (
          <div
            key={trade._id}
            className="flex justify-between border-b pb-2"
          >
            <span>
              {trade.symbol}
            </span>

            <span className="text-red-500">
              ₹{trade.price}
            </span>

            <span>
              {trade.quantity}
            </span>
          </div>
        ))}

      </div>

    </div>
  );
}