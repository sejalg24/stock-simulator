import { NavLink, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");

      localStorage.removeItem("accessToken");

      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <nav className="bg-slate-900 text-white px-8 py-4 shadow">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold text-green-400">
          StockSim
        </h1>

        <div className="flex items-center gap-8">
          <NavLink
            to="/Home"
            className={({ isActive }) =>
              isActive ? "text-green-400" : "text-white"
            }
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/orders"
            className={({ isActive }) =>
              isActive ? "text-green-400" : "text-white"
            }
          >
            Orders
          </NavLink>

          <NavLink
            to="/trades"
            className={({ isActive }) =>
              isActive ? "text-green-400" : "text-white"
            }
          >
            Trades
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              isActive ? "text-green-400" : "text-white"
            }
          >
            Profile
          </NavLink>

          <button
            onClick={handleLogout}
            className="bg-red-500 px-4 py-2 rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}