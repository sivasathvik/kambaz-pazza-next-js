"use client";

import { AiOutlineDashboard } from "react-icons/ai";
import { IoCalendarOutline } from "react-icons/io5";
import { LiaBookSolid, LiaCogSolid } from "react-icons/lia";
import { FaCircleQuestion, FaInbox, FaRegCircleUser } from "react-icons/fa6";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { label: "Dashboard", path: "/dashboard", id: "wd-dashboard-link", icon: AiOutlineDashboard },
  { label: "Courses", path: "/dashboard", id: "wd-course-link", icon: LiaBookSolid },
  { label: "Calendar", path: "/calendar", id: "wd-calendar-link", icon: IoCalendarOutline },
  { label: "Inbox", path: "/inbox", id: "wd-inbox-link", icon: FaInbox },
  { label: "Labs", path: "/labs", id: "wd-labs-link", icon: LiaCogSolid },
  { label: "History", path: "/history", id: "wd-history-link", icon: IoCalendarOutline },
] as const;

const tile =
  "flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] leading-tight no-underline transition-colors";

export default function KambazNavigation() {
  const pathname = usePathname() ?? "";
  const accountActive = pathname.includes("/account");

  return (
    <nav
      id="wd-kambaz-navigation"
      className="fixed bottom-0 top-0 z-20 hidden w-[92px] flex-col overflow-y-auto bg-black md:flex"
    >
      <a
        href="https://www.northeastern.edu/"
        id="wd-neu-link"
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center py-4"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/NEU.png"
          width={44}
          height={44}
          alt="Northeastern University"
        />
      </a>

      <Link
        href="/account"
        id="wd-account-link"
        className={`${tile} ${
          accountActive
            ? "bg-white font-medium text-red-700"
            : "text-white hover:bg-neutral-800"
        }`}
      >
        <FaRegCircleUser
          className={`text-[22px] ${
            accountActive ? "text-red-700" : "text-white"
          }`}
        />
        <span>Account</span>
      </Link>

      {LINKS.map((link) => {
        const active =
          link.label === "Courses"
            ? pathname.includes("/courses")
            : pathname.includes(link.path);
        const Icon = link.icon;
        return (
          <Link
            key={link.label}
            href={link.path}
            id={link.id}
            className={`${tile} ${
              active
                ? "bg-white font-medium text-red-700"
                : "text-white hover:bg-neutral-800"
            }`}
          >
            <Icon className="text-[22px] text-red-600" />
            <span>{link.label}</span>
          </Link>
        );
      })}

      <Link
        href="/labs"
        id="wd-ai-nav-help"
        className={`${tile} mt-auto text-white hover:bg-neutral-800`}
      >
        <FaCircleQuestion className="text-[22px] text-red-600" />
        <span>Help</span>
      </Link>
    </nav>
  );
}
