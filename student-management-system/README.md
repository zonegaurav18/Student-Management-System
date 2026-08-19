# Student Management System

A full-stack web application for administrators to manage student records, courses, attendance, and academic information through a secure, role-based interface.

**Stack:** Node.js/Express · MySQL · React (Vite) · JWT Authentication

---

## Features

- **Authentication & Authorization** — JWT-based login with two roles (`admin`, `staff`); admin-only actions (e.g. deleting records) are enforced server-side.
- **Student CRUD** — Create, view, update, and delete student records with fields for contact info, demographics, and enrollment status.
- **Course Management** — Create and manage courses, track instructor/capacity/credits, and enroll students.
- **Attendance Tracking** — Take daily attendance per course with present/absent/late/excused states; bulk save per session.
- **Search & Filter** — Full-text search across students and courses, plus status filtering and pagination.
- **Dashboard** — At-a-glance stats: student/course totals, active enrollments, today's attendance, and an enrollment trend chart.
- **Responsive UI** — Usable from desktop down to mobile widths.

---

## Project Structure

```
student-management-system/
├── backend/              # Express REST API
│   ├── src/
│   │   ├── config/       # DB connection pool
│   │   ├── controllers/  # Route handlers / business logic
│   │   ├── middleware/   # Auth, validation, error handling
│   │   ├── routes/       # Express routers
│   │   ├── utils/        # Migration + seed scripts
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/              # React (Vite) SPA
│   └── src/
│       ├── api/           # Axios client
│       ├── components/    # Reusable UI components
│       ├── context/        # Auth context
│       ├── pages/           # Route-level pages
│       └── styles/          # Design system (theme.css)
├── database/
│   └── schema.sql          # Full MySQL schema (DDL)
└── docs/
    └── API.md              # API reference
```

---

## Prerequisites

- Node.js 18+
- MySQL 8.0+ (or a compatible MariaDB instance)

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd student-management-system

cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your MySQL credentials:

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_management
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=8h
CORS_ORIGIN=http://localhost:5173
```

### 3. Create the database schema

This applies `database/schema.sql` against your MySQL server (creates the database and all tables):

```bash
npm run migrate
```

### 4. Seed an admin user (optional but recommended)

```bash
npm run seed
```

This creates:
- Admin login → `admin@example.com` / `Admin@123`
- Two sample courses and two sample students

**Change this password after first login in any real deployment.**

### 5. Run the backend

```bash
npm run dev      # with nodemon, auto-restarts on change
# or
npm start
```

API will be live at `http://localhost:5000/api`. Check `GET /api/health` to confirm it's up.

### 6. Configure and run the frontend

```bash
cd ../frontend
cp .env.example .env    # VITE_API_URL=http://localhost:5000/api
npm run dev
```

Frontend will be live at `http://localhost:5173`. Log in with the seeded admin credentials above.

---

## Building for production

```bash
# Frontend
cd frontend
npm run build      # outputs to frontend/dist — serve with any static host / nginx

# Backend
cd backend
npm start           # or run behind pm2 / a process manager
```

Remember to set `NODE_ENV=production`, a strong `JWT_SECRET`, and a locked-down `CORS_ORIGIN` in production.

---

## Roles

| Action                          | Staff | Admin |
|----------------------------------|:-----:|:-----:|
| View students/courses/attendance |  ✅   |  ✅   |
| Create/update students & courses |  ✅   |  ✅   |
| Record attendance                |  ✅   |  ✅   |
| Delete students/courses/attendance |  ❌ |  ✅   |

---

## API Documentation

See [`docs/API.md`](./docs/API.md) for the full endpoint reference, request/response shapes, and auth requirements.

## Database Schema

See [`database/schema.sql`](./database/schema.sql) for the complete DDL. Summary of tables:

- **users** — admin/staff accounts
- **students** — student records
- **courses** — course catalog
- **enrollments** — student ↔ course join table (with grade/status)
- **attendance** — per-student, per-course, per-date attendance records

---

## License

MIT — free to use and modify.
