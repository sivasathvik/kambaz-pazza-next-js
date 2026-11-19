"use client";
import { create } from "zustand";
export type Lesson = {
  _id: string;
  name: string;
  description: string;
  module: string;
};
export type CourseModule = {
  _id: string;
  name: string;
  description: string;
  course: string;
  lessons?: Lesson[];
  editing?: boolean;
};
type ModulesStore = {
  modules: CourseModule[];
  addModule: (module: CourseModule) => void;
  setModules: (modules: CourseModule[]) => void;
  deleteModule: (moduleId: string) => void;
  updateModule: (module: CourseModule) => void;
  editModule: (moduleId: string) => void;
};
export const useModulesStore = create<ModulesStore>((set) => ({
  modules: [],
  addModule: (module) =>
    set((state) => ({
      modules: [...state.modules, module],
    })),
  setModules: (modules) => set({ modules }),
  deleteModule: (moduleId) =>
    set((state) => ({
      modules: state.modules.filter((m) => m._id !== moduleId),
    })),
  updateModule: (module) =>
    set((state) => ({
      modules: state.modules.map((m) => (m._id === module._id ? module : m)),
    })),
  editModule: (moduleId) =>
    set((state) => ({
      modules: state.modules.map((m) =>
        m._id === moduleId ? { ...m, editing: true } : m,
      ),
    })),
}));
