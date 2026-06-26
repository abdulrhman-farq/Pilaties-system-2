"use client";

import { useState } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { ChevronDown } from "@/components/icons";

const FAQ = [
  {
    q: "How do session credits work?",
    a: "Each package gives you a number of session credits valid for a set period. Booking a class uses one credit; cancelling in time returns it.",
  },
  {
    q: "When can I book a class?",
    a: "Booking opens roughly two weeks before each class and closes when it starts. Full classes offer a waitlist.",
  },
  {
    q: "What is your cancellation policy?",
    a: "Cancel at least 12 hours before your class to get your credit back. Later cancellations may forfeit the credit.",
  },
  {
    q: "How does the waitlist work?",
    a: "Join the waitlist on a full class and we'll notify you automatically if a place opens, first-come first-served.",
  },
  {
    q: "Can I freeze my membership?",
    a: "Yes — request a freeze of up to 30 days once per validity period from Records → Alterations.",
  },
];

export default function HelpPage() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Help & support" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <h3 className="font-serif text-lg text-charcoal">Frequently asked</h3>
        <div className="mt-3 space-y-2.5">
          {FAQ.map((f, i) => (
            <div key={i} className="overflow-hidden rounded-3xl bg-white shadow-card">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between gap-3 p-4 text-left"
              >
                <span className="font-medium text-charcoal">{f.q}</span>
                <ChevronDown
                  width={18}
                  height={18}
                  className={`shrink-0 text-charcoal-faint transition-transform ${
                    open === i ? "rotate-180" : ""
                  }`}
                />
              </button>
              {open === i ? (
                <p className="px-4 pb-4 text-sm leading-relaxed text-charcoal-soft">{f.a}</p>
              ) : null}
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-3xl bg-honey-soft/60 p-5 text-center">
          <p className="font-serif text-lg text-charcoal">Still need a hand?</p>
          <p className="mt-1 text-sm text-charcoal-soft">Our team is happy to help.</p>
          <Link href="/contact" className="btn-primary mt-4 w-full">
            Contact the studio
          </Link>
        </div>
      </div>
    </div>
  );
}
