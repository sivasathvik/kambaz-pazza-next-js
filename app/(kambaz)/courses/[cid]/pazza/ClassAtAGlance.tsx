"use client";
// ===== OWNER: P2 =====
// Shown when no post is selected. Every count uses the posts this user can see.

import { useEffect, useState } from "react";
import * as client from "./client";
import { isInstructor } from "./permissions";
import type { Answer, Post, User } from "./types";

export interface ClassAtAGlanceProps {
  cid: string;
  user: User;
  posts: Post[]; // the posts this user can see
}

export default function ClassAtAGlance({ cid, posts, user }: ClassAtAGlanceProps) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [courseUsers, setCourseUsers] = useState<User[]>([]);

  useEffect(() => {
    const load = async () => {
      setAnswers(await client.findAnswersForCourse(cid));
      setCourseUsers(await client.findUsersForCourse(cid));
    };
    load();
  }, [cid]);

  // Only count answers belonging to posts this user can see.
  const visibleIds = posts.map((p) => p._id);
  const visibleAnswers = answers.filter((a) => visibleIds.includes(a.post));

  const unanswered = posts.filter(
    (p) => p.type === "QUESTION" && !visibleAnswers.some((a) => a.post === p._id)
  ).length;
  const unread = posts.filter((p) => !p.viewedBy.includes(user._id)).length;
  const instructorResponses = visibleAnswers.filter(
    (a) => a.authorRole === "INSTRUCTOR"
  ).length;
  const studentResponses = visibleAnswers.filter(
    (a) => a.authorRole === "STUDENT"
  ).length;
  const studentsEnrolled = courseUsers.filter((u) => !isInstructor(u)).length;

  const stats = [
    {
      id: "wd-pazza-unanswered",
      value: unanswered,
      label: unanswered === 1 ? "unanswered post" : "unanswered posts",
      empty: "no unanswered posts",
    },
    {
      id: "wd-pazza-unread",
      value: unread,
      label: unread === 1 ? "unread post" : "unread posts",
      empty: "no unread posts",
    },
    {
      id: "wd-pazza-total",
      value: posts.length,
      label: posts.length === 1 ? "total post" : "total posts",
      empty: "no posts",
    },
    {
      id: "wd-pazza-instructor-responses",
      value: instructorResponses,
      label:
        instructorResponses === 1
          ? "instructor response"
          : "instructor responses",
      empty: "no instructor responses",
    },
    {
      id: "wd-pazza-student-responses",
      value: studentResponses,
      label: studentResponses === 1 ? "student response" : "student responses",
      empty: "no student responses",
    },
    {
      id: "wd-pazza-students-enrolled",
      value: studentsEnrolled,
      label: studentsEnrolled === 1 ? "student enrolled" : "students enrolled",
      empty: "no students enrolled",
    },
  ];

  return (
    <div id="wd-pazza-class-at-a-glance">
      <h3 className="mb-4 text-xl font-semibold">Class at a Glance</h3>
      <div className="grid max-w-[640px] grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div
            key={s.id}
            id={s.id}
            className="rounded border border-neutral-300 p-3 text-center"
          >
            {s.value === 0 ? (
              <p className="text-sm text-neutral-500">{s.empty}</p>
            ) : (
              <>
                <p className="text-2xl font-semibold text-[#3e6d9c]">
                  {s.value}
                </p>
                <p className="text-sm text-neutral-600">{s.label}</p>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
