# Real-Time MERN Project Command Center

An advanced MERN workspace demo focused on **real-time data, live collaboration and analytics**.

- **Backend:** Node.js, Express 5, MongoDB + Mongoose, Socket.IO, Winston, Helmet
- **Frontend:** React 19, Vite, Socket.IO client, Axios

## Quick start

```bash
# 1. Backend
cd backend
npm install
npm run dev          # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev          # http://localhost:5173
```

MongoDB must be running locally and `backend/.env` must point at it:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mern_advanced_workspace_db
NODE_ENV=development
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
```

On first boot the backend seeds **12 realistic projects** automatically. To wipe and reseed at any time:

```bash
cd backend
npm run seed:reset
```

## Features added

### Projects
- Full CRUD (`GET`, `POST`, `PATCH`, `DELETE`) with schema + request validation
- 6 categories, 4 statuses, priorities, progress, owner, team size, tags, due dates
- Server-side search, category/status/priority filters, budget range, tag filter, sorting and pagination
- Automatic completion when progress reaches 100%
- Overdue detection

### Real-time
- Live project create / update / delete broadcasts to every open browser tab
- Persisted activity feed pushed over Socket.IO
- Chat with history, message ACKs and server-side persistence
- Online presence per project room + avatar stack
- Typing indicators
- Join/leave system events
- Toast notifications for chat and workspace activity
- Live server telemetry every 4 seconds (uptime, memory, socket count, active rooms)

### Analytics & observability
- Aggregated portfolio stats via MongoDB aggregation pipelines
- Category, status and priority breakdowns
- Health endpoint with database state, memory, uptime and connected sockets
- Graceful shutdown, 404 handler, normalised Mongoose errors, request logging

## API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/v1/health` | Server + DB + realtime telemetry |
| GET | `/api/v1/projects` | List with filter/search/sort/pagination |
| POST | `/api/v1/projects` | Create project |
| GET | `/api/v1/projects/:id` | Project details |
| PATCH | `/api/v1/projects/:id` | Update project |
| DELETE | `/api/v1/projects/:id` | Delete project |
| GET | `/api/v1/projects/stats/summary` | Portfolio analytics |
| GET | `/api/v1/activities?limit=30` | Activity feed |
| GET | `/api/v1/chats/:room` | Chat history |
| GET | `/api/v1/chats/:room/stats` | Chat summary |

Example filters:

```
/api/v1/projects?q=react&category=Web&status=active&sort=-budget&limit=10
/api/v1/projects?minBudget=5000&maxBudget=15000
/api/v1/projects?tags=react,node
```

## Socket.IO events

| Direction | Event | Description |
| --- | --- | --- |
| client → server | `join_room` | `{ room, username }` |
| client → server | `leave_room` | `room` |
| client → server | `typing_start` / `typing_stop` | `{ room, username }` |
| client → server | `send_message` | `{ room, sender, content }` + ACK |
| server → client | `receive_message` | Saved message document |
| server → client | `room_presence` | Online users for a room |
| server → client | `typing_users` | Users currently typing |
| server → client | `system_event` | Join/leave notices |
| server → client | `new_notification` | Chat notification |
| server → client | `project_created` / `project_updated` / `project_deleted` | Live project changes |
| server → client | `activity_created` | New activity entry |
| server → client | `server_metrics` | Live server telemetry |
