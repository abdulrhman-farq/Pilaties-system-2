"use client";

import { AppHeader } from "@/components/layout/AppHeader";
import { EmptyState } from "@/components/ui/States";
import { ReceiptIcon } from "@/components/icons";

export default function PaymentsPage() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Pending Payments" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <EmptyState
          icon={<ReceiptIcon width={26} height={26} />}
          title="You're all settled"
          body="Any outstanding balances or unpaid invoices would appear here."
        />
      </div>
    </div>
  );
}
