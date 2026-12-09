# PlanGrid – Full Stack Task Manager Application (Week 3 Mini Project)

A full-stack **Task Manager Application** built with **React**, **Vite**, **React Router DOM**, **Axios**, **Node.js**, **Express.js**, **MongoDB**, and **Mongoose**. Users can register, log in securely with JWT authentication, manage personal tasks with priorities and due dates, and dynamically search and filter tasks.

---

## Features

- **JWT Authentication:** User registration (`POST /api/auth/register`), login (`POST /api/auth/login`), profile lookup (`GET /api/auth/profile`), `bcryptjs` password hashing, and protected routes on both backend and frontend.
- **Task Management (CRUD):** Create, view, edit, delete (with confirmation), and quickly switch status (`Pending`, `In Progress`, `Completed`) via dedicated endpoints.
- **User Isolation:** Every task references its owning `User` in MongoDB; user identity is extracted exclusively from the verified JWT, preventing cross-user access (`403 Forbidden`).
- **Dynamic Search & Filtering:** Filter simultaneously by **status**, **priority** (`Low`, `Medium`, `High`), **due date**, and **keyword search** across task titles and descriptions using backend query parameters, plus a one-click **Reset Filters** action.
- **Live Dashboard Statistics:** Displays total, pending, in-progress, and completed counts directly from MongoDB.

---

## Technologies Used

- **Frontend:** React.js, Vite, React Router DOM, Axios, CSS
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`

---

## Folder Structure

```text
Week 3/Mini Project/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DashboardStats.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskFilters.jsx
│   │   │   └── TaskForm.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AddTask.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── EditTask.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Installation Instructions

1. **Backend:**
   ```bash
   cd "Week 3/Mini Project/backend"
   npm install
   ```
2. **Frontend:**
   ```bash
   cd "Week 3/Mini Project/frontend"
   npm install
   ```

---

## MongoDB Configuration & Environment Variables

Ensure MongoDB is running locally on `127.0.0.1:27017`. This project uses a dedicated database named **`taskManagerDB`**.

### Backend (`backend/.env`)
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskManagerDB
JWT_SECRET=week3_mini_project_task_manager_jwt_secret_key_2026
JWT_EXPIRES_IN=1h
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## How to Start Backend and Frontend

### 1. Start the Backend (port `5000`)
```bash
cd "Week 3/Mini Project/backend"
npm start
```

### 2. Start the Frontend (port `5173`)
```bash
cd "Week 3/Mini Project/frontend"
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user, hash password with `bcryptjs`, return JWT |
| `POST` | `/api/auth/login` | Public | Verify credentials and return JWT + safe user profile |
| `GET` | `/api/auth/profile` | Protected | Return logged-in user profile |

### Tasks (`/api/tasks`) — Protected (`Authorization: Bearer <token>`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/tasks` | Create a task owned by the logged-in user |
| `GET` | `/api/tasks` | Fetch logged-in user's tasks + statistics (supports query filters) |
| `GET` | `/api/tasks/:id` | Fetch a specific task owned by the logged-in user |
| `PUT` | `/api/tasks/:id` | Update a task owned by the logged-in user |
| `PATCH` | `/api/tasks/:id/status` | Update only a task's status (`Pending`, `In Progress`, `Completed`) |
| `DELETE` | `/api/tasks/:id` | Delete a task owned by the logged-in user |

---

## Authentication Process

1. On registration or login, the backend hashes/verifies the password using `bcryptjs` and signs a JWT (`{ id: user._id }`) using `JWT_SECRET` with expiration `JWT_EXPIRES_IN`.
2. The React frontend stores the token and user info in `localStorage` via `AuthContext` and validates persisted sessions on startup using `GET /api/auth/profile`.
3. Axios attaches `Authorization: Bearer <token>` to every API request. If a `401` response is returned, the session is cleared and `ProtectedRoute` redirects the user to `/login`.

---

## Task Filtering Functionality

`GET /api/tasks` accepts optional query parameters that combine using MongoDB queries scoped to `{ user: req.user._id }`:
- `status`: `Pending`, `In Progress`, or `Completed`
- `priority`: `Low`, `Medium`, or `High`
- `dueDate`: `YYYY-MM-DD` (matches tasks due on that date)
- `search`: case-insensitive match against `title` or `description`

Example:
```text
GET /api/tasks?status=Pending&priority=High&search=assignment
```

The endpoint also returns unfiltered `stats` (`total`, `pending`, `inProgress`, `completed`) so dashboard summary cards stay accurate while filters are active.

---

## Testing Instructions

1. Start both the backend (`npm start`) and frontend (`npm run dev`).
2. Visit `http://localhost:5173/dashboard` while logged out and verify it redirects to `/login`.
3. Register a new account at `/register`, confirm redirect to `/dashboard`, and verify stats show `0` across all cards.
4. Click **+ Add Task** (`/tasks/new`), create tasks with different statuses (`Pending`, `In Progress`, `Completed`), priorities (`Low`, `Medium`, `High`), and due dates.
5. Test status dropdown changes on a task card (`PATCH /api/tasks/:id/status`), **Edit** (`/tasks/:id/edit`), and **Delete** (with confirmation bar).
6. Test **Search**, **Status**, **Priority**, **Due Date**, combined filters, and **Reset Filters**.
7. Click **Logout**, register a second user, and verify the second user cannot see or access the first user's tasks.
