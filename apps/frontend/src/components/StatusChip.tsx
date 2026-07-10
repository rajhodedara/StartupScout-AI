/**
 * StatusChip — DESIGN.md § Status Chips
 *
 * No background fill. 1px border:
 *   neutral  → Ghost  (#8E9196)
 *   live     → Active (#5E7A8C)
 *   high     → Signal (#E6B34D)
 * Text: JetBrains Mono (data-sm, 11px)
 * Shape: 0px radius (sharp)
 */

type ChipVariant = "neutral" | "live" | "high";

interface StatusChipProps {
  label: string;
  variant?: ChipVariant;
}

const borderColors: Record<ChipVariant, string> = {
  neutral: "#8E9196",
  live: "#5E7A8C",
  high: "#E6B34D",
};

const textColors: Record<ChipVariant, string> = {
  neutral: "#C2C7CC",  // on-surface-variant
  live: "#ADCADE",     // primary
  high: "#E6B34D",     // signal
};

export function StatusChip({ label, variant = "neutral" }: StatusChipProps) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 8px",
        border: `1px solid ${borderColors[variant]}`,
        borderRadius: 0,
        backgroundColor: "transparent",
        color: textColors[variant],
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: "11px",
        fontWeight: 400,
        lineHeight: "14px",
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}
