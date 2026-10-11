import { describe, expect, it } from "vitest";

import app from "@/worker/index";

describe("health API", () => {
  it("responds without authentication", async () => {
    const response = await app.request("/healthz");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });
});
