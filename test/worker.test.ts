import { env } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

import app from "../src/worker/index";

describe("worker API", () => {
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
