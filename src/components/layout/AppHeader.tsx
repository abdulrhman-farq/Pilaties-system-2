"use client";

// Reusable in-app header with optional back button, title/subtitle and right slot.

import { useRouter } from "next/navigation";
import { ReactNode } from "react";
import { ChevronLeft } from "@/components/icons";

export function AppHeader({
  title,
  subtitle,
  back,
  right,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  right?: ReactNode;
}) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-honey-soft/70 bg-cream/90 px-5 py-4 backdrop-blur-md">
      {back ? (
        <button
          onClick={() => router.back()}
          aria-label="Back"
          className="grid h-9 w-9 place-items-center rounded-full bg-white text-charcoal shadow-card"
        >
          <ChevronLeft width={18} height={18} />
        </button>
      ) : null}
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-serif text-xl text-charcoal">{title}</h1>
        {subtitle ? (
          <p className="truncate text-xs text-charcoal-soft">{subtitle}</p>
        ) : null}
      </div>
      {right}
    </header>
  );
}
