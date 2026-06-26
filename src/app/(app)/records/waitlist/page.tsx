"use client";

import Link from "next/link";
import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import { AppHeader } from "@/components/layout/AppHeader";
import { BookingCard } from "@/components/BookingCard";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { WaitlistIcon } from "@/components/icons";

export default function WaitlistPage() {
  const data = useAsync(() => repository.bookings(4), []);
  const list = (data.data?.bookings ?? []).filter((b) => !b.isCancelled);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Waiting List" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {data.loading ? (
          <ListSkeleton count={3} />
        ) : data.error ? (
          <ErrorState message={data.error} onRetry={data.refetch} />
        ) : list.length === 0 ? (
          <EmptyState
            icon={<WaitlistIcon width={26} height={26} />}
            title="You're not on any waitlist"
            body="When a class is full, join the waitlist and we'll notify you if a place opens."
            action={
              <Link href="/classes" className="btn-blush">
                Browse classes
              </Link>
            }
          />
        ) : (
          <>
            <p className="mb-3 rounded-2xl bg-honey-soft/60 px-4 py-3 text-xs leading-relaxed text-charcoal-soft">
              We&apos;ll move you into the class automatically and notify you the moment a
              place frees up. Positions are first-come, first-served.
            </p>
            <div className="space-y-3">
              {list.map((b, i) => (
                <BookingCard key={b.key} booking={b} index={i} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
