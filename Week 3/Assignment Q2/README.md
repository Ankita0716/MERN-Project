# Image Upload Feature (Week 3 – Assignment Q2)

A full-stack image upload and gallery application built with **Node.js**, **Express.js**, **Multer**, and **React + Vite**. Users can drag-and-drop or browse to preview images locally, upload them via `multipart/form-data` to an Express API, and view all stored images in a persistent gallery served directly from the backend.

---

## Technologies Used

### Backend
- **Node.js & Express.js** — REST API and static file server (`/uploads`)
- **Multer (`diskStorage`)** — `multipart/form-data` parsing, unique filename generation, file size limits, and file type filtering
- **CORS** — Cross-Origin Resource Sharing for the React frontend
- **dotenv** — Environment variable configuration

### Frontend
- **React.js (Vite)** — Component-based UI
- **Axios** — `FormData` upload requests with live upload progress and gallery fetching
- **CSS** — Responsive studio layout, drag-and-drop dropzone, preview card, and gallery grid

---

## Folder Structure

```text
Week 3/Assignment Q2/
├── backend/
│   ├── config/
│   │   └── multerConfig.js
│   ├── controllers/
│   │   └── uploadController.js
│   ├── routes/
│   │   └── uploadRoutes.js
│   ├── uploads/
│   │   └── .gitkeep
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ImageGallery.jsx
│   │   │   ├── ImagePreview.jsx
│   │   │   └── ImageUploader.jsx
│   │   ├── services/
│   │   │   └── uploadService.js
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

## Installation and Setup

1. **Backend dependencies** (`backend/`):
   ```bash
   cd "Week 3/Assignment Q2/backend"
   npm install
   ```
   Configure `backend/.env` (defaults already set):
   ```env
   PORT=5000
   MAX_FILE_SIZE_MB=5
   CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
   ```

2. **Frontend dependencies** (`frontend/`):
   ```bash
   cd "Week 3/Assignment Q2/frontend"
   npm install
   ```
   Configure `frontend/.env` (defaults already set):
   ```env
   VITE_API_URL=http://localhost:5000
   ```

---

## How Multer Works in This Project

1. **Automatic Storage Folder:** `backend/config/multerConfig.js` checks for `backend/uploads/` and creates it automatically with `fs.mkdirSync(..., { recursive: true })` if missing.
2. **Disk Storage & Unique Filenames:** `multer.diskStorage` sanitizes the original base filename, appends a timestamp and random UUID suffix (`<name>-<timestamp>-<uuid>.<ext>`), and preserves the validated lowercase extension so files never overwrite each other.
3. **Server-Side File Validation:**
   - `fileFilter` checks both the extension (`.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`) and matching MIME type (`image/jpeg`, `image/png`, `image/webp`, `image/gif`).
   - `limits.fileSize` enforces a **5 MB** cap (`LIMIT_FILE_SIZE`).
   - `verifyImageMagicBytes` inspects the uploaded file's leading bytes (`JPEG`, `PNG`, `WEBP`, `GIF` signatures) in `uploadController.js` and deletes any spoofed file that does not match an actual image signature.
4. **Static Hosting:** `server.js` mounts `app.use('/uploads', express.static(uploadsDir))`, allowing the React frontend to display uploaded images directly via their returned URLs.

---

## API Endpoints

Base URL: `http://localhost:5000`

### 1. Upload an Image
- **Method & Path:** `POST /api/upload`
- **Content-Type:** `multipart/form-data` (field name: `image`)
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Image uploaded successfully",
    "file": {
      "filename": "photo-1796800839697-846aaefa.jpg",
      "originalName": "photo.jpg",
      "url": "http://localhost:5000/uploads/photo-1796800839697-846aaefa.jpg",
      "mimetype": "image/jpeg",
      "format": "JPG",
      "size": 123456,
      "uploadedAt": "2026-12-09T07:20:39.697Z"
    }
  }
  ```
- **Error Responses (`400 Bad Request`):** Missing file, unsupported file format, invalid magic-byte signature, or file exceeding `5 MB`.

### 2. List Uploaded Images
- **Method & Path:** `GET /api/upload`
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "count": 1,
    "files": [
      {
        "filename": "photo-1796800839697-846aaefa.jpg",
        "url": "http://localhost:5000/uploads/photo-1796800839697-846aaefa.jpg",
        "mimetype": "image/jpeg",
        "format": "JPG",
        "size": 123456,
        "uploadedAt": "2026-12-09T07:20:39.697Z"
      }
    ]
  }
  ```

---

## Running the Application

### 1. Start the Backend
```bash
cd "Week 3/Assignment Q2/backend"
npm start
```
Runs on `http://localhost:5000`.

### 2. Start the Frontend
```bash
cd "Week 3/Assignment Q2/frontend"
npm run dev
```
Runs on `http://localhost:5173`.

---

## Testing Image Uploading

1. Open `http://localhost:5173` in your browser.
2. **Preview:** Drag and drop or select a `.jpg`, `.png`, `.webp`, or `.gif` image; verify the instant local preview, filename, and file size appear.
3. **Upload:** Click **Upload Image** and confirm the progress bar completes, the success banner appears, and the image renders from `http://localhost:5000/uploads/<filename>`.
4. **Persistence:** Refresh the browser (`F5`) and verify the uploaded image remains visible in **Uploaded Images Gallery** (fetched from `GET /api/upload`).
5. **Validation Checks:**
   - Click **Upload Image** with no file selected to see the missing-file error.
   - Select an unsupported file (e.g. `.txt` or `.pdf`) to verify format validation.
   - Select an image larger than 5 MB to verify size validation.
