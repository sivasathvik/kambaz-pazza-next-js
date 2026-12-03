import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export type ConnectionStatus = {
  connected: boolean;
  state: string;
  database: string;
};

export const fetchConnectionStatus = async (): Promise<ConnectionStatus> => {
  const response = await axios.get(`${HTTP_SERVER}/lab6/connection`);
  return response.data;
};

// ---- Lab 6 todos (Mongoose CRUD) ----
export type Todo = { _id: string; title: string; completed: boolean };
const TODOS_API = `${HTTP_SERVER}/lab6/todos`;
export const findAllTodos = async (): Promise<Todo[]> => {
  const { data } = await axios.get(TODOS_API);
  return data;
};
export const findCompletedTodos = async (): Promise<Todo[]> => {
  const { data } = await axios.get(`${TODOS_API}?completed=true`);
  return data;
};
export const findTodoById = async (todoId: string): Promise<Todo> => {
  const { data } = await axios.get(`${TODOS_API}/${todoId}`);
  return data;
};
export const createTodo = async (todo: { title: string }): Promise<Todo> => {
  const { data } = await axios.post(TODOS_API, todo);
  return data;
};
export const updateTodo = async (todo: Todo): Promise<Todo> => {
  const { data } = await axios.put(`${TODOS_API}/${todo._id}`, todo);
  return data;
};
export const deleteTodo = async (todoId: string) => {
  const { data } = await axios.delete(`${TODOS_API}/${todoId}`);
  return data;
};
