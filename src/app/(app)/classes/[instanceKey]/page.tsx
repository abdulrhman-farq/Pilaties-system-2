"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import { longDate, timeRange } from "@/lib/format";
import { AppHeader } from "@/components/layout/AppHeader";
import { BookSheet } from "@/components/BookSheet";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { ClockIcon, UsersIcon, PinIcon, LockIcon, CalendarIcon, ChevronRight } from "@/components/icons";

export default function ClassDetailPage() {
  const params = useParams();
  const instanceKey = Number(params.instanceKey);
  const detail = useAsync(() => repository.classDetail(instanceKey), [instanceKey]);
  const [open, setOpen] = useState(false);

  if (detail.loading) {
    return (
      <div className="flex flex-1 flex-col">
        <AppHeader title="Class" back />
        <div className="space-y-4 p-5">
          <Skeleton className="h-44 w-full rounded-3xl" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-24 w-full rounded-3xl" />
          <Skeleton className="h-20 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (detail.error || !detail.data) {
    return (
      <div className="flex flex-1 flex-col">
        <AppHeader title="Class" back />
        <ErrorState message={detail.error ?? undefined} onRetry={detail.refetch} />
      </div>
    );
  }

  const { instance: cls, trainer } = detail.data;
  const full = cls.booked >= cls.capacity;
  const bookable = cls.isExpired === 0;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Class details" back />

      <div className="flex-1 overflow-y-auto pb-28">
        {/* Hero */}
        <div className="px-5 pt-3">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative h-44 overflow-hidden rounded-3xl shadow-soft"
            style={{ background: `linear-gradient(140deg, ${cls.color ?? "#EBB8A6"}, #E7D6BC)` }}
          >
            <span className="absolute bottom-4 left-5 font-serif text-3xl italic text-cream/90">
              {cls.title}
            </span>
            {cls.isMemberOnly ? (
              <span className="absolute right-4 top-4 elan-pill bg-charcoal/70 text-cream">
                <LockIcon width={13} height={13} /> Members only
              </span>
            ) : null}
          </motion.div>
        </div>

        {/* Title + status */}
        <div className="px-5 pt-5">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl text-charcoal">{cls.title}</h1>
            <span
              className={`elan-pill ${
                !bookable
                  ? "bg-honey-soft text-charcoal-faint"
                  : full
                    ? "bg-blush/25 text-blush-deep"
                    : "bg-sage-soft/50 text-sage-deep"
              }`}
            >
              {!bookable ? "Closed" : full ? "Waitlist only" : `${cls.capacity - cls.booked} seats left`}
            </span>
          </div>
          <p className="mt-1 text-sm text-charcoal-soft">{longDate(cls.start)}</p>
        </div>

        {/* Info grid */}
        <div className="mt-5 grid grid-cols-2 gap-3 px-5">
          <InfoTile icon={<ClockIcon width={20} height={20} />} label="Time" value={timeRange(cls.start, cls.end)} />
          <InfoTile icon={<CalendarIcon width={20} height={20} />} label="Duration" value={`${cls.duration} minutes`} />
          <InfoTile icon={<UsersIcon width={20} height={20} />} label="Capacity" value={`${cls.booked} / ${cls.capacity} booked`} />
          <InfoTile icon={<PinIcon width={20} height={20} />} label="Studio" value={cls.room} />
        </div>

        {/* Note */}
        {cls.note ? (
          <div className="mt-5 px-5">
            <div className="rounded-3xl bg-honey-soft/60 p-4">
              <p className="text-sm leading-relaxed text-charcoal-soft">{cls.note}</p>
            </div>
          </div>
        ) : null}

        {/* Instructor */}
        {trainer ? (
          <div className="mt-5 px-5">
            <h2 className="font-serif text-lg text-charcoal">Instructor</h2>
            <Link
              href={`/trainers/${trainer.key}`}
              className="mt-3 flex items-center gap-4 rounded-3xl bg-white p-4 shadow-card"
            >
              <span
                className="grid h-14 w-14 place-items-center rounded-full font-serif text-xl italic text-charcoal"
                style={{ background: trainer.color ?? "#EBB8A6" }}
              >
                {trainer.displayName.charAt(0)}
              </span>
              <div className="flex-1">
                <p className="font-serif text-lg text-charcoal">{trainer.displayName}</p>
                <p className="text-xs text-charcoal-soft">{trainer.specialty}</p>
              </div>
              <ChevronRight width={18} height={18} className="text-charcoal-faint" />
            </Link>
          </div>
        ) : null}
      </div>

      {/* Sticky book bar */}
      {bookable ? (
        <div className="absolute inset-x-0 bottom-0 border-t border-honey-soft bg-cream/95 px-5 py-4 backdrop-blur-md">
          <button onClick={() => setOpen(true)} className={full ? "btn-blush w-full" : "btn-primary w-full"}>
            {full ? "Join the waitlist" : "Book this class"}
          </button>
        </div>
      ) : null}

      <BookSheet cls={cls} open={open} onClose={() => setOpen(false)} onBooked={() => detail.refetch()} />
    </div>
  );
}

function InfoTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-white p-4 shadow-card">
      <span className="text-champagne">{icon}</span>
      <p className="mt-2 text-[0.7rem] uppercase tracking-wide text-charcoal-faint">{label}</p>
      <p className="text-sm font-medium text-charcoal">{value}</p>
    </div>
  );
}
