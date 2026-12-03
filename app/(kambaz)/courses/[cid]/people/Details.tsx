"use client";
import { useEffect, useState, type KeyboardEvent } from "react";
import axios from "axios";
import { FaCheck, FaPencilAlt, FaUserCircle } from "react-icons/fa";
import { IoCloseSharp } from "react-icons/io5";
import * as client from "../../../account/client";
import type { User } from "../../../account/AccountContext";

const input = "w-full rounded border border-neutral-300 px-2 py-1";

export default function PeopleDetails({
  uid,
  onClose,
}: {
  uid: string | null;
  onClose: () => void;
}) {
  const [user, setUser] = useState<Partial<User>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const fetchUser = async () => {
      if (!uid) return;
      const user = await client.findUserById(uid);
      setUser(user);
      setName(`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim());
      setEmail(user.email ?? "");
      setRole(user.role ?? "");
      setEditing(false);
    };
    if (uid) fetchUser();
  }, [uid]);
  const report = (e: unknown) =>
    setError(
      axios.isAxiosError(e) ? e.response?.data?.message ?? e.message : String(e),
    );
  const deleteUser = async (uid: string) => {
    try {
      await client.deleteUser(uid);
      onClose();
    } catch (e) {
      report(e);
    }
  };
  const saveUser = async () => {
    // first word is the first name; everything after it is the last name
    const [firstName = "", ...rest] = name.trim().split(" ");
    const lastName = rest.join(" ");
    const updatedUser = { ...user, _id: user._id ?? "", firstName, lastName, email, role };
    try {
      await client.updateUser(updatedUser);
      setUser(updatedUser);
      setEditing(false);
      onClose();
    } catch (e) {
      report(e);
    }
  };
  const onEnter = (e: KeyboardEvent) => {
    if (e.key === "Enter") saveUser();
  };
  if (!uid) return null;
  return (
    <div className="wd-people-details fixed top-0 end-0 bottom-0 z-20 w-full max-w-sm bg-white p-4 shadow">
      <button type="button" onClick={onClose} className="wd-close-details absolute end-2 top-2">
        <IoCloseSharp className="text-3xl" />
      </button>
      <div className="mt-2 text-center">
        <FaUserCircle className="me-2 text-4xl text-neutral-500" />
      </div>
      <hr />
      {error && (
        <p className="wd-people-details-error my-2 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      <div className="my-2 flex items-center gap-2 text-lg text-red-700">
        {!editing && (
          <FaPencilAlt
            className="wd-edit cursor-pointer text-base text-blue-600"
            onClick={() => setEditing(true)}
            title="Edit"
          />
        )}
        {editing && (
          <FaCheck
            className="wd-save cursor-pointer text-base text-green-600"
            onClick={saveUser}
            title="Save"
          />
        )}
        {!editing ? (
          <span className="wd-name cursor-pointer" onClick={() => setEditing(true)}>
            {user.firstName} {user.lastName}
          </span>
        ) : (
          <input
            className={`wd-edit-name ${input} text-base text-black`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={onEnter}
            autoFocus
          />
        )}
      </div>
      <b>Roles:</b>{" "}
      {!editing ? (
        <span className="wd-roles">{user.role}</span>
      ) : (
        <select
          className={`wd-edit-role ${input} my-1 bg-white`}
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      )}
      <br />
      <b>Email:</b>{" "}
      {!editing ? (
        <span className="wd-email">{user.email}</span>
      ) : (
        <input
          type="email"
          className={`wd-edit-email ${input} my-1`}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={onEnter}
        />
      )}
      <br />
      <b>Login ID:</b> <span className="wd-login-id">{user.loginId}</span>
      <br />
      <b>Section:</b> <span className="wd-section">{user.section}</span>
      <br />
      <b>Total Activity:</b>{" "}
      <span className="wd-total-activity">{user.totalActivity}</span>
      <hr className="my-3" />
      <button
        type="button"
        onClick={() => deleteUser(uid)}
        className="wd-delete float-end rounded bg-red-600 px-3 py-1 text-sm text-white"
      >
        Delete
      </button>
      <button
        type="button"
        onClick={onClose}
        className="wd-cancel float-end me-2 rounded bg-neutral-200 px-3 py-1 text-sm"
      >
        Cancel
      </button>
    </div>
  );
}
