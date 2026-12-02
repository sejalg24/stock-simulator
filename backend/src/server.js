require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const http = require("http");
const { Server } = require("socket.io");

const { setIO } = require("./socket/socket");

const connectDB = require("./config/db");

const authRoutes = require("./routes/auth");
const portfolioRoutes = require("./routes/portfolioRoutes");
const orderRoutes = require("./routes/orderRoutes");
const tradeRoutes = require("./routes/tradeRoutes");
const loadOrderBooks = require("./services/loadOrderBooks");

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    credentials: true,
  },
});

setIO(io);

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/trades", tradeRoutes);

app.get("/", (req, res) => {
  res.send("Server Running");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("join-symbol", (symbol) => {
    socket.join(symbol);
    console.log(`${socket.id} joined ${symbol}`);
  });

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
  });
});

async function startServer() {
  try {
    await connectDB();
    await loadOrderBooks();

    server.listen(process.env.PORT, () => {
      console.log(`Server running on ${process.env.PORT}`);
    });
  } catch (err) {
    console.error(err);
  }
}

startServer();