"use client";
// P1. The ONE place Pazza components get the signed-in user.
// Phase 1: reads client.getCurrentUser() (hard-coded id in client.ts).
// Phase 2: replace the body with
//   const { currentUser } = useAccountContext();
//   return currentUser;
// and no component needs to change.
import { useEffect, useState } from "react";
import * as client from "./client";
import type { User } from "./types";

export default function useCurrentUser(): User | null {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    let active = true;
    client.getCurrentUser().then((u) => {
      if (active) setUser(u);
    });
    return () => {
      active = false;
    };
  }, []);
  return user;
}
