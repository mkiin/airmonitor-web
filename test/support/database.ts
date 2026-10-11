import { applyD1Migrations } from "cloudflare:test";
import { env } from "cloudflare:workers";

export async function applyTestMigrations() {
  await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
}
