# To-Do List REST API

A complete, beginner-friendly To-Do List REST API built with **Node.js**, **Express.js**, and **MongoDB** (using **Mongoose**). It supports creating, reading, updating, and deleting To-Do tasks with persistent storage in MongoDB (`todoDB`).

---

## Technologies Used

- **Node.js** – JavaScript runtime environment
- **Express.js** – Web framework for building REST APIs
- **MongoDB** – NoSQL document database
- **Mongoose** – Object Data Modeling (ODM) library for MongoDB
- **dotenv** – Environment variable management
- **Postman** – API testing tool

---

## Project Folder Structure

```text
Assignment Q1/
│
├── config/
│   └── db.js                        # MongoDB connection setup using Mongoose
│
├── controllers/
│   └── taskController.js            # Request handlers for Task CRUD operations
│
├── models/
│   └── Task.js                      # Mongoose schema and model for a Task
│
├── routes/
│   └── taskRoutes.js                # Express router mapping /api/tasks endpoints
│
├── .env                             # Environment variables (PORT, MONGO_URI)
├── .gitignore                       # Files/folders ignored by Git
├── package.json                     # Project metadata and npm dependencies
├── server.js                        # Application entry point and Express setup
├── Todo_API_Postman_Collection.json # Postman collection for all API endpoints
└── README.md                        # Project documentation
```

---

## Installation & Setup

1. **Open the project folder:**
   ```bash
   cd "Week 2/Assignment Q1"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

---

## MongoDB Configuration

Ensure MongoDB is running locally on port `27017`.

Environment variables are stored in `.env`:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/todoDB
```

- `PORT`: Port on which the Express server runs (default: `3000`).
- `MONGO_URI`: Connection string pointing to the `todoDB` database.

> **Note:** Never hardcode database credentials in JavaScript files. Always use `.env`.

---

## Starting the Server

Run the server using npm:

```bash
npm start
```

Or run with auto-reload during development (Node.js 18.11+):

```bash
npm run dev
```

When successful, you will see:

```text
MongoDB Connected: 127.0.0.1 (Database: todoDB)
Server is running on http://localhost:3000
```

---

## API Endpoints

Base URL: `http://localhost:3000`

### 1. Add a Task

- **Method:** `POST`
- **Endpoint:** `/api/tasks`
- **Headers:** `Content-Type: application/json`

**Request Body:**
```json
{
  "title": "Complete Assignment",
  "description": "Finish the REST API assignment"
}
```

**Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Task created successfully.",
  "data": {
    "_id": "665f1a2b3c4d5e6f7a8b9c0d",
    "title": "Complete Assignment",
    "description": "Finish the REST API assignment",
    "completed": false,
    "createdAt": "2026-12-08T11:40:00.000Z"
  }
}
```

**Validation Error (`400 Bad Request`):**
```json
{
  "success": false,
  "message": "Task title is required and must be a non-empty string."
}
```

---

### 2. Get All Tasks

- **Method:** `GET`
- **Endpoint:** `/api/tasks`

**Expected Response (`200 OK`):**
```json
{
  "success": true,
  "count": 1,
  "message": "Tasks retrieved successfully.",
  "data": [
    {
      "_id": "665f1a2b3c4d5e6f7a8b9c0d",
      "title": "Complete Assignment",
      "description": "Finish the REST API assignment",
      "completed": false,
      "createdAt": "2026-12-08T11:40:00.000Z"
    }
  ]
}
```

**When No Tasks Exist (`200 OK`):**
```json
{
  "success": true,
  "count": 0,
  "message": "No tasks found.",
  "data": []
}
```

---

### 3. Get a Single Task by ID

- **Method:** `GET`
- **Endpoint:** `/api/tasks/:id`

**Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Task retrieved successfully.",
  "data": {
    "_id": "665f1a2b3c4d5e6f7a8b9c0d",
    "title": "Complete Assignment",
    "description": "Finish the REST API assignment",
    "completed": false,
    "createdAt": "2026-12-08T11:40:00.000Z"
  }
}
```

**Task Not Found (`404 Not Found`):**
```json
{
  "success": false,
  "message": "Task not found."
}
```

**Invalid MongoDB ID (`400 Bad Request`):**
```json
{
  "success": false,
  "message": "Invalid task ID format."
}
```

---

### 4. Update a Task

- **Method:** `PUT`
- **Endpoint:** `/api/tasks/:id`
- **Headers:** `Content-Type: application/json`

**Request Body:**
```json
{
  "title": "Complete Node.js Assignment",
  "description": "Finish and test all API endpoints",
  "completed": true
}
```

**Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Task updated successfully.",
  "data": {
    "_id": "665f1a2b3c4d5e6f7a8b9c0d",
    "title": "Complete Node.js Assignment",
    "description": "Finish and test all API endpoints",
    "completed": true,
    "createdAt": "2026-12-08T11:40:00.000Z"
  }
}
```

**Task Not Found (`404 Not Found`):**
```json
{
  "success": false,
  "message": "Task not found."
}
```

---

### 5. Delete a Task

- **Method:** `DELETE`
- **Endpoint:** `/api/tasks/:id`

**Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Task deleted successfully.",
  "data": {
    "_id": "665f1a2b3c4d5e6f7a8b9c0d",
    "title": "Complete Node.js Assignment",
    "description": "Finish and test all API endpoints",
    "completed": true,
    "createdAt": "2026-12-08T11:40:00.000Z"
  }
}
```

**Task Not Found (`404 Not Found`):**
```json
{
  "success": false,
  "message": "Task not found."
}
```

---

## HTTP Status Codes Summary

| Status Code | Meaning |
| --- | --- |
| `200` | Request succeeded |
| `201` | Task created successfully |
| `400` | Invalid request body, validation error, or invalid MongoDB ID |
| `404` | Task or route not found |
| `500` | Internal server error |

---

## Testing with Postman

A ready-to-use Postman collection is included in the project root: `Todo_API_Postman_Collection.json`.

### Steps to Import and Test in Postman

1. Start MongoDB and start the Express server (`npm start`).
2. Open **Postman**.
3. Click **Import** (top left) and select `Todo_API_Postman_Collection.json` from `Week 2/Assignment Q1`.
4. Open the imported **To-Do List REST API** collection. It defines two collection variables:
   - `baseUrl`: `http://localhost:3000`
   - `taskId`: automatically populated when you run **Add a Task**
5. Run the requests in order:
   1. **Add a Task** (`POST /api/tasks`) – creates a task and saves its `_id` to `{{taskId}}`.
   2. **Get All Tasks** (`GET /api/tasks`) – lists all tasks.
   3. **Get Task By ID** (`GET /api/tasks/{{taskId}}`) – fetches the created task.
   4. **Update Task** (`PUT /api/tasks/{{taskId}}`) – updates `title`, `description`, and `completed`.
   5. **Delete Task** (`DELETE /api/tasks/{{taskId}}`) – deletes the task from MongoDB.
