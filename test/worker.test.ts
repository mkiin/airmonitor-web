import { describe, expect, it } from "vitest";

import app from "../src/worker/index";

describe("worker API", () => {
  it("returns the name used by the sample UI", async () => {
    const response = await app.request("/api/");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ name: "Cloudflare" });
  });
});
