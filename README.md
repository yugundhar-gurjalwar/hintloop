# HintLoop

Code feedback for students learning JavaScript. Tests run on each submission, AI drafts hints instead of answers, and an instructor approves them before the student sees anything.

**Status:** early development. The app skeleton works. Registration is in progress. See the [milestones](docs/MILESTONES.md).

## Run it

You need Node 22.12 or later and a MongoDB database, either installed locally or hosted on MongoDB Atlas.

1. Install the packages:

   ```
   npm install
   ```

2. Copy `server/.env.example` to `server/.env`, and set `MONGODB_URI`.

3. Start the API and the web app:

   ```
   npm run dev
   ```

4. Open http://localhost:5173. Both lines should say "running" and "connected".

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | starts the API and the web app |
| `npm test` | runs the tests |
| `npm run typecheck` | checks the types |
| `npm run build` | builds both parts for production |
| `npm start` | serves the built app on port 4000 |

## Design

The [spec](docs/SPEC.md) covers the data model, the API and the reasons behind the main decisions.

## License

[MIT](LICENSE)
