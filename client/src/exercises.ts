import { api } from "./api";

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export type ExerciseStatus = "draft" | "published";
export type ExerciseSummary = { id: string; title: string; status: ExerciseStatus };
export type ExerciseTest = { name: string; args: Json[]; expected: Json; hidden?: boolean };

export type Exercise = {
  id: string;
  title: string;
  prompt: string;
  starterCode: string;
  entryPoint: string;
  tests: ExerciseTest[];
  /** Sent to students instead of the hidden tests. */
  hiddenTestCount?: number;
  /** Sent to instructors only. */
  status?: ExerciseStatus;
};

export type ExerciseInput = Pick<Exercise, "title" | "prompt" | "starterCode" | "entryPoint" | "tests">;

export const listExercises = (cursor?: string | null) =>
  api<{ exercises: ExerciseSummary[]; nextCursor: string | null }>(
    "GET",
    `/exercises${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`,
  );

export const getExercise = async (id: string) =>
  (await api<{ exercise: Exercise }>("GET", `/exercises/${encodeURIComponent(id)}`)).exercise;

export const createExercise = async (input: ExerciseInput) =>
  (await api<{ exercise: Exercise }>("POST", "/exercises", input)).exercise;

export const updateExercise = async (id: string, changes: Partial<ExerciseInput & { status: ExerciseStatus }>) =>
  (await api<{ exercise: Exercise }>("PATCH", `/exercises/${encodeURIComponent(id)}`, changes)).exercise;
