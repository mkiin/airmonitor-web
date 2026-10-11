import type { ReadingSample } from "@/api";
import { jstDateTimeFormatter } from "@/lib/utils";

type Metric = keyof Pick<ReadingSample, "temperature" | "humidity" | "co2_ppm">;

const metrics = [
  { key: "temperature", label: "温度", unit: "℃" },
  { key: "humidity", label: "湿度", unit: "%" },
  { key: "co2_ppm", label: "CO₂濃度", unit: "ppm" },
] as const satisfies readonly { key: Metric; label: string; unit: string }[];

type ReadingsChartsProps = {
  readings: readonly ReadingSample[];
  isFetching: boolean;
};

export function ReadingsCharts({ readings, isFetching }: ReadingsChartsProps) {
  return (
    <div>
      {isFetching && <p role="status">更新中</p>}
      {readings.length === 0 && <p>測定データがありません</p>}
      {readings.length > 0 &&
        metrics.map(({ key, label, unit }) => (
          <section key={key} aria-label={label}>
            <h2>{label}</h2>
            <ul>
              {readings.map((reading) => (
                <li key={reading.received_at}>
                  <time dateTime={reading.received_at}>
                    {jstDateTimeFormatter.format(new Date(reading.received_at))}{" "}
                    JST
                  </time>
                  : {reading[key]} {unit}
                </li>
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}
