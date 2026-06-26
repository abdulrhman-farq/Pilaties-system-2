"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useSession } from "@/store/session";
import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import { BRANCH } from "@/lib/mock/data";
import { NOW_ISO } from "@/lib/config";
import { dateKey, formatMoney } from "@/lib/format";
import type { ClassInstance } from "@/lib/types";
import { LogoMark } from "@/components/Logo";
import { BellIcon, PinIcon, CalendarIcon, ChevronRight, WalletIcon, SparkleIcon } from "@/components/icons";
import { CapacityRing } from "@/components/CapacityRing";
import { ClassCard } from "@/components/ClassCard";
import { TrainerChip } from "@/components/TrainerCard";
import { BookSheet } from "@/components/BookSheet";
import { ListSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";

export default function HomePage() {
  const memberName = useSession((s) => s.memberName);
  const today = dateKey(new Date(NOW_ISO));

  const classes = useAsync(() => repository.classesBetween(today, today), [today]);
  const trainers = useAsync(() => repository.trainers(), []);
  const wallet = useAsync(() => repository.wallet(), []);
  const memberships = useAsync(() => repository.memberships(), []);

  const [selected, setSelected] = useState<ClassInstance | null>(null);
  const [open, setOpen] = useState(false);

  const todays = classes.data?.classes ?? [];
  const upcomingToday = todays.filter((c) => c.isExpired === 0);
  const active = memberships.data?.userMemberships.find((m) => m.isActive && m.points > 0);

  // Category rings by capacity load (purely presentational, brand-styled)
  const categories = buildCategories(todays);

  function book(cls: ClassInstance) {
    setSelected(cls);
    setOpen(true);
  }

  return (
    <div className="flex-1 overflow-y-auto pb-6">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pb-3 pt-5">
        <Link href="/notifications" aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-full bg-white text-charcoal shadow-card">
          <BellIcon width={20} height={20} />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-blush" />
        </Link>
        <div className="text-center">
          <p className="text-sm text-charcoal-soft">Hello, {memberName}</p>
          <p className="font-serif text-base text-charcoal">Welcome to Elan</p>
        </div>
        <LogoMark size={40} />
      </header>

      {/* Hero */}
      <div className="px-5">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative h-44 overflow-hidden rounded-3xl shadow-soft"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-peach via-blush to-honey" />
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.6), transparent 45%)" }} />
          <StudioMotif />
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-charcoal/70 px-3 py-1.5 text-xs font-medium text-cream backdrop-blur">
            <PinIcon width={14} height={14} />
            {BRANCH.area} · Al Olaya
          </div>
        </motion.div>
      </div>

      {/* Wallet + active membership strip */}
      <div className="mt-4 grid grid-cols-2 gap-3 px-5">
        <Link href="/wallet" className="elan-card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-honey-soft text-champagne">
            <WalletIcon width={20} height={20} />
          </span>
          <div className="min-w-0">
            <p className="text-[0.7rem] text-charcoal-faint">Wallet</p>
            {wallet.loading ? (
              <Skeleton className="mt-1 h-4 w-14" />
            ) : (
              <p className="font-serif text-base text-charcoal">
                {formatMoney(wallet.data?.balance ?? 0)}
              </p>
            )}
          </div>
        </Link>
        <Link href="/records/membership" className="elan-card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-peach-soft text-blush-deep">
            <SparkleIcon width={20} height={20} />
          </span>
          <div className="min-w-0">
            <p className="text-[0.7rem] text-charcoal-faint">Credits</p>
            {memberships.loading ? (
              <Skeleton className="mt-1 h-4 w-14" />
            ) : (
              <p className="font-serif text-base text-charcoal">
                {active ? `${active.points} left` : "No package"}
              </p>
            )}
          </div>
        </Link>
      </div>

      {/* Calendar CTA */}
      <div className="mt-4 px-5">
        <Link href="/classes">
          <motion.div
            whileTap={{ scale: 0.99 }}
            className="flex items-center gap-4 rounded-3xl bg-blush px-5 py-5 text-charcoal shadow-soft"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-cream/70">
              <CalendarIcon width={24} height={24} />
            </span>
            <div className="flex-1">
              <p className="font-serif text-lg leading-tight">The week ahead</p>
              <p className="text-sm text-charcoal-soft">View the class calendar</p>
            </div>
            <ChevronRight width={20} height={20} />
          </motion.div>
        </Link>
      </div>

      {/* Class categories */}
      <section className="mt-7">
        <h2 className="px-5 font-serif text-lg text-charcoal">Class levels</h2>
        {classes.loading ? (
          <div className="mt-4 flex justify-around px-5">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-20 w-20 rounded-full" />
            ))}
          </div>
        ) : (
          <div className="mt-4 flex justify-around px-5">
            {categories.map((c) => (
              <CapacityRing key={c.label} taken={c.taken} capacity={c.capacity} label={c.label} />
            ))}
          </div>
        )}
      </section>

      {/* Today's classes */}
      <section className="mt-7">
        <div className="flex items-center justify-between px-5">
          <h2 className="font-serif text-lg text-charcoal">Today&apos;s classes</h2>
          <Link href="/classes" className="text-xs font-semibold text-blush-deep">
            View all
          </Link>
        </div>
        <div className="mt-3 space-y-3 px-5">
          {classes.loading ? (
            <ListSkeleton count={3} />
          ) : classes.error ? (
            <ErrorState message={classes.error} onRetry={classes.refetch} />
          ) : upcomingToday.length === 0 ? (
            <EmptyState
              icon={<CalendarIcon width={26} height={26} />}
              title="No more classes today"
              body="Browse the full calendar to plan your week."
              action={<Link href="/classes" className="btn-blush">Open calendar</Link>}
            />
          ) : (
            upcomingToday.slice(0, 4).map((c, i) => (
              <ClassCard key={c.instanceKey} cls={c} index={i} onBook={book} />
            ))
          )}
        </div>
      </section>

      {/* Instructors */}
      <section className="mt-7">
        <h2 className="px-5 font-serif text-lg text-charcoal">Our instructors</h2>
        {trainers.loading ? (
          <div className="mt-4 flex gap-4 px-5">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-16 rounded-full" />
            ))}
          </div>
        ) : (
          <div className="no-scrollbar mt-4 flex gap-4 overflow-x-auto px-5 pb-2">
            {(trainers.data?.trainers ?? []).map((t) => (
              <TrainerChip key={t.key} trainer={t} />
            ))}
          </div>
        )}
      </section>

      <BookSheet
        cls={selected}
        open={open}
        onClose={() => setOpen(false)}
        onBooked={() => {
          classes.refetch();
          memberships.refetch();
        }}
      />
    </div>
  );
}

function buildCategories(classes: ClassInstance[]) {
  const sum = (arr: ClassInstance[]) =>
    arr.reduce(
      (acc, c) => ({ taken: acc.taken + c.booked, capacity: acc.capacity + c.capacity }),
      { taken: 0, capacity: 0 },
    );
  const beginner = sum(classes.filter((c) => /reformer flow|signature/i.test(c.title)));
  const intermediate = sum(classes.filter((c) => /sculpt/i.test(c.title)));
  const advanced = sum(classes.filter((c) => /tower|private|upper|lower/i.test(c.title)));
  return [
    { label: "Foundation", taken: beginner.taken || 1, capacity: beginner.capacity || 6 },
    { label: "Intermediate", taken: intermediate.taken || 2, capacity: intermediate.capacity || 6 },
    { label: "Advanced", taken: advanced.taken || 3, capacity: advanced.capacity || 6 },
  ];
}

function StudioMotif() {
  return (
    <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 400 180" fill="none" preserveAspectRatio="xMidYMid slice">
      <path d="M30 150 Q120 60 200 150 T380 150" stroke="#3D3531" strokeWidth="1.5" opacity="0.4" />
      <path d="M0 120 Q120 40 240 120 T420 120" stroke="#FBF7F1" strokeWidth="1.5" opacity="0.5" />
      <circle cx="320" cy="50" r="26" stroke="#FBF7F1" strokeWidth="1.5" opacity="0.5" />
    </svg>
  );
}
