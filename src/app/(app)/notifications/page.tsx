"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import type { NotificationItem } from "@/lib/types";
import { relativeFromNow } from "@/lib/format";
import { NOW_ISO } from "@/lib/config";
import { AppHeader } from "@/components/layout/AppHeader";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { BellIcon, CalendarIcon, SparkleIcon, ClockIcon, CardIcon } from "@/components/icons";

export default function NotificationsPage() {
  const data = useAsync(() => repository.notifications(), []);

  useEffect(() => {
    repository.markNotificationsRead().catch(() => {});
  }, []);

  const list = data.data?.notifications ?? [];

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Notifications" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {data.loading ? (
          <ListSkeleton count={4} />
        ) : data.error ? (
          <ErrorState message={data.error} onRetry={data.refetch} />
        ) : list.length === 0 ? (
          <EmptyState
            icon={<BellIcon width={26} height={26} />}
            title="You're all caught up"
            body="Booking confirmations and studio news will appear here."
          />
        ) : (
          <div className="space-y-2.5">
            {list.map((n, i) => (
              <NotificationRow key={n.id} n={n} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function NotificationRow({ n, index }: { n: NotificationItem; index: number }) {
  const Icon =
    n.kind === "booking"
      ? CalendarIcon
      : n.kind === "membership"
        ? CardIcon
        : n.kind === "promo"
          ? SparkleIcon
          : ClockIcon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3) }}
      className={`flex gap-3.5 rounded-3xl p-4 shadow-card ${
        n.read ? "bg-white" : "bg-peach-soft"
      }`}
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-honey-soft text-champagne">
        <Icon width={20} height={20} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium text-charcoal">{n.title}</p>
          {!n.read ? <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blush" /> : null}
        </div>
        <p className="mt-0.5 text-sm leading-relaxed text-charcoal-soft">{n.body}</p>
        <p className="mt-1 text-[0.7rem] text-charcoal-faint">
          {relativeFromNow(n.date, NOW_ISO)}
        </p>
      </div>
    </motion.div>
  );
}
