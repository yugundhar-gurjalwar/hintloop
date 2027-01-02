# Milestones

Dates are targets. A milestone is done when its "Done when" line is true, not when the date arrives.

Work in small pull requests, even alone: one branch per task, a clear description, and green checks before merging.

## 1. Accounts (2 to 10 January)

- [x] Push this repo to GitHub and see CI pass
- [x] `User` model with a unique email index
- [x] Password hashing
- [x] Register route, with Zod validation
- [x] Login, logout and `me` routes
- [x] `requireAuth` and `requireRole` middleware
- [x] Rate limit on login and register
- [x] Script that promotes a user to instructor
- [x] Login and register pages in React
- [x] Deploy the app, even this early

**Done when:** every todo in `server/tests/auth.test.ts` is a passing test, and you can register on the live site.

**Be ready to explain:** why passwords are hashed and not encrypted, and what httpOnly and SameSite protect against.

## 2. Exercises (11 to 17 January)

- [x] `Exercise` model and routes
- [x] Instructor form with a test editor
- [x] Student list and detail pages
- [x] Seed script with the first 3 exercises
- [ ] 7 more exercises, created with the form or added to the seed script

**Done when:** a test proves that students never receive hidden tests.

**Be ready to explain:** cursor pagination compared with skip and limit.

## 3. Running code (18 to 24 January)

- [ ] `runCode(code, entryPoint, tests)` in a worker thread, starting from the sandbox spike
- [ ] Submission route, status updates and recovery after a restart
- [ ] Code editor and results page

**Done when:** tests cover an infinite loop, a memory hog, a syntax error and a missing function, and `/api/health` still answers during an infinite loop.

**Be ready to explain:** the event loop, worker threads and why `eval` is unsafe.

## 4. AI hints and review (25 to 31 January)

- [ ] `ReviewProvider` interface, a fake provider and one real provider
- [ ] Structured output checked by Zod, with a timeout and one retry
- [ ] Instructor queue: approve, edit or reject
- [ ] Two instructors can't decide the same review

**Done when:** the full flow works with the fake provider in tests and with the real one on your machine.

**Be ready to explain:** prompt injection, and what happens when the AI returns bad JSON.

## 5. Measuring quality (1 to 7 February)

- [ ] 30 or more labelled cases and a command that scores them
- [ ] Change the prompt based on the results, and record before and after
- [ ] Metrics page for instructors

**Done when:** the README shows real numbers that anyone can reproduce.

**Be ready to explain:** how you know the AI works.

## 6. Launch (8 to 14 February)

- [ ] 5 to 10 people use it, and you fix what confuses them
- [ ] Demo login, 2-minute video and screenshots
- [ ] README with an architecture diagram and limitations
- [ ] `CONTRIBUTING.md` and a few "good first issue" tickets

**Done when:** a stranger can understand it in one minute and run it in five.
