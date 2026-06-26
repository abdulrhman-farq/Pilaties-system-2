"use client";

import { useState } from "react";
import Link from "next/link";
import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import { BRANCH } from "@/lib/mock/data";
import type { Package, PriceOption } from "@/lib/types";
import { AppHeader } from "@/components/layout/AppHeader";
import { PackageCard } from "@/components/PackageCard";
import { CheckoutSheet } from "@/components/CheckoutSheet";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { ChevronDown, CardIcon, SparkleIcon } from "@/components/icons";

type Tab = "packages" | "offers";

export default function MembershipsPage() {
  const data = useAsync(() => repository.memberships(), []);
  const wallet = useAsync(() => repository.wallet(), []);
  const [tab, setTab] = useState<Tab>("packages");
  const [sel, setSel] = useState<{ pkg: Package; option: PriceOption } | null>(null);
  const [open, setOpen] = useState(false);

  const packages = data.data?.packages ?? [];
  const options = data.data?.options ?? [];
  const active = data.data?.userMemberships.find((m) => m.isActive);

  const offerKeys = new Set([5824]); // Summer edition group
  const visible = packages.filter((p) =>
    tab === "offers" ? offerKeys.has(p.groupKey) : !offerKeys.has(p.groupKey),
  );

  function optionFor(pkg: Package) {
    return options.find((o) => o.serviceKey === pkg.serviceKey);
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader
        title="Memberships"
        subtitle={`${BRANCH.area} · Al Olaya`}
        right={
          <button className="flex items-center gap-1 text-xs font-medium text-charcoal-soft">
            <ChevronDown width={15} height={15} />
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto px-5 pb-6 pt-3">
        {/* Active membership banner */}
        {active ? (
          <Link
            href="/records/membership"
            className="mb-4 flex items-center gap-3 rounded-3xl bg-gradient-to-br from-peach to-honey p-4 shadow-soft"
          >
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-cream/70 text-blush-deep">
              <SparkleIcon width={22} height={22} />
            </span>
            <div className="flex-1">
              <p className="font-serif text-base text-charcoal">{active.service}</p>
              <p className="text-xs text-charcoal-soft">
                {active.points} of {active.totalPoints} credits remaining
              </p>
            </div>
          </Link>
        ) : null}

        {/* Tabs */}
        <div className="mb-4 flex gap-2">
          <TabButton active={tab === "packages"} onClick={() => setTab("packages")}>
            Session Packages
          </TabButton>
          <TabButton active={tab === "offers"} onClick={() => setTab("offers")}>
            Summer Offers
          </TabButton>
        </div>

        {data.loading ? (
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-3xl" />
            ))}
          </div>
        ) : data.error ? (
          <ErrorState message={data.error} onRetry={data.refetch} />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<CardIcon width={26} height={26} />}
            title="No offers right now"
            body="Check back soon for seasonal packages."
          />
        ) : (
          <div className="space-y-3">
            {visible.map((pkg, i) => {
              const option = optionFor(pkg);
              return (
                <PackageCard
                  key={pkg.serviceKey}
                  pkg={pkg}
                  option={option}
                  index={i}
                  onSelect={() => {
                    if (option) {
                      setSel({ pkg, option });
                      setOpen(true);
                    }
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      <CheckoutSheet
        pkg={sel?.pkg ?? null}
        option={sel?.option ?? null}
        wallet={wallet.data}
        open={open}
        onClose={() => setOpen(false)}
        onDone={() => {
          data.refetch();
          wallet.refetch();
        }}
      />
    </div>
  );
}

function TabButton({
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
        active
          ? "border-charcoal bg-charcoal text-cream"
          : "border-honey bg-white text-charcoal-soft"
      }`}
    >
      {children}
    </button>
  );
}
