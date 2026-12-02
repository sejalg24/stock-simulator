import { useEffect, useState, useCallback } from "react";
import api from "../api/axios";
import socket from "../socket";

import PortfolioCard from "../components/PortfolioCard";
import HoldingsTable from "../components/HoldingsTable";
import OrderForm from "../components/OrderForm";
import OrderBook from "../components/OrderBook";
import RecentTrades from "../components/RecentTrades";

const WATCHLIST = ["ALL", "AAPL", "TSLA", "GOOGL", "MSFT", "NVDA", "AMZN"];

export default function Dashboard() {
  const [wallet, setWallet] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [buyOrders, setBuyOrders] = useState([]);
  const [sellOrders, setSellOrders] = useState([]);
  const [trades, setTrades] = useState([]);

  const [activeFilter, setActiveFilter] = useState("ALL");
  const [orderSymbol, setOrderSymbol] = useState("AAPL");
  const [orderPrice, setOrderPrice] = useState("");

  const fetchOrderBook = useCallback(async () => {
    try {
      const res = await api.get("/orders/book");
      setBuyOrders(res.data.buyOrders || []);
      setSellOrders(res.data.sellOrders || []);
    } catch (err) {
      console.error("OrderBook error:", err);
    }
  }, []);

  const fetchTrades = useCallback(async () => {
    try {
      const res = await api.get("/trades");
      setTrades(res.data.trades || []);
    } catch (err) {
      console.error("Trades error:", err);
    }
  }, []);

  const fetchPortfolio = useCallback(async () => {
    try {
      const [walletRes, holdingsRes] = await Promise.all([
        api.get("/portfolio/wallet"),
        api.get("/portfolio/holdings"),
      ]);
      setWallet(walletRes.data);
      setHoldings(holdingsRes.data || []);
    } catch (err) {
      console.error("Portfolio error:", err);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      if (!active) return;
      await Promise.all([fetchPortfolio(), fetchOrderBook(), fetchTrades()]);
    };
    void init();

    const handleTrade = (trade) => {
      setTrades((prev) => [trade, ...prev.slice(0, 99)]);
      fetchPortfolio();
    };

    const handleOrderBook = () => {
      fetchOrderBook();
    };

    socket.on("tradeExecuted", handleTrade);
    socket.on("orderBookUpdated", handleOrderBook);

    return () => {
      active = false;
      socket.off("tradeExecuted", handleTrade);
      socket.off("orderBookUpdated", handleOrderBook);
    };
  }, [fetchPortfolio, fetchOrderBook, fetchTrades]);

  const handleSelectTicker = (sym) => {
    setActiveFilter(sym);
    if (sym !== "ALL") {
      setOrderSymbol(sym);
    }
  };

  const selectedFilterSymbol = activeFilter === "ALL" ? null : activeFilter;

  const latestTrade = trades.find((t) =>
    selectedFilterSymbol ? t.symbol === selectedFilterSymbol : true
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
      {/* Top Terminal Header & Ticker Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-slate-900/70 border border-slate-800/80 rounded-2xl p-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Trading Terminal
          </h1>
          <p className="text-xs text-slate-400">
            Price-Time Priority Matching Engine • Real-Time WebSocket Feed
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {WATCHLIST.map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => handleSelectTicker(sym)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeFilter === sym
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                  : "bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700"
              }`}
            >
              {sym}
            </button>
          ))}
        </div>

        {latestTrade && (
          <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs">
            <span className="text-slate-400">Last Print</span>
            <span className="font-semibold text-white">{latestTrade.symbol}</span>
            <span className="font-mono-num font-bold text-emerald-400">
              ₹{Number(latestTrade.price).toFixed(2)}
            </span>
          </div>
        )}
      </div>

      {/* Main 12-Column Trading Grid */}
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-3 space-y-5">
          <PortfolioCard wallet={wallet} holdings={holdings} />
          <HoldingsTable
            holdings={holdings}
            selectedSymbol={orderSymbol}
            onSelectSymbol={(sym) => {
              setOrderSymbol(sym);
              setActiveFilter(sym);
            }}
          />
        </div>

        <div className="col-span-12 lg:col-span-6 space-y-5">
          <OrderForm
            selectedSymbol={orderSymbol}
            onSymbolChange={(sym) => setOrderSymbol(sym)}
            price={orderPrice}
            onPriceChange={setOrderPrice}
            walletBalance={wallet?.balance || 0}
            refreshOrderBook={fetchOrderBook}
          />
          <OrderBook
            buyOrders={buyOrders}
            sellOrders={sellOrders}
            selectedSymbol={selectedFilterSymbol}
            onSelectPrice={(p) => setOrderPrice(String(p))}
          />
        </div>

        <div className="col-span-12 lg:col-span-3">
          <RecentTrades
            trades={trades}
            selectedSymbol={selectedFilterSymbol}
          />
        </div>
      </div>
    </div>
  );
}
