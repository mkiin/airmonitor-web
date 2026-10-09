import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import App from "../src/react-app/App";

describe("sample UI", () => {
  it("renders the template heading", () => {
    const html = renderToStaticMarkup(<App />);

    expect(html).toContain("Vite + React + Hono + Cloudflare");
  });
});
