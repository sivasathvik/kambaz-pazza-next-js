"use client";
// ===== OWNER: P2 =====
// New Post form: type, audience, folders, summary, rich text details.

import { useEffect, useState } from "react";
import Link from "next/link";
import * as client from "./client";
import RichTextEditor, { isEditorEmpty } from "./RichTextEditor";
import { isInstructor } from "./permissions";
import type { Folder, Post, User } from "./types";

export interface NewPostFormProps {
  cid: string;
  user: User;
  folders: Folder[];
  onCancel: () => void; // back to Class at a Glance
  onCreated: (post: Post) => Promise<void>; // QandA reloads, selects and shows the post
}

function Err({ show, children }: { show: boolean; children: string }) {
  return show && children ? (
    <p className="mt-1 text-xs text-red-600">{children}</p>
  ) : null;
}

export default function NewPostForm({
  cid,
  user,
  folders,
  onCancel,
  onCreated,
}: NewPostFormProps) {
  const [type, setType] = useState<"QUESTION" | "NOTE">("QUESTION");
  const [audience, setAudience] = useState<"ALL" | "SELECTED">("ALL");
  const [visibleTo, setVisibleTo] = useState<string[]>([]);
  const [folderIds, setFolderIds] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
  const [details, setDetails] = useState("");
  const [courseUsers, setCourseUsers] = useState<User[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadUsers = async () => {
      setCourseUsers(await client.findUsersForCourse(cid));
    };
    loadUsers();
  }, [cid]);

  const toggle = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const errors = {
    audience:
      audience === "SELECTED" && visibleTo.length === 0
        ? "Choose at least one person."
        : "",
    folders: folderIds.length === 0 ? "Choose at least one folder." : "",
    summary: summary.trim() === "" ? "A summary is required." : "",
    details: isEditorEmpty(details) ? "Details are required." : "",
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const submit = async () => {
    setShowErrors(true);
    if (hasErrors || saving) return;
    setSaving(true);
    try {
      const post = await client.createPost({
        course: cid,
        type,
        summary: summary.trim(),
        details,
        folders: folderIds,
        author: user._id,
        visibility: audience,
        visibleTo: audience === "SELECTED" ? visibleTo : [],
      });
      await onCreated(post);
    } finally {
      setSaving(false);
    }
  };

  const legend = "mb-1 block text-sm font-semibold";
  const box = "rounded border border-neutral-300 p-3";

  return (
    <div id="wd-pazza-new-post-form" className="max-w-[760px]">
      <h3 className="mb-3 text-xl font-semibold">New Post</h3>

      <fieldset className={`mb-3 ${box}`}>
        <legend className={legend}>Post Type</legend>
        <label htmlFor="wd-pazza-type-question" className="me-4">
          <input
            type="radio"
            id="wd-pazza-type-question"
            name="wd-pazza-type"
            className="me-1"
            checked={type === "QUESTION"}
            onChange={() => setType("QUESTION")}
          />
          Question
        </label>
        <label htmlFor="wd-pazza-type-note">
          <input
            type="radio"
            id="wd-pazza-type-note"
            name="wd-pazza-type"
            className="me-1"
            checked={type === "NOTE"}
            onChange={() => setType("NOTE")}
          />
          Note
        </label>
      </fieldset>

      <fieldset className={`mb-3 ${box}`}>
        <legend className={legend}>Post To</legend>
        <label htmlFor="wd-pazza-to-all" className="me-4">
          <input
            type="radio"
            id="wd-pazza-to-all"
            name="wd-pazza-to"
            className="me-1"
            checked={audience === "ALL"}
            onChange={() => setAudience("ALL")}
          />
          Entire Class
        </label>
        <label htmlFor="wd-pazza-to-selected">
          <input
            type="radio"
            id="wd-pazza-to-selected"
            name="wd-pazza-to"
            className="me-1"
            checked={audience === "SELECTED"}
            onChange={() => setAudience("SELECTED")}
          />
          Individual Students/Instructors
        </label>

        {audience === "SELECTED" && (
          <div className="mt-2 max-h-48 overflow-y-auto border-t border-neutral-200 pt-2">
            <label htmlFor="wd-pazza-to-instructors" className="block">
              <input
                type="checkbox"
                id="wd-pazza-to-instructors"
                className="me-1"
                checked={visibleTo.includes("INSTRUCTORS")}
                onChange={() => setVisibleTo(toggle(visibleTo, "INSTRUCTORS"))}
              />
              Instructors
            </label>
            {courseUsers.map((u) => (
              <label key={u._id} htmlFor={`wd-pazza-to-${u._id}`} className="block">
                <input
                  type="checkbox"
                  id={`wd-pazza-to-${u._id}`}
                  className="me-1"
                  checked={visibleTo.includes(u._id)}
                  onChange={() => setVisibleTo(toggle(visibleTo, u._id))}
                />
                {u.firstName} {u.lastName}
              </label>
            ))}
          </div>
        )}
        <Err show={showErrors}>{errors.audience}</Err>
      </fieldset>

      <fieldset className={`mb-3 ${box}`}>
        <legend className={legend}>Select Folder(s)</legend>
        <div className="flex flex-wrap gap-x-4">
          {folders.map((f) => (
            <label key={f._id} htmlFor={`wd-pazza-folder-${f._id}`}>
              <input
                type="checkbox"
                id={`wd-pazza-folder-${f._id}`}
                className="me-1"
                checked={folderIds.includes(f._id)}
                onChange={() => setFolderIds(toggle(folderIds, f._id))}
              />
              {f.name}
            </label>
          ))}
        </div>
        {isInstructor(user) && (
          <Link
            href={`/courses/${cid}/pazza/manage/folders`}
            className="mt-2 inline-block text-sm text-[#3e6d9c] underline"
          >
            Manage and reorder folders
          </Link>
        )}
        <Err show={showErrors}>{errors.folders}</Err>
      </fieldset>

      <div className="mb-3">
        <label htmlFor="wd-pazza-summary" className={legend}>
          Summary
        </label>
        <input
          id="wd-pazza-summary"
          type="text"
          maxLength={100}
          required
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Enter a one line summary, 100 characters or less"
          className="w-full rounded border border-neutral-300 px-2 py-1"
        />
        <p className="mt-1 text-xs text-neutral-500">
          {summary.length} of 100 characters
        </p>
        <Err show={showErrors}>{errors.summary}</Err>
      </div>

      <div className="mb-3">
        <label htmlFor="wd-pazza-details" className={legend}>
          Details
        </label>
        <RichTextEditor
          id="wd-pazza-details"
          value={details}
          onChange={setDetails}
          placeholder="Add more detail to your post"
        />
        <Err show={showErrors}>{errors.details}</Err>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          id="wd-pazza-submit-post"
          onClick={submit}
          disabled={saving}
          className="rounded bg-[#3e6d9c] px-3 py-1.5 text-white disabled:opacity-60"
        >
          {type === "QUESTION" ? "Post My Question" : "Post My Note"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-neutral-300 px-3 py-1.5"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
