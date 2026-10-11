import { sValidator } from "@hono/standard-validator";
import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import { bodyLimit } from "hono/body-limit";
import { secureHeaders } from "hono/secure-headers";
import { type InferOutput, number, object } from "valibot";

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

app.get("/healthz", (c) => {
  return c.json({
    status: "ok",
  });
});

app.use("/api/*", async (c, next) => {
  return bearerAuth({
    token: c.env.AIRMONITOR_API_TOKEN,
  })(c, next);
});

app.post(
  "/api/readings",
  bodyLimit({ maxSize: 4096 }),
  sValidator("json", readingSchema),
  async (c) => {
    const reading = c.req.valid("json");
    await recordReading(c.env.DB, reading);
    return c.json(reading, 201);
  }
);

export default app;
