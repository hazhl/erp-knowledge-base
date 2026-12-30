
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme, type ThemePreference } from "../../app/providers/ThemeProvider";

const themeOptions: {
  value: ThemePreference;
  label: string;
  icon: typeof Sun;
}[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function ThemeToggle() {
  const { theme, setTheme, isReady } = useTheme();

  return (
    <div
      className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface-secondary p-1"
      role="group"
      aria-label="Choose appearance"
    >
      {themeOptions.map(({ value, label, icon: Icon }) => {
        const isActive = theme === value;

        return (
          <button
            key={value}
            type="button"
            disabled={!isReady}
            onClick={() => void setTheme(value)}
            aria-label={`${label} theme`}
            aria-pressed={isActive}
            title={label}
            className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? "bg-surface text-brand-700 shadow-sm"
                : "text-text-secondary hover:bg-surface hover:text-text-primary"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
