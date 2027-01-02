import mongoose, { type HydratedDocument, type InferSchemaType } from "mongoose";

const { Mixed, ObjectId } = mongoose.Schema.Types;

const testSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    // Mixed, because arguments and results can be any JSON value. Zod checks them before they get here.
    args: { type: [Mixed], required: true },
    // Not marked as required: null is a valid expected result.
    expected: { type: Mixed },
    hidden: { type: Boolean, required: true },
  },
  { _id: false, minimize: false },
);

const exerciseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    prompt: { type: String, required: true },
    starterCode: { type: String, default: "" },
    entryPoint: { type: String, required: true },
    tests: { type: [testSchema], required: true },
    status: { type: String, enum: ["draft", "published"], required: true, default: "draft" },
    createdBy: { type: ObjectId, ref: "User", required: true },
  },
  { timestamps: true, minimize: false },
);

// Matches the student list: published only, newest first.
exerciseSchema.index({ status: 1, _id: -1 });

export type ExerciseDocument = HydratedDocument<InferSchemaType<typeof exerciseSchema>>;

export const Exercise = mongoose.model("Exercise", exerciseSchema);

const pickTest = (test: ExerciseDocument["tests"][number]) => ({
  name: test.name,
  args: test.args,
  expected: test.expected ?? null,
});

/** Instructors see everything. */
export function toInstructorExercise(exercise: ExerciseDocument) {
  return {
    id: exercise.id as string,
    title: exercise.title,
    prompt: exercise.prompt,
    starterCode: exercise.starterCode,
    entryPoint: exercise.entryPoint,
    status: exercise.status,
    tests: exercise.tests.map((test) => ({ ...pickTest(test), hidden: test.hidden })),
  };
}

/**
 * Students must never receive hidden tests, only how many there are.
 * Each field is listed by name, so a field added later stays private until someone adds it here.
 */
export function toStudentExercise(exercise: ExerciseDocument) {
  const visible = exercise.tests.filter((test) => !test.hidden);
  return {
    id: exercise.id as string,
    title: exercise.title,
    prompt: exercise.prompt,
    starterCode: exercise.starterCode,
    entryPoint: exercise.entryPoint,
    tests: visible.map(pickTest),
    hiddenTestCount: exercise.tests.length - visible.length,
  };
}
