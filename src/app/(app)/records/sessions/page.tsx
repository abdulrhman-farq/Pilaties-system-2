"use client";

import { useState } from "react";
import Link from "next/link";
import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import type { Booking } from "@/lib/types";
import { AppHeader } from "@/components/layout/AppHeader";
import { BookingCard } from "@/components/BookingCard";
import { CancelSheet } from "@/components/CancelSheet";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { ClipboardIcon, CalendarIcon } from "@/components/icons";

export default function SessionsPage() {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const bucket = tab === "upcoming" ? 1 : 3;
  const data = useAsync(() => repository.bookings(bucket), [bucket]);
  const [toCancel, setToCancel] = useState<Booking | null>(null);

  const list = (data.data?.bookings ?? []).filter((b) => !b.isCancelled);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Classes / Sessions" back />

      <div className="px-5 pt-4">
        <div className="flex gap-2">
          <Pill active={tab === "upcoming"} onClick={() => setTab("upcoming")}>
            Upcoming
          </Pill>
          <Pill active={tab === "past"} onClick={() => setTab("past")}>
            Past
          </Pill>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {data.loading ? (
          <ListSkeleton count={4} />
        ) : data.error ? (
          <ErrorState message={data.error} onRetry={data.refetch} />
        ) : list.length === 0 ? (
          <EmptyState
            icon={tab === "upcoming" ? <CalendarIcon width={26} height={26} /> : <ClipboardIcon width={26} height={26} />}
            title={tab === "upcoming" ? "No upcoming classes" : "No past classes yet"}
            body={
              tab === "upcoming"
                ? "Reserve your next session from the calendar."
                : "Your completed classes will appear here."
            }
            action={
              tab === "upcoming" ? (
                <Link href="/classes" className="btn-blush">
                  Browse classes
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-3">
            {list.map((b, i) => (
              <BookingCard key={b.key} booking={b} index={i} onCancel={setToCancel} />
            ))}
          </div>
        )}
      </div>

      <CancelSheet
        booking={toCancel}
        open={!!toCancel}
        onClose={() => setToCancel(null)}
        onCancelled={() => data.refetch()}
      />
    </div>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`elan-tab border ${
        active ? "border-charcoal bg-charcoal text-cream" : "border-honey bg-white text-charcoal-soft"
      }`}
    >
      {children}
    </button>
  );
}
