// Circular capacity indicator (e.g. 3/6) — the home "class categories" rings and
// the per-class seat badge. Warm palette, no harsh sport colors.

export function CapacityRing({
  taken,
  capacity,
  label,
  size = 76,
}: {
  taken: number;
  capacity: number;
  label?: string;
  size?: number;
}) {
  const ratio = capacity > 0 ? Math.min(taken / capacity, 1) : 0;
  const r = size / 2 - 4;
  const c = 2 * Math.PI * r;
  const dash = c * ratio;
  const full = taken >= capacity;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#F0E6D6"
            strokeWidth={4}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={full ? "#D99E89" : "#C9A86A"}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${c}`}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <span className="text-sm font-semibold text-charcoal">
            {taken}/{capacity}
          </span>
        </div>
      </div>
      {label ? (
        <span className="text-center text-xs font-medium text-charcoal-soft">
          {label}
        </span>
      ) : null}
    </div>
  );
}

export function SeatBadge({ taken, capacity }: { taken: number; capacity: number }) {
  const full = taken >= capacity;
  return (
    <span
      className={`elan-pill ${
        full ? "bg-blush/30 text-blush-deep" : "bg-honey-soft text-charcoal-soft"
      }`}
    >
      {full ? "Waitlist" : `${capacity - taken} seats`}
    </span>
  );
}
