import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import { secureHeaders } from "hono/secure-headers";
import { type InferOutput, number, object } from "valibot";

import { readings } from "./routes/readings";

const readingSchema = object({
  co2_ppm: number(),
  temperature: number(),
  humidity: number(),
});

type Reading = InferOutput<typeof readingSchema>;

export async function recordReading(db: D1Database, reading: Reading) {
  await db
    .prepare(
      `INSERT INTO readings (temperature, humidity, co2_ppm)
       VALUES (?, ?, ?)`
    )
    .bind(reading.temperature, reading.humidity, reading.co2_ppm)
    .run();
}

const app = new Hono<{ Bindings: Env }>();

app.use("*", secureHeaders());

app.use("/api/*", async (c, next) => {
  return bearerAuth({
    token: c.env.AIRMONITOR_API_TOKEN,
  })(c, next);
});

const routes = app
  .get("/healthz", (c) => {
    return c.json({
      status: "ok",
    });
  })
  .route("/api/readings", readings);

export type AppType = typeof routes;
export default app;
