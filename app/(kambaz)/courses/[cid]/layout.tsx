"use client";
import { ReactNode, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import { useCoursesStore } from "../../store/coursesStore";
import * as client from "../client";
import { useAccountContext } from "../../account/AccountContext";
import { isEnrolled, useEnrollmentsStore } from "../../store/enrollmentsStore";
export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const courses = useCoursesStore((state) => state.courses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const course = courses.find((c) => c._id === courseId);
  // opening a course page directly (or refreshing it) starts with an empty
  // cache, so read this one course for the breadcrumb
  const missing = !course;
  useEffect(() => {
    if (!missing || !courseId) return;
    const load = async () => {
      const found = await client.findCourseById(courseId);
      if (found) addCourse(found);
    };
    load();
  }, [missing, courseId, addCourse]);
  const [showCourseNav, setShowCourseNav] = useState(true);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const blocked =
    currentUser !== null &&
    !isEnrolled(enrollments, currentUser._id, courseId);
  useEffect(() => {
    if (blocked) router.push("/dashboard");
  }, [blocked, router]);
  if (blocked) return null;
  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
        />
        <Breadcrumb course={course} />
      </h2>
      <hr className="my-3" />
      <div className="flex gap-4">
        {showCourseNav ? (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
