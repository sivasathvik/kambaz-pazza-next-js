// P1. Server component: wraps every Pazza screen with the fixed Pazza Navigation Bar.
// Screens below the bar need a signed-in user (RequireSignIn).
import { ReactNode } from "react";
import PazzaNav from "./PazzaNav";
import RequireSignIn from "./RequireSignIn";

export default function PazzaLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div id="wd-pazza" className="border border-neutral-300 bg-white">
      <PazzaNav />
      <RequireSignIn>{children}</RequireSignIn>
    </div>
  );
}
