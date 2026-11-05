// P1. Server layout for Manage Class: instructor guard + tabs on every /manage URL.
import { ReactNode } from "react";
import InstructorOnly from "./InstructorOnly";
import ManageTabs from "./ManageTabs";

export default function ManageLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <InstructorOnly>
      <div id="wd-pazza-manage">
        <ManageTabs />
        <div className="p-4">{children}</div>
      </div>
    </InstructorOnly>
  );
}
