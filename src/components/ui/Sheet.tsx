"use client";

// Bottom sheet modal — the app-like primitive used for booking confirmation,
// checkout, branch switching, etc.

import { AnimatePresence, motion } from "framer-motion";
import { ReactNode, useEffect } from "react";
import { XIcon } from "@/components/icons";

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[90] flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            className="relative z-10 w-full max-w-md rounded-t-[2rem] border border-honey-soft bg-cream px-5 pb-8 pt-3 shadow-lift"
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-honey" />
            <div className="mb-4 flex items-center justify-between">
              {title ? (
                <h2 className="font-serif text-xl text-charcoal">{title}</h2>
              ) : (
                <span />
              )}
              <button
                onClick={onClose}
                aria-label="Close"
                className="grid h-9 w-9 place-items-center rounded-full bg-white text-charcoal-soft shadow-card"
              >
                <XIcon width={18} height={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
