"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useSession } from "@/store/session";
import { LogoMark } from "@/components/Logo";

export default function SplashPage() {
  const router = useRouter();
  const authed = useSession((s) => s.authed);
  const onboarded = useSession((s) => s.onboarded);

  useEffect(() => {
    const t = setTimeout(() => {
      if (!onboarded) router.replace("/onboarding");
      else if (!authed) router.replace("/login");
      else router.replace("/home");
    }, 1700);
    return () => clearTimeout(t);
  }, [authed, onboarded, router]);

  return (
    <main className="grid min-h-[100dvh] place-items-center bg-gradient-to-b from-cream via-peach-soft to-honey-soft">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-5"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        >
          <LogoMark size={72} />
        </motion.div>
        <div className="text-center">
          <h1 className="font-serif text-3xl tracking-wide text-charcoal">Elan</h1>
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.5em] text-champagne">
            Pilates
          </p>
        </div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-sm italic text-charcoal-soft"
        >
          Move with intention
        </motion.p>
      </motion.div>
    </main>
  );
}
