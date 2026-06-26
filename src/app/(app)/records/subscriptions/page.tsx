"use client";

import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { EmptyState } from "@/components/ui/States";
import { RefreshIcon } from "@/components/icons";

export default function SubscriptionsPage() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Subscriptions" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <EmptyState
          icon={<RefreshIcon width={26} height={26} />}
          title="No active subscriptions"
          body="Elan packages are one-time session credits. Recurring auto-renew plans would be managed here."
          action={
            <Link href="/memberships" className="btn-blush">
              Explore packages
            </Link>
          }
        />
      </div>
    </div>
  );
}
