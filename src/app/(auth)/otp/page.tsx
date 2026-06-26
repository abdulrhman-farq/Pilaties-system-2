"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/States";
import { ChevronLeft } from "@/components/icons";
import { useSession } from "@/store/session";
import { useToasts } from "@/store/toast";

export default function OtpPage() {
  const router = useRouter();
  const login = useSession((s) => s.login);
  const push = useToasts((s) => s.push);
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  function setDigit(i: number, v: string) {
    const d = v.replace(/\D/g, "").slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[i] = d;
      return next;
    });
    if (d && i < 3) refs.current[i + 1]?.focus();
  }

  function verify() {
    if (digits.join("").length < 4) {
      push("error", "Enter the 4-digit code.");
      return;
    }
    setLoading(true);
    // Mock: any 4 digits verify (demo). Real flow validates server-side.
    setTimeout(() => {
      const name = sessionStorage.getItem("elan-pending-name") || "Member";
      login(name.split(" ")[0]);
      router.replace("/home");
    }, 900);
  }

  return (
    <div className="flex flex-1 flex-col px-7 pb-10 pt-12">
      <button
        onClick={() => router.back()}
        className="mb-6 grid h-9 w-9 place-items-center rounded-full bg-white text-charcoal shadow-card"
      >
        <ChevronLeft width={18} height={18} />
      </button>

      <h1 className="font-serif text-3xl text-charcoal">Verify your number</h1>
      <p className="mt-2 text-sm text-charcoal-soft">
        We sent a 4-digit code to your phone. Enter it below to continue.
      </p>

      <div className="mt-10 flex justify-center gap-3">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={d}
            onChange={(e) => setDigit(i, e.target.value)}
            inputMode="numeric"
            maxLength={1}
            className="h-16 w-14 rounded-2xl border border-honey bg-white text-center font-serif text-2xl text-charcoal outline-none focus:border-champagne focus:ring-2 focus:ring-champagne/20"
          />
        ))}
      </div>

      <button onClick={verify} disabled={loading} className="btn-primary mt-10 w-full">
        {loading ? <Spinner /> : "Verify & continue"}
      </button>

      <button
        onClick={() => push("info", "A new code is on its way.")}
        className="mt-5 text-center text-sm font-medium text-blush-deep"
      >
        Resend code
      </button>
    </div>
  );
}
