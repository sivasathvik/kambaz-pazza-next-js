"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import PeopleTable from "../Table";
import * as client from "../../../client";
import * as accountClient from "../../../../account/client";
import {
  emptyUser,
  useAccountContext,
  type User,
} from "../../../../account/AccountContext";

const input = "rounded border border-neutral-300 px-2 py-1 text-sm";

export default function CoursePeople() {
  const { cid } = useParams();
  const courseId = String(cid);
  const { currentUser } = useAccountContext();
  const isFaculty =
    currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  const [users, setUsers] = useState<User[]>([]);
  const [person, setPerson] = useState<User>(emptyUser);
  const [error, setError] = useState("");
  // the server decides who is enrolled; the table just renders the array
  const fetchUsers = useCallback(async () => {
    setUsers(await client.findUsersForCourse(courseId));
  }, [courseId]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
  }, [fetchUsers]);
  const addPerson = async () => {
    setError("");
    if (person.firstName.trim() === "" && person.lastName.trim() === "") return;
    try {
      await accountClient.createUserForCourse(courseId, person);
      setPerson(emptyUser);
      await fetchUsers();
    } catch (e) {
      setError(
        axios.isAxiosError(e) ? e.response?.data?.message ?? e.message : String(e),
      );
    }
  };
  return (
    <div>
      {error && (
        <p id="wd-people-error" className="mb-2 rounded bg-red-100 px-3 py-2 text-red-800">
          {error}
        </p>
      )}
      {isFaculty && (
        <div id="wd-people-add-form" className="mb-3 flex flex-wrap items-center gap-2">
          <input
            id="wd-people-first-name"
            className={input}
            placeholder="First name"
            value={person.firstName}
            onChange={(e) => setPerson({ ...person, firstName: e.target.value })}
          />
          <input
            id="wd-people-last-name"
            className={input}
            placeholder="Last name"
            value={person.lastName}
            onChange={(e) => setPerson({ ...person, lastName: e.target.value })}
          />
          <input
            id="wd-people-login-id"
            className={input}
            placeholder="Login ID"
            value={person.loginId}
            onChange={(e) => setPerson({ ...person, loginId: e.target.value })}
          />
          <select
            id="wd-people-role"
            className={`${input} bg-white`}
            value={person.role}
            onChange={(e) => setPerson({ ...person, role: e.target.value })}
          >
            <option value="STUDENT">Student</option>
            <option value="TA">TA</option>
            <option value="FACULTY">Faculty</option>
          </select>
          <button
            type="button"
            id="wd-people-add-click"
            onClick={addPerson}
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            + People
          </button>
        </div>
      )}
      <PeopleTable users={users} fetchUsers={fetchUsers} />
    </div>
  );
}
