// P1. Server component: wraps every Pazza screen with the fixed Pazza Navigation Bar.
import { ReactNode } from "react";
import PazzaNav from "./PazzaNav";

export default function PazzaLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div id="wd-pazza" className="border border-neutral-300 bg-white">
      <PazzaNav />
      {children}
    </div>
  );
}
