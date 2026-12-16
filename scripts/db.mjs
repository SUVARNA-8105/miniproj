import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import EmbeddedPostgres from "embedded-postgres";

// Local-only PostgreSQL for development. Production uses a managed DATABASE_URL.
const DATA_DIR = ".pgdata";
const pg = new EmbeddedPostgres({
  databaseDir: DATA_DIR,
  user: "postgres",
  password: "postgres",
  port: 55432,
  persistent: true,
  autoRehydrateSymlinks: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  onLog: (message) => {
    if (/ready to accept connections|shut down/.test(message)) console.log(message);
  },
});

if (existsSync(path.join(DATA_DIR, "PG_VERSION"))) {
  // Reuse an existing cluster. Only clear postmaster.pid when its process is gone.
  const pidFile = path.join(DATA_DIR, "postmaster.pid");
  if (existsSync(pidFile)) {
    const pid = Number(readFileSync(pidFile, "utf8").split(/\r?\n/)[0]);
    let alive = false;
    if (Number.isInteger(pid) && pid > 0) {
      try {
        process.kill(pid, 0);
        alive = true;
      } catch {
        alive = false;
      }
    }
    if (!alive) {
      rmSync(pidFile, { force: true });
      console.log("Removed stale postmaster.pid from a previous run.");
    }
  }
} else {
  await pg.initialise();
}
await pg.start();

try {
  await pg.createDatabase("campuspulse");
  console.log("Created database campuspulse");
} catch {
  console.log("Database campuspulse already exists");
}

console.log("PostgreSQL ready on postgresql://postgres:postgres@localhost:55432/campuspulse");
console.log("Press Ctrl+C to stop.");

let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  await pg.stop().catch(() => {});
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

// Keep the process (and the server) alive.
await new Promise(() => {});
