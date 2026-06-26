"use client";

import { ReactNode } from "react";
import { RefreshIcon } from "@/components/icons";

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center px-8 py-16 text-center">
      {icon ? (
        <div className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-peach-soft text-blush-deep">
          {icon}
        </div>
      ) : null}
      <h3 className="font-serif text-xl text-charcoal">{title}</h3>
      {body ? (
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-charcoal-soft">{body}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center px-8 py-16 text-center">
      <div className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-blush/30 text-blush-deep">
        <RefreshIcon width={26} height={26} />
      </div>
      <h3 className="font-serif text-xl text-charcoal">Something went wrong</h3>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-charcoal-soft">
        {message ?? "We couldn't load this just now. Please try again."}
      </p>
      {onRetry ? (
        <button onClick={onRetry} className="btn-ghost mt-6">
          <RefreshIcon width={18} height={18} /> Try again
        </button>
      ) : null}
    </div>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-cream/40 border-t-cream ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}
