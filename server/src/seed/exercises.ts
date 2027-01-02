import type { z } from "zod";
import type { createExerciseSchema } from "../validation/exercises.js";

type SeedExercise = z.input<typeof createExerciseSchema>;

// Each exercise has a hidden test that catches a mistake students often make.
export const seedExercises: SeedExercise[] = [
  {
    title: "Count the vowels",
    prompt:
      "Write a function that returns how many vowels (a, e, i, o, u) are in a string.\n\nCapital letters count as vowels too.",
    entryPoint: "countVowels",
    starterCode: "function countVowels(text) {\n  // Your code here\n}\n",
    tests: [
      { name: "counts repeated vowels", args: ["banana"], expected: 3, hidden: false },
      { name: "returns 0 when there are no vowels", args: ["rhythm"], expected: 0, hidden: false },
      // Common mistake: checking only lowercase vowels.
      { name: "counts capital vowels", args: ["AEIOU and Umbrella"], expected: 9, hidden: true },
      { name: "handles an empty string", args: [""], expected: 0, hidden: true },
    ],
  },
  {
    title: "Remove duplicates",
    prompt:
      "Write a function that returns a new array without duplicate values. Keep the first copy of each value, in the original order.\n\nValues of different types are not duplicates.",
    entryPoint: "removeDuplicates",
    starterCode: "function removeDuplicates(items) {\n  // Your code here\n}\n",
    tests: [
      { name: "removes repeated numbers", args: [[1, 2, 2, 3]], expected: [1, 2, 3], hidden: false },
      { name: "keeps the original order", args: [["b", "a", "b"]], expected: ["b", "a"], hidden: false },
      // Common mistake: using an object as a lookup, which turns 1 and "1" into the same key.
      { name: "keeps values of different types", args: [[1, "1", 1]], expected: [1, "1"], hidden: true },
      { name: "handles an empty array", args: [[]], expected: [], hidden: true },
    ],
  },
  {
    title: "Second largest number",
    prompt:
      "Write a function that returns the second largest different number in an array.\n\nReturn null if there isn't one.",
    entryPoint: "secondLargest",
    starterCode: "function secondLargest(numbers) {\n  // Your code here\n}\n",
    tests: [
      { name: "finds the second largest", args: [[4, 9, 7]], expected: 7, hidden: false },
      { name: "returns null for one number", args: [[8]], expected: null, hidden: false },
      // Common mistake: sorting and taking the second item without removing duplicates.
      { name: "ignores a repeated largest number", args: [[5, 5, 3]], expected: 3, hidden: true },
      { name: "returns null when all numbers are equal", args: [[2, 2]], expected: null, hidden: true },
      { name: "handles negative numbers", args: [[-5, -1, -3]], expected: -3, hidden: true },
    ],
  },
];
