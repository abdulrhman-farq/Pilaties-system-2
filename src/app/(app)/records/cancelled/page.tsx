"use client";

import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import { AppHeader } from "@/components/layout/AppHeader";
import { BookingCard } from "@/components/BookingCard";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { TrashIcon } from "@/components/icons";

export default function CancelledPage() {
  const data = useAsync(async () => {
    const [a, b] = await Promise.all([repository.bookings(1), repository.bookings(3)]);
    return [...a.bookings, ...b.bookings].filter((x) => x.isCancelled);
  }, []);

  const list = data.data ?? [];

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Cancelled" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {data.loading ? (
          <ListSkeleton count={3} />
        ) : data.error ? (
          <ErrorState message={data.error} onRetry={data.refetch} />
        ) : list.length === 0 ? (
          <EmptyState
            icon={<TrashIcon width={26} height={26} />}
            title="Nothing cancelled"
            body="Classes you cancel will be listed here."
          />
        ) : (
          <div className="space-y-3">
            {list.map((b, i) => (
              <BookingCard key={b.key} booking={b} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
