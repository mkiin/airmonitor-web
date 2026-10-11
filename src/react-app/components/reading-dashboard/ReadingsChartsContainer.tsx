import { useSuspenseQuery } from "@tanstack/react-query";

import { readingsQueryOptions, type Period } from "@/api";
import { ReadingsCharts } from "@/components/reading-dashboard/ReadingsCharts";

export function ReadingsChartsContainer({ period }: { period: Period }) {
  const { data, isFetching } = useSuspenseQuery(readingsQueryOptions(period));

  return (
    <ReadingsCharts readings={data.aggregatedReading} isFetching={isFetching} />
  );
}
