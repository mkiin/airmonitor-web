import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import { bodyLimit } from "hono/body-limit";
import { secureHeaders } from "hono/secure-headers";
import { validator } from "hono/validator";
import { number, object, safeParse } from "valibot";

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
  validator("json", (value, c) => {
    const result = safeParse(readingSchema, value);
    if (!result.success) {
      return c.json({ error: "Invalid reading" }, 400);
    }
    return result.output;
  }),
  async (c) => {
    // D1 INSERT

    return c.json({ status: "created" }, 201);
  }
);

export default app;
