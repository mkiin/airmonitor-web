import { env } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";

import app from "../src/worker/index";

describe("worker API", () => {
  beforeAll(async () => {
    await env.DB.prepare(
      `CREATE TABLE readings (
         id INTEGER PRIMARY KEY AUTOINCREMENT,
         temperature REAL NOT NULL,
         humidity REAL NOT NULL,
         co2_ppm REAL NOT NULL,
         received_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
       ) STRICT`
    ).run();
    await env.DB.prepare(
      "CREATE INDEX readings_received_at_idx ON readings (received_at)"
    ).run();
  });

  it("responds to health checks without authentication", async () => {
    const response = await app.request("/healthz");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });

  it("rejects readings without a bearer token", async () => {
    const response = await app.request(
      "/api/readings",
      { method: "POST" },
      env
    );

    expect(response.status).toBe(401);
  });

  it("rejects readings with an invalid bearer token", async () => {
    const response = await app.request(
      "/api/readings",
      {
        method: "POST",
        headers: { Authorization: "Bearer invalid-token" },
      },
      env
    );

    expect(response.status).toBe(401);
  });

  it("accepts readings with the configured bearer token", async () => {
    const response = await app.request(
      "/api/readings",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ co2_ppm: 800, temperature: 22.5, humidity: 45 }),
      },
      env
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      co2_ppm: 800,
      temperature: 22.5,
      humidity: 45,
    });

    const stored = await env.DB.prepare(
      "SELECT * FROM readings ORDER BY id DESC LIMIT 1"
    ).first<{ received_at: string }>();
    expect(stored).toMatchObject({
      co2_ppm: 800,
      temperature: 22.5,
      humidity: 45,
    });
    expect(stored?.received_at).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
    );
  });

  it("rejects readings with missing fields", async () => {
    const response = await app.request(
      "/api/readings",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ co2_ppm: 800, temperature: 22.5 }),
      },
      env
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ success: false });
  });

  it("rejects readings with non-numeric values", async () => {
    const response = await app.request(
      "/api/readings",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer test-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          co2_ppm: "800",
          temperature: 22.5,
          humidity: 45,
        }),
      },
      env
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ success: false });
  });
});
