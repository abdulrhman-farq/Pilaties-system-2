// Centers the experience in a phone-width column. On large screens it reads as a
// device preview against a warm canvas; on mobile it's edge-to-edge.

import { ReactNode } from "react";

export function AppFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="min-h-[100dvh] bg-honey-soft/40 sm:py-6">
      <div
        className={`relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col bg-cream sm:min-h-[calc(100dvh-3rem)] sm:rounded-[2.25rem] sm:shadow-lift sm:ring-1 sm:ring-honey-soft ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
