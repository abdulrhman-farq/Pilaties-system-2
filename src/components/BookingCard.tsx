"use client";

import { motion } from "framer-motion";
import type { Booking } from "@/lib/types";
import { dayNum, monthShort, timeRange, longDate } from "@/lib/format";

export function BookingCard({
  booking,
  onCancel,
  index = 0,
}: {
  booking: Booking;
  onCancel?: (b: Booking) => void;
  index?: number;
}) {
  const cancelled = booking.isCancelled;
  const waitlist = booking.bucket === 4;
  const upcoming = booking.bucket === 1 && !cancelled;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3) }}
      className="elan-card overflow-hidden"
    >
      <div className="flex">
        <div className="flex w-16 shrink-0 flex-col items-center justify-center border-r border-honey-soft bg-honey-soft/40 py-4">
          <span className="font-serif text-2xl leading-none text-charcoal">
            {dayNum(booking.start)}
          </span>
          <span className="mt-1 text-[0.65rem] font-semibold uppercase tracking-wider text-charcoal-soft">
            {monthShort(booking.start)}
          </span>
        </div>

        <div className="min-w-0 flex-1 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate font-serif text-lg text-charcoal">
              {booking.service}
            </h3>
            <StatusTag
              kind={cancelled ? "cancelled" : waitlist ? "waitlist" : upcoming ? "upcoming" : "done"}
            />
          </div>
          <p className="mt-0.5 font-mono text-xs text-blush-deep">{booking.number}</p>
          <p className="mt-2 text-sm text-charcoal-soft">{timeRange(booking.start, booking.end)}</p>
          <p className="text-xs text-charcoal-faint">
            {booking.area} · {booking.trainer} · {booking.quantity} × Person
          </p>
          <p className="mt-1 text-[0.7rem] text-charcoal-faint">{longDate(booking.start)}</p>

          {upcoming && onCancel ? (
            <button
              onClick={() => onCancel(booking)}
              className="mt-3 rounded-full border border-honey px-4 py-1.5 text-xs font-semibold text-charcoal-soft transition active:scale-95"
            >
              Cancel booking
            </button>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}

function StatusTag({
  kind,
}: {
  kind: "upcoming" | "done" | "cancelled" | "waitlist";
}) {
  const map = {
    upcoming: { label: "Confirmed", cls: "bg-sage-soft/50 text-sage-deep" },
    done: { label: "Completed", cls: "bg-honey-soft text-charcoal-soft" },
    cancelled: { label: "Cancelled", cls: "bg-blush/25 text-blush-deep" },
    waitlist: { label: "Waitlisted", cls: "bg-peach-soft text-blush-deep" },
  } as const;
  const { label, cls } = map[kind];
  return <span className={`elan-pill ${cls}`}>{label}</span>;
}
