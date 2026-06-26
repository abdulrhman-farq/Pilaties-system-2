"use client";

import { motion } from "framer-motion";
import type { Package, PriceOption } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { CheckIcon } from "@/components/icons";

export function PackageCard({
  pkg,
  option,
  onSelect,
  index = 0,
}: {
  pkg: Package;
  option?: PriceOption;
  onSelect?: () => void;
  index?: number;
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3) }}
      onClick={onSelect}
      className="group relative w-full overflow-hidden rounded-3xl border border-honey-soft bg-honey-soft/50 p-5 text-left shadow-card transition active:scale-[0.99]"
      style={{ background: pkg.color ? `${pkg.color}` : undefined }}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-serif text-xl text-charcoal">{pkg.title}</h3>
        {option ? (
          <span className="rounded-xl bg-charcoal px-3 py-1.5 text-sm font-semibold text-cream shadow-soft">
            {formatMoney(option.amount)}
          </span>
        ) : null}
      </div>

      <div className="mt-3 h-px w-full bg-charcoal/10" />

      <div className="mt-3 flex items-center gap-2 text-sm text-charcoal-soft">
        <CheckIcon width={16} height={16} className="text-sage-deep" />
        <span>{option?.title ?? `${pkg.sessions} session credits`}</span>
      </div>
      {pkg.description ? (
        <p className="mt-2 text-xs leading-relaxed text-charcoal-soft/90">
          {pkg.description}
        </p>
      ) : null}
    </motion.button>
  );
}
