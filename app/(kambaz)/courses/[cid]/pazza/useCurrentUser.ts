"use client";
// P1. The ONE place Pazza components get the signed-in user.
// Phase 2: the user comes from A4's AccountContext (signed in on /account/signin).
// Returns null when nobody is signed in; RequireSignIn shows a sign-in message then.
// The password is stripped, and the object stays the same between renders (useMemo),
// so effects that depend on `user` don't re-run on every render.
import { useMemo } from "react";
import { useAccountContext } from "../../../account/AccountContext";
import type { User } from "./types";

export default function useCurrentUser(): User | null {
  const { currentUser } = useAccountContext();
  return useMemo(() => {
    if (!currentUser) return null;
    const user: Record<string, unknown> = { ...currentUser };
    delete user.password;
    return user as unknown as User;
  }, [currentUser]);
}
