"use client";
// ===== OWNER: P3 =====
// "Actions" dropdown with Edit and Delete, used by posts, answers and follow-ups.
// Callers only render it for users allowed to edit (canEdit / isInstructor).
import { useEffect, useRef, useState } from "react";

export default function ActionsMenu({
  id,
  onEdit,
  onDelete,
}: {
  id: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close when clicking outside or pressing Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (action: () => void) => {
    setOpen(false);
    action();
  };

  return (
    <div ref={ref} className="relative inline-block text-left">
      <button
        type="button"
        id={id}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="rounded border border-neutral-300 px-2 py-0.5 text-xs text-neutral-700 hover:bg-neutral-100"
      >
        Actions ▾
      </button>
      {open && (
        <div
          role="menu"
          aria-labelledby={id}
          className="absolute right-0 z-30 mt-1 w-28 rounded border border-neutral-300 bg-white py-1 shadow"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => choose(onEdit)}
            className="block w-full px-3 py-1 text-left text-sm hover:bg-neutral-100"
          >
            Edit
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => choose(onDelete)}
            className="block w-full px-3 py-1 text-left text-sm text-red-600 hover:bg-neutral-100"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
