"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import * as client from "../../(kambaz)/account/client";
import type { User } from "../../(kambaz)/account/AccountContext";

const control = "mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1";
const field = "mb-2 w-full rounded border border-neutral-300 px-2 py-1";

export default function Lab6Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<User | null>(null);
  const [error, setError] = useState("");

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
  // R: all users
  const fetchUsers = () => run(async () => setUsers(await client.findAllUsers()));
  // R: by predicate
  const filterUsersByRole = (role: string) =>
    run(async () => {
      setRole(role);
      setUsers(role ? await client.findUsersByRole(role) : await client.findAllUsers());
    });
  const filterUsersByName = (name: string) =>
    run(async () => {
      setName(name);
      setUsers(name ? await client.findUsersByPartialName(name) : await client.findAllUsers());
    });
  // R: by primary key
  const openUser = (uid: string) =>
    run(async () => setSelected(await client.findUserById(uid)));
  // C
  const createUser = () =>
    run(async () => {
      const user = await client.createUser({
        firstName: "New",
        lastName: `User ${users.length + 1}`,
        username: `newuser${Date.now()}`,
        password: "password123",
        email: `email${users.length + 1}@neu.edu`,
        section: "S101",
        role: "STUDENT",
      });
      setUsers([...users, user]);
    });
  // U
  const saveUser = () =>
    run(async () => {
      if (!selected) return;
      const saved = await client.updateUser(selected);
      setUsers(users.map((u) => (u._id === saved._id ? saved : u)));
      setSelected(null);
    });
  // D
  const deleteUser = (uid: string) =>
    run(async () => {
      await client.deleteUser(uid);
      setUsers(users.filter((u) => u._id !== uid));
      setSelected(null);
    });

  useEffect(() => {
    const load = async () => {
      try {
        setUsers(await client.findAllUsers());
      } catch {
        setError("Could not reach Express. Is the server running?");
      }
    };
    load();
  }, []);

  return (
    <div id="wd-lab6-users">
      <h3>
        <button
          type="button"
          onClick={createUser}
          className="wd-add-user float-end rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
        >
          + Users
        </button>
        Users
      </h3>
      {error && (
        <p className="wd-lab6-users-error mb-2 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      <input
        className={`wd-filter-by-name me-2 ${control}`}
        placeholder="Search people"
        value={name}
        onChange={(e) => filterUsersByName(e.target.value)}
      />
      <select
        value={role}
        onChange={(e) => filterUsersByRole(e.target.value)}
        className={`wd-select-role ${control}`}
      >
        <option value="">All Roles</option>
        <option value="STUDENT">Students</option>
        <option value="TA">Assistants</option>
        <option value="FACULTY">Faculty</option>
        <option value="ADMIN">Administrators</option>
      </select>
      <button type="button" onClick={fetchUsers}
        className="ms-2 rounded border border-neutral-300 px-3 py-1 text-sm">
        Find all
      </button>

      {selected && (
        <div className="wd-lab6-user-editor mb-3 max-w-md rounded border border-neutral-300 p-3">
          <div className="flex gap-2">
            <input className={field} value={selected.firstName ?? ""} placeholder="First name"
              onChange={(e) => setSelected({ ...selected, firstName: e.target.value })} />
            <input className={field} value={selected.lastName ?? ""} placeholder="Last name"
              onChange={(e) => setSelected({ ...selected, lastName: e.target.value })} />
          </div>
          <input type="email" className={field} value={selected.email ?? ""} placeholder="Email"
            onChange={(e) => setSelected({ ...selected, email: e.target.value })} />
          <select className={`${field} bg-white`} value={selected.role}
            onChange={(e) => setSelected({ ...selected, role: e.target.value })}>
            <option value="STUDENT">Students</option>
            <option value="TA">Assistants</option>
            <option value="FACULTY">Faculty</option>
            <option value="ADMIN">Administrators</option>
          </select>
          <button type="button" onClick={() => deleteUser(selected._id)}
            className="wd-delete float-end rounded bg-red-600 px-3 py-1 text-sm text-white">
            Delete
          </button>
          <button type="button" onClick={() => setSelected(null)}
            className="wd-cancel float-end me-2 rounded bg-neutral-200 px-3 py-1 text-sm">
            Cancel
          </button>
          <button type="button" onClick={saveUser}
            className="wd-save rounded bg-blue-600 px-3 py-1 text-sm text-white">
            Update
          </button>
        </div>
      )}

      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Role</th>
            <th className="p-2">Email</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="odd:bg-neutral-50">
              <td className="wd-full-name cursor-pointer p-2 text-blue-700"
                onClick={() => openUser(user._id)}>
                {user.firstName} {user.lastName}
              </td>
              <td className="wd-role p-2">{user.role}</td>
              <td className="wd-email p-2">{user.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <hr />
    </div>
  );
}
