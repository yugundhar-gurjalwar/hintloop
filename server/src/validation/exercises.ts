import { z } from "zod";

const reservedWords = new Set(
  ("arguments await break case catch class const continue debugger default delete do else enum eval export extends " +
    "false finally for function if implements import in instanceof interface let new null package private protected " +
    "public return static super switch this throw true try typeof var void while with yield").split(" "),
);

const testSchema = z.object({
  name: z.string().trim().min(1, "Name this test.").max(100, "Use 100 characters or fewer."),
  args: z.array(z.json()).max(10, "Use 10 arguments or fewer."),
  expected: z.json(),
  hidden: z.boolean(),
});

const fields = {
  title: z.string().trim().min(1, "Enter a title.").max(120, "Use 120 characters or fewer."),
  prompt: z.string().trim().min(1, "Describe the task.").max(5000, "Use 5,000 characters or fewer."),
  starterCode: z.string().max(5000, "Use 5,000 characters or fewer."),
  entryPoint: z
    .string()
    .trim()
    .max(50, "Use 50 characters or fewer.")
    .regex(/^[A-Za-z_$][\w$]*$/, "Use a valid JavaScript function name, such as countVowels.")
    .refine((name) => !reservedWords.has(name), "This word is reserved in JavaScript. Choose another name."),
  tests: z
    .array(testSchema)
    .max(30, "Use 30 tests or fewer.")
    .refine((tests) => tests.some((test) => !test.hidden), "Add at least one test that students can see."),
};

export const createExerciseSchema = z.object(fields);

export const updateExerciseSchema = z
  .object({ ...fields, status: z.enum(["draft", "published"]) })
  .partial();

export const objectIdSchema = z.string().regex(/^[0-9a-f]{24}$/i, "This is not a valid id.");

export const listExercisesSchema = z.object({
  cursor: objectIdSchema.optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
