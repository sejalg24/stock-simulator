import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Navbar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      localStorage.removeItem("accessToken");
      navigate("/");
    } catch (err) {
      console.error(err);
    }
  };

  const linkClass = ({ isActive }) =>
    isActive ? "text-green-400" : "text-white";

  return (
    <nav className="bg-slate-900 text-white px-6 md:px-8 py-4 shadow">
      <div className="max-w-7xl mx-auto flex justify-between items-center">

        {/* Logo */}
        <h1 className="text-2xl font-bold text-green-400">
          StockSim
        </h1>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <NavLink to="/Home" className={linkClass}>
            Dashboard
          </NavLink>

          <NavLink to="/orders" className={linkClass}>
            Orders
          </NavLink>

          <NavLink to="/trades" className={linkClass}>
            Trades
          </NavLink>

          <NavLink to="/profile" className={linkClass}>
            Profile
          </NavLink>

          <button
            onClick={handleLogout}
            className="bg-red-500 px-4 py-2 rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden text-white text-3xl"
          onClick={() => setOpen(!open)}
        >
          ☰
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden mt-4 flex flex-col gap-4 bg-slate-800 p-4 rounded">
          <NavLink
            to="/Home"
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            Dashboard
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
            Profile
          </NavLink>

          <button
            onClick={() => {
              setOpen(false);
              handleLogout();
            }}
            className="bg-red-500 px-4 py-2 rounded hover:bg-red-600 transition text-left"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}