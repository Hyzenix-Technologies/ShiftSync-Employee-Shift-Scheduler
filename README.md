# ShiftSync

ShiftSync is a complete MERN workforce scheduling dashboard for small businesses. It manages employees and shifts, calculates shift duration, and prevents an employee from being double-booked.

## What is included

- Live dashboard totals for employees, today's shifts, upcoming shifts, and current-week hours
- Employee create, view, edit, search, and delete workflows
- Shift create, view, edit, search, filter, and delete workflows
- Employee-name search plus department and date filters
- Automatic shift duration calculation on the client and server
- Server-enforced overlap detection for active shifts assigned to the same employee
- Current and upcoming shift highlighting
- Responsive dark dashboard UI with mobile navigation, modals, badges, loading states, empty states, toast notifications, and delete confirmations
- Five employees and eight realistic shifts automatically inserted when the database is empty

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- MongoDB running locally, or a MongoDB connection string

## Setup

1. Install all workspace dependencies:

   ```bash
   npm install
   ```

2. Optional: copy `.env.example` to `.env` and change the values. Local defaults work without an `.env` file when MongoDB runs on the standard local port.

3. Start the frontend and backend together:

   ```bash
   npm run dev
   ```

The frontend runs at `http://localhost:5173` and the REST API runs at `http://localhost:5000`.

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/shiftsync` | MongoDB connection string |
| `PORT` | `5000` | Express API port |
| `CLIENT_URL` | `http://localhost:5173` | Allowed browser origin for CORS |
| `VITE_API_URL` | `http://localhost:5000/api` | Frontend API base URL |

## Commands

- `npm run dev` — start both development servers
- `npm run build` — compile the server and create the frontend production build
- `npm run typecheck` — run strict TypeScript checks in both workspaces
- `npm run seed` — reset the database to exactly five sample employees and eight sample shifts
- `npm start` — start the compiled backend after a build

## REST API

- `GET /api/health`
- `GET /api/dashboard`
- `GET|POST /api/employees`
- `GET|PUT|DELETE /api/employees/:id`
- `GET|POST /api/shifts`
- `GET|PUT|DELETE /api/shifts/:id`

Shift list filters use `search`, `department`, and `date` query parameters. Deleting an employee also deletes their assigned shifts so the database never keeps orphaned records.
