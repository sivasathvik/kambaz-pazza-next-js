"use client";
// ===== OWNER: P2 =====
// Posts list: hide/show toggle, New Post, search, folder filter, date accordions.
// Posts arrive already filtered by visibility (findPostsForCourse).

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import * as client from "./client";
import PostListItem from "./PostListItem";
import { groupPostsByDate, stripHtml } from "./utils/dates";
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
  const { cid } = useParams();
  const [authors, setAuthors] = useState<Record<string, User>>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  // Author names and roles, for the name line and the Instr badge.
  useEffect(() => {
    const loadAuthors = async () => {
      const users = await client.findUsersForCourse(cid as string);
      const byId: Record<string, User> = {};
      for (const u of users) byId[u._id] = u;
      setAuthors(byId);
    };
    loadAuthors();
  }, [cid]);

  // Folder filter, then search, then grouped by date. Groups arrive newest
  // first with the posts inside each already sorted.
  const groups = useMemo(() => {
    const term = search.trim().toLowerCase();
    const visible = posts.filter((p) => {
      if (selectedFolder && !p.folders.includes(selectedFolder)) return false;
      if (!term) return true;
      const haystack = (
        p.summary +
        " " +
        stripHtml(p.details)
      ).toLowerCase();
      return haystack.includes(term);
    });
    return groupPostsByDate(visible);
  }, [posts, selectedFolder, search]);

  const total = groups.reduce((n, g) => n + g.items.length, 0);

  if (!sidebarOpen) {
    return (
      <div className="p-2">
        <button
          type="button"
          id="wd-pazza-toggle-sidebar"
          onClick={toggleSidebar}
          aria-label="Show posts"
          title="Show posts"
          className="rounded border border-neutral-300 px-1 py-0.5 text-xs"
        >
          &#9658;
        </button>
      </div>
    );
  }

  return (
    <div id="wd-pazza-posts-sidebar" className="p-2 text-sm">
      <div className="flex justify-end">
        <button
          type="button"
          id="wd-pazza-toggle-sidebar"
          onClick={toggleSidebar}
          aria-label="Hide posts"
          title="Hide posts"
          className="rounded border border-neutral-300 px-1 py-0.5 text-xs"
        >
          &#9668;
        </button>
      </div>

      <div className="my-2 flex gap-2">
        <button
          type="button"
          id="wd-pazza-new-post"
          onClick={onNewPost}
          className="shrink-0 rounded bg-[#3e6d9c] px-2 py-1 text-white"
        >
          New Post
        </button>
        <label htmlFor="wd-pazza-search" className="sr-only">
          Search posts
        </label>
        <input
          id="wd-pazza-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search or add a post..."
          className="min-w-0 flex-1 rounded border border-neutral-300 px-2"
        />
      </div>

      {total === 0 && (
        <p className="text-neutral-500">
          {posts.length === 0 ? "No posts yet." : "No posts match."}
        </p>
      )}

      {groups.map((group) => (
        <div key={group.key} className="mb-2">
          <button
            type="button"
            onClick={() =>
              setCollapsed((c) => ({ ...c, [group.key]: !c[group.key] }))
            }
            aria-expanded={!collapsed[group.key]}
            className="flex w-full items-center gap-1 bg-neutral-100 px-2 py-1 text-left text-xs font-semibold uppercase text-neutral-600"
          >
            <span>{collapsed[group.key] ? "\u25B8" : "\u25BE"}</span>
            <span>{group.label}</span>
            <span className="ms-auto font-normal">{group.items.length}</span>
          </button>

          {!collapsed[group.key] &&
            group.items.map((post) => (
              <PostListItem
                key={post._id}
                post={post}
                author={authors[post.author]}
                selected={post._id === selectedPostId}
                onSelect={() => onSelectPost(post._id)}
              />
            ))}
        </div>
      ))}
    </div>
  );
}
