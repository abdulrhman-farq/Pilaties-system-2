"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Spinner } from "@/components/ui/States";
import type { ClassInstance } from "@/lib/types";
import { repository } from "@/lib/api/repository";
import { useToasts } from "@/store/toast";
import { timeRange, longDate } from "@/lib/format";
import { trainerNameByKey } from "@/lib/trainers";
import { ClockIcon, PinIcon, UsersIcon, CheckCircle } from "@/components/icons";

export function BookSheet({
  cls,
  open,
  onClose,
  onBooked,
}: {
  cls: ClassInstance | null;
  open: boolean;
  onClose: () => void;
  onBooked?: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const push = useToasts((s) => s.push);

  if (!cls) return null;
  const full = cls.booked >= cls.capacity;

  async function confirm() {
    if (!cls) return;
    setLoading(true);
    try {
      const res = await repository.book(cls.instanceKey);
      if (res.code === "waitlisted") {
        push("info", "Class is full — you've joined the waitlist.");
      } else {
        push("success", "Your class is confirmed.");
      }
      onBooked?.();
      onClose();
    } catch (e) {
      push("error", e instanceof Error ? e.message : "Could not book this class.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title={full ? "Join the waitlist" : "Confirm booking"}>
      <div className="rounded-2xl bg-white p-4 shadow-card">
        <h3 className="font-serif text-xl text-charcoal">{cls.title}</h3>
        <p className="mt-1 text-sm text-charcoal-soft">{longDate(cls.start)}</p>

        <div className="mt-4 space-y-2.5 text-sm text-charcoal-soft">
          <Row icon={<ClockIcon width={18} height={18} />}>
            {timeRange(cls.start, cls.end)} · {cls.duration} min
          </Row>
          <Row icon={<UsersIcon width={18} height={18} />}>
            {trainerNameByKey(cls.trainerKey)} · {cls.booked}/{cls.capacity} booked
          </Row>
          <Row icon={<PinIcon width={18} height={18} />}>{cls.room}</Row>
        </div>

        {cls.note ? (
          <p className="mt-4 rounded-xl bg-cream p-3 text-xs leading-relaxed text-charcoal-soft">
            {cls.note}
          </p>
        ) : null}
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-2xl bg-peach-soft px-4 py-3 text-sm text-charcoal-soft">
        <CheckCircle width={18} height={18} className="text-sage-deep" />
        {full
          ? "We'll notify you the moment a place opens."
          : "This will use one session credit from your active package."}
      </div>

      <button onClick={confirm} disabled={loading} className="btn-primary mt-4 w-full">
        {loading ? <Spinner /> : full ? "Join waitlist" : "Confirm booking"}
      </button>
    </Sheet>
  );
}

function Row({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-champagne">{icon}</span>
      <span>{children}</span>
    </div>
  );
}
