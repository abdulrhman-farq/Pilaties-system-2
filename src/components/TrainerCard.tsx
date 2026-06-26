"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Trainer } from "@/lib/types";

export function TrainerCard({ trainer, index = 0 }: { trainer: Trainer; index?: number }) {
  const initials = trainer.displayName.trim().charAt(0).toUpperCase();
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3) }}
      className="elan-card overflow-hidden"
    >
      <div className="flex items-center gap-4 p-4">
        <div
          className="grid h-14 w-14 shrink-0 place-items-center rounded-full font-serif text-xl italic text-charcoal shadow-card"
          style={{ background: `${trainer.color ?? "#EBB8A6"}` }}
        >
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-serif text-lg text-charcoal">
            {trainer.displayName}
          </h3>
          <p className="truncate text-xs text-charcoal-soft">{trainer.specialty}</p>
        </div>
        <Link
          href={`/trainers/${trainer.key}`}
          className="shrink-0 rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-cream shadow-card transition active:scale-95"
        >
          Book a session
        </Link>
      </div>
    </motion.div>
  );
}

export function TrainerChip({ trainer }: { trainer: Trainer }) {
  const initials = trainer.displayName.trim().charAt(0).toUpperCase();
  return (
    <Link
      href={`/trainers/${trainer.key}`}
      className="flex w-24 shrink-0 flex-col items-center gap-2 text-center"
    >
      <span
        className="grid h-16 w-16 place-items-center rounded-full font-serif text-xl italic text-charcoal shadow-card"
        style={{ background: `${trainer.color ?? "#EBB8A6"}` }}
      >
        {initials}
      </span>
      <span className="text-xs font-medium text-charcoal">{trainer.displayName}</span>
    </Link>
  );
}
