"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import * as client from "../../../client";
import {
  emptyAssignment,
  useAssignmentsStore,
  type Assignment,
} from "../../../../store/assignmentsStore";

export default function AssignmentEditor() {
  const { cid, aid } = useParams();
  const courseId = String(cid);
  const assignmentId = String(aid);
  const isNew = assignmentId === "new";
  const router = useRouter();
  const findAssignment = useAssignmentsStore((state) => state.findAssignment);
  const setAssignments = useAssignmentsStore((state) => state.setAssignments);
  const addAssignment = useAssignmentsStore((state) => state.addAssignment);
  const updateAssignment = useAssignmentsStore(
    (state) => state.updateAssignment,
  );
  // use the cached copy if the list was already loaded; otherwise fetch below
  const [assignment, setAssignment] = useState<Assignment | null>(() =>
    isNew
      ? { ...emptyAssignment, course: courseId }
      : findAssignment(assignmentId) ?? null,
  );
  const [notFound, setNotFound] = useState(false);
  useEffect(() => {
    if (assignment) return;
    const load = async () => {
      const list: Assignment[] = await client.findAssignmentsForCourse(courseId);
      setAssignments(list);
      const found = list.find((a) => a._id === assignmentId);
      if (found) setAssignment(found);
      else setNotFound(true);
    };
    load();
  }, [assignment, assignmentId, courseId, setAssignments]);
  const listUrl = `/courses/${courseId}/assignments`;
  const save = async () => {
    if (!assignment) return;
    if (isNew) {
      const created = await client.createAssignmentForCourse(courseId, assignment);
      addAssignment(created);
    } else {
      await client.updateAssignment(assignment);
      // the server answers with the updateOne status (like modules), so
      // cache the assignment that was sent
      updateAssignment(assignment);
    }
    router.push(listUrl);
  };
  if (!assignment) {
    return (
      <p id="wd-assignment-loading">
        {notFound ? "Assignment not found." : "Loading…"}
      </p>
    );
  }
  return (
    <div id="wd-assignments-editor" className="max-w-3xl">
      <div className="mb-4">
        <label htmlFor="wd-name" className="mb-1 block text-sm font-medium">
          Assignment Name
        </label>
        <input
          id="wd-name"
          value={assignment.title}
          onChange={(e) =>
            setAssignment({ ...assignment, title: e.target.value })
          }
          className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
        />
        <p id="wd-assignment-id" className="mt-1 text-sm text-neutral-600">
          Assignment id: {isNew ? "new" : assignmentId}
        </p>
      </div>
      <div className="mb-4">
        <label
          htmlFor="wd-description"
          className="mb-1 block text-sm font-medium"
        >
          Description
        </label>
        <textarea
          id="wd-description"
          rows={5}
          value={assignment.description}
          onChange={(e) =>
            setAssignment({ ...assignment, description: e.target.value })
          }
          className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="mb-4">
        <label htmlFor="wd-points" className="mb-1 block text-sm font-medium">
          Points
        </label>
        <input
          id="wd-points"
          type="number"
          value={assignment.points}
          onChange={(e) =>
            setAssignment({
              ...assignment,
              points: parseInt(e.target.value) || 0,
            })
          }
          className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="mb-4">
        <label htmlFor="wd-group" className="mb-1 block text-sm font-medium">
          Assignment Group
        </label>
        <select
          id="wd-group"
          defaultValue="ASSIGNMENTS"
          className="w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
        >
          <option value="ASSIGNMENTS">ASSIGNMENTS</option>
          <option value="QUIZZES">QUIZZES</option>
          <option value="EXAMS">EXAMS</option>
          <option value="PROJECT">PROJECT</option>
        </select>
      </div>
      <div className="mb-4">
        <label
          htmlFor="wd-display-grade-as"
          className="mb-1 block text-sm font-medium"
        >
          Display Grade as
        </label>
        <select
          id="wd-display-grade-as"
          defaultValue="Percentage"
          className="w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
        >
          <option value="Percentage">Percentage</option>
          <option value="Points">Points</option>
          <option value="Letter Grade">Letter Grade</option>
        </select>
      </div>
      <div className="mb-4">
        <label
          htmlFor="wd-submission-type"
          className="mb-1 block text-sm font-medium"
        >
          Submission Type
        </label>
        <div className="rounded border border-neutral-300 p-4">
          <select
            id="wd-submission-type"
            defaultValue="Online"
            className="mb-4 w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
          >
            <option value="Online">Online</option>
            <option value="On Paper">On Paper</option>
            <option value="No Submission">No Submission</option>
          </select>
          <div className="mb-2 text-sm font-medium">Online Entry Options</div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <input type="checkbox" id="wd-text-entry" />
            <label htmlFor="wd-text-entry">Text Entry</label>
          </div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <input type="checkbox" id="wd-website-url" />
            <label htmlFor="wd-website-url">Website URL</label>
          </div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <input type="checkbox" id="wd-media-recordings" />
            <label htmlFor="wd-media-recordings">Media Recordings</label>
          </div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <input type="checkbox" id="wd-student-annotation" />
            <label htmlFor="wd-student-annotation">Student Annotation</label>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <input type="checkbox" id="wd-file-upload" />
            <label htmlFor="wd-file-upload">File Uploads</label>
          </div>
        </div>
      </div>
      <div className="mb-4">
        <div className="mb-1 text-sm font-medium">Assign</div>
        <div className="rounded border border-neutral-300 p-4">
          <div className="mb-4">
            <label
              htmlFor="wd-assign-to"
              className="mb-1 block text-sm font-medium"
            >
              Assign to
            </label>
            <input
              id="wd-assign-to"
              defaultValue="Everyone"
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="mb-4">
            <label
              htmlFor="wd-due-date"
              className="mb-1 block text-sm font-medium"
            >
              Due
            </label>
            <input
              type="date"
              id="wd-due-date"
              value={assignment.due}
              onChange={(e) =>
                setAssignment({ ...assignment, due: e.target.value })
              }
              className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wd-available-from"
                className="mb-1 block text-sm font-medium"
              >
                Available from
              </label>
              <input
                type="date"
                id="wd-available-from"
                value={assignment.available}
                onChange={(e) =>
                  setAssignment({ ...assignment, available: e.target.value })
                }
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="wd-available-until"
                className="mb-1 block text-sm font-medium"
              >
                Until
              </label>
              <input
                type="date"
                id="wd-available-until"
                value={assignment.until ?? ""}
                onChange={(e) =>
                  setAssignment({ ...assignment, until: e.target.value })
                }
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="mb-4">
        <label
          htmlFor="wd-ai-editor-notes"
          className="mb-1 block text-sm font-medium"
        >
          Sample notes
        </label>
        <textarea
          id="wd-ai-editor-notes"
          rows={3}
          className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>
      <hr className="my-4 border-neutral-300" />
      <div className="flex justify-end gap-2">
        <Link
          href={listUrl}
          id="wd-cancel"
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm text-neutral-900 no-underline"
        >
          Cancel
        </Link>
        <button
          type="button"
          id="wd-save"
          onClick={save}
          className="rounded border border-red-600 bg-red-600 px-4 py-2 text-sm font-medium text-white"
        >
          Save
        </button>
      </div>
    </div>
  );
}
