import type { Period, Reading } from "./types";

export type StoredReading = Reading & {
  id: number;
  received_at: string;
};

export type AggregatedReading = Reading & {
  received_at: string;
  sample_count: number;
};

const bucketExpressions: Record<Period["period"], string> = {
  day: "strftime('%Y-%m-%dT%H:00:00.000Z', received_at)",
  week: "strftime('%Y-%m-%dT%H:%M:%fZ', received_at, '+9 hours', 'start of day', '-9 hours')",
  month:
    "strftime('%Y-%m-%dT%H:%M:%fZ', received_at, '+9 hours', 'start of day', '-9 hours')",
  year: "strftime('%Y-%m-%dT%H:%M:%fZ', received_at, '+9 hours', 'start of month', '-9 hours')",
};

const periods: Record<Period["period"], { start: string; duration: string }> = {
  day: {
    start: "date('now', '+9 hours')",
    duration: "+1 day",
  },
  week: {
    start: "date('now', '+9 hours', 'weekday 0', '-13 days')",
    duration: "+7 days",
  },
  month: {
    start: "date('now', '+9 hours', 'start of month')",
    duration: "+1 month",
  },
  year: {
    start: "date('now', '+9 hours', 'start of year')",
    duration: "+1 year",
  },
};

export async function recordReading(db: D1Database, reading: Reading) {
  await db
    .prepare(
      `INSERT INTO readings (temperature, humidity, co2_ppm)
       VALUES (?, ?, ?)`
    )
    .bind(reading.temperature, reading.humidity, reading.co2_ppm)
    .run();
}

export async function getLatestReading(db: D1Database) {
  return db
    .prepare(
      `SELECT id, temperature, humidity, co2_ppm, received_at
       FROM readings
       ORDER BY received_at DESC, id DESC
       LIMIT 1`
    )
    .first<StoredReading>();
}

export async function getReading(db: D1Database, period: Period) {
  const { start, duration } = periods[period.period];
  const bucket = bucketExpressions[period.period];

  const { results } = await db
    .prepare(
      `WITH bounds AS (
         SELECT
           strftime('%Y-%m-%dT%H:%M:%fZ', ${start}, '-9 hours') AS start_at,
           strftime('%Y-%m-%dT%H:%M:%fZ', ${start}, '${duration}', '-9 hours') AS end_at
       )
       SELECT
         ${bucket} AS received_at,
         AVG(temperature) AS temperature,
         AVG(humidity) AS humidity,
         AVG(co2_ppm) AS co2_ppm,
         COUNT(*) AS sample_count
       FROM readings, bounds
       WHERE received_at >= start_at
         AND received_at < end_at
       GROUP BY 1
       ORDER BY 1 ASC`
    )
    .all<AggregatedReading>();

  return results;
}
