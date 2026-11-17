"use client";
// ===== OWNER: P3 =====
// Follow-up discussions with nested replies.
// A discussion has parent: null; a reply's parent is the id of what it answers.
// FollowupItem renders itself for its children (recursive), so nesting is unlimited.
// Resolved/Unresolved, Edit and Delete: instructors and the author (canEdit).
// Phase 2: follow-ups live in store/followupsStore.ts; its actions call client.ts.
import { useEffect, useState } from "react";
import { useFollowupsStore } from "./store/followupsStore";
import { canEdit } from "./permissions";
import ActionsMenu from "./ActionsMenu";
import useAuthors, { authorName } from "./useAuthors";
import { formatTimestamp } from "./utils/timestamps";
import type { Followup, Post, User } from "./types";

const NO_FOLLOWUPS: Followup[] = [];

export default function Followups({ post, user }: { post: Post; user: User }) {
  const storePostId = useFollowupsStore((s) => s.postId);
  const storeFollowups = useFollowupsStore((s) => s.followups);
  const loadFollowups = useFollowupsStore((s) => s.loadFollowups);
  const addFollowup = useFollowupsStore((s) => s.addFollowup);
  // Only show follow-ups once the store holds this post's follow-ups.
  const followups = storePostId === post._id ? storeFollowups : NO_FOLLOWUPS;
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadFollowups(post._id);
  }, [post._id, loadFollowups]);
  const authors = useAuthors(followups.map((f) => f.author));
  const discussions = followups.filter((f) => f.parent === null);

  const start = async () => {
    if (!text.trim()) return setError("Write something before posting.");
    await addFollowup({
      post: post._id,
      parent: null,
      author: user._id,
      text: text.trim(),
      resolved: false,
    });
    setText("");
    setError("");
  };

  return (
    <section id="wd-pazza-followups" className="mt-4 rounded border border-neutral-300 p-4">
      <h3 className="mb-3 text-lg font-semibold">
        Followup discussions{" "}
        <span className="text-sm font-normal text-neutral-500">for lingering questions and comments</span>
      </h3>

      {discussions.length === 0 && <p className="mb-3 text-sm text-neutral-500">No followup discussions yet.</p>}

      {discussions.map((f) => (
        <FollowupItem
          key={f._id}
          followup={f}
          all={followups}
          user={user}
          authors={authors}
        />
      ))}

      <div className="mt-3">
        <label htmlFor="wd-pazza-new-followup" className="mb-1 block font-semibold">
          Start a new followup discussion
        </label>
        <textarea
          id="wd-pazza-new-followup"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Compose a new followup discussion"
          className="w-full rounded border border-neutral-300 px-2 py-1 font-sans"
        />
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        <button
          type="button"
          id="wd-pazza-new-followup-submit"
          onClick={start}
          className="mt-1 rounded bg-[#3e6d9c] px-3 py-1 text-white"
        >
          Post
        </button>
      </div>
    </section>
  );
}

function FollowupItem({
  followup,
  all,
  user,
  authors,
}: {
  followup: Followup;
  all: Followup[];
  user: User;
  authors: Record<string, User>;
}) {
  const addFollowup = useFollowupsStore((s) => s.addFollowup);
  const editFollowup = useFollowupsStore((s) => s.editFollowup);
  const removeFollowup = useFollowupsStore((s) => s.removeFollowup);
  const isDiscussion = followup.parent === null;
  const children = all.filter((f) => f.parent === followup._id);
  const allowed = canEdit(user, followup);

  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(followup.text);
  const [editError, setEditError] = useState("");
  const [reply, setReply] = useState("");
  const [replyError, setReplyError] = useState("");

  const setResolved = async (resolved: boolean) => {
    if (!allowed || resolved === followup.resolved) return;
    await editFollowup({ ...followup, resolved });
  };

  const startEdit = () => {
    setEditText(followup.text);
    setEditError("");
    setEditing(true);
  };
  const save = async () => {
    if (!editText.trim()) return setEditError("Text can't be empty.");
    await editFollowup({ ...followup, text: editText.trim() });
    setEditing(false);
  };
  const remove = async () => {
    const what = isDiscussion ? "discussion" : "reply";
    if (!window.confirm(`Delete this ${what} and all of its replies?`)) return;
    await removeFollowup(followup._id);
  };
  const sendReply = async () => {
    if (!reply.trim()) return setReplyError("Write a reply first.");
    await addFollowup({
      post: followup.post,
      parent: followup._id,
      author: user._id,
      text: reply.trim(),
      resolved: false,
    });
    setReply("");
    setReplyError("");
  };

  return (
    <div
      id={`wd-pazza-followup-${followup._id}`}
      className={
        isDiscussion
          ? "mb-3 rounded border border-neutral-200 bg-neutral-50 p-3"
          : "mt-2 border-s-2 border-neutral-300 ps-3"
      }
    >
      {isDiscussion && (
        <div role="group" aria-label="Resolution status" className="mb-2 inline-flex overflow-hidden rounded border border-neutral-400 text-xs">
          {[
            { label: "Resolved", value: true },
            { label: "Unresolved", value: false },
          ].map((opt) => {
            const active = followup.resolved === opt.value;
            return (
              <button
                key={opt.label}
                type="button"
                aria-pressed={active}
                disabled={!allowed}
                title={allowed ? undefined : "Only the author and instructors can change this"}
                onClick={() => setResolved(opt.value)}
                className={`px-2 py-0.5 ${
                  active
                    ? opt.value
                      ? "bg-green-600 font-semibold text-white"
                      : "bg-amber-500 font-semibold text-white"
                    : "bg-white text-neutral-600"
                } disabled:cursor-not-allowed`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2 text-sm text-neutral-600">
        <b className="text-neutral-800">{authorName(authors[followup.author])}</b>
        <span>{formatTimestamp(followup.createdAt)}</span>
        {allowed && !editing && (
          <span className="ms-auto">
            <ActionsMenu id={`wd-pazza-followup-actions-${followup._id}`} onEdit={startEdit} onDelete={remove} />
          </span>
        )}
      </div>

      {editing ? (
        <div className="mt-1">
          <label htmlFor={`wd-pazza-followup-edit-${followup._id}`} className="sr-only">
            Edit text
          </label>
          <textarea
            id={`wd-pazza-followup-edit-${followup._id}`}
            rows={2}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            placeholder="Edit your text"
            className="w-full rounded border border-neutral-300 px-2 py-1 font-sans"
          />
          {editError && <p className="text-sm text-red-600">{editError}</p>}
          <div className="mt-1 flex gap-2">
            <button type="button" onClick={save} className="rounded bg-[#3e6d9c] px-3 py-0.5 text-sm text-white">
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded border border-neutral-300 px-3 py-0.5 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-1 whitespace-pre-wrap break-words">{followup.text}</p>
      )}

      {children.map((c) => (
        <FollowupItem key={c._id} followup={c} all={all} user={user} authors={authors} />
      ))}

      <div className="mt-2">
        <label htmlFor={`wd-pazza-reply-${followup._id}`} className="sr-only">
          Reply
        </label>
        <div className="flex gap-2">
          <textarea
            id={`wd-pazza-reply-${followup._id}`}
            rows={1}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder={isDiscussion ? "Reply to this followup discussion" : "Reply to this reply"}
            className="min-w-0 flex-1 rounded border border-neutral-300 px-2 py-1 font-sans text-sm"
          />
          <button
            type="button"
            id={`wd-pazza-reply-submit-${followup._id}`}
            onClick={sendReply}
            className="rounded border border-[#3e6d9c] px-2 text-sm text-[#3e6d9c] hover:bg-sky-50"
          >
            Reply
          </button>
        </div>
        {replyError && <p className="text-sm text-red-600">{replyError}</p>}
      </div>
    </div>
  );
}
