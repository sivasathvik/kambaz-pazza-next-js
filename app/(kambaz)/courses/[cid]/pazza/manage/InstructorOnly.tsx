"use client";
// P1. Protects every /pazza/manage URL: students are sent back to Q&A.
// (Phase 3 adds the real server-side check with requireInstructor.)
import { ReactNode, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import useCurrentUser from "../useCurrentUser";
import { isInstructor } from "../permissions";

export default function InstructorOnly({ children }: { children: ReactNode }) {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const user = useCurrentUser();
  const allowed = isInstructor(user);

  useEffect(() => {
    if (user && !allowed) router.replace(`/courses/${cid}/pazza`);
  }, [user, allowed, cid, router]);

  if (!user) return <div className="p-3">Loading...</div>;
  if (!allowed) return <div className="p-3">Only instructors can manage the class. Redirecting...</div>;
  return <>{children}</>;
}
