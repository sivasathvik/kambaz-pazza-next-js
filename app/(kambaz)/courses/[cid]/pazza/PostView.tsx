"use client";
// ===== OWNER: P3 =====
// PLACEHOLDER from P1 so the QandA shell runs. P3 replaces the body (keep the props).
// TODO P3: header, details HTML, views (client.incrementViews(post._id, user._id) once on
// open, then reloadPosts()), folder tags (map post.folders ids -> folders), author
// (client.findUserById), Edit + Actions for canEdit(user, post), Answers.tsx (questions only),
// Followups.tsx. After delete: await client.deletePost(post._id); await onDeleted();
// QandA renders this with key={post._id}, so state resets when another post is opened.
import type { Folder, Post, User } from "./types";

export interface PostViewProps {
  user: User;
  post: Post;
  folders: Folder[];
  reloadPosts: () => Promise<void>; // call after edit / view count change
  onDeleted: () => Promise<void>; // QandA reloads and returns to Class at a Glance
}

export default function PostView({ post }: PostViewProps) {
  return (
    <div id="wd-pazza-post-view">
      <h2 className="text-3xl font-bold">{post.summary}</h2>
      <div dangerouslySetInnerHTML={{ __html: post.details }} />
    </div>
  );
}
