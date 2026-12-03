"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { FaTrash } from "react-icons/fa";
import * as client from "./client";
import type { Todo } from "./client";

const buttonClass =
  "rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700";

export default function Lab6Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("Learn Mongoose");
  const [selected, setSelected] = useState<Todo | null>(null);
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
  // R
  const findAll = () => run(async () => setTodos(await client.findAllTodos()));
  const findCompleted = () =>
    run(async () => setTodos(await client.findCompletedTodos()));
  const findById = (todoId: string) =>
    run(async () => setSelected(await client.findTodoById(todoId)));
  // C
  const create = () =>
    run(async () => {
      const created = await client.createTodo({ title });
      setTodos([...todos, created]);
    });
  // U
  const toggle = (todo: Todo) =>
    run(async () => {
      const saved = await client.updateTodo({ ...todo, completed: !todo.completed });
      setTodos(todos.map((t) => (t._id === saved._id ? saved : t)));
      if (selected?._id === saved._id) setSelected(saved);
    });
  // D
  const remove = (todoId: string) =>
    run(async () => {
      await client.deleteTodo(todoId);
      setTodos(todos.filter((t) => t._id !== todoId));
      if (selected?._id === todoId) setSelected(null);
    });

  useEffect(() => {
    const load = async () => {
      try {
        setTodos(await client.findAllTodos());
      } catch {
        setError("Could not reach Express. Is the server running?");
      }
    };
    load();
  }, []);

  return (
    <div id="wd-lab6-todos">
      <h3>Lab 6 todos (Mongoose CRUD)</h3>
      {error && (
        <p id="wd-lab6-todos-error" className="rounded bg-red-100 px-3 py-2 text-red-800">
          {error}
        </p>
      )}
      <div className="mb-2 flex flex-wrap gap-2">
        <button type="button" id="wd-lab6-find-all" className={buttonClass} onClick={findAll}>
          Find all
        </button>
        <button type="button" id="wd-lab6-find-completed" className={buttonClass}
          onClick={findCompleted}>
          Find completed
        </button>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button type="button" id="wd-lab6-create-todo"
          className="rounded bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700"
          onClick={create}>
          Create
        </button>
        <input id="wd-lab6-todo-title" value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-64 rounded border border-gray-300 px-2 py-1" />
      </div>
      <ul id="wd-lab6-todo-list" className="m-0 w-full max-w-lg list-none p-0">
        {todos.map((todo) => (
          <li key={todo._id}
            className="flex items-center gap-2 border border-gray-200 px-3 py-2">
            <input type="checkbox" checked={todo.completed}
              onChange={() => toggle(todo)} title="Mark complete" />
            <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
            <span className="ms-auto flex items-center gap-3">
              <button type="button" className="text-sm text-blue-700 underline"
                onClick={() => findById(todo._id)}>
                Find by id
              </button>
              <FaTrash className="cursor-pointer text-red-600" title="Delete"
                onClick={() => remove(todo._id)} />
            </span>
          </li>
        ))}
      </ul>
      {selected && (
        <pre id="wd-lab6-selected-todo" className="mt-2">
          {JSON.stringify(selected, null, 2)}
        </pre>
      )}
      <hr />
    </div>
  );
}
