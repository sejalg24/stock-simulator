export default function PortfolioCard({
  wallet,
}) {
  return (
    <div className="bg-white rounded-xl p-5 shadow">

      <h2 className="text-gray-500">
        Portfolio Balance
      </h2>

      <p className="text-3xl font-bold text-green-600 mt-3">
        ₹ {wallet?.balance?.toLocaleString()}
      </p>

    </div>
  );
}