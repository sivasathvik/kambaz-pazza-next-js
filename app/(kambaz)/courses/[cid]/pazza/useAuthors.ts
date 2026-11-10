"use client";
// ===== OWNER: P3 =====
// Looks up the users behind a list of author ids (posts, answers, follow-ups).
// Uses findUserById, so authors who are not enrolled (e.g. ADMIN) still get a name.
import { useEffect, useState } from "react";
import * as client from "./client";
import type { User } from "./types";

export const authorName = (u?: User) => (u ? `${u.firstName} ${u.lastName}` : "Unknown user");

export default function useAuthors(ids: string[]): Record<string, User> {
  // A stable key, so the effect only re-runs when the set of ids changes.
  const key = [...new Set(ids)].sort().join(",");
  const [authors, setAuthors] = useState<Record<string, User>>({});

  useEffect(() => {
    let active = true;
    const list = key ? key.split(",") : [];
    Promise.all(list.map((id) => client.findUserById(id))).then((users) => {
      if (!active) return;
      const byId: Record<string, User> = {};
      for (const u of users) if (u) byId[u._id] = u;
      setAuthors(byId);
    });
    return () => {
      active = false;
    };
  }, [key]);

  return authors;
}
