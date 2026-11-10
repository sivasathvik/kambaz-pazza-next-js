// Pazza data access: the contract (plan Section 8).
// RULES:
//  - Components never import JSON. Everything goes through these functions.
//  - Every function is async, and components always `await` them (Phase 3 swaps in axios).
//  - Find functions return copies, never the in-memory arrays themselves.
//  - Phase 1 has no re-render on change: after create/update/delete, call the find function again.
//    Phase 2: Zustand stores (pazza/store/*) call these functions and keep the result.
//  - New ids in Phase 1: Date.now().toString().
//  - Only edit YOUR section (P1 / P2 / P3).

import { useCoursesStore } from "../../../store/coursesStore";
import { useUsersStore } from "../../../store/usersStore";
import { useEnrollmentsStore } from "../../../store/enrollmentsStore";
import foldersJson from "./data/folders.json";
import postsJson from "./data/posts.json";
import answersJson from "./data/answers.json";
import followupsJson from "./data/followups.json";
import type { User, Course, Folder, Post, Answer, Followup, Seed } from "./types";
import { isInstructor } from "./permissions";

// ---------- shared helpers ----------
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
// Strip the password before handing a user to the UI.
const publicUser = (u: Record<string, unknown>) => {
  const rest = { ...u };
  delete rest.password;
  return rest as unknown as User;
};

// ---------- in-memory data (resets on refresh in Phase 1) ----------
let folders: Folder[] = [...(foldersJson as Folder[])];
let posts: Post[] = fromSeed<Post>(postsJson as Seed<Post>[]);
let answers: Answer[] = fromSeed<Answer>(answersJson as Seed<Answer>[]);
let followups: Followup[] = fromSeed<Followup>(followupsJson as Seed<Followup>[]);

// =====================================================================
// ===== P1: users, course & folders ===================================
// =====================================================================

// Phase 2: the signed-in user comes from A4's AccountContext (see useCurrentUser.ts),
// so getCurrentUser() is gone. Courses, users and enrollments are read from A4's
// Kambaz Zustand stores, so courses added on the Dashboard and enroll/unenroll
// changes show up in Pazza too. (Phase 3 turns these into axios calls.)

export const findCourse = async (cid: string): Promise<Course | undefined> => {
  const c = useCoursesStore.getState().courses.find((x) => x._id === cid);
  return c ? ({ ...c } as Course) : undefined;
};

export const findUserById = async (userId: string): Promise<User | undefined> => {
  const u = useUsersStore.getState().users.find((x) => x._id === userId);
  return u ? publicUser(u) : undefined;
};

export const findUsersForCourse = async (cid: string): Promise<User[]> => {
  const ids = useEnrollmentsStore
    .getState()
    .enrollments.filter((e) => e.course === cid)
    .map((e) => e.user);
  return useUsersStore
    .getState()
    .users.filter((u) => ids.includes(u._id))
    .map(publicUser);
};

export const DEFAULT_FOLDERS = [
  "hw1", "hw2", "hw3", "hw4", "hw5", "hw6",
  "project", "exam", "logistics", "other", "office_hours",
];

export const findFoldersForCourse = async (cid: string): Promise<Folder[]> => {
  if (!folders.some((f) => f.course === cid)) {
    const base = Date.now();
    folders = [
      ...folders,
      // Distinct id pattern so these can never collide with newId() values.
      ...DEFAULT_FOLDERS.map((name, i) => ({ _id: `F-${cid}-${base}-${i}`, course: cid, name })),
    ];
  }
  return folders.filter((f) => f.course === cid).map((f) => ({ ...f }));
};

export const createFolder = async (cid: string, name: string): Promise<Folder> => {
  const folder: Folder = { _id: newId(), course: cid, name: name.trim() };
  folders = [...folders, folder];
  return { ...folder };
};

export const updateFolder = async (folderId: string, name: string): Promise<Folder | undefined> => {
  folders = folders.map((f) => (f._id === folderId ? { ...f, name: name.trim() } : f));
  const f = folders.find((x) => x._id === folderId);
  return f ? { ...f } : undefined;
};

// Removes the folders and strips their ids from posts.
// A post left with no folders goes into that course's "other" folder.
export const deleteFolders = async (folderIds: string[]): Promise<void> => {
  folders = folders.filter((f) => !folderIds.includes(f._id));
  posts = posts.map((p) => {
    if (!p.folders.some((id) => folderIds.includes(id))) return p;
    let remaining = p.folders.filter((id) => !folderIds.includes(id));
    if (remaining.length === 0) {
      let other = folders.find((f) => f.course === p.course && f.name === "other");
      if (!other) {
        other = { _id: newId(), course: p.course, name: "other" };
        folders = [...folders, other];
      }
      remaining = [other._id];
    }
    return { ...p, folders: remaining };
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
