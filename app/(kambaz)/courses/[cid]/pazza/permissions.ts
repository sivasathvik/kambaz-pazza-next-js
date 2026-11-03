import type { User } from "./types";

// The ONLY place the instructor rule lives (plan Section 6):
// FACULTY, TA, and ADMIN count as instructors; everyone else is a student.
const INSTRUCTOR_ROLES = ["FACULTY", "TA", "ADMIN"];

export const isInstructor = (user?: User | null) =>
  !!user && INSTRUCTOR_ROLES.includes(user.role);

// Instructors can edit anything; otherwise only the item's author can.
export const canEdit = (
  user: User | null | undefined,
  item: { author: string } | null | undefined
) => !!user && !!item && (isInstructor(user) || item.author === user._id);
