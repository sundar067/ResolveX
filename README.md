# ResolveX | Service-desk triage and resolution

A MERN workspace for a campus or small company where issue reports otherwise get lost in chat. A requester submits a report, an administrator assigns an employee, and the employee moves the ticket through a defined workflow. Each ticket shows who did what, when it happened, and whether it is past its resolution target.

## What to demonstrate

1. **Requester:** register, open a high-priority complaint, and track it in the queue.
2. **Admin:** find the complaint, assign an employee, and show the queue's **Past target** filter.
3. **Employee:** open the assigned ticket, start work, and resolve it.
4. **Requester:** refresh the ticket and show the persisted activity timeline and time to resolve.

Unassigned tickets cannot be started. Pending tickets cannot jump straight to resolved. Reopening a resolved ticket clears its last resolution timestamp (the activity history is retained). Targets are elapsed hours from creation: **High 8, Medium 24, Low 72**. These are demo rules, not contractual SLAs or business-hour calculations.

## Stack and architecture

React 18, Vite, Tailwind CSS, Axios, React Router and Lucide on the client. Node.js, Express 4, MongoDB and Mongoose on the server. Bcrypt hashes passwords; JWT identifies logged-in users. The API, not the React UI, enforces role and record access.

```text
React pages → Axios → Express routes / role checks → controllers → Mongoose → MongoDB
client/src/pages/       Home, Auth, Dashboard, Queue, New Ticket, Ticket Detail
server/domain/          Status transitions and resolution windows
server/models/          Users and complaints with embedded activity
server/test/            Rule tests and MongoDB-backed API test
docs/                   Demo walkthrough and Code0 work log
```

## Run locally

**Prerequisites:** Node.js 22 or newer, npm, and a local MongoDB service or MongoDB Atlas account. The app does not start MongoDB for you.

### Terminal 1: API

```powershell
cd server
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

On macOS/Linux, use `cp .env.example .env`. In `server/.env` set `MONGO_URI`, paste the generated value as `JWT_SECRET`, and create unique `SEED_ADMIN_PASSWORD` and `SEED_EMPLOYEE_PASSWORD` values (at least 14 characters). Do not commit `.env` or reuse real passwords. Then:

```powershell
npm run seed:admin
npm run seed:employee
npm run dev
```

Both seed commands print the email, not the password. The API is at `http://localhost:5000/api/health`.

### Terminal 2: frontend

```powershell
cd client
npm ci
npm run dev
```

Open **http://localhost:5173**. The client uses `http://localhost:5000/api` by default. For a different API URL, copy `client/.env.example` to `client/.env`, set `VITE_API_URL` and set the matching frontend origin in the server's `CLIENT_URL`. For deployment behind a static server, configure an SPA rewrite to `index.html` for React routes.

## API overview

| Endpoint | What it does |
|---|---|
| POST `/api/auth/register`, `/api/auth/login` | Register a requester or sign in |
| GET `/api/auth/me` | Fetch the current account |
| GET/POST `/api/complaints` | List tickets visible to your role, or create a ticket (requester) |
| GET/PUT/DELETE `/api/complaints/:id` | Read details and timeline; edit or delete when permitted |
| PATCH `/api/complaints/:id/assign` | Admin assigns a ticket to an employee |
| PATCH `/api/complaints/:id/status` | Admin or assigned employee applies an allowed transition |
| GET `/api/complaints/stats/summary` | Counts scoped to the current role |
| GET `/api/users/employees` | Admin lists assignable employees |

## Testing

```powershell
cd server
npm test
$env:MONGO_TEST_URI = "mongodb://127.0.0.1:27017"
npm run test:integration
```

On macOS/Linux: `MONGO_TEST_URI=mongodb://127.0.0.1:27017 npm run test:integration`. Use a local or dedicated **test** MongoDB server; the test creates, uses and removes its own randomly named database. It checks registration, validation, allowed and disallowed access, assignment, status transitions, counters and stored timeline entries. Frontend build: `cd client; npm run build`.

## Demo

See [the 90-second walkthrough](docs/DEMO.md) and [verification notes](docs/VERIFICATION.md). Use demo data only for screenshots and videos.

## Code0 development experience: still to complete before submission

Use the [required CodeZero VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0). The log is **not evidence of tool use** until you record 3–5 activities you actually performed and the checks you ran. [Code0 worksheet and example task prompts](docs/CODE0.md). After you complete it, copy the verified activity rows into this README so reviewers can see them immediately.

## Known limitations

- Assessment-sized single workspace; no uploads, email notifications, staff lifecycle management UI or business-hours calendars.
- Login tokens are stored in browser local storage for this demo. A public production deployment needs hardened session handling, rate limits, monitoring and account recovery. Source publication on GitHub does not require hosting this demo publicly.
- Older tickets may lack full historical events or a recorded resolved timestamp. The detail view distinguishes these cases from newly recorded activity.
- MongoDB records store the names used for the activity timeline. Use synthetic names when demonstrating or sharing screenshots.

## Submission checklist

- Run the app locally and repeat the demo in your own environment.
- Complete and independently verify 3–5 Code0 activities. Update the README with what you really did.
- Confirm `.env`, database exports, credentials, and real records are not staged.
- Create a **public** GitHub repository in the applicant's account. Upload the **contents** of the ResolveX folder so GitHub renders this README at the root. A ZIP on its own is not the requested submission.
- Open the repository in a signed-out window and confirm the README, screenshots and source files are accessible. Submit the public repository link, and a demo link only if you recorded or deployed one.
