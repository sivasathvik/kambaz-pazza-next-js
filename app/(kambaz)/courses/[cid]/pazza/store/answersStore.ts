"use client";
// ===== OWNER: P3 =====
// Phase 2 Zustand store for the answers of the post that is open.
// Rule (plan Section 10): every action calls client.ts first, then updates the store.
// The store never imports JSON, so Phase 3 only changes client.ts.
import { create } from "zustand";
import * as client from "../client";
import type { Answer } from "../types";

type AnswersStore = {
  postId: string | null; // post the answers belong to
  answers: Answer[]; // oldest first
  loadAnswers: (postId: string) => Promise<void>;
  addAnswer: (answer: Omit<Answer, "_id" | "createdAt">) => Promise<void>;
  editAnswer: (answer: Answer) => Promise<void>;
  removeAnswer: (answerId: string) => Promise<void>;
};

export const useAnswersStore = create<AnswersStore>((set, get) => ({
  postId: null,
  answers: [],

  // Opening another post clears the old post's answers right away.
  loadAnswers: async (postId) => {
    if (get().postId !== postId) set({ postId, answers: [] });
    const answers = await client.findAnswersForPost(postId);
    if (get().postId === postId) set({ answers });
  },

  addAnswer: async (answer) => {
    const created = await client.createAnswer(answer);
    if (get().postId === created.post) set((s) => ({ answers: [...s.answers, created] }));
  },

  editAnswer: async (answer) => {
    const updated = await client.updateAnswer(answer);
    set((s) => ({ answers: s.answers.map((a) => (a._id === updated._id ? updated : a)) }));
  },

  removeAnswer: async (answerId) => {
    await client.deleteAnswer(answerId);
    set((s) => ({ answers: s.answers.filter((a) => a._id !== answerId) }));
  },
}));
