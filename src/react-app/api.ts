import { queryOptions } from "@tanstack/react-query";
import type { AppType } from "@worker/index";
import {
  hc,
  parseResponse,
  type InferRequestType,
  type InferResponseType,
} from "hono/client";

const client = hc<AppType>("/");

type GetReadingsQuery = InferRequestType<
  typeof client.api.readings.$get
>["query"];

export type Period = GetReadingsQuery["period"];
type ReadingsResponse = InferResponseType<typeof client.api.readings.$get, 200>;
export type ReadingSample = ReadingsResponse["aggregatedReading"][number];

function getReadings(period: Period) {
  return parseResponse(client.api.readings.$get({ query: { period } }));
}

export const readingsQueryOptions = (period: Period) =>
  queryOptions({
    queryKey: ["readings", period],
    queryFn: () => getReadings(period),
    staleTime: 60_000,
  });
