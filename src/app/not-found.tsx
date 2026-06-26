import Link from "next/link";
import { AppFrame } from "@/components/layout/AppFrame";

export default function NotFound() {
  return (
    <AppFrame>
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <p className="font-serif text-6xl italic text-blush">404</p>
        <h1 className="mt-4 font-serif text-2xl text-charcoal">Page not found</h1>
        <p className="mt-2 max-w-xs text-sm text-charcoal-soft">
          The page you&apos;re looking for has drifted off the mat.
        </p>
        <Link href="/home" className="btn-primary mt-6">
          Back to home
        </Link>
      </div>
    </AppFrame>
  );
}
