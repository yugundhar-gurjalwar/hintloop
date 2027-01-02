import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { Exercise } from "../src/models/exercise.js";
import { User } from "../src/models/user.js";
import { createSessionToken, SESSION_COOKIE } from "../src/session.js";
import { startTestDb, stopTestDb } from "./db.js";

const app = createApp();

const doubleExercise = {
  title: "Double it",
  prompt: "Return the number multiplied by two.",
  starterCode: "function double(n) {}",
  entryPoint: "double",
  tests: [
    { name: "doubles 2", args: [2], expected: 4, hidden: false },
    { name: "SECRET zero case", args: [0], expected: 0, hidden: true },
  ],
};

let student: string;
let instructor: string;

// Signs in by creating the cookie directly, so these tests don't wait for bcrypt.
async function signIn(role: "student" | "instructor") {
  const user = await User.create({ name: role, email: `${role}@example.com`, passwordHash: "unused", role });
  return `${SESSION_COOKIE}=${createSessionToken(user.id)}`;
}

const get = (path: string, cookie: string) => request(app).get(`/api/exercises${path}`).set("Cookie", cookie);
const post = (body: object, cookie: string) => request(app).post("/api/exercises").set("Cookie", cookie).send(body);
const patch = (id: string, body: object, cookie: string) =>
  request(app).patch(`/api/exercises/${id}`).set("Cookie", cookie).send(body);

async function publish(title = doubleExercise.title): Promise<string> {
  const created = await post({ ...doubleExercise, title }, instructor);
  await patch(created.body.exercise.id, { status: "published" }, instructor);
  return created.body.exercise.id;
}

beforeAll(startTestDb, 300_000);
afterAll(stopTestDb);

beforeEach(async () => {
  await User.deleteMany({});
  await Exercise.deleteMany({});
  student = await signIn("student");
  instructor = await signIn("instructor");
});

describe("hidden tests", () => {
  it("are never sent to students, only counted", async () => {
    const id = await publish();
    const res = await get(`/${id}`, student);

    expect(res.status).toBe(200);
    expect(res.body.exercise.tests).toEqual([{ name: "doubles 2", args: [2], expected: 4 }]);
    expect(res.body.exercise.hiddenTestCount).toBe(1);
    expect(JSON.stringify(res.body)).not.toContain("SECRET");

    const list = await get("", student);
    expect(JSON.stringify(list.body)).not.toContain("SECRET");
  });

  it("are sent to instructors", async () => {
    const id = await publish();
    const res = await get(`/${id}`, instructor);
    expect(res.body.exercise.tests).toEqual(doubleExercise.tests);
  });
});

describe("access", () => {
  it("returns 401 when signed out", async () => {
    expect((await request(app).get("/api/exercises")).status).toBe(401);
  });

  it("returns 403 when a student creates or edits an exercise", async () => {
    const id = await publish();
    expect((await post(doubleExercise, student)).status).toBe(403);
    expect((await patch(id, { title: "Hacked" }, student)).status).toBe(403);
  });

  it("hides drafts from students", async () => {
    const draft = await post(doubleExercise, instructor);

    expect((await get("", student)).body.exercises).toEqual([]);
    expect((await get(`/${draft.body.exercise.id}`, student)).status).toBe(404);
    expect((await get("", instructor)).body.exercises).toHaveLength(1);
  });

  it("returns 404 for an id that is missing or malformed", async () => {
    expect((await get("/507f1f77bcf86cd799439011", student)).status).toBe(404);
    expect((await get("/nonsense", student)).status).toBe(404);
  });
});

describe("creating and editing", () => {
  it("always starts as a draft, even if the body says published", async () => {
    const res = await post({ ...doubleExercise, status: "published" }, instructor);
    expect(res.status).toBe(201);
    expect(res.body.exercise.status).toBe("draft");
  });

  it("keeps null, nested arrays and empty objects exactly as written", async () => {
    const tests = [{ name: "odd values", args: [[1, "1", null], {}], expected: null, hidden: false }];
    const created = await post({ ...doubleExercise, tests }, instructor);
    const res = await get(`/${created.body.exercise.id}`, instructor);
    expect(res.body.exercise.tests).toEqual(tests);
  });

  it("changes only the fields that were sent", async () => {
    const id = await publish();
    const res = await patch(id, { title: "Double the number" }, instructor);

    expect(res.status).toBe(200);
    expect(res.body.exercise).toMatchObject({ title: "Double the number", status: "published", entryPoint: "double" });
    expect(res.body.exercise.tests).toHaveLength(2);
  });

  it("rejects an invalid function name and an exercise with only hidden tests", async () => {
    const res = await post(
      { ...doubleExercise, entryPoint: "not valid", tests: [doubleExercise.tests[1]] },
      instructor,
    );
    expect(res.status).toBe(400);
    const paths = res.body.error.fields.map((f: { path: string }) => f.path);
    expect(paths.sort()).toEqual(["entryPoint", "tests"]);
  });
});

describe("pagination", () => {
  it("returns every exercise once, newest first, even if one is added part way through", async () => {
    for (const title of ["one", "two", "three"]) await publish(title);

    const first = await get("?limit=2", student);
    await publish("added later");
    const second = await get(`?limit=2&cursor=${first.body.nextCursor}`, student);

    const titles = [...first.body.exercises, ...second.body.exercises].map((e: { title: string }) => e.title);
    expect(titles).toEqual(["three", "two", "one"]);
    expect(second.body.nextCursor).toBeNull();
  });
});
