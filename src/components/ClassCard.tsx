"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { ClassInstance } from "@/lib/types";
import { ClassThumb } from "./ClassThumb";
import { timeRange } from "@/lib/format";
import { trainerNameByKey } from "@/lib/trainers";
import { LockIcon } from "@/components/icons";

export function ClassCard({
  cls,
  onBook,
  index = 0,
}: {
  cls: ClassInstance;
  onBook?: (cls: ClassInstance) => void;
  index?: number;
}) {
  const full = cls.booked >= cls.capacity;
  const bookable = cls.isExpired === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3) }}
      className="elan-card flex items-center gap-3.5 p-3.5"
    >
      <Link href={`/classes/${cls.instanceKey}`} className="flex min-w-0 flex-1 items-center gap-3.5">
        <ClassThumb
          title={cls.title}
          color={cls.color}
          taken={cls.booked}
          capacity={cls.capacity}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-serif text-[1.05rem] text-charcoal">
              {cls.title}
            </h3>
            {cls.isMemberOnly ? (
              <LockIcon width={13} height={13} className="text-champagne" />
            ) : null}
          </div>
          <p className="mt-0.5 text-sm text-charcoal-soft">
            {timeRange(cls.start, cls.end)}
          </p>
          <p className="mt-0.5 text-xs text-charcoal-faint">
            {trainerNameByKey(cls.trainerKey)} · {cls.room}
          </p>
        </div>
      </Link>

      {bookable ? (
        <button
          onClick={() => onBook?.(cls)}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold shadow-card transition active:scale-95 ${
            full ? "bg-honey text-charcoal" : "bg-peach text-charcoal hover:bg-blush"
          }`}
        >
          {full ? "Waitlist" : "Book"}
        </button>
      ) : (
        <span className="shrink-0 rounded-full bg-honey-soft px-3 py-2 text-xs font-medium text-charcoal-faint">
          Closed
        </span>
      )}
    </motion.div>
  );
}
