import Link from "next/link";
import Image from "next/image";
import * as coursesClient from "../courses/client";
import { useAccountContext } from "../account/AccountContext";
import type { Course } from "../store/coursesStore";
export default function CourseCard({
  course,
  enrolledIds,
  onChange,
  onEdit,
  onDelete,
}: {
  course: Course;
  enrolledIds: string[];
  onChange: () => Promise<void>;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { currentUser } = useAccountContext();
  const enrolled = currentUser
    ? enrolledIds.includes(course._id)
    : null;
  const onEnroll = async () => {
    if (!currentUser || enrolled) return;
    await coursesClient.enrollIntoCourse(
      currentUser._id,
      course._id,
    );
    await onChange();
  };
  const onUnenroll = async () => {
    if (!currentUser || !enrolled) return;
    await coursesClient.unenrollFromCourse(
      currentUser._id,
      course._id,
    );
    await onChange();
  };
  return (
    <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link
        href={`/courses/${course._id}/home`}
        className="wd-dashboard-course-link block text-neutral-900 no-underline"
      >
        <Image
          src={course.image}
          width={300}
          height={160}
          alt={course.name}
          className="h-40 w-full object-cover"
        />
        <div className="p-4">
          <h5 className="wd-dashboard-course-title m-0 mb-1 truncate text-lg font-semibold whitespace-nowrap text-red-700">
            {course.name}
          </h5>
          <p className="wd-dashboard-course-description m-0 mb-3 overflow-hidden text-sm leading-relaxed text-neutral-600"
          style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" }}>
            {course.description}
          </p>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-700"
          >
            Go
          </button>
          <button
            type="button"
            id="wd-edit-course-click"
            className="ms-2 inline-flex items-center justify-center rounded border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
            onClick={(event) => {
              event.preventDefault();
              onEdit();
            }}
          >
            Edit
          </button>
          <button
            type="button"
            id="wd-delete-course-click"
            className="ms-2 inline-flex items-center justify-center rounded border border-red-600 px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            onClick={(event) => {
              event.preventDefault();
              onDelete();
            }}
          >
            Delete
          </button>
          {enrolled !== null && (
            <button
              type="button"
              id="wd-enrollment-click"
              className={`mt-3 flex w-full items-center justify-center rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                enrolled
                  ? "border border-red-600 bg-white text-red-600 hover:bg-red-50"
                  : "border border-emerald-700 bg-white text-emerald-700 hover:bg-emerald-50"
              }`}
              onClick={(event) => {
                event.preventDefault();
                if (enrolled) {
                  onUnenroll();
                } else {
                  onEnroll();
                }
              }}
            >
              {enrolled ? "Unenroll" : "Enroll"}
            </button>
          )}
        </div>
      </Link>
    </div>
  );
}
