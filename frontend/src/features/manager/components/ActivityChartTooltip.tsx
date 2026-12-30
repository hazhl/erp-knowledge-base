
interface ActivityChartTooltipProps {
  active?: boolean;
  label?: string;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
}

export default function ActivityChartTooltip({
  active,
  label,
  payload,
}: ActivityChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="min-w-48 rounded-xl border border-border bg-surface p-4 shadow-lg">
      <p className="mb-3 text-sm font-semibold text-text-primary">
        {label}
      </p>

      <div className="space-y-2">
        {payload.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-5"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />

              <span className="text-xs text-text-secondary">
                {item.name}
              </span>
            </div>

            <span className="text-sm font-semibold text-text-primary">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
