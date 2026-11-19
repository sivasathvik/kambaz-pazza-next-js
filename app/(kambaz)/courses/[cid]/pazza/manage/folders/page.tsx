"use client";
// P1. Manage Folders Screen (MFS): add one folder, edit (Save/Cancel), delete selected.
// Empty and duplicate names (case-insensitive, within this course) are ignored.
// Phase 2: folders come from store/foldersStore.ts; its actions call client.ts.
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useFoldersStore } from "../../store/foldersStore";
import type { Folder } from "../../types";

// Phase 3: the server also checks names and permissions; show its message if it refuses.
const serverMessage = (e: unknown) =>
  (e as { response?: { data?: { message?: string } } })?.response?.data?.message ??
  "Something went wrong. Please try again.";

const isDuplicate = (folders: Folder[], name: string, exceptId?: string) =>
  folders.some((f) => f._id !== exceptId && f.name.toLowerCase() === name.toLowerCase());

export default function ManageFoldersPage() {
  const { cid } = useParams<{ cid: string }>();
  const folders = useFoldersStore((s) => s.folders);
  const loadFolders = useFoldersStore((s) => s.loadFolders);
  const addFolderToStore = useFoldersStore((s) => s.addFolder);
  const renameFolder = useFoldersStore((s) => s.renameFolder);
  const removeFolders = useFoldersStore((s) => s.removeFolders);
  const [newName, setNewName] = useState("");
  const [message, setMessage] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    loadFolders(cid);
  }, [cid, loadFolders]);

  const addFolder = async () => {
    const name = newName.trim();
    if (!name) return setMessage("Enter a folder name.");
    if (isDuplicate(folders, name)) return setMessage(`A folder named "${name}" already exists.`);
    try {
      await addFolderToStore(cid, name);
    } catch (e) {
      return setMessage(serverMessage(e));
    }
    setNewName("");
    setMessage("");
  };

  const deleteSelected = async () => {
    if (checked.length === 0) return;
    try {
      await removeFolders(checked);
    } catch (e) {
      return setMessage(serverMessage(e));
    }
    if (editingId && checked.includes(editingId)) setEditingId(null);
    setChecked([]);
  };

  const startEdit = (f: Folder) => {
    setEditingId(f._id);
    setEditName(f.name);
    setMessage("");
  };
  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setMessage("");
  };
  const saveEdit = async () => {
    if (!editingId) return;
    const name = editName.trim();
    if (!name) return setMessage("Folder name can't be empty.");
    if (isDuplicate(folders, name, editingId)) return setMessage(`A folder named "${name}" already exists.`);
    try {
      await renameFolder(editingId, name);
    } catch (e) {
      return setMessage(serverMessage(e));
    }
    cancelEdit();
  };

  const toggleChecked = (id: string) =>
    setChecked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  return (
    <div id="wd-pazza-manage-folders" className="max-w-2xl">
      <h2 className="mb-1 text-2xl font-semibold">Manage Folders</h2>
      <p className="mb-4 text-sm text-neutral-600">
        Folders keep class content organized. Every new post must be in at least one folder.
      </p>

      <form
        className="mb-1"
        onSubmit={(e) => {
          e.preventDefault();
          addFolder();
        }}
      >
        <label htmlFor="wd-pazza-new-folder" className="mb-1 block font-semibold">
          Create new folders:
        </label>
        <div className="flex gap-2">
          <input
            id="wd-pazza-new-folder"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Add a folder"
            className="flex-1 rounded border border-neutral-300 px-2 py-1"
          />
          <button id="wd-pazza-add-folder" type="submit" className="rounded bg-[#3e6d9c] px-3 py-1 text-white">
            Add Folder
          </button>
        </div>
      </form>
      <p role="status" className="mb-3 min-h-5 text-sm text-red-600">
        {message}
      </p>

      <h3 className="mb-2 font-semibold">Manage folders:</h3>
      <button
        id="wd-pazza-delete-folders"
        type="button"
        onClick={deleteSelected}
        disabled={checked.length === 0}
        className="mb-2 rounded border border-neutral-300 px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
      >
        Delete selected folders
      </button>

      <ul id="wd-pazza-folder-list" className="divide-y divide-neutral-200 border border-neutral-300">
        {folders.map((f) => {
          const editing = editingId === f._id;
          return (
            <li key={f._id} className="flex items-center gap-2 px-3 py-2">
              <input
                id={`wd-pazza-folder-check-${f._id}`}
                type="checkbox"
                checked={checked.includes(f._id)}
                onChange={() => toggleChecked(f._id)}
                aria-label={`Select folder ${f.name}`}
              />
              {editing ? (
                <>
                  <label htmlFor={`wd-pazza-folder-edit-${f._id}`} className="sr-only">
                    Folder name
                  </label>
                  <input
                    id={`wd-pazza-folder-edit-${f._id}`}
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit();
                      if (e.key === "Escape") cancelEdit();
                    }}
                    placeholder="Folder name"
                    autoFocus
                    className="flex-1 rounded border border-neutral-300 px-2 py-0.5"
                  />
                  <button type="button" onClick={saveEdit} className="rounded bg-[#3e6d9c] px-2 py-0.5 text-sm text-white">
                    Save
                  </button>
                  <button type="button" onClick={cancelEdit} className="rounded border border-neutral-300 px-2 py-0.5 text-sm">
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <label htmlFor={`wd-pazza-folder-check-${f._id}`} className="flex-1 cursor-pointer">
                    <span className="rounded bg-sky-100 px-2 py-0.5 text-[#3e6d9c]">{f.name}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => startEdit(f)}
                    className="rounded border border-neutral-300 px-2 py-0.5 text-sm"
                  >
                    Edit
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
