"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Field } from "@/components/ui/Field";
import { Spinner, EmptyState } from "@/components/ui/States";
import { MailIcon, ChevronLeft, CheckCircle } from "@/components/icons";
import { useToasts } from "@/store/toast";

export default function ForgotPage() {
  const router = useRouter();
  const push = useToasts((s) => s.push);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) {
      push("error", "Please enter a valid email.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 800);
  }

  return (
    <div className="flex flex-1 flex-col px-7 pb-10 pt-12">
      <button
        onClick={() => router.back()}
        className="mb-6 grid h-9 w-9 place-items-center rounded-full bg-white text-charcoal shadow-card"
      >
        <ChevronLeft width={18} height={18} />
      </button>

      {sent ? (
        <EmptyState
          icon={<CheckCircle width={28} height={28} />}
          title="Check your inbox"
          body={`We've sent reset instructions to ${email}.`}
          action={
            <Link href="/login" className="btn-primary">
              Back to sign in
            </Link>
          }
        />
      ) : (
        <>
          <h1 className="font-serif text-3xl text-charcoal">Reset password</h1>
          <p className="mt-2 text-sm text-charcoal-soft">
            Enter your email and we&apos;ll send you a link to set a new password.
          </p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <Field
              icon={<MailIcon width={18} height={18} />}
              type="email"
              placeholder="Email address"
              value={email}
              onChange={setEmail}
            />
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? <Spinner /> : "Send reset link"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
