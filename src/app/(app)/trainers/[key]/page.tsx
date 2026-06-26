"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import type { ClassInstance } from "@/lib/types";
import { weekdayShort, dayNum, timeFromIso } from "@/lib/format";
import { AppHeader } from "@/components/layout/AppHeader";
import { BookSheet } from "@/components/BookSheet";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { CalendarIcon } from "@/components/icons";

export default function TrainerPage() {
  const params = useParams();
  const key = Number(params.key);
  const data = useAsync(() => repository.trainer(key), [key]);
  const [selected, setSelected] = useState<ClassInstance | null>(null);
  const [open, setOpen] = useState(false);

  if (data.loading) {
    return (
      <div className="flex flex-1 flex-col">
        <AppHeader title="Instructor" back />
        <div className="space-y-4 p-5">
          <Skeleton className="h-28 w-full rounded-3xl" />
          <Skeleton className="h-24 w-full rounded-3xl" />
          <Skeleton className="h-32 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (data.error || !data.data) {
    return (
      <div className="flex flex-1 flex-col">
        <AppHeader title="Instructor" back />
        <ErrorState message={data.error ?? undefined} onRetry={data.refetch} />
      </div>
    );
  }

  const { trainer, upcoming } = data.data;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Instructor" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {/* Identity */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-peach to-honey p-5 shadow-soft"
        >
          <div
            className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-cream/70 font-serif text-3xl italic text-charcoal shadow-card"
          >
            {trainer.displayName.charAt(0)}
          </div>
          <div>
            <h2 className="font-serif text-2xl text-charcoal">{trainer.displayName}</h2>
            <p className="text-sm text-charcoal-soft">{trainer.specialty}</p>
          </div>
        </motion.div>

        {/* Bio */}
        <section className="mt-5">
          <h3 className="font-serif text-lg text-charcoal">About</h3>
          <div
            className="prose-elan mt-2 text-sm"
            dangerouslySetInnerHTML={{ __html: trainer.bio }}
          />
        </section>

        {/* Upcoming classes */}
        <section className="mt-6">
          <h3 className="font-serif text-lg text-charcoal">Upcoming classes</h3>
          {upcoming.length === 0 ? (
            <EmptyState
              icon={<CalendarIcon width={26} height={26} />}
              title="No upcoming classes"
              body={`${trainer.displayName} has no scheduled classes in the next two weeks.`}
            />
          ) : (
            <div className="mt-3 space-y-2.5">
              {upcoming.map((c, i) => (
                <motion.button
                  key={c.instanceKey}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.04, 0.3) }}
                  onClick={() => {
                    setSelected(c);
                    setOpen(true);
                  }}
                  className="flex w-full items-center gap-3.5 rounded-3xl bg-white p-3.5 text-left shadow-card transition active:scale-[0.99]"
                >
                  <div className="flex w-12 flex-col items-center rounded-2xl bg-honey-soft/60 py-2">
                    <span className="text-[0.6rem] font-semibold uppercase text-charcoal-soft">
                      {weekdayShort(c.start)}
                    </span>
                    <span className="font-serif text-lg text-charcoal">{dayNum(c.start)}</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-serif text-base text-charcoal">{c.title}</p>
                    <p className="text-xs text-charcoal-soft">
                      {timeFromIso(c.start)} · {c.room}
                    </p>
                  </div>
                  <span className="rounded-full bg-peach px-3 py-1.5 text-xs font-semibold text-charcoal">
                    Book
                  </span>
                </motion.button>
              ))}
            </div>
          )}
        </section>
      </div>

      <BookSheet cls={selected} open={open} onClose={() => setOpen(false)} onBooked={() => data.refetch()} />
    </div>
  );
}
