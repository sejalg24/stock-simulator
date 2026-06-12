import { useEffect, useState } from "react";
import api from "../api/axios";
import socket from "../socket";

import PortfolioCard from "../components/PortfolioCard";
import HoldingsTable from "../components/HoldingsTable";
import OrderForm from "../components/OrderForm";
import OrderBook from "../components/OrderBook";
import RecentTrades from "../components/RecentTrades";

export default function Dashboard() {
  const [wallet, setWallet] = useState(null);

  const [holdings, setHoldings] = useState([]);

  const [buyOrders, setBuyOrders] =
    useState([]);

  const [sellOrders, setSellOrders] =
    useState([]);


  const [trades, setTrades] =
    useState([]);

  useEffect(() => {
    loadDashboard();

    socket.on(
      "tradeExecuted",
      (trade) => {
        setTrades((prev) => [
          trade,
          ...prev,
        ]);
      }
    );

    socket.on(
      "orderBookUpdated",
      (book) => {
        setBuyOrders(
          book.buyOrders || []
        );

        setSellOrders(
          book.sellOrders || []
        );
      }
    );

    return () => {
      socket.off(
        "tradeExecuted"
      );

      socket.off(
        "orderBookUpdated"
      );
    };
  }, []);

  const loadDashboard =
    async () => {
      try {
        const [
          walletRes,
          holdingsRes,
        ] = await Promise.all([
          api.get(
            "/portfolio/wallet"
          ),

          api.get(
            "/portfolio/holdings"
          ),
        ]);

        setWallet(
          walletRes.data
        );

        setHoldings(
          holdingsRes.data
        );

        await fetchOrderBook();
        await fetchTrades();
      } catch (err) {
        console.log(err);
      }
    };

  const fetchOrderBook =
    async () => {
      try {
        const res =
          await api.get(
            "/orders/book"
          );

        setBuyOrders(
          res.data.buyOrders ||
            []
        );

        setSellOrders(
          res.data.sellOrders ||
            []
        );
      } catch (err) {
        console.log(err);
      }
    };

  const fetchTrades =
    async () => {
      try {
        const res =
          await api.get(
            "/trades"
          );

        setTrades(
          res.data.trades ||
            []
        );
      } catch (err) {
        console.log(err);
      }
    };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* PAGE TITLE */}

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">
          Dashboard
        </h1>

        <p className="text-slate-500">
          Monitor portfolio,
          orders and trades
        </p>
      </div>

      {/* MAIN GRID */}

      <div className="grid grid-cols-12 gap-6">
        {/* LEFT SIDEBAR */}

        <div className="col-span-12 lg:col-span-3 space-y-6">
          <PortfolioCard
            wallet={wallet}
          />

          <HoldingsTable
            holdings={holdings}
          />
        </div>

        {/* CENTER */}

        <div className="col-span-12 lg:col-span-6 space-y-6">
          <OrderForm
  refreshOrderBook={fetchOrderBook}
/>

          <OrderBook
            buyOrders={buyOrders}
            sellOrders={sellOrders}
          />
        </div>

        {/* RIGHT */}

        <div className="col-span-12 lg:col-span-3">
          <RecentTrades
            trades={trades}
          />
        </div>
      </div>
    </div>
  );
}