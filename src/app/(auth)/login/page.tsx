"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { LogoMark } from "@/components/Logo";
import { Field } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/States";
import { MailIcon, LockIcon, ArrowRight } from "@/components/icons";
import { useSession } from "@/store/session";
import { useToasts } from "@/store/toast";

export default function LoginPage() {
  const router = useRouter();
  const login = useSession((s) => s.login);
  const push = useToasts((s) => s.push);
  const [email, setEmail] = useState("member@elanpilates.app");
  const [password, setPassword] = useState("•••••••••");
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) {
      push("error", "Please enter a valid email.");
      return;
    }
    setLoading(true);
    // Mock auth — no real credentials. Token issuance is simulated server-side.
    setTimeout(() => {
      login("Layla");
      router.replace("/home");
    }, 900);
  }

  return (
    <div className="flex flex-1 flex-col px-7 pb-10 pt-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center text-center"
      >
        <LogoMark size={60} />
        <h1 className="mt-5 font-serif text-3xl text-charcoal">Welcome back</h1>
        <p className="mt-2 text-sm text-charcoal-soft">
          Sign in to book your next session.
        </p>
      </motion.div>

      <form onSubmit={submit} className="mt-10 space-y-4">
        <Field
          icon={<MailIcon width={18} height={18} />}
          type="email"
          placeholder="Email address"
          value={email}
          onChange={setEmail}
        />
        <Field
          icon={<LockIcon width={18} height={18} />}
          type="password"
          placeholder="Password"
          value={password}
          onChange={setPassword}
        />

        <div className="flex justify-end">
          <Link href="/forgot" className="text-xs font-medium text-blush-deep">
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? <Spinner /> : (<>Sign in <ArrowRight width={18} height={18} /></>)}
        </button>
      </form>

      <div className="my-7 flex items-center gap-3 text-xs text-charcoal-faint">
        <span className="h-px flex-1 bg-honey" />
        or
        <span className="h-px flex-1 bg-honey" />
      </div>

      <button
        onClick={() => {
          login("Layla");
          router.replace("/home");
        }}
        className="btn-ghost w-full"
      >
        Continue as guest
      </button>

      <p className="mt-8 text-center text-sm text-charcoal-soft">
        New to Elan?{" "}
        <Link href="/signup" className="font-semibold text-blush-deep">
          Create an account
        </Link>
      </p>
    </div>
  );
}
