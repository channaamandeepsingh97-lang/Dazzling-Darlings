import app from "./app";
import { pool } from "@workspace/db";
import { logger } from "./lib/logger";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

pool.on("error", (err) => {
  logger.error({ err }, "Unexpected PostgreSQL pool error");
});

const server = app.listen(port, "0.0.0.0");
server.on("listening", () => {
  logger.info({ port }, "Server listening");
});
server.on("error", (err) => {
  logger.error({ err }, "Error listening on port");
  process.exit(1);
});

let shuttingDown = false;

function shutdown(signal: NodeJS.Signals): void {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info({ signal }, "Graceful shutdown started");

  const forceCloseTimer = setTimeout(() => {
    logger.error("Graceful shutdown timed out; closing active connections");
    server.closeAllConnections();
  }, 10_000);
  forceCloseTimer.unref();

  server.close((serverError) => {
    clearTimeout(forceCloseTimer);
    if (serverError) {
      logger.error({ err: serverError }, "HTTP server shutdown failed");
    }

    void pool
      .end()
      .then(() => {
        logger.info("PostgreSQL pool closed");
        if (serverError) process.exitCode = 1;
      })
      .catch((poolError: unknown) => {
        logger.error({ err: poolError }, "PostgreSQL pool shutdown failed");
        process.exitCode = 1;
      });
  });
}

process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
