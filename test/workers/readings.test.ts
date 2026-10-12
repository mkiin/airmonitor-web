import app from "@worker/index";
import { env } from "cloudflare:workers";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  apiAggregatedReading,
  apiInputReadings,
  invalidReadings,
  storedValidReading,
  validReading,
} from "../fixtures/readings";
import { applyTestMigrations } from "../support/database";
import { jsonRequest, TEST_API_TOKEN } from "../support/requests";

describe("readings API", () => {
  beforeAll(applyTestMigrations);
  beforeEach(async () => {
    await env.DB.prepare("DELETE FROM readings").run();
  });

  it("returns aggregated readings for the requested period without authentication", async () => {
    const receivedAt = new Date();
    const bucketAt = new Date(receivedAt);
    bucketAt.setUTCMinutes(0, 0, 0);

    for (const reading of apiInputReadings) {
      await env.DB.prepare(
        "INSERT INTO readings (temperature, humidity, co2_ppm, received_at) VALUES (?, ?, ?, ?)"
      )
        .bind(
          reading.temperature,
          reading.humidity,
          reading.co2_ppm,
          receivedAt.toISOString()
        )
        .run();
    }

    const response = await app.request("/api/readings?period=day", {}, env);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      aggregatedReading: [
        { received_at: bucketAt.toISOString(), ...apiAggregatedReading },
      ],
      period: "day",
    });
  });

  it("rejects an unsupported GET period", async () => {
    const response = await app.request("/api/readings?period=hour", {}, env);

    expect(response.status).toBe(400);
  });

  it("rejects a request without a bearer token", async () => {
    const response = await jsonRequest("/api/readings", validReading);

    expect(response.status).toBe(401);
  });

  it("rejects a request with an invalid bearer token", async () => {
    const response = await jsonRequest(
      "/api/readings",
      validReading,
      "invalid-token"
    );

    expect(response.status).toBe(401);
  });

  it("stores a reading received with the configured bearer token", async () => {
    const response = await jsonRequest(
      "/api/readings",
      validReading,
      TEST_API_TOKEN
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(validReading);

    const stored = await env.DB.prepare(
      "SELECT * FROM readings ORDER BY id DESC LIMIT 1"
    ).first<{ received_at: string }>();
    expect(stored).toMatchObject(storedValidReading);
    expect(stored?.received_at).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
    );
  });

  it("rejects a reading with missing fields", async () => {
    const response = await jsonRequest(
      "/api/readings",
      invalidReadings.missingHumidity,
      TEST_API_TOKEN
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ success: false });
  });

  it("rejects a reading with non-numeric values", async () => {
    const response = await jsonRequest(
      "/api/readings",
      invalidReadings.nonNumericCo2,
      TEST_API_TOKEN
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ success: false });
  });
});
