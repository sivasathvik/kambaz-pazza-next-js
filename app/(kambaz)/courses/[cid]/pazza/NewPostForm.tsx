"use client";
// ===== OWNER: P2 =====
// PLACEHOLDER from P1 so the QandA shell runs. P2 replaces the body (keep the props).
// TODO P2: Question/Note radios, Entire Class / Individuals (Instructors first, then
// client.findUsersForCourse(cid)), folder checkboxes (store folder _ids), summary (max 100),
// details with RichTextEditor + isEditorEmpty, red error under each missing field,
// "Post My Question"/"Post My Note". On success:
//   const post = await client.createPost({...}); await onCreated(post);
// "Manage and reorder folders" link (instructors): /courses/${cid}/pazza/manage/folders
import type { Folder, Post, User } from "./types";

export interface NewPostFormProps {
  cid: string;
  user: User;
  folders: Folder[];
  onCancel: () => void; // back to Class at a Glance
  onCreated: (post: Post) => Promise<void>; // QandA reloads, selects and shows the post
}

export default function NewPostForm({ onCancel }: NewPostFormProps) {
  return (
    <div id="wd-pazza-new-post-form">
      <h3 className="text-xl font-semibold">New Post</h3>
      <p className="text-neutral-500">Coming soon (P2).</p>
      <button type="button" onClick={onCancel} className="mt-2 rounded border border-neutral-300 px-2 py-1">
        Cancel
      </button>
    </div>
  );
}
