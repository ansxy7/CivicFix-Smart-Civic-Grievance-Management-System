# CivicFix – Smart Civic Grievance Management System

## Project Overview
**CivicFix** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application designed to streamline civic issue reporting and municipal grievance resolution. Citizens can report local infrastructure problems—such as potholes, garbage accumulation, broken streetlights, water leakage, and drainage issues—with photo evidence and track resolution updates in real time through a dedicated dashboard. Municipal administrators can review, filter, and manage all submitted complaints while publishing official status updates.

---

## Problem Statement
In many cities and municipalities, residents lack an accessible, transparent, and centralized channel to report neighborhood infrastructure issues and monitor repair progress. Traditional phone helplines or paper-based complaint registers often result in:
- Delayed routing and lost complaints without visual proof or accurate location details.
- Zero visibility for citizens into whether their grievance has been reviewed, assigned, or resolved.
- Difficulty for municipal authorities to categorize, prioritize, and audit citywide maintenance workloads.

**CivicFix** addresses these gaps by providing a structured digital portal with photo-backed reporting, role-based access control, and a transparent chronological status timeline.

---

## Key Features
- **Public Landing Page**: Clear civic-tech overview explaining CivicFix, supported issue categories, platform capabilities, and a 3-step workflow with Login and Register actions.
- **JWT Authentication & Role-Based Authorization**:
  - Secure citizen registration and login with `bcryptjs` password hashing.
  - Stateless JWT authentication with protected frontend routes and Express middleware.
  - Separate `citizen` and `admin` roles with server-side authorization checks.
- **Citizen Dashboard**:
  - Live summary KPI cards showing **Total Reported**, **Pending**, **In Progress**, and **Resolved** counts.
  - Filterable list of previously reported complaints with category tags and status badges.
- **Report an Issue with Photo Evidence**:
  - Validated complaint submission form (`title`, `category`, `location`, `description`).
  - Multipart image upload (`multer`) supporting JPEG, PNG, WebP, and GIF up to 5 MB with live image preview.
- **Track Issues & Chronological Timeline**:
  - Search and filter personal complaints by keyword, category, and status.
  - Detailed complaint view displaying full description, uploaded photo evidence, reporter metadata, and an auditable `statusHistory` timeline.
- **Admin Management Console**:
  - Citywide overview metrics across all submitted issues.
  - Multi-criteria filtering by search keyword, issue category, and current status.
  - Modal and detail-page status update workflows (`Pending` -> `In Progress` -> `Resolved`) with official administrator notes.

---

## Technologies Used (MERN Stack)

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js (v19), React Router (v7), Axios, CSS3 (Custom Civic-Tech Design System), Lucide Icons, Vite |
| **Backend** | Node.js, Express.js, REST APIs, `jsonwebtoken` (JWT), `bcryptjs`, `multer`, `express-validator`, `helmet`, `cors` |
| **Database** | MongoDB Atlas with Mongoose ODM |
| **Testing** | Jest, Supertest |

---

## Project Folder Structure

```text
civicfix/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── jest.config.js
│   ├── package.json
│   ├── uploads/                        # Uploaded issue photos (gitignored except .gitkeep)
│   ├── tests/
│   │   └── api.test.js                 # Jest + Supertest REST API integration suite
│   └── src/
│       ├── app.js                      # Express app, middleware, static uploads, routes, error handler
│       ├── server.js                   # Server entrypoint & DB startup
│       ├── config/
│       │   └── db.js                   # MongoDB Atlas connection helper
│       ├── controllers/
│       │   ├── authController.js       # Register, login, current user profile
│       │   └── issueController.js      # Create, list, filter, inspect, and update issues
│       ├── middleware/
│       │   ├── authMiddleware.js       # JWT verification & role authorization
│       │   ├── uploadMiddleware.js     # Multer storage, MIME/extension & size validation
│       │   └── errorMiddleware.js      # 404 & centralized error handling
│       ├── models/
│       │   ├── User.js                 # User schema with bcrypt password hashing
│       │   └── Issue.js                # Issue schema with embedded statusHistory
│       ├── routes/
│       │   ├── authRoutes.js           # /api/auth/*
│       │   └── issueRoutes.js          # /api/issues/*
│       └── utils/
│           ├── generateToken.js        # JWT token generator
│           └── seedAdmin.js            # CLI script to seed an admin account from env vars
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js                  # Dev proxy (/api and /uploads -> backend)
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── api/
        │   └── axios.js                # Axios instance with JWT interceptor
        ├── components/
        │   ├── IssueCard.jsx
        │   ├── Layout.css
        │   ├── Layout.jsx              # Authenticated workspace shell & responsive sidebar
        │   ├── Navbar.css
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── StatCard.jsx
        │   └── StatusBadge.jsx
        ├── constants/
        │   └── issues.js               # Shared categories, statuses, date formatters
        ├── context/
        │   └── AuthContext.jsx         # Authentication state & session persistence
        └── pages/
            ├── AdminDashboard.jsx
            ├── AuthPages.css
            ├── Dashboard.css
            ├── IssueDetailPage.jsx
            ├── LandingPage.css
            ├── LandingPage.jsx
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── ReportIssuePage.jsx
            ├── TrackIssuesPage.jsx
            └── UserDashboard.jsx
```

---

## Installation Instructions

### Prerequisites
- **Node.js** (v18 or higher) and **npm**
- A **MongoDB Atlas** cluster (or a local MongoDB instance)

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/CivicFix-Smart-Civic-Grievance-Management-System.git
cd CivicFix-Smart-Civic-Grievance-Management-System
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

---

## Environment Variables Required

### Backend (`backend/.env`)
Create a `.env` file inside `backend/` using `backend/.env.example` as a template:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/civicfix?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Optional: used only when running `npm run seed:admin`
ADMIN_NAME=CivicFix Administrator
ADMIN_EMAIL=admin@civicfix.local
ADMIN_PASSWORD=replace_with_strong_admin_password
```

| Variable | Description |
| :--- | :--- |
| `PORT` | Port for the Express server (default `5000`) |
| `NODE_ENV` | Application environment (`development` or `production`) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens |
| `JWT_EXPIRES_IN` | Token expiration window (e.g., `7d`) |
| `CLIENT_URL` | Allowed frontend origin for CORS (default `http://localhost:5173`) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Optional credentials used only by `npm run seed:admin` |

### Frontend (`frontend/.env`, optional)
By default, Vite proxies `/api` and `/uploads` requests to `http://localhost:5000`. If deploying separately, create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_URL=/api
```

---

## Database Configuration (MongoDB Atlas)
1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a cluster.
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow your current IP address (or `0.0.0.0/0` for development).
4. Copy the Node.js driver connection string and paste it into `MONGODB_URI` in `backend/.env`.
5. *(Optional)* Create an initial municipal admin account in the database by running:
   ```bash
   cd backend
   npm run seed:admin
   ```

---

## How to Run the Application

### How to Run the Backend
```bash
cd backend
npm run dev
```
The Express REST API runs on `http://localhost:5000` (health check available at `GET /api/health`).

### How to Run the Frontend
Open a second terminal:
```bash
cd frontend
npm run dev
```
The React application runs on `http://localhost:5173`.

### Running Tests & Production Build
- **Backend API Integration Tests**:
  ```bash
  cd backend
  npm test
  ```
- **Frontend Production Build**:
  ```bash
  cd frontend
  npm run build
  ```

---

## Screenshots

> Add screenshots of your running application to a `docs/screenshots/` folder and update the paths below.

| Screen | Preview |
| :--- | :--- |
| **Landing Page** | `![Landing Page](docs/screenshots/landing-page.png)` *(Placeholder)* |
| **Citizen Dashboard** | `![Citizen Dashboard](docs/screenshots/citizen-dashboard.png)` *(Placeholder)* |
| **Report an Issue** | `![Report Issue](docs/screenshots/report-issue.png)` *(Placeholder)* |
| **Track Issue Timeline** | `![Issue Timeline](docs/screenshots/issue-timeline.png)` *(Placeholder)* |
| **Admin Console** | `![Admin Console](docs/screenshots/admin-console.png)` *(Placeholder)* |
