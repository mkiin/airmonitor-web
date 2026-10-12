import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { Suspense, useState } from "react";

import type { Period } from "@/api";
import { PeriodSelector } from "@/components/reading-dashboard/PeriodSelector";
import { ReadingsChartsContainer } from "@/components/reading-dashboard/ReadingsChartsContainer";
import { ReadingsErrorBoundary } from "@/components/reading-dashboard/ReadingsErrorBoundary";

export function ReadingsDashboardContainer() {
  const [period, setPeriod] = useState<Period>("day");

  return (
    <main className="mx-auto max-w-350 px-5 pb-14 sm:px-8 lg:px-12">
      <header className="border-border flex min-h-23 items-center justify-between gap-4 border-b-2">
        <div className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="neo-mark bg-primary text-primary-foreground grid size-12 place-items-center rounded-xl text-2xl font-extrabold"
          >
            A.
          </span>
          <div>
            <p className="text-lg leading-none font-extrabold tracking-tight">
              airmonitor<span className="text-primary">.</span>
            </p>
            <p className="mt-1 font-mono text-[10px] font-semibold tracking-widest uppercase">
              Air quality dashboard
            </p>
          </div>
        </div>
        <span className="border-border bg-card rounded-full border-2 px-3 py-2 font-mono text-[10px] font-bold tracking-wide whitespace-nowrap">
          <span
            aria-hidden="true"
            className="bg-primary mr-2 inline-block size-2 rounded-full"
          />
          JST / MONITORING
        </span>
      </header>

      <div className="flex items-end justify-between gap-5 py-10 sm:py-14">
        <div>
          <p className="text-secondary mb-3 font-mono text-[11px] font-bold tracking-[.16em] uppercase">
            Your space, at a glance / 01
          </p>
          <h1 className="text-[clamp(2.4rem,5vw,4.25rem)] leading-tight font-extrabold tracking-tighter">
            測定データ<span className="text-primary">.</span>
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
            空間のコンディションを、ひと目で。
          </p>
        </div>
        <span className="neo-stamp bg-secondary text-secondary-foreground hidden -rotate-3 rounded-xl px-4 py-3 font-mono text-xs font-bold sm:inline-block">
          GOOD AIR, GOOD DAY ↗
        </span>
      </div>

      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold">
            環境サマリー{" "}
            <span className="text-muted-foreground ml-2 font-mono text-[11px] font-medium">
              OVERVIEW
            </span>
          </p>
        </div>
        <PeriodSelector period={period} onChange={setPeriod} />
      </div>
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <Suspense
            fallback={
              <div
                className="neo-surface p-12 text-center text-sm"
                role="status"
              >
                測定データを読み込み中…
              </div>
            }
          >
            <ReadingsErrorBoundary key={period} onReset={reset}>
              <ReadingsChartsContainer period={period} />
            </ReadingsErrorBoundary>
          </Suspense>
        )}
      </QueryErrorResetBoundary>
      <footer className="border-border text-muted-foreground mt-10 flex flex-wrap justify-between gap-2 border-t-2 pt-5 font-mono text-[10px] font-semibold">
        <span>© AIRMONITOR / SPACE DATA</span>
        <span>ALL TIMES SHOWN IN JST · TOKYO</span>
      </footer>
    </main>
  );
}
