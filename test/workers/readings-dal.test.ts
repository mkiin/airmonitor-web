import { env } from "cloudflare:workers";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  getLatestReading,
  getReading,
} from "../../src/worker/routes/readings/dal";
import { dalAggregates, dalSamples } from "../fixtures/readings";
import { applyTestMigrations } from "../support/database";

const hour = 60 * 60 * 1000;
const day = 24 * hour;
const jstOffset = 9 * hour;

function jstStartOfDay(now = new Date()) {
  const jst = new Date(now.getTime() + jstOffset);
  return (
    Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate()) -
    jstOffset
  );
}

async function insertReading(
  receivedAt: number,
  reading: { temperature: number; humidity: number; co2_ppm: number }
) {
  await env.DB.prepare(
    "INSERT INTO readings (temperature, humidity, co2_ppm, received_at) VALUES (?, ?, ?, ?)"
  )
    .bind(
      reading.temperature,
      reading.humidity,
      reading.co2_ppm,
      new Date(receivedAt).toISOString()
    )
    .run();
}

describe("readings DAL", () => {
  beforeAll(applyTestMigrations);
  beforeEach(async () => {
    await env.DB.prepare("DELETE FROM readings").run();
  });

  it("returns the latest reading and averages today's readings by JST hour", async () => {
    const today = jstStartOfDay();
    await insertReading(today - 1, dalSamples.outside);
    await insertReading(today + 10 * 60_000, dalSamples.first);
    await insertReading(today + 40 * 60_000, dalSamples.second);
    await insertReading(today + hour + 10 * 60_000, dalSamples.third);

    expect(await getLatestReading(env.DB)).toMatchObject(dalSamples.third);
    expect(await getReading(env.DB, "day")).toEqual([
      {
        received_at: new Date(today).toISOString(),
        ...dalAggregates.firstTwo,
      },
      {
        received_at: new Date(today + hour).toISOString(),
        ...dalAggregates.third,
      },
    ]);
  });

  it("includes last Monday through Sunday and groups by JST day", async () => {
    const today = jstStartOfDay();
    const weekday = new Date(today + jstOffset).getUTCDay();
    const lastMonday = today - (((weekday + 6) % 7) + 7) * day;
    await insertReading(lastMonday - 1, dalSamples.outside);
    await insertReading(lastMonday, dalSamples.first);
    await insertReading(lastMonday + 30 * 60_000, dalSamples.second);
    await insertReading(lastMonday + 7 * day - 1, dalSamples.third);
    await insertReading(lastMonday + 7 * day, dalSamples.outside);

    expect(await getReading(env.DB, "week")).toEqual([
      {
        received_at: new Date(lastMonday).toISOString(),
        ...dalAggregates.firstTwo,
      },
      {
        received_at: new Date(lastMonday + 6 * day).toISOString(),
        ...dalAggregates.third,
      },
    ]);
  });

  it("groups this month by JST day and this year by JST month", async () => {
    const jst = new Date(Date.now() + jstOffset);
    const monthStart =
      Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), 1) - jstOffset;
    const yearStart = Date.UTC(jst.getUTCFullYear(), 0, 1) - jstOffset;
    await insertReading(yearStart - 1, dalSamples.outside);
    await insertReading(yearStart, dalSamples.yearStart);
    await insertReading(monthStart, dalSamples.first);
    await insertReading(monthStart + hour, dalSamples.second);

    expect(await getReading(env.DB, "month")).toEqual([
      {
        received_at: new Date(monthStart).toISOString(),
        ...dalAggregates.firstTwo,
      },
    ]);
    const yearly = await getReading(env.DB, "year");
    expect(yearly[0]).toMatchObject({
      received_at: new Date(yearStart).toISOString(),
    });
    expect(yearly[yearly.length - 1]).toMatchObject({
      received_at: new Date(monthStart).toISOString(),
    });
  });
});
