import { useTransition } from "react";

import type { Period } from "@/api";

const periods = [
  "day",
  "week",
  "month",
  "year",
] as const satisfies readonly Period[];

type PeriodSelectorProps = {
  period: Period;
  onChange: (period: Period) => void;
};

export function PeriodSelector({ period, onChange }: PeriodSelectorProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <div>
      {periods.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={period === value}
          onClick={() => startTransition(() => onChange(value))}
        >
          {value}
        </button>
      ))}
      {isPending && <span role="status">期間を切り替えています</span>}
    </div>
  );
}
