import { AppFrame } from "@/components/layout/AppFrame";
import { AppHeader } from "@/components/layout/AppHeader";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppFrame>
      <AppHeader title="Legal" back />
      <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
    </AppFrame>
  );
}
