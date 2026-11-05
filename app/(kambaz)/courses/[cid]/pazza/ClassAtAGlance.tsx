"use client";
// ===== OWNER: P2 =====
// PLACEHOLDER from P1 so the QandA shell runs. P2 replaces the body (keep the props).
// TODO P2: unread (viewedBy lacks user._id), unanswered (QUESTION with no answers),
// total posts, instructor/student responses (client.findAnswersForCourse(cid) by authorRole),
// students enrolled (client.findUsersForCourse(cid) minus isInstructor).
import type { Post, User } from "./types";

export interface ClassAtAGlanceProps {
  cid: string;
  user: User;
  posts: Post[]; // the posts this user can see
}

export default function ClassAtAGlance({ posts }: ClassAtAGlanceProps) {
  return (
    <div id="wd-pazza-class-at-a-glance">
      <h3 className="text-xl font-semibold">Class at a Glance</h3>
      <p>{posts.length} total posts</p>
    </div>
  );
}
