"use client";

import { ReactNode } from "react";

export function Field({
  icon,
  type,
  placeholder,
  value,
  onChange,
  inputMode,
  maxLength,
}: {
  icon?: ReactNode;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  inputMode?: "text" | "numeric" | "tel" | "email";
  maxLength?: number;
}) {
  return (
    <label className="relative block">
      {icon ? (
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-charcoal-faint">
          {icon}
        </span>
      ) : null}
      <input
        type={type}
        inputMode={inputMode}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`elan-input ${icon ? "pl-11" : ""}`}
      />
    </label>
  );
}
