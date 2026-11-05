"use client";
// P1. Manage Class tabs. Only Manage Folders is required/implemented; the rest are shown disabled.
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

const TABS = [
  { label: "General Settings" },
  { label: "Customize Q&A" },
  { label: "Manage Folders", segment: "folders" },
  { label: "Manage Enrollment" },
  { label: "Create Groups" },
  { label: "Customize Course Page" },
  { label: "Pazza Network Settings" },
];

export default function ManageTabs() {
  const { cid } = useParams<{ cid: string }>();
  const pathname = usePathname() ?? "";
  return (
    <div id="wd-pazza-manage-tabs" className="flex flex-wrap gap-1 border-b border-neutral-300 px-3 text-sm">
      {TABS.map((t) => {
        if (!t.segment) {
          return (
            <span key={t.label} aria-disabled="true" className="cursor-not-allowed px-3 py-2 text-neutral-400">
              {t.label}
            </span>
          );
        }
        const href = `/courses/${cid}/pazza/manage/${t.segment}`;
        const active = pathname.startsWith(href);
        return (
          <Link
            key={t.label}
            id={`wd-pazza-manage-tab-${t.segment}`}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`px-3 py-2 ${
              active ? "border-b-2 border-[#3e6d9c] font-bold text-[#3e6d9c]" : "text-[#3e6d9c] no-underline"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
