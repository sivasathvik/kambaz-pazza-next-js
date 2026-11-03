// Shared Pazza types. Shapes match the future MongoDB documents (plan Section 7).
// Components only ever see createdAt; daysAgo/time exist only in the JSON seed files.

export type Role = "STUDENT" | "FACULTY" | "TA" | "ADMIN" | string;

export interface User {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
  email?: string;
  role: Role;
  [key: string]: unknown;
}

export interface Course {
  _id: string;
  name: string;
  number: string;
  [key: string]: unknown;
}

export interface Folder {
  _id: string;
  course: string;
  name: string;
}

export interface Post {
  _id: string;
  course: string;
  type: "QUESTION" | "NOTE";
  summary: string; // max 100 chars
  details: string; // HTML from the rich text editor
  folders: string[]; // folder ids, at least one
  author: string; // user id
  visibility: "ALL" | "SELECTED";
  visibleTo: string[]; // user ids and/or "INSTRUCTORS"
  views: number;
  viewedBy: string[]; // user ids
  createdAt: string; // ISO date
}

export interface Answer {
  _id: string;
  post: string;
  author: string;
  authorRole: "STUDENT" | "INSTRUCTOR";
  text: string; // HTML
  createdAt: string;
}

export interface Followup {
  _id: string;
  post: string;
  parent: string | null; // null = top-level discussion
  author: string;
  text: string;
  resolved: boolean;
  createdAt: string;
}

// Seed shape in data/*.json: createdAt replaced by daysAgo + time ("HH:MM").
export type Seed<T extends { createdAt: string }> = Omit<T, "createdAt"> & {
  daysAgo: number;
  time: string;
};
