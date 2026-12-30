
interface ModuleChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
}

export default function ModuleChartTooltip({
  active,
  payload,
}: ModuleChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const item = payload[0];

  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3 shadow-lg">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />

        <p className="text-sm font-medium text-text-primary">
          {item.name}
        </p>
      </div>

      <p className="mt-2 text-lg font-bold text-text-primary">
        {item.value} cases
      </p>
    </div>
  );
}
