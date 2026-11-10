"use client";
// ===== OWNER: P1 =====
// Phase 2 Zustand store for the course's folders and the selected folder filter.
// Rule (plan Section 10): every action calls client.ts first, then updates the store.
// The store never imports JSON, so Phase 3 only changes client.ts.
import { create } from "zustand";
import * as client from "../client";
import type { Folder } from "../types";

type FoldersStore = {
  cid: string | null; // course the folders belong to
  folders: Folder[];
  selectedFolder: string | null; // folder _id used to filter the posts list
  loadFolders: (cid: string) => Promise<void>;
  addFolder: (cid: string, name: string) => Promise<void>;
  renameFolder: (folderId: string, name: string) => Promise<void>;
  removeFolders: (folderIds: string[]) => Promise<void>;
  setSelectedFolder: (folderId: string | null) => void;
};

export const useFoldersStore = create<FoldersStore>((set, get) => ({
  cid: null,
  folders: [],
  selectedFolder: null,

  // Switching to another course clears the old course's folders and filter right away.
  loadFolders: async (cid) => {
    if (get().cid !== cid) set({ cid, folders: [], selectedFolder: null });
    const folders = await client.findFoldersForCourse(cid);
    if (get().cid === cid) set({ folders });
  },

  addFolder: async (cid, name) => {
    const folder = await client.createFolder(cid, name);
    if (get().cid === cid) set((s) => ({ folders: [...s.folders, folder] }));
  },

  renameFolder: async (folderId, name) => {
    const updated = await client.updateFolder(folderId, name);
    if (!updated) return;
    set((s) => ({ folders: s.folders.map((f) => (f._id === folderId ? updated : f)) }));
  },

  // deleteFolders may also create an "other" folder for posts left with none,
  // so reload from client.ts instead of only filtering the list.
  removeFolders: async (folderIds) => {
    await client.deleteFolders(folderIds);
    const { cid, selectedFolder } = get();
    if (selectedFolder && folderIds.includes(selectedFolder)) set({ selectedFolder: null });
    if (cid) set({ folders: await client.findFoldersForCourse(cid) });
  },

  setSelectedFolder: (folderId) => set({ selectedFolder: folderId }),
}));
