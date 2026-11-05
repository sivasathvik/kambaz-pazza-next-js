"use client";
// ===== OWNER: P2 =====
// PLACEHOLDER from P1 so the QandA shell runs. P2 replaces the body (keep the props).
// TODO P2: triangle points left when open / right when hidden, search (summary + details,
// case-insensitive, HTML stripped), filter by selectedFolder (post.folders includes it),
// newest first, date accordions (utils/dates.ts), PostListItem.tsx, highlight selectedPostId.
import type { Folder, Post, User } from "./types";

export interface PostsSidebarProps {
  user: User;
  posts: Post[]; // already filtered by visibility (findPostsForCourse)
  folders: Folder[];
  selectedFolder: string | null; // folder _id
  selectedPostId: string | null; // post _id
  search: string;
  setSearch: (search: string) => void;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  onSelectPost: (postId: string) => void;
  onNewPost: () => void;
}

export default function PostsSidebar({
  posts,
  selectedFolder,
  selectedPostId,
  search,
  setSearch,
  sidebarOpen,
  toggleSidebar,
  onSelectPost,
  onNewPost,
}: PostsSidebarProps) {
  const toggle = (
    <button
      type="button"
      id="wd-pazza-toggle-sidebar"
      aria-label={sidebarOpen ? "Hide list of posts" : "Show list of posts"}
      onClick={toggleSidebar}
      className="px-2 py-1 text-neutral-600"
    >
      {sidebarOpen ? "◀" : "▶"}
    </button>
  );
  if (!sidebarOpen) return <div id="wd-pazza-posts-sidebar">{toggle}</div>;

  const shown = posts.filter((p) => !selectedFolder || p.folders.includes(selectedFolder));
  return (
    <div id="wd-pazza-posts-sidebar" className="p-2 text-sm">
      {toggle}
      <div className="my-2 flex gap-2">
        <button type="button" id="wd-pazza-new-post" onClick={onNewPost} className="rounded bg-[#3e6d9c] px-2 py-1 text-white">
          New Post
        </button>
        <label htmlFor="wd-pazza-search" className="sr-only">Search posts</label>
        <input
          id="wd-pazza-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search or add a post..."
          className="min-w-0 flex-1 rounded border border-neutral-300 px-2"
        />
      </div>
      {shown.length === 0 && <p className="text-neutral-500">No posts yet.</p>}
      {shown.map((p) => (
        <button
          key={p._id}
          type="button"
          onClick={() => onSelectPost(p._id)}
          className={`block w-full border-b border-neutral-200 p-2 text-left ${p._id === selectedPostId ? "bg-amber-100" : ""}`}
        >
          <b>{p.summary}</b>
        </button>
      ))}
    </div>
  );
}
