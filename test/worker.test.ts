import { describe, expect, it } from "vitest";

import app from "../src/worker/index";

describe("worker API", () => {
  const url = "https://airmonitor-web.mkiin.workers.dev/api/";

  it("returns the name used by the sample UI", async () => {
    const response = await app.request(url);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ name: "Cloudflare" });
    expect(response.headers.get("Access-Control-Allow-Origin")).toBeNull();
  });

  it("allows requests from the same origin", async () => {
    const response = await app.request(url, {
      headers: { Origin: "https://airmonitor-web.mkiin.workers.dev" },
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(
      "https://airmonitor-web.mkiin.workers.dev"
    );
    expect(response.headers.get("Vary")).toBe("Origin");
  });

  it("rejects requests from another origin", async () => {
    const response = await app.request(url, {
      headers: { Origin: "https://example.com" },
    });

    expect(response.status).toBe(403);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBeNull();
  });

  it("responds to same-origin preflight requests", async () => {
    const response = await app.request(url, {
      method: "OPTIONS",
      headers: { Origin: "https://airmonitor-web.mkiin.workers.dev" },
    });

    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(
      "https://airmonitor-web.mkiin.workers.dev"
    );
    expect(response.headers.get("Access-Control-Allow-Methods")).toBe(
      "GET, HEAD, OPTIONS"
    );
  });
});
