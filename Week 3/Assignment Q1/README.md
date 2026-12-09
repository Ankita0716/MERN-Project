# Full Stack To-Do Application (Week 3 – Assignment Q1)

A full-stack To-Do application connecting the Week 2 Express + MongoDB REST API (extended with JWT authentication and user-scoped task ownership) to a React + Vite frontend.

## Project Structure

```text
Week 3/Assignment Q1/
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
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── TaskCard.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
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

## Features

- **User Authentication:** Register, login, profile lookup, `bcryptjs` password hashing, and JWT bearer authentication.
- **Private Task Ownership:** Every task references its owning `User`; users can only read, create, update, and delete their own tasks.
- **Protected Frontend Routing:** Unauthenticated visitors are redirected to `/login`; logging out clears local session state and redirects to `/login`.
- **Full Task CRUD:** Create tasks, view tasks with status filters (`All`, `Pending`, `Completed`) and empty states, edit titles/descriptions inline, toggle completed/pending status, and delete with confirmation.

## MongoDB Setup

1. Ensure MongoDB is installed and running locally on `127.0.0.1:27017`.
2. Backend `.env` defaults to:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/week3TodoDB
   JWT_SECRET=week3_todo_app_jwt_secret_key_2026
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
   ```
3. Frontend `.env` defaults to:
   ```env
   VITE_API_URL=http://localhost:5000
   ```

## Running the Application

### 1. Start the Backend
```bash
cd "Week 3/Assignment Q1/backend"
npm start
```
Backend runs on `http://localhost:5000`.

### 2. Start the Frontend
```bash
cd "Week 3/Assignment Q1/frontend"
npm run dev
```
Frontend runs on `http://localhost:5173`.

## API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new user and return JWT
- `POST /api/auth/login` — Login with email/password and return JWT
- `GET /api/auth/profile` — Get logged-in user profile (Protected)

### Tasks (`/api/tasks`) — All Protected (`Authorization: Bearer <token>`)
- `POST /api/tasks` — Create a task for the logged-in user
- `GET /api/tasks` — Fetch all tasks belonging to the logged-in user
- `GET /api/tasks/:id` — Fetch a single task owned by the logged-in user
- `PUT /api/tasks/:id` — Update a task owned by the logged-in user
- `DELETE /api/tasks/:id` — Delete a task owned by the logged-in user
