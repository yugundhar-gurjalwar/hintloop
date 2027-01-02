# HintProof

Code feedback for students learning JavaScript. Tests run on each submission, AI drafts hints instead of answers, and an instructor approves them before the student sees anything.

**Status:** early development. Accounts and exercises work. Running student code is next. See the [milestones](docs/MILESTONES.md).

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

4. Open http://localhost:5173. You should see the sign-in page.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | starts the API and the web app |
| `npm test` | runs the tests |
| `npm run typecheck` | checks the types |
| `npm run build` | builds both parts for production |
| `npm run make-instructor -w server <email>` | makes a registered user an instructor |
| `npm run seed -w server <email>` | adds the sample exercises, owned by that instructor |
| `npm start` | serves the built app on port 4000 |

## Design

The [spec](docs/SPEC.md) covers the data model, the API and the reasons behind the main decisions.

## License

[MIT](LICENSE)
