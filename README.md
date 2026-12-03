# Full Stack Developer Internship — Task Submissions

## Project: FocusFlow — Student Productivity Web App

FocusFlow helps students organize their work through a simple task dashboard.

### Task 1 — Project Architecture
- [Architecture document](docs/task-1-project-architecture.md)

### Task 3 — Frontend Integration
A responsive React frontend is connected to a Node.js + Express REST API.

**Features**
- Fetch and display tasks from the backend
- Add, edit, complete, and delete tasks
- Loading indicator while tasks are fetched
- Error message and retry action when the API request fails
- Filter tasks by all, active, and completed
- Responsive layout for desktop and mobile

**Tech stack**
- Frontend: React + Vite
- Backend: Node.js + Express
- API: REST + JSON
- CORS enabled for frontend/backend communication

### Run locally

**1. Start the backend**
```bash
cd backend
npm install
npm run dev
```
API runs at `http://localhost:5000`.

**2. Start the frontend in another terminal**
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

Optional: create `frontend/.env` and set `VITE_API_URL=http://localhost:5000/api` if your API runs elsewhere.

**API endpoints**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | API health check |
| GET | /api/tasks | Get all tasks |
| POST | /api/tasks | Create a task |
| PATCH | /api/tasks/:id | Update task title, description, or completion |
| DELETE | /api/tasks/:id | Delete a task |

**Note:** This implementation stores tasks in server memory. Tasks reset when the backend restarts. PostgreSQL persistence and JWT authentication are planned extensions.

### Task status
- [x] Task 1 — Project Architecture
- [x] Task 3 — Frontend Integration
