import { NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-slate-900 text-white px-8 py-4 shadow">

      <div className="max-w-7xl mx-auto flex justify-between items-center">

        <h1 className="text-2xl font-bold text-green-400">
          StockSim
        </h1>

        <div className="flex gap-8">

          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive
                ? "text-green-400"
                : "text-white"
            }
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/orders"
            className={({ isActive }) =>
              isActive
                ? "text-green-400"
                : "text-white"
            }
          >
            Orders
          </NavLink>

          <NavLink
            to="/trades"
            className={({ isActive }) =>
              isActive
                ? "text-green-400"
                : "text-white"
            }
          >
            Trades
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              isActive
                ? "text-green-400"
                : "text-white"
            }
          >
            Profile
          </NavLink>

        </div>

      </div>

    </nav>
  );
}