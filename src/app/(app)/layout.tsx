"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppFrame } from "@/components/layout/AppFrame";
import { BottomNav } from "@/components/layout/BottomNav";
import { useSession } from "@/store/session";
import { repository } from "@/lib/api/repository";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const authed = useSession((s) => s.authed);
  const [ready, setReady] = useState(false);

  // Auth guard. Zustand persist hydrates on mount, so wait a tick before deciding.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (!authed) router.replace("/login");
      else setReady(true);
    });
    return () => cancelAnimationFrame(id);
  }, [authed, router]);

  // Register device for push on entry (mirrors HAR UpdateNotificationId).
  useEffect(() => {
    if (ready) repository.registerDevice([3504]).catch(() => {});
  }, [ready]);

  if (!ready) {
    return (
      <AppFrame>
        <div className="grid flex-1 place-items-center">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-honey border-t-champagne" />
        </div>
      </AppFrame>
    );
  }

  return (
    <AppFrame>
      <div className="flex flex-1 flex-col overflow-hidden">{children}</div>
      <BottomNav />
    </AppFrame>
  );
}
