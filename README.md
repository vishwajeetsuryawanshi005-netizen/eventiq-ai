# EVENTIQ AI

EVENTIQ AI is a local event-planning MVP. MASTERMIND creates the strategy, WORKHORSE turns it into an execution plan, and DEVIL'S ADVOCATE reviews the two plans and can request up to two revisions.

## Requirements

- Node.js LTS (20 or newer) and npm
- VS Code (recommended)
- A Gemini API key for real AI planning (optional; demo mode works without one)

If Node.js is not installed, open PowerShell and run:

```powershell
winget install --id OpenJS.NodeJS.LTS --exact --source winget --accept-package-agreements --accept-source-agreements
```

Restart VS Code after installation so its terminal picks up the Node.js PATH.

## Install

Open the `eventiq-ai` folder in VS Code. In the integrated terminal, install the server and browser-app dependencies:

```powershell
npm.cmd install
npm.cmd install --prefix client
```

For real Gemini responses, copy `.env.example` to `.env` in the project root and add your API key:

```powershell
Copy-Item .env.example .env
```

Open `.env` and replace `your_gemini_api_key_here`. The key stays on the server and is ignored by Git. Without a key, submit the event form and choose **Try a clearly labelled demo plan instead**. Demo results are sample estimates, not AI responses.

## Run locally

Open two integrated terminals in the project root.

Terminal 1 — backend:

```powershell
npm.cmd run dev
```

Terminal 2 — Vite frontend:

```powershell
npm.cmd run client
```

Open the local address printed by Vite (usually `http://localhost:5173`). Keep both terminals running. The Vite development server proxies `/api` requests to the Express server on port 3001.

## Try it

1. Select **Create event** and enter an event type, future date, guest count, budget, location, duration, and any food preferences or extra requirements.
2. Select **Generate event plan**. With a configured Gemini key, the server runs all three agents in order and displays their separate contributions. If Gemini is unavailable, the form shows the error and offers an explicitly labelled demo plan.
3. Use the sidebar to review the schedule, budget, checklist, guest/food counters, decoration suggestions, safety checklist, and final report.
4. Checklist progress, event details, organizer contact, expenses, and counters are saved in this browser's local storage.

The auditor's correction loop is capped at two revisions. Budget totals, schedule timing/conflicts, missing tasks, and serving counts are checked with JavaScript in addition to the AI audit. If a plan still has issues after two revisions, the app shows the findings instead of claiming approval.

## Deploy to Render

The root `render.yaml` configures a free Render web service that builds the React app and serves it from Express. Push this project to GitHub, then in Render choose **New + → Blueprint**, connect the repository, and deploy. Render displays the public app URL when the first deployment finishes. Free services can take a little time to wake up after inactivity.

The app runs in clearly labelled demo mode until you add `GEMINI_API_KEY` under the Render service's **Environment** settings. Set the key there, not in GitHub or frontend code; save changes to trigger a redeploy.

## Checks

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

The safety page contains general preparation guidance only. It does not dispatch help, provide live weather, or connect to CCTV or computer vision.

The Decor & Ideas page includes locally stored inspiration photos from Unsplash and Pexels. Selecting a card adds its style to the event brief; it does not book or identify a real venue.

