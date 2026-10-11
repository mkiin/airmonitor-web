import { sValidator } from "@hono/standard-validator";
import { Hono } from "hono";

import { recordReading } from "./dal";
import { querySchema, readingSchema } from "./types";

export const readings = new Hono<{ Bindings: Env }>()
  .get("/", sValidator("query", querySchema), async (c) => {
    const { period } = c.req.valid("query");
    return c.json({
      period,
    });
  })
  .post("/", sValidator("json", readingSchema), async (c) => {
    const reading = c.req.valid("json");
    await recordReading(c.env.DB, reading);
    return c.json(reading, 201);
  });
