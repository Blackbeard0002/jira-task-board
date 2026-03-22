# Task Board

Practical runbook for setting up, running, and testing the assignment locally.

This file is intentionally operational. It explains how to start the project, seed the database, log in, and recover from common setup issues. A separate `report` file can be used for full documentation and explanation.

## Project Layout

```text
jira-task-board/
  backend/        Express + Prisma + PostgreSQL API
  task-board-ui/  React + Vite frontend
```

## Tech Stack

- Frontend: React, TypeScript, Vite
- Backend: Express, TypeScript, Prisma
- Database: PostgreSQL
- Auth: JWT access token + refresh token using cookies

## What Is Implemented

- User registration and login
- Cookie-based authentication
- Global admin and project-level roles
- Project listing
- Board listing
- Kanban columns and task loading
- Create task / bug / story
- Drag-and-drop task movement
- Workflow validation and WIP limits
- Task comments
- Notifications
- Audit logging

## Prerequisites

Install these first:

- Node.js LTS
- npm
- PostgreSQL

Recommended:

- Use Windows PowerShell if your project is in `D:\...`
- Use WSL only if Node/npm are also installed inside WSL

## Environment Variables

Create `backend/.env` with:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/jira_task_board"
JWT_SECRET="your_access_secret"
JWT_REFRESH_SECRET="your_refresh_secret"
FRONTEND_URL="http://localhost:5173"
GLOBAL_ADMIN_EMAIL="global-admin@test.jira"
GLOBAL_ADMIN_PASSWORD="TestGlobalAdmin!1"
```

Optional frontend env file:

Create `task-board-ui/.env` only if your backend URL is different from the default.

```env
VITE_API_BASE_URL=http://localhost:5000
```

## First-Time Setup

### 1. Backend

Open a terminal:

```powershell
cd ..\jira-task-board\backend
npm install
```

Create and apply Prisma migrations:

```powershell
npx prisma migrate deploy
```

If you are actively developing and want Prisma to create/update migrations locally:

```powershell
npx prisma migrate dev
```

Seed the default global admin:

```powershell
npm run db:seed
```

Start the backend:

```powershell
npm run dev
```

Backend runs on:

```text
http://localhost:5000
```

### 2. Frontend

Open another terminal:

```powershell
cd ..\jira-task-board\task-board-ui
npm install
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

## WSL Setup

If you want to run from WSL, use Linux paths:

```bash
cd /mnt/d/test/jira-task-board/backend
npm install
npm run dev
```

```bash
cd /mnt/d/test/jira-task-board/task-board-ui
npm install
npm run dev -- --host
```

Important:

- Do not mix Windows Node with WSL npm
- If WSL gives `Bus error (core dumped)`, restart WSL and prefer using Windows PowerShell for this repo

## Login and Registration



Default seeded global admin:

- Email: `global-admin@test.jira`
- Password: `TestGlobalAdmin!1`

Global admin is required for project creation on the backend.

## Role Model

### Global Role

- `ADMIN`
- `USER`

Only the global admin can create projects.

### Project Roles

- `ADMIN`
- `MEMBER`
- `VIEWER`

Access summary:

- Project admin: manage project members, boards, and full task operations
- Project member: create/update/move tasks and comment
- Project viewer: read-only access

## Core Backend Rules

### Authentication

- Login sets `accessToken` and `refreshToken` cookies
- Frontend automatically retries requests after refresh when access token expires

### Stories

- Stories are parent items
- Stories do not move manually between columns
- Tasks and bugs can belong to a story through `parentTaskId`

### Workflow

Default workflow:

```text
To Do -> In Progress
In Progress -> Review or Done
Review -> Done
Done -> no further moves
```

### WIP Limit

- Each column can optionally define `wipLimit`
- Moves and task creation are blocked if the target column exceeds its limit

## Useful Commands

### Backend

```powershell
cd D:\test\jira-task-board\backend
npm run dev
npm run test
npm run db:seed
npx prisma studio
```

### Frontend

```powershell
cd D:\test\jira-task-board\task-board-ui
npm run dev
npm run build
npm run lint
```

## Common Problems

### `npm : The term 'npm' is not recognized`

Install Node.js on Windows and reopen the terminal.

Verify:

```powershell
node -v
npm -v
```

### `vite: not found`

Dependencies are not installed yet:

```powershell
cd D:\test\jira-task-board\task-board-ui
npm install
```

### `ENOENT package.json`

You are in the wrong folder. Move into either:

```text
D:\test\jira-task-board\backend
```

or

```text
D:\test\jira-task-board\task-board-ui
```

### Login works but protected routes fail

Check:

- backend is running on port `5000`
- frontend is running on port `5173`
- `FRONTEND_URL` matches the frontend URL
- cookies are allowed in the browser

### Clean Reinstall

Frontend:

```powershell
cd D:\test\jira-task-board\task-board-ui
rmdir /s /q node_modules
del package-lock.json
npm install
```

Backend:

```powershell
cd D:\test\jira-task-board\backend
rmdir /s /q node_modules
del package-lock.json
npm install
```

If you are using bash:

```bash
rm -rf node_modules package-lock.json
```

## Quick Verification Checklist

After both servers are running:

1. Open `http://localhost:5173`
2. Register a user or log in
3. Log in as global admin if you need admin-only operations
4. Open a project
5. Open a board
6. Create a task
7. Move the task between valid columns
8. Open the task details dialog
9. Add a comment
10. Check notifications

