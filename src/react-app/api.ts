import { queryOptions } from "@tanstack/react-query";
import type { AppType } from "@worker/index";
import { hc, parseResponse, InferRequestType } from "hono/client";

const client = hc<AppType>("/");

type GetReadingsQuery = InferRequestType<
  typeof client.api.readings.$get
>["query"];

type Period = GetReadingsQuery["period"];
function getReadings(period: Period) {
  return parseResponse(client.api.readings.$get({ query: { period } }));
}

export const readingsQueryOptions = (period: Period) =>
  queryOptions({
    queryKey: ["readings", period],
    queryFn: () => getReadings(period),
    staleTime: 60_000,
  });
