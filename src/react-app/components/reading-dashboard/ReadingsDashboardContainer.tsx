import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { Suspense, useState } from "react";

import type { Period } from "@/api";
import { PeriodSelector } from "@/components/reading-dashboard/PeriodSelector";
import { ReadingsChartsContainer } from "@/components/reading-dashboard/ReadingsChartsContainer";
import { ReadingsErrorBoundary } from "@/components/reading-dashboard/ReadingsErrorBoundary";

export function ReadingsDashboardContainer() {
  const [period, setPeriod] = useState<Period>("day");

  return (
    <main>
      <h1>測定データ</h1>
      <PeriodSelector period={period} onChange={setPeriod} />
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <Suspense fallback={<p role="status">読み込み中</p>}>
            <ReadingsErrorBoundary key={period} onReset={reset}>
              <ReadingsChartsContainer period={period} />
            </ReadingsErrorBoundary>
          </Suspense>
        )}
      </QueryErrorResetBoundary>
    </main>
  );
}
