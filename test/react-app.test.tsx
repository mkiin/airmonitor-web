import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { readingsQueryOptions } from "@/api";
import App from "@/App";
import { ReadingsCharts } from "@/components/reading-dashboard/ReadingsCharts";

describe("readings UI", () => {
  it("renders the period controls and cached readings", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(readingsQueryOptions("day").queryKey, {
      aggregatedReading: [
        {
          received_at: "2026-10-11T00:00:00.000Z",
          temperature: 22.5,
          humidity: 45,
          co2_ppm: 800,
          sample_count: 2,
        },
      ],
      period: "day",
    });

    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    );

    expect(html).toContain("測定データ");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("22.5 ℃");
    expect(html).toContain("45 %");
    expect(html).toContain("800 ppm");
  });

  it("shows an empty state when no readings are returned", () => {
    const html = renderToStaticMarkup(
      <ReadingsCharts readings={[]} isFetching={false} />
    );

    expect(html).toContain("測定データがありません");
  });

  it("shows a UTC month boundary as the corresponding JST date", () => {
    const html = renderToStaticMarkup(
      <ReadingsCharts
        readings={[
          {
            received_at: "2026-09-30T15:00:00.000Z",
            temperature: 20.3,
            humidity: 45,
            co2_ppm: 800,
            sample_count: 4,
          },
        ]}
        isFetching={false}
      />
    );

    expect(html).toContain('dateTime="2026-09-30T15:00:00.000Z"');
    expect(html).toContain("2026/10/01 00:00 JST");
  });
});
