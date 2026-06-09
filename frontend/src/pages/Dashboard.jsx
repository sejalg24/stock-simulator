import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Dashboard() {
  const [wallet, setWallet] = useState(null);
  const [holdings, setHoldings] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [walletRes, holdingsRes] =
        await Promise.all([
          api.get("/portfolio/wallet"),
          api.get("/portfolio/holdings"),
        ]);

      setWallet(walletRes.data);
      setHoldings(holdingsRes.data);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="dashboard">

      <h1>Dashboard</h1>

      <div className="balance-card">
        <h2>Available Balance</h2>
        <p>
          ₹ {wallet?.balance?.toLocaleString()}
        </p>
      </div>

      <div className="holdings-card">
        <h2>My Holdings</h2>

        <table>
          <thead>
            <tr>
              <th>Stock</th>
              <th>Qty</th>
              <th>Avg Price</th>
            </tr>
          </thead>

          <tbody>
            {holdings.map((holding) => (
              <tr key={holding._id}>
                <td>{holding.symbol}</td>
                <td>{holding.quantity}</td>
                <td>₹ {holding.avgPrice}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}