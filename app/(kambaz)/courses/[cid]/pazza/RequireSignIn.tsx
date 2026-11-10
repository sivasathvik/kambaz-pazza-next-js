"use client";
// P1. Pazza needs a signed-in user (posts you can see and what you can edit depend on it).
// A4 keeps the user in memory only, so after a page refresh you have to sign in again.
import Link from "next/link";
import { ReactNode } from "react";
import useCurrentUser from "./useCurrentUser";

export default function RequireSignIn({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  if (!user) {
    return (
      <div id="wd-pazza-signin-required" className="p-6">
        <p className="mb-2">Please sign in to use Pazza.</p>
        <Link href="/account/signin" className="text-[#3e6d9c] underline">
          Go to Sign in
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}
