"use client";
import { create } from "zustand";
export type Enrollment = { _id: string; user: string; course: string };
type EnrollmentsStore = {
  enrollments: Enrollment[];
  setEnrollments: (enrollments: Enrollment[]) => void;
  enroll: (userId: string, courseId: string) => void;
  unenroll: (userId: string, courseId: string) => void;
};
// client cache of the server's enrollments; Session loads it on startup
export const useEnrollmentsStore = create<EnrollmentsStore>((set) => ({
  enrollments: [],
  setEnrollments: (enrollments) => set({ enrollments }),
  enroll: (userId, courseId) =>
    set((state) =>
      state.enrollments.some(
        (e) => e.user === userId && e.course === courseId,
      )
        ? state
        : {
            enrollments: [
              ...state.enrollments,
              { _id: `${userId}-${courseId}`, user: userId, course: courseId },
            ],
          },
    ),
  unenroll: (userId, courseId) =>
    set((state) => ({
      enrollments: state.enrollments.filter(
        (e) => !(e.user === userId && e.course === courseId),
      ),
    })),
}));
export function isEnrolled(
  enrollments: Enrollment[],
  userId: string | undefined,
  courseId: string,
) {
  return enrollments.some((e) => e.user === userId && e.course === courseId);
}
