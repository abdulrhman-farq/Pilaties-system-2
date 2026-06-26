// Elan Pilates wordmark — original lettering, editorial serif.

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex flex-col leading-none ${className}`}>
      <span className="font-serif text-xl tracking-[0.04em] text-charcoal">
        Elan
      </span>
      <span className="text-[0.6rem] font-medium uppercase tracking-[0.42em] text-champagne">
        Pilates
      </span>
    </span>
  );
}

export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <span
      className="grid place-items-center rounded-full bg-gradient-to-br from-peach to-honey font-serif italic text-charcoal shadow-soft"
      style={{ width: size, height: size, fontSize: size * 0.5 }}
    >
      E
    </span>
  );
}
