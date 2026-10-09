import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

app.use("/api/*", async (c, next) => {
  const origin = c.req.header("Origin");
  const allowedOrigin = new URL(c.req.url).origin;

  c.header("Vary", "Origin");

  if (origin && origin !== allowedOrigin) {
    return c.json({ error: "Cross-origin requests are not allowed" }, 403);
  }

  if (origin && c.req.method === "OPTIONS") {
    c.header("Access-Control-Allow-Origin", allowedOrigin);
    c.header("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
    c.header("Access-Control-Allow-Headers", "Content-Type");
    return c.body(null, 204);
  }

  await next();

  if (origin) {
    c.header("Access-Control-Allow-Origin", allowedOrigin);
  }
});

app.get("/api/", (c) => c.json({ name: "Cloudflare" }));

export default app;
