"use client";
// ===== OWNER: P3 =====
// Phase 2 Zustand store for the follow-up discussions and replies of the open post.
// Rule (plan Section 10): every action calls client.ts first, then updates the store.
// The store never imports JSON, so Phase 3 only changes client.ts.
import { create } from "zustand";
import * as client from "../client";
import type { Followup } from "../types";

type FollowupsStore = {
  postId: string | null; // post the follow-ups belong to
  followups: Followup[]; // discussions (parent null) and replies, oldest first
  loadFollowups: (postId: string) => Promise<void>;
  addFollowup: (followup: Omit<Followup, "_id" | "createdAt">) => Promise<void>;
  editFollowup: (followup: Followup) => Promise<void>; // text edits and the resolved toggle
  removeFollowup: (followupId: string) => Promise<void>;
};

export const useFollowupsStore = create<FollowupsStore>((set, get) => ({
  postId: null,
  followups: [],

  // Opening another post clears the old post's follow-ups right away.
  loadFollowups: async (postId) => {
    if (get().postId !== postId) set({ postId, followups: [] });
    const followups = await client.findFollowupsForPost(postId);
    if (get().postId === postId) set({ followups });
  },

  addFollowup: async (followup) => {
    const created = await client.createFollowup(followup);
    if (get().postId === created.post) set((s) => ({ followups: [...s.followups, created] }));
  },

  editFollowup: async (followup) => {
    const updated = await client.updateFollowup(followup);
    set((s) => ({ followups: s.followups.map((f) => (f._id === updated._id ? updated : f)) }));
  },

  // deleteFollowup also removes every reply below it (recursively),
  // so reload from client.ts instead of only filtering out this one id.
  removeFollowup: async (followupId) => {
    await client.deleteFollowup(followupId);
    const { postId } = get();
    if (postId) set({ followups: await client.findFollowupsForPost(postId) });
  },
}));
