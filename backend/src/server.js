import http from "http";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { createApp } from "./app.js";
import { createSocketServer } from "./sockets/index.js";

const bootstrap = async () => {
  await connectDatabase(env.mongoUri);
  const httpServer = http.createServer();
  const io = createSocketServer(httpServer);
  const app = createApp(io);

  httpServer.removeAllListeners("request");
  httpServer.on("request", app);

  httpServer.listen(env.port, () => {
    console.log(`SeatSync API running on port ${env.port}`);
  });
};

bootstrap().catch((error) => {
  console.error("Failed to bootstrap server", error);
  process.exit(1);
});
