"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  HomeIcon,
  CalendarIcon,
  CardIcon,
  RecordsIcon,
  UserIcon,
} from "@/components/icons";

const TABS = [
  { href: "/home", label: "Home", Icon: HomeIcon },
  { href: "/classes", label: "Classes", Icon: CalendarIcon },
  { href: "/memberships", label: "Memberships", Icon: CardIcon },
  { href: "/records", label: "Records", Icon: RecordsIcon },
  { href: "/profile", label: "Profile", Icon: UserIcon },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="sticky bottom-0 z-40 mt-auto border-t border-honey-soft bg-cream/95 backdrop-blur-md">
      <ul className="flex items-stretch justify-around px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {TABS.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className="relative flex flex-col items-center gap-1 py-1.5 text-[0.64rem] font-medium"
              >
                <span
                  className={
                    active ? "text-blush-deep" : "text-charcoal-faint transition-colors"
                  }
                >
                  <Icon width={23} height={23} />
                </span>
                <span className={active ? "text-charcoal" : "text-charcoal-faint"}>
                  {label}
                </span>
                {active ? (
                  <motion.span
                    layoutId="tab-dot"
                    className="absolute -top-0.5 h-1 w-1 rounded-full bg-champagne"
                  />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
