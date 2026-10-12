import { useTransition } from "react";

import type { Period } from "@/api";
import { cn } from "@/lib/utils";

const periods = [
  { value: "day", label: "今日" },
  { value: "week", label: "週間" },
  { value: "month", label: "月間" },
  { value: "year", label: "年間" },
] as const satisfies readonly { value: Period; label: string }[];

type PeriodSelectorProps = {
  period: Period;
  onChange: (period: Period) => void;
};

export function PeriodSelector({ period, onChange }: PeriodSelectorProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-1.5">
      <div
        aria-label="表示期間"
        className="neo-switch bg-card flex flex-wrap gap-1 rounded-xl p-1"
        role="group"
      >
        {periods.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={period === value}
            onClick={() => startTransition(() => onChange(value))}
            className={cn(
              "hover:bg-muted rounded-lg border-2 border-transparent px-3 py-2 text-xs font-bold transition-transform active:translate-x-0.5 active:translate-y-0.5 sm:min-w-16",
              period === value &&
                "neo-switch-active border-border bg-primary text-primary-foreground hover:bg-primary"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {isPending && (
        <span role="status" className="sr-only">
          期間を切り替えています
        </span>
      )}
    </div>
  );
}
