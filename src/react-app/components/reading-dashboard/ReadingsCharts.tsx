import type { ReadingSample } from "@/api";
import { jstDateTimeFormatter } from "@/lib/utils";

type Metric = keyof Pick<ReadingSample, "temperature" | "humidity" | "co2_ppm">;

const metrics = [
  {
    key: "temperature",
    label: "温度",
    unit: "℃",
    symbol: "°",
    color: "primary",
    index: "01",
  },
  {
    key: "humidity",
    label: "湿度",
    unit: "%",
    symbol: "%",
    color: "secondary",
    index: "02",
  },
  {
    key: "co2_ppm",
    label: "CO₂濃度",
    unit: "ppm",
    symbol: "◌",
    color: "foreground",
    index: "03",
  },
] as const satisfies readonly {
  key: Metric;
  label: string;
  unit: string;
  symbol: string;
  color: string;
  index: string;
}[];

function formatValue(value: number, key: Metric) {
  return new Intl.NumberFormat("ja-JP", {
    maximumFractionDigits: key === "co2_ppm" ? 0 : 1,
  }).format(value);
}

type ReadingsChartsProps = {
  readings: readonly ReadingSample[];
  isFetching: boolean;
};

function Sparkline({ values }: { values: number[] }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((value, index) => ({
    x: values.length === 1 ? 50 : 3 + (index / (values.length - 1)) * 94,
    y: 37 - ((value - min) / range) * 28,
  }));
  const path = points
    .map(({ x, y }, index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
    .join(" ");
  const last = points[points.length - 1];

  return (
    <svg
      aria-hidden="true"
      className="mt-5 h-18 w-full overflow-visible"
      viewBox="0 0 100 44"
      preserveAspectRatio="none"
    >
      <path
        d="M 0 37 H 100"
        stroke="currentColor"
        strokeOpacity=".13"
        strokeWidth=".4"
      />
      <path
        d="M 0 23 H 100"
        stroke="currentColor"
        strokeOpacity=".13"
        strokeWidth=".4"
      />
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {last && (
        <circle
          cx={last.x}
          cy={last.y}
          r="2"
          fill="currentColor"
          stroke="var(--card)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}

export function ReadingsCharts({ readings, isFetching }: ReadingsChartsProps) {
  const latest = readings[readings.length - 1];
  const recent = readings.slice(-12).reverse();

  if (!latest) {
    return (
      <section className="neo-surface px-6 py-14 text-center">
        <span
          aria-hidden="true"
          className="border-border bg-primary text-primary-foreground mb-5 inline-grid size-14 place-items-center rounded-xl border-2 text-3xl"
        >
          ◌
        </span>
        <h2 className="text-xl font-bold">測定データがありません</h2>
        <p className="text-muted-foreground mt-2 text-sm">
          この期間に記録されたデータはありません。
        </p>
      </section>
    );
  }

  return (
    <div>
      {isFetching && (
        <p
          role="status"
          className="text-muted-foreground mb-3 font-mono text-xs"
        >
          データを更新中…
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-3">
        {metrics.map(({ key, label, unit, symbol, color, index }) => (
          <section
            key={key}
            aria-label={label}
            className="neo-surface min-w-0 p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-muted-foreground font-mono text-[10px] font-bold tracking-widest">
                  METRIC / {index}
                </p>
                <h2 className="mt-1 text-lg font-bold tracking-tight">
                  {label}
                </h2>
              </div>
              <span
                aria-hidden="true"
                className="border-border bg-muted grid size-10 place-items-center rounded-lg border-2 font-mono text-lg font-bold"
              >
                {symbol}
              </span>
            </div>
            <p className="mt-8 text-[clamp(2.25rem,3.4vw,3.25rem)] leading-none font-extrabold tracking-tighter tabular-nums">
              {formatValue(latest[key], key)}{" "}
              <span className="text-base font-semibold tracking-normal">
                {unit}
              </span>
            </p>
            <p className="text-muted-foreground mt-3 font-mono text-[11px]">
              最新の集計値
            </p>
            <div
              className={
                color === "primary"
                  ? "text-primary"
                  : color === "secondary"
                    ? "text-secondary"
                    : "text-foreground"
              }
            >
              <Sparkline values={readings.map((reading) => reading[key])} />
            </div>
            <div className="border-border/25 text-muted-foreground mt-5 flex justify-between gap-2 border-t pt-4 font-mono text-[10px] font-semibold">
              <span>推移 / TREND</span>
              <span>{readings.length} データポイント</span>
            </div>
          </section>
        ))}
      </div>

      <section
        className="neo-surface mt-9 overflow-hidden"
        aria-labelledby="history-heading"
      >
        <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b-2 px-6 py-5">
          <div>
            <h2
              id="history-heading"
              className="text-xl font-bold tracking-tight"
            >
              測定履歴
            </h2>
            <p className="text-muted-foreground mt-1 text-xs">
              直近の集計データを確認できます。
            </p>
          </div>
          <span className="border-border bg-muted rounded-lg border-2 px-3 py-1.5 font-mono text-[10px] font-bold">
            {recent.length} / {readings.length} RECORDS
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-145 text-left text-sm tabular-nums">
            <thead className="bg-muted text-muted-foreground font-mono text-[10px] tracking-wide uppercase">
              <tr>
                <th scope="col" className="px-6 py-3.5">
                  日時 / JST
                </th>
                <th scope="col" className="px-6 py-3.5">
                  温度
                </th>
                <th scope="col" className="px-6 py-3.5">
                  湿度
                </th>
                <th scope="col" className="px-6 py-3.5">
                  CO₂濃度
                </th>
                <th scope="col" className="px-6 py-3.5">
                  測定数
                </th>
              </tr>
            </thead>
            <tbody>
              {recent.map((reading) => (
                <tr
                  key={reading.received_at}
                  className="border-border/20 hover:bg-muted/60 border-t transition-colors"
                >
                  <td className="px-6 py-4 font-semibold whitespace-nowrap">
                    <time dateTime={reading.received_at}>
                      {jstDateTimeFormatter.format(
                        new Date(reading.received_at)
                      )}{" "}
                      JST
                    </time>
                  </td>
                  <td className="px-6 py-4 font-mono whitespace-nowrap">
                    {formatValue(reading.temperature, "temperature")} ℃
                  </td>
                  <td className="px-6 py-4 font-mono whitespace-nowrap">
                    {formatValue(reading.humidity, "humidity")} %
                  </td>
                  <td className="px-6 py-4 font-mono whitespace-nowrap">
                    {formatValue(reading.co2_ppm, "co2_ppm")} ppm
                  </td>
                  <td className="px-6 py-4 font-mono">
                    {reading.sample_count}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
