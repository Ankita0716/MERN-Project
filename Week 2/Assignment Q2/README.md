# User Authentication REST API

A complete, beginner-friendly User Authentication REST API built with **Node.js**, **Express.js**, **MongoDB**, **Mongoose**, **bcryptjs**, and **JSON Web Tokens (JWT)**. It supports user registration, secure password hashing, user login with JWT generation, middleware token verification, and a protected profile endpoint.

---

## Technologies Used

- **Node.js** – JavaScript runtime environment
- **Express.js** – Backend web framework
- **MongoDB** – NoSQL database (`userAuthDB`)
- **Mongoose** – MongoDB object modeling
- **bcryptjs** – Secure password hashing and comparison
- **jsonwebtoken** – JWT creation and verification
- **dotenv** – Environment variable management
- **Postman** – API testing

---

## Folder Structure

```text
Assignment Q2/
│
├── config/
│   └── db.js                             # MongoDB connection using Mongoose
│
├── controllers/
│   └── authController.js                 # Register, Login, and Profile handlers
│
├── middleware/
│   └── authMiddleware.js                 # JWT verification middleware (protect)
│
├── models/
│   └── User.js                           # Mongoose User schema and validation
│
├── routes/
│   └── authRoutes.js                     # Express routes for /api/auth
│
├── .env                                  # Environment variables (ignored by Git)
├── .gitignore                            # Files/folders excluded from Git
├── package.json                          # Project metadata and dependencies
├── server.js                             # Express app entry point
├── User_Auth_Postman_Collection.json     # Postman collection for testing
└── README.md                             # Project documentation
```

---

## Installation & Setup

1. **Navigate to the project directory:**
   ```bash
   cd "Week 2/Assignment Q2"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

---

## MongoDB Configuration & Environment Variables

Ensure MongoDB is running locally on port `27017`.

Configure your `.env` file in the root of `Assignment Q2`:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/userAuthDB
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1h
```

- `PORT`: Port for the Express server (default: `3000`).
- `MONGO_URI`: MongoDB connection string pointing to the `userAuthDB` database.
- `JWT_SECRET`: Secret key used to sign and verify JWT tokens.
- `JWT_EXPIRES_IN`: Token lifetime (e.g., `1h`).

> **Security Note:** `.env` is listed in `.gitignore` so database credentials and JWT secrets are never committed to version control.

---

## Starting the Server

Start the server with:

```bash
npm start
```

Or run in watch mode during development:

```bash
npm run dev
```

You should see:

```text
MongoDB Connected: 127.0.0.1 (Database: userAuthDB)
Server is running on http://localhost:3000
```

> **Note:** Make sure no other app (such as `Assignment Q1`) is already using port `3000` before starting `Assignment Q2`, or update `PORT` in `.env`.

---

## API Endpoints

Base URL: `http://localhost:3000`

### 1. Register a New User

- **Method:** `POST`
- **Endpoint:** `/api/auth/register`
- **Headers:** `Content-Type: application/json`

**Request Body:**
```json
{
  "name": "John",
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (`201 Created`):**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "665f1a2b3c4d5e6f7a8b9c0d",
    "name": "John",
    "email": "john@example.com"
  }
}
```

**Common Error Responses:**
- `400 Bad Request` – Missing fields, invalid email format, or password shorter than 6 characters.
- `409 Conflict` – Email is already registered.

---

### 2. Login User

- **Method:** `POST`
- **Endpoint:** `/api/auth/login`
- **Headers:** `Content-Type: application/json`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (`200 OK`):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "665f1a2b3c4d5e6f7a8b9c0d",
    "name": "John",
    "email": "john@example.com"
  }
}
```

**Common Error Responses:**
- `400 Bad Request` – Missing email or password, or invalid email format.
- `401 Unauthorized` – Invalid email or password.

---

### 3. Get Protected User Profile

- **Method:** `GET`
- **Endpoint:** `/api/auth/profile`
- **Headers:**
  ```text
  Authorization: Bearer <your_jwt_token>
  ```

**Success Response (`200 OK`):**
```json
{
  "user": {
    "id": "665f1a2b3c4d5e6f7a8b9c0d",
    "name": "John",
    "email": "john@example.com"
  }
}
```

**Common Error Responses:**
- `401 Unauthorized` – Missing `Authorization: Bearer <token>` header, invalid token, or expired token.
- `404 Not Found` – User no longer exists in the database.

---

## How Password Hashing Works (`bcryptjs`)

1. **During Registration (`bcrypt.hash`)**:
   - Plain-text passwords are never stored in MongoDB.
   - `authController.js` calls `bcrypt.hash(password, 10)` using **10 salt rounds**.
   - `bcryptjs` generates a unique random salt and combines it with the password to produce an irreversible hash (e.g., `$2a$10$...`).
2. **During Login (`bcrypt.compare`)**:
   - `authController.js` fetches the user along with the stored `password` hash using `.select('+password')`.
   - `bcrypt.compare(enteredPassword, user.password)` hashes the entered password with the salt embedded in the stored hash and safely compares the result.
3. **Response Protection**:
   - In `models/User.js`, `password` has `select: false` so normal queries never return it, and `formatUser()` only returns `id`, `name`, and `email`.

---

## How JWT Authentication Works (`jsonwebtoken`)

1. **Token Generation (Login)**:
   - After verifying the user's credentials, `jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN })` creates a signed JSON Web Token containing the user's MongoDB ID and an expiration time.
2. **Sending the Token**:
   - The client sends the token in the `Authorization` header as:
     `Authorization: Bearer <token>`
3. **Token Verification (`middleware/authMiddleware.js`)**:
   - The `protect` middleware extracts the `<token>` and verifies its signature and expiration with `jwt.verify(token, process.env.JWT_SECRET)`.
   - If valid, it attaches `req.user = { id: decoded.id }` and calls `next()` to allow access to `/api/auth/profile`.
   - If missing, tampered with, or expired, it immediately responds with `401 Unauthorized`.

---

## Testing with Postman

Import [User_Auth_Postman_Collection.json](User_Auth_Postman_Collection.json) into Postman:

1. Start MongoDB and run `npm start` inside `Week 2/Assignment Q2`.
2. Open **Postman** → click **Import** → select `User_Auth_Postman_Collection.json`.
3. Open the **User Authentication API** collection. It includes collection variables:
   - `baseUrl`: `http://localhost:3000`
   - `token`: automatically populated by the test script in **Login User**.
4. Run the requests in sequence:
   1. **Register User** (`POST /api/auth/register`) – creates `John` (`201 Created`).
   2. **Login User** (`POST /api/auth/login`) – returns a JWT and saves it to `{{token}}` (`200 OK`).
   3. **Access Protected Profile** (`GET /api/auth/profile`) – uses `Bearer {{token}}` to return the user's profile (`200 OK`).
5. Also test the pre-built error-case requests included in the collection:
   - **Register Duplicate Email** (`409 Conflict`)
   - **Register Missing Fields** (`400 Bad Request`)
   - **Login Incorrect Password** (`401 Unauthorized`)
   - **Access Profile Without Token** (`401 Unauthorized`)
   - **Access Profile With Invalid Token** (`401 Unauthorized`)
