"use client";
import { useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import * as client from "../courses/client";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import * as enrollmentsClient from "../enrollments/client";
import { useEnrollmentsStore } from "../store/enrollmentsStore";
export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const updateCourse = useCoursesStore((state) => state.updateCourse);
  const deleteCourse = useCoursesStore((state) => state.deleteCourse);
  const enroll = useEnrollmentsStore((state) => state.enroll);
  const unenroll = useEnrollmentsStore((state) => state.unenroll);
  const { currentUser } = useAccountContext();
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [showAllCourses, setShowAllCourses] = useState(false);
  // bumping this re-fetches, so the list stays aligned with Express
  const [version, setVersion] = useState(0);
  const reload = () => setVersion((v) => v + 1);
  useEffect(() => {
    const load = async () => {
      // the server filters by enrollment; the Enrollments toggle shows every course
      setCourses(
        currentUser && !showAllCourses
          ? await client.findMyCourses()
          : await client.fetchAllCourses(),
      );
    };
    load();
  }, [currentUser, showAllCourses, setCourses, version]);
  const onAddCourse = async () => {
    const newCourse = await client.createCourse(course);
    addCourse(newCourse);
    // keep the client enrollments cache in step with the server enrollment
    if (currentUser) enroll(currentUser._id, newCourse._id);
    reload();
  };
  const onUpdateCourse = async () => {
    const saved = await client.updateCourse(course);
    updateCourse(saved);
    reload();
  };
  const onDeleteCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    deleteCourse(courseId);
    reload();
  };
  const onToggleEnrollment = async (courseId: string, enrolled: boolean) => {
    if (!currentUser) return;
    if (enrolled) {
      await enrollmentsClient.unenrollFromCourse(currentUser._id, courseId);
      unenroll(currentUser._id, courseId);
    } else {
      await enrollmentsClient.enrollIntoCourse(currentUser._id, courseId);
      enroll(currentUser._id, courseId);
    }
    reload();
  };
  const visibleCourses = courses;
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
          onClick={onAddCourse}
        >
          Add
        </button>
        <button
          type="button"
          className="rounded border border-neutral-300 px-3 py-2 text-sm text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
          id="wd-update-course-click"
          onClick={onUpdateCourse}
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
            onDelete={() => onDeleteCourse(c._id)}
            onToggleEnrollment={(enrolled) => onToggleEnrollment(c._id, enrolled)}
          />
        ))}
      </div>
    </div>
  );
}
