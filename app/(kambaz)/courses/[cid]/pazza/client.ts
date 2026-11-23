// Pazza data access: the contract (plan Section 8).
// RULES:
//  - Components never import JSON. Everything goes through these functions.
//  - Every function is async, and components always `await` them (Phase 3 swaps in axios).
//  - Phase 2: Zustand stores (pazza/store/*) call these functions and keep the result.
//  - Phase 3: all data lives on kambaz-pazza-server; it makes the ids (uuid) and dates.
//  - Only edit YOUR section (P1 / P2 / P3).
//  - Phase 3: each owner swaps the inside of their functions for axios calls.
//    Names and parameters stay exactly the same, so no component changes.

import axios from "axios";
import type { User, Course, Folder, Post, Answer, Followup } from "./types";

// ---------- shared helpers ----------
// One shared axios instance, so the session cookie is always sent (plan Section 11).
// Same env variable as A5's account/client.ts (.env.development, not committed).
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const API = `${HTTP_SERVER}/api`;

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
};

// =====================================================================
// ===== P2: posts =====================================================
// =====================================================================

// The server applies the visibility rule using the session user, so the
// browser no longer needs canSee. Same parameters as Phase 1, so no
// component changes; _user is ignored because the server reads the session.
export const findPostsForCourse = async (cid: string, _user?: User): Promise<Post[]> => {
  const { data } = await axiosWithCredentials.get(`${API}/courses/${cid}/pazza/posts`);
  return data;
};

// The server sets _id, createdAt, views, viewedBy and the author.
export const createPost = async (
  post: Omit<Post, "_id" | "createdAt" | "views" | "viewedBy">
): Promise<Post> => {
  const { data } = await axiosWithCredentials.post(
    `${API}/courses/${post.course}/pazza/posts`,
    post
  );
  return data;
};

export const updatePost = async (post: Post): Promise<Post> => {
  const { data } = await axiosWithCredentials.put(
    `${API}/pazza/posts/${post._id}`,
    post
  );
  return data;
};

// The server also deletes the post's answers and follow-ups.
export const deletePost = async (postId: string): Promise<void> => {
  await axiosWithCredentials.delete(`${API}/pazza/posts/${postId}`);
};

export const incrementViews = async (postId: string, _userId?: string): Promise<void> => {
  await axiosWithCredentials.put(`${API}/pazza/posts/${postId}/view`);
};

// =====================================================================
// ===== P3: answers & follow-ups ======================================
// =====================================================================

// Phase 3: these call the Pazza server. The server returns answers and follow-ups
// oldest first, checks that the user can see the post, sets the author (and an
// answer's authorRole) from the session user, and checks edit/delete permissions.

export const findAnswersForPost = async (postId: string): Promise<Answer[]> => {
  const { data } = await axiosWithCredentials.get(`${API}/pazza/posts/${postId}/answers`);
  return data;
};

// For Class at a Glance counts (only answers on posts this user can see).
export const findAnswersForCourse = async (cid: string): Promise<Answer[]> => {
  const { data } = await axiosWithCredentials.get(`${API}/courses/${cid}/pazza/answers`);
  return data;
};

export const createAnswer = async (answer: Omit<Answer, "_id" | "createdAt">): Promise<Answer> => {
  const { data } = await axiosWithCredentials.post(`${API}/pazza/posts/${answer.post}/answers`, answer);
  return data;
};

export const updateAnswer = async (answer: Answer): Promise<Answer> => {
  const { data } = await axiosWithCredentials.put(`${API}/pazza/answers/${answer._id}`, answer);
  return data;
};

export const deleteAnswer = async (answerId: string): Promise<void> => {
  await axiosWithCredentials.delete(`${API}/pazza/answers/${answerId}`);
};

export const findFollowupsForPost = async (postId: string): Promise<Followup[]> => {
  const { data } = await axiosWithCredentials.get(`${API}/pazza/posts/${postId}/followups`);
  return data;
};

// Set parent for replies (null for a top-level discussion).
export const createFollowup = async (
  followup: Omit<Followup, "_id" | "createdAt">
): Promise<Followup> => {
  const { data } = await axiosWithCredentials.post(
    `${API}/pazza/posts/${followup.post}/followups`,
    followup
  );
  return data;
};

// Also used for the resolved toggle.
export const updateFollowup = async (followup: Followup): Promise<Followup> => {
  const { data } = await axiosWithCredentials.put(`${API}/pazza/followups/${followup._id}`, followup);
  return data;
};

// The server also deletes its replies, at any depth.
export const deleteFollowup = async (followupId: string): Promise<void> => {
  await axiosWithCredentials.delete(`${API}/pazza/followups/${followupId}`);
};
