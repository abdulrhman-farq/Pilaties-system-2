"use client";

import { AppHeader } from "@/components/layout/AppHeader";
import { BRANCH } from "@/lib/mock/data";
import { PhoneIcon, MailIcon, PinIcon, ClockIcon } from "@/components/icons";

export default function ContactPage() {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <AppHeader title="Contact the studio" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <div className="relative h-40 overflow-hidden rounded-3xl bg-gradient-to-br from-peach via-blush to-honey shadow-soft">
          <span className="absolute bottom-4 left-5 font-serif text-2xl italic text-cream/90">
            Elan · Al Olaya
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          <Row icon={<PinIcon width={20} height={20} />} label="Address" value={BRANCH.address} />
          <Row icon={<PhoneIcon width={20} height={20} />} label="Phone" value="+966 11 000 0000" />
          <Row icon={<MailIcon width={20} height={20} />} label="Email" value="hello@elanpilates.app" />
          <Row icon={<ClockIcon width={20} height={20} />} label="Hours" value="Sat–Thu · 8:00 AM – 9:00 PM" />
        </div>

        <a href="tel:+966110000000" className="btn-primary mt-5 w-full">
          Call the studio
        </a>
      </div>
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-card">
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-honey-soft text-champagne">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[0.7rem] uppercase tracking-wide text-charcoal-faint">{label}</p>
        <p className="text-sm font-medium text-charcoal">{value}</p>
      </div>
    </div>
  );
}
