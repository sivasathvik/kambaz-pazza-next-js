import { useState } from "react";
import { useTodosContext, type Todo } from "./todosContext";

const input = "rounded border border-neutral-300 px-3 py-1.5";

function TodoItem({ todo }: { todo: Todo }) {
  const { updateTodo, deleteTodo } = useTodosContext();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const save = () => {
    if (title.trim() === "") return;
    updateTodo(todo.id, title.trim());
    setEditing(false);
  };
  return (
    <li
      id={`wd-context-todo-${todo.id}`}
      className="mb-1 flex items-center gap-2 rounded border border-neutral-200 px-3 py-1"
    >
      {editing ? (
        <input
          className={`${input} flex-1`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          id={`wd-context-todo-edit-${todo.id}`}
        />
      ) : (
        <span className="flex-1">{todo.title}</span>
      )}
      {editing ? (
        <button
          type="button"
          onClick={save}
          id={`wd-context-todo-save-${todo.id}-click`}
          className="rounded bg-green-600 px-2 py-0.5 text-sm font-medium text-white"
        >
          Save
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            setTitle(todo.title);
            setEditing(true);
          }}
          id={`wd-context-todo-edit-${todo.id}-click`}
          className="rounded bg-yellow-400 px-2 py-0.5 text-sm font-medium"
        >
          Edit
        </button>
      )}
      <button
        type="button"
        onClick={() => deleteTodo(todo.id)}
        id={`wd-context-todo-delete-${todo.id}-click`}
        className="rounded bg-red-600 px-2 py-0.5 text-sm font-medium text-white"
      >
        Delete
      </button>
    </li>
  );
}

export default function ReactContextTodoList() {
  const { todos, addTodo } = useTodosContext();
  const [newTitle, setNewTitle] = useState("");
  const add = () => {
    if (newTitle.trim() === "") return;
    addTodo(newTitle.trim());
    setNewTitle("");
  };
  return (
    <div id="wd-context-todo-list" className="max-w-md">
      <h3>Todo List (React Context)</h3>
      <div className="mb-2 flex gap-2">
        <input
          className={`${input} flex-1`}
          placeholder="New todo"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          id="wd-context-todo-new-title"
        />
        <button
          type="button"
          onClick={add}
          id="wd-context-todo-add-click"
          className="rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
        >
          Add
        </button>
      </div>
      <ul className="m-0 list-none p-0">
        {todos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} />
        ))}
      </ul>
    </div>
  );
}
