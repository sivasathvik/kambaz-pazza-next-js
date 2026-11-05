"use client";
// P1. Pazza Navigation Bar (PNB): fixed at the top of every Pazza screen.
// Logo, course number/name, Q&A + Manage Class tabs (active one highlighted),
// and the current user's name. Manage Class is hidden for students.
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import * as client from "./client";
import { isInstructor } from "./permissions";
import useCurrentUser from "./useCurrentUser";
import type { Course } from "./types";

// Height of this bar; FolderFilters sticks just below it.
export const PAZZA_NAV_HEIGHT = 48;

export default function PazzaNav() {
  const { cid } = useParams<{ cid: string }>();
  const pathname = usePathname() ?? "";
  const user = useCurrentUser();
  const [course, setCourse] = useState<Course | undefined>();

  useEffect(() => {
    let active = true;
    client.findCourse(cid).then((c) => {
      if (active) setCourse(c);
    });
    return () => {
      active = false;
    };
  }, [cid]);

  const base = `/courses/${cid}/pazza`;
  const onManage = pathname.startsWith(`${base}/manage`);
  const tabs = [
    { id: "wd-pazza-tab-qanda", label: "Q & A", href: base, active: !onManage, show: true },
    {
      id: "wd-pazza-tab-manage",
      label: "Manage Class",
      href: `${base}/manage`,
      active: onManage,
      show: isInstructor(user),
    },
  ];

  return (
    <nav
      id="wd-pazza-nav"
      className="sticky top-0 z-20 flex items-center gap-6 bg-[#3e6d9c] px-4 text-white"
      style={{ height: PAZZA_NAV_HEIGHT }}
    >
      <Link href={base} id="wd-pazza-logo" className="text-2xl font-semibold tracking-wide no-underline text-white">
        pazza
      </Link>
      <span id="wd-pazza-course" className="truncate font-semibold" title={course?.name}>
        {course ? course.number : cid}
        {course && <span className="ms-2 hidden font-normal lg:inline">{course.name}</span>}
      </span>
      <div className="flex items-center gap-4">
        {tabs
          .filter((t) => t.show)
          .map((t) => (
            <Link
              key={t.id}
              id={t.id}
              href={t.href}
              aria-current={t.active ? "page" : undefined}
              className={`whitespace-nowrap text-white ${
                t.active ? "font-bold underline underline-offset-4" : "no-underline opacity-90 hover:opacity-100"
              }`}
            >
              {t.label}
            </Link>
          ))}
      </div>
      <span id="wd-pazza-current-user" className="ms-auto flex items-center gap-2 whitespace-nowrap">
        <FaUserCircle />
        {user ? `${user.firstName} ${user.lastName}` : ""}
      </span>
    </nav>
  );
}
