"use client";
// ===== OWNER: P3 =====
// Post Screen for one post: views, summary, details, folders, author,
// Edit + Actions (instructors and the author), then Answers (questions only)
// and follow-up discussions.
// QandA renders this with key={post._id}, so state resets when another post opens.
// Phase 2: views, edit and delete go through P2's store/postsStore.ts, so the
// posts list updates by itself (no reloadPosts needed).
import { useEffect, useRef, useState } from "react";
import { usePostsStore } from "./store/postsStore";
import { canEdit } from "./permissions";
import RichTextEditor, { isEditorEmpty } from "./RichTextEditor";
import ActionsMenu from "./ActionsMenu";
import Answers from "./Answers";
import Followups from "./Followups";
import useAuthors, { authorName } from "./useAuthors";
import { formatTimestamp } from "./utils/timestamps";
import type { Folder, Post, User } from "./types";

export interface PostViewProps {
  user: User;
  post: Post;
  folders: Folder[];
  reloadPosts: () => Promise<void>; // Phase 1 only; kept so QandA's props don't change
  onDeleted: () => Promise<void>; // QandA reloads and returns to Class at a Glance
}

export default function PostView({ user, post, folders, onDeleted }: PostViewProps) {
  const markViewed = usePostsStore((s) => s.markViewed);
  const editPost = usePostsStore((s) => s.editPost);
  const removePost = usePostsStore((s) => s.removePost);
  const authors = useAuthors([post.author]);
  const allowed = canEdit(user, post);

  const [editing, setEditing] = useState(false);
  const [summary, setSummary] = useState(post.summary);
  const [details, setDetails] = useState(post.details);
  const [errors, setErrors] = useState<{ summary?: string; details?: string }>({});

  // Count the view once when the post is opened (the ref also survives
  // React's double effect run in development).
  const counted = useRef(false);
  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    markViewed(post._id, user._id);
  }, [post._id, user._id, markViewed]);

  const folderNames = post.folders
    .map((id) => folders.find((f) => f._id === id)?.name)
    .filter((n): n is string => !!n);

  const startEdit = () => {
    setSummary(post.summary);
    setDetails(post.details);
    setErrors({});
    setEditing(true);
  };

  const save = async () => {
    const next = {
      summary: summary.trim() ? "" : "Summary is required.",
      details: isEditorEmpty(details) ? "Details are required." : "",
    };
    setErrors(next);
    if (next.summary || next.details) return;
    await editPost({ ...post, summary: summary.trim(), details });
    setEditing(false);
  };

  const remove = async () => {
    if (!window.confirm("Delete this post? Its answers and follow-ups will be deleted too.")) return;
    await removePost(post._id);
    await onDeleted();
  };

  return (
    <div id="wd-pazza-post-view">
      <article className="rounded border border-neutral-300 p-4">
        <div className="mb-2 flex items-center gap-2 text-sm text-neutral-600">
          <span id="wd-pazza-post-type" className="font-semibold capitalize">
            {post.type === "QUESTION" ? "question" : "note"}
          </span>
          {post.visibility === "SELECTED" && (
            <span className="rounded bg-neutral-200 px-1 text-xs">private</span>
          )}
          <span
            id="wd-pazza-post-views"
            className="ms-auto rounded bg-[#3e6d9c] px-2 py-0.5 text-xs font-semibold text-white"
          >
            {post.views} {post.views === 1 ? "view" : "views"}
          </span>
          {allowed && !editing && (
            <ActionsMenu id="wd-pazza-post-actions" onEdit={startEdit} onDelete={remove} />
          )}
        </div>

        {editing ? (
          <div id="wd-pazza-post-edit" className="space-y-3">
            <div>
              <label htmlFor="wd-pazza-post-edit-summary" className="mb-1 block font-semibold">
                Summary
              </label>
              <input
                id="wd-pazza-post-edit-summary"
                type="text"
                maxLength={100}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Enter a one line summary, 100 characters or less"
                className="w-full rounded border border-neutral-300 px-2 py-1"
              />
              {errors.summary && <p className="mt-1 text-sm text-red-600">{errors.summary}</p>}
            </div>
            <div>
              <span className="mb-1 block font-semibold">Details</span>
              <RichTextEditor id="wd-pazza-post-edit-details" value={details} onChange={setDetails} />
              {errors.details && <p className="mt-1 text-sm text-red-600">{errors.details}</p>}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={save} className="rounded bg-[#3e6d9c] px-3 py-1 text-white">
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded border border-neutral-300 px-3 py-1"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 id="wd-pazza-post-summary" className="mb-3 text-3xl font-bold break-words">
              {post.summary}
            </h2>
            <div
              id="wd-pazza-post-details"
              className="wd-pazza-html mb-3 break-words"
              dangerouslySetInnerHTML={{ __html: post.details }}
            />
          </>
        )}

        <div id="wd-pazza-post-folders" className="mb-3 flex flex-wrap gap-1">
          {folderNames.map((name) => (
            <span key={name} className="rounded bg-sky-100 px-2 py-0.5 text-sm text-[#3e6d9c]">
              {name}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-3 border-t border-neutral-200 pt-2 text-sm text-neutral-600">
          {allowed && !editing && (
            <button
              type="button"
              id="wd-pazza-post-edit-button"
              onClick={startEdit}
              className="rounded bg-[#3e6d9c] px-3 py-0.5 text-white"
            >
              Edit
            </button>
          )}
          <span id="wd-pazza-post-author" className="ms-auto">
            Posted by <b>{authorName(authors[post.author])}</b> · {formatTimestamp(post.createdAt)}
          </span>
        </div>
      </article>

      {post.type === "QUESTION" && <Answers post={post} user={user} />}
      <Followups post={post} user={user} />
    </div>
  );
}
