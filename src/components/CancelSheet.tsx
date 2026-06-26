"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Spinner } from "@/components/ui/States";
import type { Booking } from "@/lib/types";
import { repository } from "@/lib/api/repository";
import { useToasts } from "@/store/toast";
import { longDate, timeRange } from "@/lib/format";
import { NOW_ISO } from "@/lib/config";

const CANCEL_WINDOW_HOURS = 12;

export function CancelSheet({
  booking,
  open,
  onClose,
  onCancelled,
}: {
  booking: Booking | null;
  open: boolean;
  onClose: () => void;
  onCancelled?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const push = useToasts((s) => s.push);

  if (!booking) return null;

  const hoursUntil =
    (new Date(booking.start).getTime() - new Date(NOW_ISO).getTime()) / 3600000;
  const lateCancel = hoursUntil < CANCEL_WINDOW_HOURS;

  async function confirm() {
    if (!booking) return;
    setLoading(true);
    try {
      await repository.cancel(booking.key);
      push(
        "success",
        lateCancel
          ? "Booking cancelled. A late cancellation may forfeit the credit."
          : "Booking cancelled and your credit was returned.",
      );
      onCancelled?.();
      onClose();
    } catch (e) {
      push("error", e instanceof Error ? e.message : "Could not cancel.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Cancel booking">
      <div className="rounded-2xl bg-white p-4 shadow-card">
        <h3 className="font-serif text-lg text-charcoal">{booking.service}</h3>
        <p className="mt-1 text-sm text-charcoal-soft">{longDate(booking.start)}</p>
        <p className="text-sm text-charcoal-soft">{timeRange(booking.start, booking.end)}</p>
      </div>

      <div
        className={`mt-3 rounded-2xl px-4 py-3 text-sm ${
          lateCancel ? "bg-blush/20 text-blush-deep" : "bg-sage-soft/40 text-sage-deep"
        }`}
      >
        {lateCancel
          ? `This class begins in under ${CANCEL_WINDOW_HOURS} hours. Cancelling now is a late cancellation and your credit may not be returned.`
          : "You're within the free cancellation window. Your session credit will be returned."}
      </div>

      <div className="mt-4 flex gap-3">
        <button onClick={onClose} className="btn-ghost flex-1">
          Keep it
        </button>
        <button onClick={confirm} disabled={loading} className="btn-primary flex-1">
          {loading ? <Spinner /> : "Cancel booking"}
        </button>
      </div>
    </Sheet>
  );
}
