"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Field } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/States";
import { UserIcon, MailIcon, PhoneIcon, LockIcon, ChevronLeft } from "@/components/icons";
import { useToasts } from "@/store/toast";

export default function SignupPage() {
  const router = useRouter();
  const push = useToasts((s) => s.push);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !email.includes("@") || phone.length < 8) {
      push("error", "Please complete all fields.");
      return;
    }
    setLoading(true);
    // Mock: send OTP to verify phone, mirroring the source signup flow.
    setTimeout(() => {
      sessionStorage.setItem("elan-pending-name", name);
      router.push("/otp");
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

      <h1 className="font-serif text-3xl text-charcoal">Create your account</h1>
      <p className="mt-2 text-sm text-charcoal-soft">
        Join Elan and reserve your first class.
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        <Field icon={<UserIcon width={18} height={18} />} type="text" placeholder="Full name" value={name} onChange={setName} />
        <Field icon={<MailIcon width={18} height={18} />} type="email" placeholder="Email address" value={email} onChange={setEmail} />
        <Field icon={<PhoneIcon width={18} height={18} />} type="tel" inputMode="tel" placeholder="Phone number" value={phone} onChange={setPhone} />
        <Field icon={<LockIcon width={18} height={18} />} type="password" placeholder="Create a password" value={password} onChange={setPassword} />

        <p className="px-1 text-xs leading-relaxed text-charcoal-faint">
          By continuing you agree to Elan&apos;s{" "}
          <Link href="/legal/terms" className="text-blush-deep">Terms</Link> and{" "}
          <Link href="/legal/privacy" className="text-blush-deep">Privacy Policy</Link>.
        </p>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? <Spinner /> : "Send verification code"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-charcoal-soft">
        Already a member?{" "}
        <Link href="/login" className="font-semibold text-blush-deep">Sign in</Link>
      </p>
    </div>
  );
}
