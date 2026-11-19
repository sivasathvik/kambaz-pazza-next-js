// Pazza data access: the contract (plan Section 8).
// RULES:
//  - Components never import JSON. Everything goes through these functions.
//  - Every function is async, and components always `await` them (Phase 3 swaps in axios).
//  - Find functions return copies, never the in-memory arrays themselves.
//  - Phase 1 has no re-render on change: after create/update/delete, call the find function again.
//    Phase 2: Zustand stores (pazza/store/*) call these functions and keep the result.
//  - New ids in Phase 1: Date.now().toString(). Phase 3: the server makes them (uuid).
//  - Only edit YOUR section (P1 / P2 / P3).
//  - Phase 3: each owner swaps the inside of their functions for axios calls.
//    Names and parameters stay exactly the same, so no component changes.

import axios from "axios";
import postsJson from "./data/posts.json";
import answersJson from "./data/answers.json";
import followupsJson from "./data/followups.json";
import type { User, Course, Folder, Post, Answer, Followup, Seed } from "./types";
import { isInstructor } from "./permissions";

// ---------- shared helpers ----------
// One shared axios instance, so the session cookie is always sent (plan Section 11).
// Same env variable as A5's account/client.ts (.env.development, not committed).
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const API = `${HTTP_SERVER}/api`;

// Seed files store daysAgo + time so Today/Yesterday always have data.
const toCreatedAt = (daysAgo: number, time: string) => {
  const [h, m] = time.split(":").map(Number);
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};
const fromSeed = <T extends { createdAt: string }>(items: Seed<T>[]): T[] =>
  items.map(({ daysAgo, time, ...rest }) => ({
    ...rest,
    createdAt: toCreatedAt(daysAgo, time),
  }) as unknown as T);

const newId = () => Date.now().toString() + Math.floor(Math.random() * 1000);

// ---------- in-memory data (resets on refresh in Phase 1) ----------
let posts: Post[] = fromSeed<Post>(postsJson as Seed<Post>[]);
let answers: Answer[] = fromSeed<Answer>(answersJson as Seed<Answer>[]);
let followups: Followup[] = fromSeed<Followup>(followupsJson as Seed<Followup>[]);

// =====================================================================
// ===== P1: users, course & folders ===================================
// =====================================================================

// Phase 3: all of these call the Pazza server (kambaz-pazza-server).
// The server strips passwords, adds default folders, and checks that only
// instructors can create, rename or delete folders.

export const findCourse = async (cid: string): Promise<Course | undefined> => {
  try {
    const { data } = await axiosWithCredentials.get(`${API}/pazza/courses/${cid}`);
    return data;
  } catch {
    return undefined; // 404: no such course
  }
};

export const findUserById = async (userId: string): Promise<User | undefined> => {
  try {
    const { data } = await axiosWithCredentials.get(`${API}/pazza/users/${userId}`);
    return data;
  } catch {
    return undefined; // 404: no such user
  }
};

export const findUsersForCourse = async (cid: string): Promise<User[]> => {
  const { data } = await axiosWithCredentials.get(`${API}/courses/${cid}/pazza/users`);
  return data;
};

// Adds the 11 default folders on the server the first time a course is asked for.
export const findFoldersForCourse = async (cid: string): Promise<Folder[]> => {
  const { data } = await axiosWithCredentials.get(`${API}/courses/${cid}/pazza/folders`);
  return data;
};

export const createFolder = async (cid: string, name: string): Promise<Folder> => {
  const { data } = await axiosWithCredentials.post(`${API}/courses/${cid}/pazza/folders`, { name });
  return data;
};

export const updateFolder = async (folderId: string, name: string): Promise<Folder | undefined> => {
  const { data } = await axiosWithCredentials.put(`${API}/pazza/folders/${folderId}`, { name });
  return data;
};

// One DELETE per id (plan routes table). The server strips the ids from its posts,
// and a post left with no folders goes into that course's "other" folder.
export const deleteFolders = async (folderIds: string[]): Promise<void> => {
  for (const id of folderIds) {
    await axiosWithCredentials.delete(`${API}/pazza/folders/${id}`);
  }
  // TEMP until P2 moves posts to the server: posts still live in this file,
  // so apply the same rule to them. Remove this block in P2's Phase 3 PR.
  const affected = posts.filter((p) => p.folders.some((id) => folderIds.includes(id)));
  const otherByCourse: Record<string, string> = {};
  for (const course of new Set(affected.map((p) => p.course))) {
    const courseFolders = await findFoldersForCourse(course);
    let other = courseFolders.find((f) => f.name === "other");
    if (!other) other = await createFolder(course, "other");
    otherByCourse[course] = other._id;
  }
  posts = posts.map((p) => {
    if (!p.folders.some((id) => folderIds.includes(id))) return p;
    const remaining = p.folders.filter((id) => !folderIds.includes(id));
    return { ...p, folders: remaining.length ? remaining : [otherByCourse[p.course]] };
  });
};

// =====================================================================
// ===== P2: posts =====================================================
// =====================================================================

// A post is visible when it is open to the class, the viewer wrote it,
// the viewer was named individually, or instructors were named and the
// viewer is one.
const canSee = (p: Post, user: User) =>
  p.visibility === "ALL" ||
  p.author === user._id ||
  p.visibleTo.includes(user._id) ||
  (p.visibleTo.includes("INSTRUCTORS") && isInstructor(user));

export const findPostsForCourse = async (cid: string, user: User): Promise<Post[]> =>
  posts.filter((p) => p.course === cid && canSee(p, user)).map((p) => ({ ...p }));

export const createPost = async (
  post: Omit<Post, "_id" | "createdAt" | "views" | "viewedBy">
): Promise<Post> => {
  const newPost: Post = {
    ...post,
    _id: newId(),
    views: 0,
    viewedBy: [],
    createdAt: new Date().toISOString(),
  };
  posts = [newPost, ...posts];
  return { ...newPost };
};

export const updatePost = async (post: Post): Promise<Post> => {
  posts = posts.map((p) => (p._id === post._id ? { ...p, ...post } : p));
  return { ...post };
};

// Also deletes the post's answers and follow-ups (calls P3's functions).
export const deletePost = async (postId: string): Promise<void> => {
  posts = posts.filter((p) => p._id !== postId);
  for (const a of await findAnswersForPost(postId)) await deleteAnswer(a._id);
  for (const f of await findFollowupsForPost(postId)) await deleteFollowup(f._id);
};

export const incrementViews = async (postId: string, userId: string): Promise<void> => {
  posts = posts.map((p) =>
    p._id === postId
      ? {
          ...p,
          views: p.views + 1,
          viewedBy: p.viewedBy.includes(userId) ? p.viewedBy : [...p.viewedBy, userId],
        }
      : p
  );
};

// =====================================================================
// ===== P3: answers & follow-ups ======================================
// =====================================================================

// Oldest first, so answers and replies read top to bottom in order.
const byCreatedAt = <T extends { createdAt: string }>(a: T, b: T) =>
  new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

export const findAnswersForPost = async (postId: string): Promise<Answer[]> =>
  answers
    .filter((a) => a.post === postId)
    .map((a) => ({ ...a }))
    .sort(byCreatedAt);

// For Class at a Glance counts.
export const findAnswersForCourse = async (cid: string): Promise<Answer[]> => {
  const postIds = posts.filter((p) => p.course === cid).map((p) => p._id);
  return answers.filter((a) => postIds.includes(a.post)).map((a) => ({ ...a }));
};

export const createAnswer = async (answer: Omit<Answer, "_id" | "createdAt">): Promise<Answer> => {
  const newAnswer: Answer = { ...answer, _id: newId(), createdAt: new Date().toISOString() };
  answers = [...answers, newAnswer];
  return { ...newAnswer };
};

export const updateAnswer = async (answer: Answer): Promise<Answer> => {
  answers = answers.map((a) => (a._id === answer._id ? { ...a, ...answer } : a));
  return { ...answer };
};

export const deleteAnswer = async (answerId: string): Promise<void> => {
  answers = answers.filter((a) => a._id !== answerId);
};

export const findFollowupsForPost = async (postId: string): Promise<Followup[]> =>
  followups
    .filter((f) => f.post === postId)
    .map((f) => ({ ...f }))
    .sort(byCreatedAt);

// Set parent for replies (null for a top-level discussion).
export const createFollowup = async (
  followup: Omit<Followup, "_id" | "createdAt">
): Promise<Followup> => {
  const newFollowup: Followup = { ...followup, _id: newId(), createdAt: new Date().toISOString() };
  followups = [...followups, newFollowup];
  return { ...newFollowup };
};

// Also used for the resolved toggle.
export const updateFollowup = async (followup: Followup): Promise<Followup> => {
  followups = followups.map((f) => (f._id === followup._id ? { ...f, ...followup } : f));
  return { ...followup };
};

// Also deletes its replies, recursively.
export const deleteFollowup = async (followupId: string): Promise<void> => {
  const toDelete = new Set<string>([followupId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const f of followups) {
      if (f.parent && toDelete.has(f.parent) && !toDelete.has(f._id)) {
        toDelete.add(f._id);
        grew = true;
      }
    }
  }
  followups = followups.filter((f) => !toDelete.has(f._id));
};
