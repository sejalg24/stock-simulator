import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import api from "../api/axios";
import socket from "../socket";

export default function Navbar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [connected, setConnected] = useState(socket.connected);

  useEffect(() => {
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error(err);
    } finally {
      localStorage.removeItem("accessToken");
      navigate("/");
    }
  };

  const linkClass = ({ isActive }) =>
    `px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
      isActive
        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
        : "text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent"
    }`;

  return (
    <nav className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80 px-4 md:px-8 py-3">
      <div className="max-w-[1440px] mx-auto flex justify-between items-center">
        {/* Brand */}
        <div className="flex items-center gap-4">
          <NavLink to="/home" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <svg
                className="w-4 h-4 text-slate-950"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 17l6-6 4 4 8-8m0 0h-5m5 0v5"
                />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Stock<span className="text-emerald-400">Sim</span>
            </span>
          </NavLink>

          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-medium">
            <span
              className={`w-2 h-2 rounded-full ${
                connected
                  ? "bg-emerald-400 animate-pulse"
                  : "bg-amber-400"
              }`}
            />
            <span className={connected ? "text-emerald-400" : "text-amber-400"}>
              {connected ? "LIVE" : "CONNECTING"}
            </span>
          </div>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-2">
          <NavLink to="/home" className={linkClass}>
            Terminal
          </NavLink>
          <NavLink to="/orders" className={linkClass}>
            Orders
          </NavLink>
          <NavLink to="/trades" className={linkClass}>
            Trades
          </NavLink>
          <NavLink to="/profile" className={linkClass}>
            Portfolio
          </NavLink>

          <div className="h-5 w-px bg-slate-800 mx-2" />

          <button
            onClick={handleLogout}
            className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition cursor-pointer"
          >
            Logout
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden text-slate-300 hover:text-white p-2 rounded-lg hover:bg-slate-800"
          onClick={() => setOpen(!open)}
          aria-label="Toggle Menu"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            {open ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden mt-3 flex flex-col gap-2 bg-slate-900/95 border border-slate-800 p-3 rounded-xl">
          <NavLink
            to="/home"
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            Terminal
          </NavLink>
          <NavLink
            to="/orders"
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            Orders
          </NavLink>
          <NavLink
            to="/trades"
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            Trades
          </NavLink>
          <NavLink
            to="/profile"
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            Portfolio
          </NavLink>
          <button
            onClick={() => {
              setOpen(false);
              handleLogout();
            }}
            className="mt-1 px-3.5 py-2 rounded-lg text-sm font-medium text-rose-400 bg-rose-500/10 border border-rose-500/20 text-left"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
