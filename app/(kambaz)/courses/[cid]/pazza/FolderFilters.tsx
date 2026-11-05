"use client";
// P1. Folder Filters (FF): fixed bar under the Pazza nav.
// One folder at a time; the selected one is highlighted; clicking it again clears the filter.
// selectedFolder is a folder _id (posts store folder ids in post.folders), or null for "all".
import type { Folder } from "./types";
import { PAZZA_NAV_HEIGHT } from "./PazzaNav";

export default function FolderFilters({
  folders,
  selectedFolder,
  onSelect,
}: {
  folders: Folder[];
  selectedFolder: string | null;
  onSelect: (folderId: string | null) => void;
}) {
  return (
    <div
      id="wd-pazza-folder-filters"
      className="sticky z-10 flex items-center gap-1 overflow-x-auto border-b border-neutral-300 bg-neutral-100 px-3 py-1 text-sm"
      style={{ top: PAZZA_NAV_HEIGHT }}
    >
      <span className="me-2 whitespace-nowrap font-semibold text-neutral-600">Folders:</span>
      {folders.map((f) => {
        const selected = f._id === selectedFolder;
        return (
          <button
            key={f._id}
            type="button"
            id={`wd-pazza-folder-filter-${f._id}`}
            aria-pressed={selected}
            onClick={() => onSelect(selected ? null : f._id)}
            className={`whitespace-nowrap rounded px-2 py-0.5 ${
              selected
                ? "bg-[#3e6d9c] font-bold text-white underline"
                : "text-[#3e6d9c] hover:bg-neutral-200"
            }`}
          >
            {f.name}
          </button>
        );
      })}
    </div>
  );
}
