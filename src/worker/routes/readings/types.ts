import { object, number, picklist, type InferOutput } from "valibot";

export const readingSchema = object({
  co2_ppm: number(),
  temperature: number(),
  humidity: number(),
});

export const querySchema = object({
  period: picklist(["day", "week", "month", "year"]),
});

export type Reading = InferOutput<typeof readingSchema>;
export type Period = InferOutput<typeof querySchema>["period"];
