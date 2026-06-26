"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useSession } from "@/store/session";
import { AppFrame } from "@/components/layout/AppFrame";
import { LeafIcon, CalendarIcon, SparkleIcon, ArrowRight } from "@/components/icons";

const SLIDES = [
  {
    Icon: LeafIcon,
    title: "A studio that feels like a ritual",
    body: "Elan is a quiet, considered space for intentional movement. Reformer, Tower and Sculpt — in small, focused groups.",
  },
  {
    Icon: CalendarIcon,
    title: "Book in a breath",
    body: "Browse the week, reserve your spot, join a waitlist when classes fill, and manage everything from one calm place.",
  },
  {
    Icon: SparkleIcon,
    title: "Packages made for you",
    body: "Choose a session package, track your credits and validity, and let us remind you when it's time to move.",
  },
];

export default function OnboardingPage() {
  const [i, setI] = useState(0);
  const router = useRouter();
  const complete = useSession((s) => s.completeOnboarding);
  const last = i === SLIDES.length - 1;
  const { Icon, title, body } = SLIDES[i];

  function finish() {
    complete();
    router.replace("/login");
  }

  return (
    <AppFrame>
      <div className="flex flex-1 flex-col px-7 pb-8 pt-12">
        <div className="flex justify-end">
          <button onClick={finish} className="text-sm font-medium text-charcoal-faint">
            Skip
          </button>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <div className="mb-8 grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-peach to-honey text-charcoal shadow-lift">
                <Icon width={48} height={48} />
              </div>
              <h2 className="max-w-xs font-serif text-2xl leading-snug text-charcoal">
                {title}
              </h2>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-charcoal-soft">
                {body}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mb-7 flex justify-center gap-2">
          {SLIDES.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all ${
                idx === i ? "w-7 bg-champagne" : "w-1.5 bg-honey"
              }`}
            />
          ))}
        </div>

        <button
          onClick={() => (last ? finish() : setI((v) => v + 1))}
          className="btn-primary w-full"
        >
          {last ? "Begin" : "Continue"}
          <ArrowRight width={18} height={18} />
        </button>
      </div>
    </AppFrame>
  );
}
