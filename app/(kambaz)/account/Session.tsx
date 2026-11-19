"use client";
import { useEffect, useState, type ReactNode } from "react";
import { useAccountContext } from "./AccountContext";
import * as client from "./client";
import * as enrollmentsClient from "../enrollments/client";
import { useEnrollmentsStore } from "../store/enrollmentsStore";
export default function Session({
  children,
}: {
  children: ReactNode;
}) {
  const [pending, setPending] = useState(true);
  const { setCurrentUser } = useAccountContext();
  const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const currentUser = await client.profile();
        setCurrentUser(currentUser);
      } catch {
        setCurrentUser(null);
      }
      // the course layout's enrollment check reads this cache, so load it
      // before rendering anything
      try {
        setEnrollments(await enrollmentsClient.fetchAllEnrollments());
      } catch {
        setEnrollments([]);
      } finally {
        setPending(false);
      }
    };
    fetchProfile();
  }, [setCurrentUser, setEnrollments]);
  if (pending) {
    return null;
  }
  return children;
}
