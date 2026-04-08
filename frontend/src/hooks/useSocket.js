import { useEffect, useState } from "react";
import { io } from "socket.io-client";

export const useSocket = () => {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const baseUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace("/api", "");
    const nextSocket = io(baseUrl, { transports: ["websocket"] });
    setSocket(nextSocket);

    return () => nextSocket.disconnect();
  }, []);

  return socket;
};
