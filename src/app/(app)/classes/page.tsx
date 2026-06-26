"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useAsync } from "@/hooks/useAsync";
import { repository } from "@/lib/api/repository";
import { NOW_ISO } from "@/lib/config";
import { BRANCH } from "@/lib/mock/data";
import { dateKey, weekdayShort } from "@/lib/format";
import type { ClassInstance } from "@/lib/types";
import { AppHeader } from "@/components/layout/AppHeader";
import { ClassCard } from "@/components/ClassCard";
import { BookSheet } from "@/components/BookSheet";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { CalendarIcon, ChevronDown } from "@/components/icons";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function ClassesPage() {
  const now = useMemo(() => new Date(NOW_ISO), []);
  // 14-day rolling window starting today
  const days = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const d = new Date(now.getTime() + i * 86400000);
        return d;
      }),
    [now],
  );

  const [selectedKey, setSelectedKey] = useState(dateKey(now));
  const classes = useAsync(
    () => repository.classesBetween(selectedKey, selectedKey),
    [selectedKey],
  );

  const [selected, setSelected] = useState<ClassInstance | null>(null);
  const [open, setOpen] = useState(false);

  const list = (classes.data?.classes ?? []).sort((a, b) => a.time - b.time);
  const selDate = new Date(`${selectedKey}T00:00:00`);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader
        title="Classes"
        subtitle={`${BRANCH.area} · Al Olaya`}
        right={
          <button className="grid h-9 w-9 place-items-center rounded-full bg-white text-charcoal shadow-card">
            <CalendarIcon width={18} height={18} />
          </button>
        }
      />

      {/* Branch switcher (single branch in this build) */}
      <div className="px-5 pt-3">
        <button className="flex items-center gap-1.5 text-sm font-medium text-charcoal-soft">
          {BRANCH.name}
          <ChevronDown width={15} height={15} />
        </button>
      </div>

      {/* Month label */}
      <p className="px-5 pt-3 font-serif text-lg text-charcoal">
        {MONTHS[selDate.getMonth()]} {selDate.getFullYear()}
      </p>

      {/* Day rail */}
      <div className="no-scrollbar mt-2 flex gap-2.5 overflow-x-auto px-5 pb-3">
        {days.map((d) => {
          const key = dateKey(d);
          const active = key === selectedKey;
          return (
            <button
              key={key}
              onClick={() => setSelectedKey(key)}
              className={`flex w-14 shrink-0 flex-col items-center gap-1 rounded-2xl py-2.5 transition ${
                active ? "bg-peach text-charcoal shadow-card" : "text-charcoal-faint"
              }`}
            >
              <span className="text-[0.65rem] font-semibold uppercase tracking-wide">
                {weekdayShort(d.toISOString())}
              </span>
              <span className={`font-serif text-lg ${active ? "text-charcoal" : "text-charcoal-soft"}`}>
                {d.getDate()}
              </span>
              {active ? <span className="h-1 w-1 rounded-full bg-champagne" /> : <span className="h-1" />}
            </button>
          );
        })}
      </div>

      {/* Class list */}
      <motion.div
        key={selectedKey}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 overflow-y-auto px-5 pb-6 pt-2"
      >
        {classes.loading ? (
          <ListSkeleton count={5} />
        ) : classes.error ? (
          <ErrorState message={classes.error} onRetry={classes.refetch} />
        ) : list.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon width={26} height={26} />}
            title="No classes scheduled"
            body="There are no classes on this day. Try another date."
          />
        ) : (
          <div className="space-y-3">
            {list.map((c, i) => (
              <ClassCard
                key={c.instanceKey}
                cls={c}
                index={i}
                onBook={(cls) => {
                  setSelected(cls);
                  setOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </motion.div>

      <BookSheet
        cls={selected}
        open={open}
        onClose={() => setOpen(false)}
        onBooked={() => classes.refetch()}
      />
    </div>
  );
}
