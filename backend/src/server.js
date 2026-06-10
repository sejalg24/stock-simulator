require("dotenv").config();
console.log("FILE LOADED");
const express = require("express");
const cors = require("cors");
const cookieParser =
  require("cookie-parser");

const connectDB =
  require("./config/db");

const authRoutes =
  require("./routes/auth");
const portfolioRoutes = require("./routes/portfolioRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();


connectDB();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

app.use(cookieParser());

app.use(
  "/api/auth",
  authRoutes
);
app.use("/api/portfolio", portfolioRoutes);

app.use("/api/orders", orderRoutes);

app.get("/", (req, res) => {
  res.send(
    "Server Running"
  );
});

console.log("BEFORE LISTEN");
app.listen(
  process.env.PORT,
  () => {
    console.log("LISTEN CALLBACK");
    console.log(
      `Server running on ${process.env.PORT}`
    );
  }
);