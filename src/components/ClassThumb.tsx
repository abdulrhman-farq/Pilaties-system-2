// Decorative class thumbnail. Instead of stock photos we render a warm gradient
// tile with a soft monogram + seat ratio overlay — consistent, brand-safe, fast.

export function ClassThumb({
  title,
  color,
  taken,
  capacity,
  size = 64,
}: {
  title: string;
  color?: string | null;
  taken: number;
  capacity: number;
  size?: number;
}) {
  const letter = title.trim().charAt(0).toUpperCase() || "E";
  const tint = color ?? "#EBB8A6";
  return (
    <div
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-2xl text-cream shadow-card"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(140deg, ${tint}, ${shade(tint, -18)})`,
      }}
    >
      <span className="font-serif text-2xl italic opacity-90">{letter}</span>
      <span className="absolute bottom-1 right-1 rounded-md bg-charcoal/55 px-1.5 py-0.5 text-[0.6rem] font-semibold tabular-nums">
        {taken}/{capacity}
      </span>
    </div>
  );
}

function shade(hex: string, percent: number): string {
  const n = hex.replace("#", "");
  if (n.length !== 6) return hex;
  const num = parseInt(n, 16);
  const amt = Math.round(2.55 * percent);
  const r = Math.max(0, Math.min(255, (num >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (num & 0xff) + amt));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
