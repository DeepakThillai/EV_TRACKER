# EV Fleet

A full-stack EV fleet management app with a Three.js 3D login UI, Express/Node.js backend, and MongoDB database.

---

## Project Structure

```
engine/
├── client/                     # Frontend (Vite)
│   ├── public/
│   │   └── assets/
│   │       └── car.glb         # 3D car model
│   ├── src/
│   │   ├── js/
│   │   │   └── main.js         # Three.js scene + auth logic
│   │   └── styles/
│   │       ├── style.css       # Login page styles
│   │       └── dashboard.css   # Dashboard styles
│   ├── index.html              # Login / Signup page
│   └── dashboard.html          # Dashboard page
├── server/                     # Backend (Express)
│   ├── models/
│   │   └── User.js             # Mongoose user schema
│   ├── routes/
│   │   └── auth.js             # /api/signup and /api/login routes
│   └── index.js                # Express app entry point
├── .env                        # Environment variables (gitignored)
├── .env.example                # Example .env template
├── vite.config.js              # Vite config (root: client, proxy: /api)
├── package.json
└── README.md
```

---

## Setup

### 1. MongoDB Atlas

1. Go to https://www.mongodb.com/cloud/atlas and create a free cluster (M0).
2. Add a database user with read/write privileges.
3. Allow network access from anywhere (or your IP).
4. Copy the connection string and add it to `.env`:

```env
MONGO_URI=mongodb+srv://admin:YOUR_PASSWORD@your-cluster.mongodb.net/evfleet?retryWrites=true&w=majority
PORT=5000
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run the Project

You need two terminals:

**Terminal 1 — Backend:**
```bash
npm run server
```
Expected: `✓ Server running on http://localhost:5000`

**Terminal 2 — Frontend:**
```bash
npm run dev
```
Expected: `Local: http://localhost:5173`

Then open http://localhost:5173 in your browser.

---

## API Endpoints

### POST /api/signup
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

### POST /api/login
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

---

## Features

- 3D Three.js login UI with GSAP animations
- Signup / Login with bcryptjs password hashing
- MongoDB Atlas cloud database
- Protected dashboard page
- Vite dev server with `/api` proxy to Express backend

---

## Security Notes (Production)

- Add JWT tokens for session management
- Implement rate limiting
- Use HTTPS only
- Add CSRF protection
- Sanitize and validate all inputs
