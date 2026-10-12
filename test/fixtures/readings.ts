import type { ReadingSample } from "@/api";

export const validReading = {
  co2_ppm: 800,
  temperature: 22500,
  humidity: 45000,
};

export const storedValidReading = {
  co2_ppm: 800,
  temperature: 22.5,
  humidity: 45,
};

export const apiInputReadings = [
  { temperature: 20, humidity: 40, co2_ppm: 800 },
  { temperature: 24, humidity: 50, co2_ppm: 1000 },
] as const;

export const apiAggregatedReading = {
  temperature: 22,
  humidity: 45,
  co2_ppm: 900,
  sample_count: 2,
};

export const invalidReadings = {
  missingHumidity: { co2_ppm: 800, temperature: 22500 },
  nonNumericCo2: { ...validReading, co2_ppm: "800" },
};

export const dashboardReading = {
  received_at: "2026-10-11T00:00:00.000Z",
  temperature: 22.5,
  humidity: 45,
  co2_ppm: 800,
  sample_count: 2,
} satisfies ReadingSample;

export const jstBoundaryReading = {
  received_at: "2026-09-30T15:00:00.000Z",
  temperature: 20.3,
  humidity: 45,
  co2_ppm: 800,
  sample_count: 4,
} satisfies ReadingSample;

export const dalSamples = {
  outside: { temperature: 99, humidity: 109, co2_ppm: 9900 },
  first: { temperature: 20, humidity: 30, co2_ppm: 2000 },
  second: { temperature: 30, humidity: 40, co2_ppm: 3000 },
  third: { temperature: 40, humidity: 50, co2_ppm: 4000 },
  yearStart: { temperature: 10, humidity: 20, co2_ppm: 1000 },
} as const;

export const dalAggregates = {
  firstTwo: {
    temperature: 25,
    humidity: 35,
    co2_ppm: 2500,
    sample_count: 2,
  },
  third: {
    temperature: 40,
    humidity: 50,
    co2_ppm: 4000,
    sample_count: 1,
  },
} as const;
