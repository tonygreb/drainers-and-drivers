import { useMemo } from "react";
import { timeZoneChoices } from "../lib/timezones";

type TimeZoneSelectProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  compact?: boolean;
};

export default function TimeZoneSelect({
  id,
  value,
  onChange,
  disabled = false,
  compact = true,
}: TimeZoneSelectProps) {
  const choices = useMemo(() => timeZoneChoices(value), [value]);

  return (
    <div className={compact ? "mt-3" : ""}>
      <label
        htmlFor={id}
        className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-cream/60"
      >
        Time zone for your daily emails
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-xl border border-white/12 bg-charcoal px-3 text-sm text-cream focus:border-bronze focus:outline-none disabled:opacity-70"
      >
        {choices.map((choice) => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </select>
    </div>
  );
}
