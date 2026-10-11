import { env } from "cloudflare:workers";

import app from "@/worker/index";

export const TEST_API_TOKEN = "test-token";

export async function jsonRequest(
  path: string,
  body: unknown,
  token?: string
): Promise<Response> {
  return app.request(
    path,
    {
      method: "POST",
      headers: {
        ...(token === undefined ? {} : { Authorization: `Bearer ${token}` }),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
    env
  );
}
