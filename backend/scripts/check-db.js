import "dotenv/config";
import { prisma } from "../prisma.js";

try {
  await prisma.$queryRawUnsafe("SELECT 1");
  console.log("Neon PostgreSQL connection is healthy");
  if (process.argv.includes("--migrations")) {
    const migrations = await prisma.$queryRawUnsafe('SELECT "migration_name", "finished_at", "rolled_back_at", "logs" FROM "_prisma_migrations" ORDER BY "started_at"');
    console.table(migrations.map(({ migration_name, finished_at, rolled_back_at, logs }) => ({ migration_name, finished: Boolean(finished_at), rolledBack: Boolean(rolled_back_at), hasLogs: Boolean(logs) })));
  }
} catch (error) {
  console.error("Neon PostgreSQL connection check failed:", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
