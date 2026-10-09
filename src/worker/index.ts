import { vValidator } from "@hono/valibot-validator";
import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import { bodyLimit } from "hono/body-limit";
import { secureHeaders } from "hono/secure-headers";
import { number, object } from "valibot";

const readingSchema = object({
  co2_ppm: number(),
  temperature: number(),
  humidity: number(),
});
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
  vValidator("json", readingSchema),
  async (c) => {
    const reading = c.req.valid("json");
    console.info("Received reading:", reading);
    return c.json(reading, 201);
  }
);

export default app;
