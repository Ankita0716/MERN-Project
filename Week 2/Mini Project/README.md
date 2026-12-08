# Notes App Backend

A secure, modular **Notes App Backend REST API** built with **Node.js**, **Express.js**, **MongoDB**, **Mongoose**, **bcryptjs**, and **JWT (JSON Web Tokens)**. Users can register, log in to receive a JWT, and perform full CRUD operations on their own personal notes.

---

## Project Overview

- **User Authentication:** Registration and login with bcrypt-hashed passwords and JWT issuance.
- **Protected Notes CRUD:** Every `/api/notes` endpoint requires a valid Bearer JWT.
- **Per-User Isolation:** Note ownership is derived strictly from the verified JWT (`req.user.id`). Users can only view, update, or delete notes they created; attempting to access another user's note returns `403 Forbidden`.

---

## Technologies Used

- **Node.js** – JavaScript runtime
- **Express.js** – Backend REST framework
- **MongoDB** – Document database (`notesAppDB`)
- **Mongoose** – Object Data Modeling (ODM)
- **bcryptjs** – Password hashing and comparison
- **jsonwebtoken** – JWT generation and verification
- **dotenv** – Environment variable management
- **Postman** – API testing

---

## Folder Structure

```text
Mini Project/
├── config/
│   └── db.js                          # MongoDB connection setup
├── controllers/
│   ├── authController.js              # Register and login logic
│   └── noteController.js              # Notes CRUD + ownership enforcement
├── middleware/
│   └── authMiddleware.js              # Bearer JWT verification middleware
├── models/
│   ├── Note.js                        # Mongoose Note schema (with user ref)
│   └── User.js                        # Mongoose User schema
├── routes/
│   ├── authRoutes.js                  # /api/auth routes
│   └── noteRoutes.js                  # Protected /api/notes routes
├── .env                               # Local environment variables (gitignored)
├── .env.example                       # Placeholder environment template
├── .gitignore                         # Git ignore rules
├── package.json                       # Dependencies and scripts
├── server.js                          # Express server entry point
├── Notes_App_Postman_Collection.json  # Postman collection
└── README.md                          # Documentation
```

---

## Installation & Setup

1. **Navigate to the Mini Project folder:**
   ```bash
   cd "Week 2/Mini Project"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

---

## Environment Variable Configuration & MongoDB

Make sure MongoDB is running locally on `127.0.0.1:27017`.

Configure `.env` (see `.env.example` for placeholders):

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/notesAppDB
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1h
```

- `PORT`: Server port (default `3000`).
- `MONGO_URI`: MongoDB connection string for the `notesAppDB` database.
- `JWT_SECRET`: Secret key used to sign and verify JWTs.
- `JWT_EXPIRES_IN`: JWT expiration window (e.g., `1h`).

---

## How to Start the Server

Start the application:

```bash
npm start
```

Or run in watch mode during development:

```bash
npm run dev
```

Expected console output:

```text
MongoDB Connected: 127.0.0.1 (Database: notesAppDB)
Server is running on http://localhost:3000
```

---

## API Endpoints

Base URL: `http://localhost:3000`

### Authentication Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Log in (`email`, `password`) and receive a JWT |

### Notes Endpoints (All Protected)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/notes` | Protected | Create a note (`title`, optional `content`) |
| `GET` | `/api/notes` | Protected | Get all notes belonging to the logged-in user |
| `GET` | `/api/notes/:id` | Protected | Get a specific note (owner only) |
| `PUT` | `/api/notes/:id` | Protected | Update a note (owner only) |
| `DELETE` | `/api/notes/:id` | Protected | Delete a note (owner only) |

---

## How to Authenticate Using JWT

1. Register an account via `POST /api/auth/register`:
   ```json
   {
     "name": "Alice",
     "email": "alice@example.com",
     "password": "password123"
   }
   ```
2. Log in via `POST /api/auth/login`:
   ```json
   {
     "email": "alice@example.com",
     "password": "password123"
   }
   ```
   Copy the `token` returned in the response.
3. For every `/api/notes` request, include the `Authorization` header:
   ```text
   Authorization: Bearer <your_jwt_token>
   ```
   (In Postman, you can select **Authorization → Bearer Token** and paste the single-line token.)

---

## How to Test Using Postman

1. Start MongoDB and run `npm start` inside `Week 2/Mini Project`.
2. Open **Postman** → click **Import** → choose `Notes_App_Postman_Collection.json`.
3. Open the **Notes App Backend** collection.
4. Run the requests in order:
   - **Auth - Register User** (`POST /api/auth/register`)
   - **Auth - Login User** (`POST /api/auth/login`) – automatically saves the JWT to `{{token}}`.
   - **Notes - Create Note** (`POST /api/notes`) – automatically saves the created note ID to `{{noteId}}`.
   - **Notes - Get All Notes** (`GET /api/notes`)
   - **Notes - Get Single Note** (`GET /api/notes/{{noteId}}`)
   - **Notes - Update Note** (`PUT /api/notes/{{noteId}}`)
   - **Security & Validation tests** (no token `401`, invalid token `401`, missing title `400`, registering/logging in as Bob and accessing Alice's note `403`, missing note `404`).
   - **Notes - Delete Note** (`DELETE /api/notes/{{noteId}}`)
