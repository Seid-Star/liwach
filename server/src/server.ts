import { app } from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./database/db.js";

const server = app.listen(env.PORT, () => {
  console.log(`Liwach API listening on port ${env.PORT}`);
});

const stop = () => {
  server.close(() => {
    pool.end().then(() => process.exit(0));
  });
};

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
