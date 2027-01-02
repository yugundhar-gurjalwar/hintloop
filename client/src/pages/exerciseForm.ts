import type { Exercise, ExerciseInput, Json } from "../exercises";

/** In the form, arguments and results are text. `key` keeps React's rows steady when one is removed. */
export type TestRow = { key: number; name: string; args: string; expected: string; hidden: boolean };
export type FormValues = { title: string; prompt: string; starterCode: string; entryPoint: string; tests: TestRow[] };

let nextKey = 0;
export const emptyRow = (): TestRow => ({ key: nextKey++, name: "", args: "", expected: "", hidden: false });

export function toFormValues(exercise?: Exercise): FormValues {
  if (!exercise) return { title: "", prompt: "", starterCode: "", entryPoint: "", tests: [emptyRow()] };
  return {
    title: exercise.title,
    prompt: exercise.prompt,
    starterCode: exercise.starterCode,
    entryPoint: exercise.entryPoint,
    tests: exercise.tests.map((test) => ({
      key: nextKey++,
      name: test.name,
      args: test.args.map((arg) => JSON.stringify(arg)).join(", "),
      expected: JSON.stringify(test.expected),
      hidden: test.hidden ?? false,
    })),
  };
}

/** Turns the text into real values. Error names match the API's, such as "tests.0.args". */
export function parseForm(values: FormValues): { input: ExerciseInput; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  const parse = (text: string, path: string, message: string): Json => {
    try {
      return JSON.parse(text) as Json;
    } catch {
      errors[path] = message;
      return null;
    }
  };

  const tests = values.tests.map((row, i) => ({
    name: row.name,
    // Brackets turn "1, 2" into a list of two arguments.
    args: parse(`[${row.args}]`, `tests.${i}.args`, 'Use values such as 5, "text" or [1, 2], with commas between them.') as Json[],
    expected: parse(row.expected, `tests.${i}.expected`, 'Use one value, such as 5, "text", [1, 2], true or null.'),
    hidden: row.hidden,
  }));

  return { input: { ...values, tests }, errors };
}
