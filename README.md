# EVENTIQ AI

**Plan better events with three collaborating AI agents.**

EVENTIQ AI is a hackathon MVP for planning and managing birthdays, weddings, college events, conferences, and more. It turns an event brief into a practical schedule, budget, checklist, and risk review.

| Link | |
| --- | --- |
| Source code | [GitHub repository](https://github.com/vishwajeetsuryawanshi005-netizen/eventiq-ai) |
| Live demo | [Open EVENTIQ AI](https://eventiq-ai.onrender.com) |

## What it does

- Collects event type, date, guest count, budget, location, duration, food preferences, and special requirements.
- Creates an event strategy, actionable execution plan, and final risk review.
- Shows the three agents' status, contributions, and revision history.
- Includes schedule, budget and expenses, preparation checklist, guest and food counters, decoration inspiration, safety guidance, and a final report.
- Saves event details and planning progress in this browser using local storage.
- Includes themed-party and destination-wedding inspiration photos. Photos are ideas only, not bookable venues.

## The agent trio

1. **MASTERMIND — Strategic Planner** creates the event strategy, activities, schedule outline, and initial budget allocation.
2. **WORKHORSE — Execution Agent** turns that strategy into tasks, a detailed schedule, a budget breakdown, and food estimates.
3. **DEVIL'S ADVOCATE — Auditor and Risk Manager** reviews both plans for budget, schedule, food, and missing-task issues.

The agents pass their outputs to one another in that order. The auditor can request up to two revisions. JavaScript checks also validate key totals and conflicts; the app reports remaining issues rather than claiming an unapproved plan is approved.

## Technology

- React and Vite frontend
- Node.js and Express backend
- Gemini API for real agent responses (optional)
- Local storage for MVP data persistence
- Plain CSS and Lucide React icons

## Run locally

### Requirements

- Node.js 20 or newer and npm
- VS Code (recommended)
- A Gemini API key for real AI responses (optional; demo mode works without it)

If Node.js is not installed, open PowerShell and run:

```powershell
winget install --id OpenJS.NodeJS.LTS --exact --source winget --accept-package-agreements --accept-source-agreements
```

Restart VS Code after installing Node.js.

### Install dependencies

Open the `eventiq-ai` project folder in VS Code. In a terminal at the project root, run:

```powershell
npm.cmd install
npm.cmd install --prefix client
```

### Configure Gemini (optional)

Copy the example environment file and open `.env`:

```powershell
Copy-Item .env.example .env
```

Set `GEMINI_API_KEY` to your key. The server reads `GEMINI_MODEL` and `PORT` from this file too. **Keep `.env` private:** it is ignored by Git. Never put the key in frontend code, GitHub, or a chat message.

Without a key, the app explains that AI is unavailable and offers a clearly labelled demo plan. Demo plans are sample output, not Gemini responses.

### Start the app

Open two terminals in the project root.

Terminal 1 — Express backend:

```powershell
npm.cmd run dev
```

Terminal 2 — React frontend:

```powershell
npm.cmd run client
```

Open the URL printed by Vite, usually `http://localhost:5173`. Keep both terminals running. During development, Vite forwards `/api` requests to Express on port `3001`.

## Useful commands

Run these from the project root:

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

## Deploy to Render

The root `render.yaml` defines a free Render web service. To deploy:

1. Push the project to GitHub.
2. In Render, choose **New + → Blueprint** and connect the GitHub repository.
3. Review the service settings and deploy. Render shows the public app URL when deployment is complete.
4. For real Gemini responses, add `GEMINI_API_KEY` in the Render service's **Environment** settings and redeploy. Do not commit the key to GitHub.

The app remains usable in labelled demo mode without a Gemini key. Free Render services may take some time to wake after inactivity.

## Notes and limitations

- Event information is saved in browser local storage; this MVP does not use a database or sync data across devices.
- The safety section is general preparation guidance. It does not dispatch emergency help or provide live weather.
- CCTV, automatic emergency dispatch, and computer-vision food tracking are not implemented.
- Venue photos are local inspiration assets; they do not represent availability or booking options.

