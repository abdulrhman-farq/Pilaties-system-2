"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import type { Measurement } from "@/lib/types";
import { useSession } from "@/store/session";
import { useToasts } from "@/store/toast";
import { AppHeader } from "@/components/layout/AppHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  SettingsIcon,
  BellIcon,
  WalletIcon,
  HeartIcon,
  PhoneIcon,
  ChevronRight,
  MailIcon,
  StarIcon,
} from "@/components/icons";

export default function ProfilePage() {
  const router = useRouter();
  const data = useAsync(() => repository.profile(), []);
  const memberName = useSession((s) => s.memberName);
  const logout = useSession((s) => s.logout);
  const push = useToasts((s) => s.push);

  const profile = data.data?.profile;
  const measurements = data.data?.measurements ?? [];

  function signOut() {
    logout();
    push("info", "You've been signed out.");
    router.replace("/login");
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader
        title="Profile"
        right={
          <Link
            href="/settings"
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-charcoal shadow-card"
          >
            <SettingsIcon width={18} height={18} />
          </Link>
        }
      />

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {/* Identity card */}
        <div className="flex flex-col items-center rounded-3xl bg-gradient-to-br from-peach to-honey p-6 shadow-soft">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-cream/80 font-serif text-3xl italic text-charcoal shadow-card">
            {memberName.charAt(0)}
          </div>
          <h2 className="mt-3 font-serif text-2xl text-charcoal">{memberName}</h2>
          {data.loading ? (
            <Skeleton className="mt-2 h-3 w-40" />
          ) : (
            <p className="mt-1 text-sm text-charcoal-soft">{profile?.email}</p>
          )}
          <span className="mt-3 elan-pill bg-cream/70 text-champagne">
            <StarIcon width={14} height={14} /> Elan Member · {profile?.id}
          </span>
        </div>

        {/* Measurements */}
        <section className="mt-6">
          <h3 className="font-serif text-lg text-charcoal">Body measurements</h3>
          {data.loading ? (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {measurements.map((m) => (
                <MeasureTile key={m.code} m={m} />
              ))}
            </div>
          )}
        </section>

        {/* Quick links */}
        <section className="mt-6 space-y-2.5">
          <Row href="/wallet" icon={<WalletIcon width={20} height={20} />} label="Wallet & credits" />
          <Row href="/notifications" icon={<BellIcon width={20} height={20} />} label="Notifications" />
          <Row href="/records/membership" icon={<HeartIcon width={20} height={20} />} label="My membership" />
          <Row href="/contact" icon={<PhoneIcon width={20} height={20} />} label="Contact the studio" />
          <Row href="/help" icon={<MailIcon width={20} height={20} />} label="Help & support" />
          <Row href="/settings" icon={<SettingsIcon width={20} height={20} />} label="Settings" />
        </section>

        <button onClick={signOut} className="btn-ghost mt-6 w-full">
          Sign out
        </button>
        <p className="mt-5 text-center text-xs text-charcoal-faint">
          Elan Pilates · v1.0.0
        </p>
      </div>
    </div>
  );
}

function MeasureTile({ m }: { m: Measurement }) {
  const unit: Record<Measurement["code"], string> = {
    AGE: "yrs",
    HEIGHT: "cm",
    WEIGHT: "kg",
    BMI: "",
  };
  const label: Record<Measurement["code"], string> = {
    AGE: "Age",
    HEIGHT: "Height",
    WEIGHT: "Weight",
    BMI: "BMI",
  };
  return (
    <div className="rounded-2xl bg-white p-3 text-center shadow-card">
      <p className="font-serif text-xl text-charcoal">{m.value}</p>
      <p className="text-[0.6rem] text-charcoal-faint">{unit[m.code]}</p>
      <p className="mt-1 text-[0.65rem] font-medium text-charcoal-soft">{label[m.code]}</p>
    </div>
  );
}

function Row({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-card transition active:scale-[0.99]"
    >
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-honey-soft text-champagne">
        {icon}
      </span>
      <span className="flex-1 font-medium text-charcoal">{label}</span>
      <ChevronRight width={18} height={18} className="text-charcoal-faint" />
    </Link>
  );
}
