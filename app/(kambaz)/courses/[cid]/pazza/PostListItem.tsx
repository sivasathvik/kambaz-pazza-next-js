"use client";
// ===== OWNER: P2 =====
// One row in the posts sidebar.

import { formatPostTime, stripHtml } from "./utils/dates";
import type { Post, User } from "./types";
import { isInstructor } from "./permissions";

export interface PostListItemProps {
  post: Post;
  author?: User;
  selected: boolean;
  onSelect: () => void;
}

export default function PostListItem({
  post,
  author,
  selected,
  onSelect,
}: PostListItemProps) {
  const preview = stripHtml(post.details);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`block w-full border-b border-neutral-200 px-2 py-2 text-left ${
        selected ? "bg-amber-100" : "hover:bg-neutral-50"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <b className="min-w-0 flex-1 break-words">{post.summary}</b>
        <span className="shrink-0 text-xs text-neutral-500">
          {formatPostTime(post.createdAt)}
        </span>
      </div>

      <div className="mt-0.5 flex items-center gap-1 text-xs text-neutral-500">
        {isInstructor(author) && (
          <span className="rounded bg-[#3e6d9c] px-1 text-white">Instr</span>
        )}
        <span>
          {author ? `${author.firstName} ${author.lastName}` : "Unknown"}
        </span>
        {post.visibility === "SELECTED" && (
          <span className="rounded bg-neutral-200 px-1">private</span>
        )}
      </div>

      <p
        className="mt-1 overflow-hidden text-xs text-neutral-600"
        style={{
          display: "-webkit-box",
          WebkitLineClamp: 4,
          WebkitBoxOrient: "vertical",
        }}
      >
        {preview}
      </p>
    </button>
  );
}
