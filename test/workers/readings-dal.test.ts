import { env } from "cloudflare:workers";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  getLatestReading,
  getReading,
} from "../../src/worker/routes/readings/dal";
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

async function insertReading(receivedAt: number, temperature: number) {
  await env.DB.prepare(
    "INSERT INTO readings (temperature, humidity, co2_ppm, received_at) VALUES (?, ?, ?, ?)"
  )
    .bind(
      temperature,
      temperature + 10,
      temperature * 100,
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
    await insertReading(today - 1, 99);
    await insertReading(today + 10 * 60_000, 20);
    await insertReading(today + 40 * 60_000, 30);
    await insertReading(today + hour + 10 * 60_000, 40);

    expect(await getLatestReading(env.DB)).toMatchObject({ temperature: 40 });
    expect(await getReading(env.DB, { period: "day" })).toEqual([
      {
        received_at: new Date(today).toISOString(),
        temperature: 25,
        humidity: 35,
        co2_ppm: 2500,
        sample_count: 2,
      },
      {
        received_at: new Date(today + hour).toISOString(),
        temperature: 40,
        humidity: 50,
        co2_ppm: 4000,
        sample_count: 1,
      },
    ]);
  });

  it("includes last Monday through Sunday and groups by JST day", async () => {
    const today = jstStartOfDay();
    const weekday = new Date(today + jstOffset).getUTCDay();
    const lastMonday = today - (((weekday + 6) % 7) + 7) * day;
    await insertReading(lastMonday - 1, 99);
    await insertReading(lastMonday, 20);
    await insertReading(lastMonday + 30 * 60_000, 30);
    await insertReading(lastMonday + 7 * day - 1, 40);
    await insertReading(lastMonday + 7 * day, 99);

    expect(await getReading(env.DB, { period: "week" })).toEqual([
      {
        received_at: new Date(lastMonday).toISOString(),
        temperature: 25,
        humidity: 35,
        co2_ppm: 2500,
        sample_count: 2,
      },
      {
        received_at: new Date(lastMonday + 6 * day).toISOString(),
        temperature: 40,
        humidity: 50,
        co2_ppm: 4000,
        sample_count: 1,
      },
    ]);
  });

  it("groups this month by JST day and this year by JST month", async () => {
    const jst = new Date(Date.now() + jstOffset);
    const monthStart =
      Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), 1) - jstOffset;
    const yearStart = Date.UTC(jst.getUTCFullYear(), 0, 1) - jstOffset;
    await insertReading(yearStart - 1, 99);
    await insertReading(yearStart, 10);
    await insertReading(monthStart, 20);
    await insertReading(monthStart + hour, 30);

    expect(await getReading(env.DB, { period: "month" })).toEqual([
      {
        received_at: new Date(monthStart).toISOString(),
        temperature: 25,
        humidity: 35,
        co2_ppm: 2500,
        sample_count: 2,
      },
    ]);
    const yearly = await getReading(env.DB, { period: "year" });
    expect(yearly[0]).toMatchObject({
      received_at: new Date(yearStart).toISOString(),
    });
    expect(yearly[yearly.length - 1]).toMatchObject({
      received_at: new Date(monthStart).toISOString(),
    });
  });
});
