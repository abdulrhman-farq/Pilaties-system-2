"use client";

import { useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { useSession } from "@/store/session";
import { useToasts } from "@/store/toast";
import type { Locale } from "@/lib/types";

export default function SettingsPage() {
  const locale = useSession((s) => s.locale);
  const setLocale = useSession((s) => s.setLocale);
  const push = useToasts((s) => s.push);
  const [notif, setNotif] = useState(true);
  const [reminders, setReminders] = useState(true);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Settings" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <Group title="Language">
          <div className="flex gap-2 p-3">
            {(["en", "ar"] as Locale[]).map((l) => (
              <button
                key={l}
                onClick={() => {
                  setLocale(l);
                  push("success", l === "ar" ? "تم التغيير إلى العربية" : "Switched to English");
                }}
                className={`elan-tab flex-1 border ${
                  locale === l
                    ? "border-charcoal bg-charcoal text-cream"
                    : "border-honey bg-white text-charcoal-soft"
                }`}
              >
                {l === "en" ? "English" : "العربية"}
              </button>
            ))}
          </div>
        </Group>

        <Group title="Notifications">
          <Toggle label="Push notifications" value={notif} onChange={setNotif} />
          <Toggle label="Class reminders" value={reminders} onChange={setReminders} />
        </Group>

        <Group title="About">
          <Static label="Version" value="1.0.0" />
          <Static label="Studio" value="Al Olaya, Riyadh" />
        </Group>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5">
      <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-charcoal-faint">
        {title}
      </h3>
      <div className="divide-y divide-honey-soft overflow-hidden rounded-3xl bg-white shadow-card">
        {children}
      </div>
    </section>
  );
}

function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="flex w-full items-center justify-between p-4 text-left"
    >
      <span className="text-sm font-medium text-charcoal">{label}</span>
      <span
        className={`relative h-6 w-11 rounded-full transition ${
          value ? "bg-sage" : "bg-honey"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-cream shadow transition-all ${
            value ? "left-[1.4rem]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

function Static({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between p-4">
      <span className="text-sm text-charcoal-soft">{label}</span>
      <span className="text-sm font-medium text-charcoal">{value}</span>
    </div>
  );
}
