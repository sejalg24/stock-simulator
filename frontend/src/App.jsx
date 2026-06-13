import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Dashboard";
import MainLayout from "./layouts/MainLayout";
import Orders from "./pages/order"
import Trades from "./pages/TradesPage"
import Profile from "./pages/ProfilePage"
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/register"
          element={<Register />}
        />
         <Route element={<MainLayout />}>
        <Route path="/home" element={<Home />} />
        <Route path="/orders" element={<Orders/>} />
        <Route path = "/trades" element={<Trades/>}/>
        <Route path = "/profile" element={<Profile/>}/>
        
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;