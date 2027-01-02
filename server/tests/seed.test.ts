import { isDeepStrictEqual } from "node:util";
import { describe, expect, it } from "vitest";
import { seedExercises } from "../src/seed/exercises.js";
import { createExerciseSchema } from "../src/validation/exercises.js";

type Solution = (input: any) => unknown;

// For each exercise: a correct answer, and a mistake students really make.
const solutions: Record<string, { correct: Solution; commonMistake: Solution }> = {
  countVowels: {
    correct: (text: string) => [...text.toLowerCase()].filter((c) => "aeiou".includes(c)).length,
    commonMistake: (text: string) => [...text].filter((c) => "aeiou".includes(c)).length,
  },
  removeDuplicates: {
    correct: (items: unknown[]) => [...new Set(items)],
    commonMistake: (items: unknown[]) => {
      const seen: Record<string, boolean> = {};
      return items.filter((item) => {
        if (seen[String(item)]) return false;
        seen[String(item)] = true;
        return true;
      });
    },
  },
  secondLargest: {
    correct: (numbers: number[]) => [...new Set(numbers)].sort((a, b) => b - a)[1] ?? null,
    commonMistake: (numbers: number[]) => [...numbers].sort((a, b) => b - a)[1] ?? null,
  },
};

describe.each(seedExercises)("seed exercise: $title", (exercise) => {
  const { correct, commonMistake } = solutions[exercise.entryPoint]!;
  const passes = (solution: Solution, test: (typeof exercise.tests)[number]) =>
    isDeepStrictEqual(solution(test.args[0]), test.expected);

  it("is valid", () => {
    expect(createExerciseSchema.safeParse(exercise).error).toBeUndefined();
  });

  it("accepts a correct solution", () => {
    expect(exercise.tests.filter((test) => !passes(correct, test))).toEqual([]);
  });

  it("catches the common mistake, but only in hidden tests", () => {
    const failed = exercise.tests.filter((test) => !passes(commonMistake, test));
    expect(failed.length).toBeGreaterThan(0);
    expect(failed.every((test) => test.hidden)).toBe(true);
  });
});
