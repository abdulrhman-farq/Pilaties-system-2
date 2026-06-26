"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useToasts } from "@/store/toast";
import { CheckCircle, XIcon, BellIcon } from "@/components/icons";

export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[100] mx-auto flex max-w-md flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={() => dismiss(t.id)}
            className="pointer-events-auto flex w-full items-center gap-3 rounded-2xl border border-honey-soft bg-white/95 px-4 py-3 shadow-soft backdrop-blur"
          >
            <span
              className={
                t.kind === "success"
                  ? "text-sage-deep"
                  : t.kind === "error"
                    ? "text-blush-deep"
                    : "text-champagne"
              }
            >
              {t.kind === "success" ? (
                <CheckCircle width={20} height={20} />
              ) : t.kind === "error" ? (
                <XIcon width={20} height={20} />
              ) : (
                <BellIcon width={20} height={20} />
              )}
            </span>
            <p className="flex-1 text-sm font-medium text-charcoal">{t.message}</p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
