import { Router } from "express";
import { HttpError } from "../errors.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { Exercise, toInstructorExercise, toStudentExercise } from "../models/exercise.js";
import {
  createExerciseSchema,
  listExercisesSchema,
  objectIdSchema,
  updateExerciseSchema,
} from "../validation/exercises.js";

export const exercisesRouter = Router();

exercisesRouter.use(requireAuth);

// Cursor pagination: "give me the next 20 after this one". Unlike skip and limit, it stays fast on
// later pages, and nothing repeats or goes missing when an exercise is added while someone is browsing.
exercisesRouter.get("/", async (req, res) => {
  const { cursor, limit } = listExercisesSchema.parse(req.query);
  const isInstructor = res.locals.user.role === "instructor";

  // Ask for one extra, to find out whether there is another page.
  const found = await Exercise.find({
    ...(isInstructor ? {} : { status: "published" as const }),
    ...(cursor ? { _id: { $lt: cursor } } : {}),
  })
    .sort({ _id: -1 })
    .limit(limit + 1);

  const page = found.slice(0, limit);
  res.json({
    exercises: page.map((exercise) => ({ id: exercise.id, title: exercise.title, status: exercise.status })),
    nextCursor: found.length > limit ? page.at(-1)!.id : null,
  });
});

exercisesRouter.get("/:id", async (req, res) => {
  const exercise = await findExercise(req.params.id);

  if (res.locals.user.role === "instructor") {
    res.json({ exercise: toInstructorExercise(exercise) });
    return;
  }
  // The same 404 as a missing exercise, so students can't tell that a draft exists.
  if (exercise.status !== "published") throw notFound();
  res.json({ exercise: toStudentExercise(exercise) });
});

exercisesRouter.post("/", requireRole("instructor"), async (req, res) => {
  const input = createExerciseSchema.parse(req.body);
  const exercise = await Exercise.create({ ...input, status: "draft", createdBy: res.locals.user._id });
  res.status(201).json({ exercise: toInstructorExercise(exercise) });
});

exercisesRouter.patch("/:id", requireRole("instructor"), async (req, res) => {
  const changes = updateExerciseSchema.parse(req.body);
  const exercise = await findExercise(req.params.id);
  exercise.set(changes);
  await exercise.save();
  res.json({ exercise: toInstructorExercise(exercise) });
});

const notFound = () => new HttpError(404, "NOT_FOUND", "This exercise doesn't exist.");

async function findExercise(id: unknown) {
  const parsed = objectIdSchema.safeParse(id);
  const exercise = parsed.success ? await Exercise.findById(parsed.data) : null;
  if (!exercise) throw notFound();
  return exercise;
}
