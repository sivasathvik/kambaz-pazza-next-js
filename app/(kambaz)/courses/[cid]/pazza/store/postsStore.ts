"use client";
// ===== OWNER: P2 =====
// Phase 2 Zustand store for the course's posts, the selected post and the search text.
// Rule (plan Section 10): every action calls client.ts first, then updates the store.
// The store never imports JSON, so Phase 3 only changes client.ts.
import { create } from "zustand";
import * as client from "../client";
import type { Post, User } from "../types";

type PostsStore = {
  cid: string | null; // course the posts belong to
  posts: Post[]; // already filtered by visibility
  selectedPostId: string | null;
  search: string;
  loadPosts: (cid: string, user: User) => Promise<void>;
  addPost: (
    post: Omit<Post, "_id" | "createdAt" | "views" | "viewedBy">
  ) => Promise<Post>;
  editPost: (post: Post) => Promise<void>;
  removePost: (postId: string) => Promise<void>;
  markViewed: (postId: string, userId: string) => Promise<void>;
  setSelectedPostId: (postId: string | null) => void;
  setSearch: (search: string) => void;
};

export const usePostsStore = create<PostsStore>((set, get) => ({
  cid: null,
  posts: [],
  selectedPostId: null,
  search: "",

  // Switching to another course clears the old course's posts, selection and search.
  loadPosts: async (cid, user) => {
    if (get().cid !== cid) {
      set({ cid, posts: [], selectedPostId: null, search: "" });
    }
    const posts = await client.findPostsForCourse(cid, user);
    if (get().cid === cid) set({ posts });
  },

  // Returns the new post so the caller can select it.
  addPost: async (post) => {
    const created = await client.createPost(post);
    if (get().cid === created.course) {
      set((s) => ({ posts: [created, ...s.posts] }));
    }
    return created;
  },

  editPost: async (post) => {
    const updated = await client.updatePost(post);
    set((s) => ({
      posts: s.posts.map((p) => (p._id === updated._id ? updated : p)),
    }));
  },

  // deletePost also removes the post's answers and follow-ups in client.ts.
  removePost: async (postId) => {
    await client.deletePost(postId);
    set((s) => ({
      posts: s.posts.filter((p) => p._id !== postId),
      selectedPostId: s.selectedPostId === postId ? null : s.selectedPostId,
    }));
  },

  // views + 1 and viewedBy, which drives the unread count on Class at a Glance.
  markViewed: async (postId, userId) => {
    await client.incrementViews(postId, userId);
    set((s) => ({
      posts: s.posts.map((p) =>
        p._id === postId
          ? {
              ...p,
              views: p.views + 1,
              viewedBy: p.viewedBy.includes(userId)
                ? p.viewedBy
                : [...p.viewedBy, userId],
            }
          : p
      ),
    }));
  },

  setSelectedPostId: (postId) => set({ selectedPostId: postId }),
  setSearch: (search) => set({ search }),
}));
