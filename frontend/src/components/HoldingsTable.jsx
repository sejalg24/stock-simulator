export default function HoldingsTable({
  holdings,
}) {
  return (
    <div className="bg-white rounded-xl p-5 shadow">

      <h2 className="font-semibold mb-4">
        Holdings
      </h2>

      <table className="w-full text-sm">

        <thead>
          <tr className="border-b">
            <th>Stock</th>
            <th>Qty</th>
            <th>Avg</th>
          </tr>
        </thead>

        <tbody>

          {holdings.map((h) => (
            <tr key={h._id}>

              <td>{h.symbol}</td>

              <td>{h.quantity}</td>

              <td>
                ₹{h.avgPrice}
              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}