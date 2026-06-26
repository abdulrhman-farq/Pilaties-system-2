"use client";

import Link from "next/link";
import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import { formatMoney } from "@/lib/format";
import { AppHeader } from "@/components/layout/AppHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { WalletIcon, SparkleIcon } from "@/components/icons";

export default function WalletPage() {
  const wallet = useAsync(() => repository.wallet(), []);
  const memberships = useAsync(() => repository.memberships(), []);
  const active = memberships.data?.userMemberships.find((m) => m.isActive);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Wallet & credits" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {/* Balance card */}
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-charcoal to-charcoal-soft p-6 text-cream shadow-soft">
          <div className="flex items-center gap-2 text-cream/70">
            <WalletIcon width={18} height={18} />
            <span className="text-xs uppercase tracking-wider">Wallet balance</span>
          </div>
          {wallet.loading ? (
            <Skeleton className="mt-3 h-9 w-32 bg-cream/20" />
          ) : wallet.error ? (
            <p className="mt-3 text-sm text-cream/70">Unavailable</p>
          ) : (
            <p className="mt-2 font-serif text-4xl">{formatMoney(wallet.data?.balance ?? 0)}</p>
          )}
          <p className="mt-2 text-xs text-cream/60">
            Use your balance towards any package at checkout.
          </p>
        </div>

        {/* Credits */}
        <div className="mt-4 rounded-3xl bg-white p-5 shadow-card">
          <div className="flex items-center gap-2 text-champagne">
            <SparkleIcon width={18} height={18} />
            <span className="text-xs uppercase tracking-wider text-charcoal-soft">
              Session credits
            </span>
          </div>
          {memberships.loading ? (
            <Skeleton className="mt-3 h-8 w-24" />
          ) : active ? (
            <>
              <p className="mt-2 font-serif text-3xl text-charcoal">
                {active.points}
                <span className="ml-1 text-base text-charcoal-soft">/ {active.totalPoints}</span>
              </p>
              <p className="text-sm text-charcoal-soft">{active.service} · {active.option}</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-charcoal-soft">No active package.</p>
          )}
          <Link href="/memberships" className="btn-blush mt-4 w-full">
            Add a package
          </Link>
        </div>

        {memberships.error ? (
          <ErrorState message={memberships.error} onRetry={memberships.refetch} />
        ) : null}
      </div>
    </div>
  );
}
