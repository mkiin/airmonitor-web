import { sValidator } from "@hono/standard-validator";
import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";

import { getReading, recordReading } from "./dal";
import { querySchema, readingSchema } from "./types";

export const readings = new Hono<{ Bindings: Env }>()
  .get("/", sValidator("query", querySchema), async (c) => {
    const { period } = c.req.valid("query");
    const aggregatedReading = await getReading(c.env.DB, period);
    return c.json(
      {
        aggregatedReading,
        period,
      },
      200
    );
  })
  .post(
    "/",
    async (c, next) => {
      return bearerAuth({ token: c.env.AIRMONITOR_API_TOKEN })(c, next);
    },
    sValidator("json", readingSchema),
    async (c) => {
      const reading = c.req.valid("json");
      await recordReading(c.env.DB, {
        ...reading,
        temperature: reading.temperature / 1000,
        humidity: reading.humidity / 1000,
      });
      return c.json(reading, 201);
    }
  );
