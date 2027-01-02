# HintProof: product and technical spec

## Problem

Students learning JavaScript get stuck and wait for an instructor. General AI chat tools answer quickly, but they often hand over the full solution, so the student learns little. Instructors also can't see what the AI said.

## Solution

A student submits code for an exercise. HintProof runs the tests, and an AI drafts hints that point towards the bug without giving the answer. An instructor approves, edits or rejects the draft. The student only ever sees feedback that an instructor approved.

## What version 1 does

**Students** can register, browse published exercises, submit code, see test results at once, read approved hints and try again.

**Instructors** can create exercises with tests, work through a review queue, and approve, edit or reject each AI draft.

**Left out on purpose:** separate classes, React exercises, languages other than JavaScript, payments, chat and mobile apps. Every instructor sees every submission.

## Stack

TypeScript, React, Express, MongoDB with Mongoose, Zod, Vitest and QuickJS.

## How a submission flows

1. The API checks the input, saves the submission as `queued` and returns `202`.
2. A worker thread runs the code against the tests in QuickJS.
3. Test results are saved, and the student sees them.
4. If a test failed, the AI drafts hints as structured JSON, which Zod checks.
5. The draft enters the instructor's queue as `pending`.
6. The instructor approves, edits or rejects it. Approved hints become visible to the student.

## Data model

**User**

| Field | Notes |
| --- | --- |
| name | |
| email | lowercased, unique index |
| passwordHash | `select: false`, never returned |
| role | `student` or `instructor` |

Registration always creates a student. Instructors are promoted by a command-line script, never through the API.

**Exercise**

| Field | Notes |
| --- | --- |
| title, prompt, starterCode | |
| entryPoint | name of the function the student must write |
| tests | list of `{ name, args, expected, hidden }` |
| status | `draft` or `published` |
| createdBy | User |

**Submission**

| Field | Notes |
| --- | --- |
| exercise, student | |
| code | 20 KB at most |
| attempt | 1, 2, 3 and so on |
| status | `queued`, `running`, `passed`, `failed` or `error` |
| testResults | list of `{ name, passed, actual, message }` |

Indexes: unique `{ student, exercise, attempt }`, and `{ status, createdAt }`.

**Review**

| Field | Notes |
| --- | --- |
| submission | unique |
| status | `drafting`, `pending`, `approved`, `rejected` or `failed` |
| aiDraft | `{ summary, hints: [{ line, category, hint }] }`, never changed after saving |
| finalFeedback | what the student sees |
| decidedBy, decidedAt | |
| model, promptVersion, inputTokens, outputTokens, latencyMs | for cost and quality tracking |

Index: `{ status, createdAt }`.

Keeping `aiDraft` and `finalFeedback` apart lets us measure how much instructors had to change.

## API

| Method and path | Who | Purpose |
| --- | --- | --- |
| POST /api/auth/register | anyone | create a student |
| POST /api/auth/login | anyone | set the session cookie |
| POST /api/auth/logout | anyone | clear the cookie |
| GET /api/auth/me | signed in | current user |
| GET /api/exercises | signed in | list, with cursor pagination |
| GET /api/exercises/:id | signed in | details; students get the number of hidden tests, never the tests |
| POST /api/exercises | instructor | create a draft |
| PATCH /api/exercises/:id | instructor | edit or publish |
| POST /api/exercises/:id/submissions | student | submit code |
| GET /api/submissions/:id | owner or instructor | results and approved feedback |
| GET /api/reviews?status=pending | instructor | review queue |
| POST /api/reviews/:id/decision | instructor | approve, edit or reject |
| GET /api/metrics | instructor | approval rate, edits and cost |

Errors always look like `{ "error": { "code", "message", "fields?" } }`.

## Key decisions

**QuickJS instead of Docker.** Student code is untrusted. QuickJS runs it in WebAssembly with time and memory limits, and without access to `process`, `require` or the network. In a quick trial, the time limit stopped both an infinite loop and a memory hog (`npm run spike:sandbox -w server`). It is not a complete security boundary by itself, so the time limit, worker thread and size limits stay too. The trade-off is that only plain JavaScript runs, without npm packages or a DOM.

**A worker thread.** QuickJS runs synchronously, so a one-second loop would freeze every other request if it ran on the main thread.

**Status in MongoDB instead of Redis.** One server is enough for version 1. On startup, the server picks up submissions left in `queued` or `running`. A real queue becomes worthwhile with more than one server.

**Signed token in an httpOnly cookie.** The token holds the user id and expiry, signed with HMAC-SHA256. Page scripts can't read it. React and the API share one origin, and `SameSite=Lax` limits cross-site requests.

**Human approval.** The AI can be wrong, and a student could write instructions to it inside a code comment. Code is passed as data, the output must match a schema, and an instructor checks it.

**A replaceable AI provider.** The app depends on a small `ReviewProvider` interface. A fake provider is the default, so anyone can run the project and its tests without an API key.

## How we measure quality

Build at least 30 submissions yourself, each with a known bug, plus a few correct ones and a few that try to manipulate the AI. Don't use real student work. Report:

- **Bug found:** share of cases where a hint points at the real bug
- **Answer leaked:** share of cases where the hints give away the solution
- **False alarm:** share of correct submissions that get a bug report
- **Approved unchanged:** share of drafts that instructors accept as they are
- **Cost and time** per review

Publish the real numbers in the README, including the weak ones.
