"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import type { UserMembership } from "@/lib/types";
import { longDate } from "@/lib/format";
import { NOW_ISO } from "@/lib/config";
import { AppHeader } from "@/components/layout/AppHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { CardIcon } from "@/components/icons";

export default function MembershipRecordPage() {
  const data = useAsync(() => repository.memberships(), []);
  const list = data.data?.userMemberships ?? [];

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Membership" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {data.loading ? (
          <div className="space-y-3">
            <Skeleton className="h-40 w-full rounded-3xl" />
            <Skeleton className="h-24 w-full rounded-3xl" />
          </div>
        ) : data.error ? (
          <ErrorState message={data.error} onRetry={data.refetch} />
        ) : list.length === 0 ? (
          <EmptyState
            icon={<CardIcon width={26} height={26} />}
            title="No active membership"
            body="Choose a session package to start booking classes."
            action={
              <Link href="/memberships" className="btn-blush">
                View packages
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {list.map((m, i) => (
              <MembershipPanel key={`${m.service}-${i}`} m={m} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MembershipPanel({ m, index }: { m: UserMembership; index: number }) {
  const expired = new Date(m.dateTo).getTime() < new Date(NOW_ISO).getTime();
  const status = !m.isActive || expired ? "Expired" : m.points <= 0 ? "Used up" : "Active";
  const pct = m.totalPoints > 0 ? Math.round((m.points / m.totalPoints) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.06, 0.3) }}
      className="overflow-hidden rounded-3xl bg-gradient-to-br from-peach via-blush to-honey p-5 shadow-soft"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="font-serif text-2xl text-charcoal">{m.service}</p>
          <p className="text-sm text-charcoal-soft">{m.option}</p>
        </div>
        <span
          className={`elan-pill ${
            status === "Active"
              ? "bg-cream/70 text-sage-deep"
              : "bg-charcoal/15 text-charcoal-soft"
          }`}
        >
          {status}
        </span>
      </div>

      <div className="mt-5">
        <div className="flex items-end justify-between">
          <span className="font-serif text-3xl text-charcoal">{m.points}</span>
          <span className="text-sm text-charcoal-soft">/ {m.totalPoints} credits</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream/60">
          <div className="h-full rounded-full bg-charcoal/70" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="mt-4 flex justify-between text-xs text-charcoal-soft">
        <span>From {longDate(m.dateFrom)}</span>
        <span>Until {longDate(m.dateTo)}</span>
      </div>
    </motion.div>
  );
}
