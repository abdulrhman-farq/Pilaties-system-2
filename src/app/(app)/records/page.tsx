"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { AppHeader } from "@/components/layout/AppHeader";
import {
  ClipboardIcon,
  TrashIcon,
  WaitlistIcon,
  CardIcon,
  SnowIcon,
  ReceiptIcon,
  RefreshIcon,
  ChevronRight,
} from "@/components/icons";

const ITEMS = [
  { href: "/records/sessions", label: "Classes / Sessions", desc: "Upcoming & past bookings", Icon: ClipboardIcon },
  { href: "/records/cancelled", label: "Cancelled", desc: "Classes you've cancelled", Icon: TrashIcon },
  { href: "/records/waitlist", label: "Waiting List", desc: "Where you're queued", Icon: WaitlistIcon },
  { href: "/records/membership", label: "Membership", desc: "Credits & validity", Icon: CardIcon },
  { href: "/records/alterations", label: "Alterations", desc: "Freeze or pause requests", Icon: SnowIcon },
  { href: "/records/payments", label: "Pending Payments", desc: "Outstanding balances", Icon: ReceiptIcon },
  { href: "/records/subscriptions", label: "Subscriptions", desc: "Recurring plans", Icon: RefreshIcon },
];

export default function RecordsPage() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="My Records" />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <div className="space-y-2.5">
          {ITEMS.map(({ href, label, desc, Icon }, i) => (
            <motion.div
              key={href}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.3) }}
            >
              <Link
                href={href}
                className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-card transition active:scale-[0.99]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-honey-soft text-champagne">
                  <Icon width={20} height={20} />
                </span>
                <div className="flex-1">
                  <p className="font-medium text-charcoal">{label}</p>
                  <p className="text-xs text-charcoal-soft">{desc}</p>
                </div>
                <ChevronRight width={18} height={18} className="text-charcoal-faint" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
