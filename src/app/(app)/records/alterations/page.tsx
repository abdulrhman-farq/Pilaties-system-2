"use client";

import { AppHeader } from "@/components/layout/AppHeader";
import { EmptyState } from "@/components/ui/States";
import { SnowIcon } from "@/components/icons";
import { useToasts } from "@/store/toast";

export default function AlterationsPage() {
  const push = useToasts((s) => s.push);
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Alterations" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <div className="rounded-3xl bg-honey-soft/60 p-4 text-sm leading-relaxed text-charcoal-soft">
          Need to pause your membership? You can request a freeze of up to 30 days once
          per validity period. Credits and validity are extended for the frozen days.
        </div>
        <button
          onClick={() => push("info", "Freeze request submitted for review.")}
          className="btn-ghost mt-4 w-full"
        >
          Request a freeze
        </button>
        <div className="mt-6">
          <EmptyState
            icon={<SnowIcon width={26} height={26} />}
            title="No alterations yet"
            body="Freeze, pause and extension requests will appear here."
          />
        </div>
      </div>
    </div>
  );
}
