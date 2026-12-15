import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("../../.env", import.meta.url)) });
dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

const { database, initializeDatabase } = await import("./db.js");
const { default: app } = await import("./app.js");
const port = Number(process.env.SERVER_PORT || 8080);

try {
  await initializeDatabase();
  const server = app.listen(port, () => {
    console.log(`GitWrapped Express backend listening on port ${port}`);
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      server.close(async () => {
        await database.end();
        process.exit(0);
      });
    });
  }
} catch (error) {
  console.error("Backend startup failed:", error);
  await database.end();
  process.exitCode = 1;
}
