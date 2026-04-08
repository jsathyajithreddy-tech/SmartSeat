import { Server } from "socket.io";
import { env } from "../config/env.js";
import { socketRegistry } from "../services/socketRegistry.js";

export const createSocketServer = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    socket.on("library:join", (libraryId) => {
      socketRegistry.joinLibrary(socket, libraryId);
    });

    socket.on("disconnect", () => {
      socketRegistry.leaveLibrary(socket);
    });
  });

  return io;
};
