import { Hono } from "hono";
import { secureHeaders } from "hono/secure-headers";

import { readings } from "./routes/readings";

const app = new Hono<{ Bindings: Env }>();

app.use("*", secureHeaders());

const routes = app
  .get("/healthz", (c) => {
    return c.json({
      status: "ok",
    });
  })
  .route("/api/readings", readings);

export type AppType = typeof routes;
export default app;
