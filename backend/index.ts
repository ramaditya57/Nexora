import http from "http";
import app from "./src/app";
import { ENV } from "./src/config/env";
import { connectDB } from "./src/config/db";
import logger from "./src/utils/logger";
import { initSocket } from "./src/sockets/socket";

const server = http.createServer(app);
const PORT = ENV.PORT || 5000;

connectDB();

initSocket(server, app);

server.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`);
});
