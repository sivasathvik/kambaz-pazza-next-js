"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import { FaUserCircle } from "react-icons/fa";
import * as client from "../../../../account/client";
import {
  emptyUser,
  useAccountContext,
  type User,
} from "../../../../account/AccountContext";

const input = "rounded border border-neutral-300 px-2 py-1 text-sm";

export default function PeopleTable() {
  const { cid } = useParams();
  const courseId = String(cid);
  const { currentUser } = useAccountContext();
  const isFaculty =
    currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  const [users, setUsers] = useState<User[]>([]);
  const [person, setPerson] = useState<User>(emptyUser);
  const [error, setError] = useState("");
  useEffect(() => {
    const load = async () => {
      setUsers(await client.findUsersForCourse(courseId));
    };
    load();
  }, [courseId]);
  const run = async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch (e) {
      setError(
        axios.isAxiosError(e) ? e.response?.data?.message ?? e.message : String(e),
      );
    }
  };
  const addPerson = () =>
    run(async () => {
      if (person.firstName.trim() === "" && person.lastName.trim() === "") return;
      // the server assigns the real _id
      const created = await client.createUserForCourse(courseId, person);
      setUsers([...users, created]);
      setPerson(emptyUser);
    });
  const updatePerson = () =>
    run(async () => {
      const saved = await client.updateUser(person);
      setUsers(users.map((u) => (u._id === saved._id ? saved : u)));
      setPerson(emptyUser);
    });
  const deletePerson = (userId: string) =>
    run(async () => {
      await client.deleteUser(userId);
      setUsers(users.filter((u) => u._id !== userId));
    });
  return (
    <div id="wd-people-table" className="overflow-x-auto">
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
          {person._id ? (
            <>
              <button
                type="button"
                id="wd-people-update-click"
                onClick={updatePerson}
                className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
              >
                Update
              </button>
              <button
                type="button"
                id="wd-people-cancel-click"
                onClick={() => setPerson(emptyUser)}
                className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              id="wd-people-add-click"
              onClick={addPerson}
              className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              + People
            </button>
          )}
        </div>
      )}
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Login ID</th>
            <th className="p-2">Section</th>
            <th className="p-2">Role</th>
            <th className="p-2">Last Activity</th>
            <th className="p-2">Total Activity</th>
            {isFaculty && <th className="p-2"></th>}
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="odd:bg-neutral-50">
              <td className="wd-full-name p-2 text-nowrap">
                <FaUserCircle className="me-2 inline align-middle text-3xl text-neutral-500" />
                <span className="wd-first-name">{user.firstName}</span>{" "}
                <span className="wd-last-name">{user.lastName}</span>
              </td>
              <td className="wd-login-id p-2">{user.loginId}</td>
              <td className="wd-section p-2">{user.section}</td>
              <td className="wd-role p-2">{user.role}</td>
              <td className="wd-last-activity p-2">{user.lastActivity}</td>
              <td className="wd-total-activity p-2">{user.totalActivity}</td>
              {isFaculty && (
                <td className="p-2 text-nowrap">
                  <button
                    type="button"
                    className="wd-people-edit-click me-2 rounded bg-yellow-400 px-2 py-0.5 text-xs"
                    onClick={() => setPerson(user)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="wd-people-delete-click rounded bg-red-600 px-2 py-0.5 text-xs text-white"
                    onClick={() => deletePerson(user._id)}
                  >
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
