"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Spinner } from "@/components/ui/States";
import type { Package, PriceOption, Wallet } from "@/lib/types";
import { repository } from "@/lib/api/repository";
import { useToasts } from "@/store/toast";
import { formatMoney } from "@/lib/format";
import { CheckIcon, WalletIcon, SparkleIcon } from "@/components/icons";

export function CheckoutSheet({
  pkg,
  option,
  wallet,
  open,
  onClose,
  onDone,
}: {
  pkg: Package | null;
  option: PriceOption | null;
  wallet: Wallet | null;
  open: boolean;
  onClose: () => void;
  onDone?: () => void;
}) {
  const [useWallet, setUseWallet] = useState(false);
  const [loading, setLoading] = useState(false);
  const push = useToasts((s) => s.push);

  if (!pkg || !option) return null;

  const walletBalance = wallet?.balance ?? 0;
  const walletApplied = useWallet ? Math.min(walletBalance, option.amount) : 0;
  const due = option.amount - walletApplied;

  async function pay() {
    if (!option) return;
    setLoading(true);
    try {
      await repository.checkout(option.key, useWallet);
      push("success", `${pkg!.title} package activated.`);
      onDone?.();
      onClose();
    } catch (e) {
      push("error", e instanceof Error ? e.message : "Checkout failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Checkout">
      <div className="rounded-2xl bg-white p-4 shadow-card">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-peach-soft text-blush-deep">
            <SparkleIcon width={22} height={22} />
          </span>
          <div>
            <h3 className="font-serif text-lg text-charcoal">{pkg.title}</h3>
            <p className="text-xs text-charcoal-soft">{option.title}</p>
          </div>
        </div>

        <ul className="mt-4 space-y-2 text-sm text-charcoal-soft">
          <Line>{pkg.sessions} session credits</Line>
          <Line>Valid for {Math.round(pkg.maxEnrollmentDays / 30) || 1} month(s)</Line>
          <Line>Book any class, any instructor</Line>
        </ul>
      </div>

      {/* Wallet toggle */}
      {walletBalance > 0 ? (
        <button
          onClick={() => setUseWallet((v) => !v)}
          className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-white p-4 text-left shadow-card"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-honey-soft text-champagne">
            <WalletIcon width={20} height={20} />
          </span>
          <div className="flex-1">
            <p className="text-sm font-medium text-charcoal">Use wallet balance</p>
            <p className="text-xs text-charcoal-soft">{formatMoney(walletBalance)} available</p>
          </div>
          <span
            className={`grid h-6 w-6 place-items-center rounded-full border ${
              useWallet ? "border-sage-deep bg-sage-soft text-sage-deep" : "border-honey"
            }`}
          >
            {useWallet ? <CheckIcon width={14} height={14} /> : null}
          </span>
        </button>
      ) : null}

      {/* Totals */}
      <div className="mt-3 rounded-2xl bg-cream p-4">
        <Row label="Package" value={formatMoney(option.amount)} />
        {walletApplied > 0 ? (
          <Row label="Wallet" value={`– ${formatMoney(walletApplied)}`} muted />
        ) : null}
        <div className="my-2 h-px bg-honey" />
        <Row label="Total due" value={formatMoney(due)} bold />
      </div>

      <button onClick={pay} disabled={loading} className="btn-primary mt-4 w-full">
        {loading ? <Spinner /> : `Pay ${formatMoney(due)}`}
      </button>
      <p className="mt-3 text-center text-[0.7rem] text-charcoal-faint">
        Secure mock checkout — no real payment is processed.
      </p>
    </Sheet>
  );
}

function Line({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <CheckIcon width={16} height={16} className="text-sage-deep" />
      {children}
    </li>
  );
}

function Row({
  label,
  value,
  bold,
  muted,
}: {
  label: string;
  value: string;
  bold?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-0.5 text-sm">
      <span className={muted ? "text-sage-deep" : "text-charcoal-soft"}>{label}</span>
      <span className={`${bold ? "font-serif text-lg text-charcoal" : "font-medium text-charcoal"} ${muted ? "text-sage-deep" : ""}`}>
        {value}
      </span>
    </div>
  );
}
