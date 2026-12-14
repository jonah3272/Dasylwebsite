"use client";

import { createContext } from "react";
import type { Project } from "./projects";

// Keep the provider and all consumers on the same context when the editor reloads.
export type Selection = { services: number[]; saved: string[] };
type BriefState = Selection & {
  change: (services: number[]) => void;
  save: (slug: string) => void;
  openBoard: () => void;
  start: (project: Project) => void;
  clear: () => void;
};
export const Brief = createContext<BriefState | null>(null);
