"use client";
import { useState } from "react";
import CourseCard from "./CourseCard";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import { isEnrolled, useEnrollmentsStore } from "../store/enrollmentsStore";
export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const updateCourse = useCoursesStore((state) => state.updateCourse);
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const { currentUser } = useAccountContext();
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const visibleCourses =
    currentUser && !showAllCourses
      ? courses.filter((c) => isEnrolled(enrollments, currentUser._id, c._id))
      : courses;
  return (
    <div id="wd-dashboard">
      <h1
        id="wd-dashboard-title"
        className="flex flex-wrap items-center justify-between gap-2 text-3xl font-bold"
      >
        Dashboard
        {currentUser && (
          <button
            type="button"
            id="wd-enrollments-toggle"
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-700"
            onClick={() => setShowAllCourses(!showAllCourses)}
          >
            Enrollments
          </button>
        )}
      </h1>
      <hr className="my-3 border-neutral-200" />
      <div className="mb-5 max-w-xl rounded-lg border border-neutral-200 bg-neutral-50 p-4">
      <h5 className="flex flex-wrap items-center gap-2 text-base font-semibold">
        New Course
        <button
          type="button"
          className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-700"
          id="wd-add-new-course-click"
          onClick={() => addCourse(course)}
        >
          Add
        </button>
        <button
          type="button"
          className="rounded border border-neutral-300 px-3 py-2 text-sm text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
          id="wd-update-course-click"
          onClick={() => updateCourse(course)}
        >
          Update
        </button>
      </h5>
      <input
        className="mb-2 mt-2 block w-full rounded border border-neutral-300 px-3 py-2 text-sm"
        value={course.name}
        onChange={(e) => setCourse({ ...course, name: e.target.value })}
        id="wd-course-name"
      />
      <textarea
        className="mb-2 block w-full rounded border border-neutral-300 px-3 py-2 text-sm"
        rows={3}
        value={course.description}
        onChange={(e) =>
          setCourse({ ...course, description: e.target.value })
        }
        id="wd-course-description"
      />
      <input
        className="mb-2 block w-full rounded border border-neutral-300 px-3 py-2 text-sm"
        value={course.number}
        onChange={(e) => setCourse({ ...course, number: e.target.value })}
        id="wd-course-number"
        placeholder="Course number"
      />
      <input
        type="date"
        className="mb-3 block w-full rounded border border-neutral-300 px-3 py-2 text-sm"
        value={course.startDate}
        onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
        id="wd-course-start-date"
      />
      </div>
      <hr className="my-3 border-neutral-200" />
      <h2 id="wd-dashboard-published" className="mt-1 text-xl font-semibold">
        Published Courses ({visibleCourses.length})
      </h2>
      <hr className="my-3 border-neutral-200" />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleCourses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            onEdit={() => setCourse(c)}
          />
        ))}
      </div>
    </div>
  );
}
