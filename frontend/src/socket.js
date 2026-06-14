import { io } from "socket.io-client";

const socket = io(
  "https://stock-simulator-v0u3.onrender.com",
  {
    withCredentials: true,
  }
);

export default socket;