/**
 * SignalMeter — Signature Visual Element (DESIGN.md § Signal Strength Meter)
 *
 * Displays an OpportunityScore (0–100) as a series of 10 vertical bar segments.
 *
 * States:
 *  Low    (0–49):   1–4 segments solid Active (#5E7A8C), rest border-only Ghost. No animation.
 *  Medium (50–89):  5–8 segments solid Active (#5E7A8C), rest border-only Ghost. No animation.
 *  High   (90–100): All segments solid Active, FINAL segment is Signal amber (#E6B34D) + pulse animation.
 *
 * Pulse animation is suppressed when prefers-reduced-motion: reduce.
 */

interface SignalMeterProps {
  score: number; // 0–100
  segments?: number; // default 10
  className?: string;
}

function getActiveCount(score: number, total: number): number {
  // Map 0-100 to 0-total segments
  return Math.round((Math.min(100, Math.max(0, score)) / 100) * total);
}

export function SignalMeter({ score, segments = 10, className = "" }: SignalMeterProps) {
  const isHigh = score >= 90;
  const activeCount = getActiveCount(score, segments);

  return (
    <div
      className={className}
      style={{
        display: "flex",
        gap: "3px",
        alignItems: "flex-end",
      }}
      aria-label={`Signal strength: ${score} out of 100`}
      role="img"
    >
      {Array.from({ length: segments }, (_, i) => {
        const isActive = i < activeCount;
        // Final segment of a high-score item gets Signal amber + pulse
        const isFinalSignal = isHigh && i === segments - 1;
        // Heights increase slightly toward the right for a bar-chart effect
        const segmentHeight = 8 + Math.floor((i / (segments - 1)) * 12); // 8px–20px

        let backgroundColor: string;
        let border: string;

        if (!isActive) {
          // Inactive: border-only using Ghost color
          backgroundColor = "transparent";
          border = "1px solid #8E9196";
        } else if (isFinalSignal) {
          // High-signal final segment: Signal amber
          backgroundColor = "#E6B34D";
          border = "1px solid #E6B34D";
        } else {
          // Normal active: Active slate blue
          backgroundColor = "#5E7A8C";
          border = "1px solid #5E7A8C";
        }

        return (
          <span
            key={i}
            className={isFinalSignal ? "signal-pulse-segment" : undefined}
            style={{
              display: "block",
              width: "5px",
              height: `${segmentHeight}px`,
              backgroundColor,
              border,
              flexShrink: 0,
            }}
          />
        );
      })}
    </div>
  );
}
