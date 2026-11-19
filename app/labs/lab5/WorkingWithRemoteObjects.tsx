"use client";
import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

const inputClass = "rounded border border-gray-300 px-2 py-1 mb-2";
const buttonClass =
  "inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white no-underline hover:bg-blue-700 me-2 mb-2";

export default function WorkingWithRemoteObjects() {
  const [assignment, setAssignment] = useState({
    id: 1, title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    due: "2021-10-10", completed: false, score: 0,
  });
  const [module, setModule] = useState({
    id: "M101", name: "Introduction to Node.js",
    description: "Learn Express HTTP routes", course: "CS5610",
  });
  const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
  const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;

  return (
    <div id="wd-working-with-remote-objects">
      <h3>Working With Objects</h3>

      <h4>Retrieving Objects</h4>
      <a id="wd-retrieve-assignments" className={buttonClass}
        href={`${HTTP_SERVER}/lab5/assignment`}>
        Get Assignment
      </a>
      <hr />

      <h4>Retrieving Properties</h4>
      <a id="wd-retrieve-assignment-title" className={buttonClass}
        href={`${HTTP_SERVER}/lab5/assignment/title`}>
        Get Title
      </a>
      <hr />

      <h4>Modifying Properties</h4>
      <div>
        <a id="wd-update-assignment-title" className={buttonClass}
          href={`${ASSIGNMENT_API_URL}/title/${assignment.title}`}>
          Update Title
        </a>
        <input id="wd-assignment-title" className={`${inputClass} w-64`}
          value={assignment.title}
          onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} />
      </div>
      <div>
        <a id="wd-update-assignment-score" className={buttonClass}
          href={`${ASSIGNMENT_API_URL}/score/${assignment.score}`}>
          Update Score
        </a>
        <input id="wd-assignment-score" className={`${inputClass} w-24`} type="number"
          value={assignment.score}
          onChange={(e) => setAssignment({ ...assignment, score: parseInt(e.target.value) || 0 })} />
      </div>
      <div>
        <a id="wd-update-assignment-completed" className={buttonClass}
          href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}>
          Update Completed
        </a>
        <input id="wd-assignment-completed" type="checkbox"
          checked={assignment.completed}
          onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })} />
      </div>
      <hr />

      <h4>Module (On Your Own)</h4>
      <a id="wd-retrieve-module" className={buttonClass} href={MODULE_API_URL}>
        Get Module
      </a>
      <a id="wd-retrieve-module-name" className={buttonClass} href={`${MODULE_API_URL}/name`}>
        Get Module Name
      </a>
      <div>
        <a id="wd-update-module-name" className={buttonClass}
          href={`${MODULE_API_URL}/name/${module.name}`}>
          Update Module Name
        </a>
        <input id="wd-module-name" className={`${inputClass} w-64`}
          value={module.name}
          onChange={(e) => setModule({ ...module, name: e.target.value })} />
      </div>
      <div>
        <a id="wd-update-module-description" className={buttonClass}
          href={`${MODULE_API_URL}/description/${module.description}`}>
          Update Module Description
        </a>
        <input id="wd-module-description" className={`${inputClass} w-64`}
          value={module.description}
          onChange={(e) => setModule({ ...module, description: e.target.value })} />
      </div>
      <hr />
    </div>
  );
}
