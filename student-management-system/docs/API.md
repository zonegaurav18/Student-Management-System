# API Documentation

Base URL: `http://localhost:5000/api`

All request/response bodies are JSON. All endpoints except `/auth/register` and `/auth/login` require a valid JWT.

## Authentication

Include the token on every protected request:

```
Authorization: Bearer <token>
```

Tokens are issued by `/auth/login` and `/auth/register`, and expire after `JWT_EXPIRES_IN` (default 8h).

### Roles

- `staff` — can view and create/update students, courses, and attendance.
- `admin` — everything `staff` can do, plus deleting students, courses, and attendance records.

---

## Auth

### `POST /auth/register`
Create a new user account.

**Body**
```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "secret123", "role": "staff" }
```
**Response `201`**
```json
{ "user": { "id": 2, "name": "Jane Doe", "email": "jane@example.com", "role": "staff" }, "token": "<jwt>" }
```

### `POST /auth/login`
**Body**
```json
{ "email": "admin@example.com", "password": "Admin@123" }
```
**Response `200`**
```json
{ "user": { "id": 1, "name": "System Administrator", "email": "admin@example.com", "role": "admin" }, "token": "<jwt>" }
```
**Errors:** `401` invalid credentials.

### `GET /auth/me`
Returns the currently authenticated user. Requires auth header.

---

## Students

### `GET /students`
List students with search, filter, sort, and pagination.

**Query params** (all optional)
| Param    | Type   | Notes                                                        |
|----------|--------|---------------------------------------------------------------|
| search   | string | matches first name, last name, email, or student code        |
| status   | string | `active` \| `inactive` \| `graduated` \| `suspended`          |
| page     | int    | default `1`                                                  |
| limit    | int    | default `10`, max `100`                                      |
| sortBy   | string | `first_name`\|`last_name`\|`email`\|`enrollment_date`\|`created_at`\|`status` |
| sortDir  | string | `ASC` \| `DESC` (default `DESC`)                              |

**Response `200`**
```json
{
  "data": [ { "id": 1, "student_code": "STU0001", "first_name": "Riya", "...": "..." } ],
  "pagination": { "page": 1, "limit": 10, "total": 2, "totalPages": 1 }
}
```

### `GET /students/:id`
Returns a single student plus their course enrollments.

### `POST /students`
**Roles:** staff, admin
**Body**
```json
{
  "student_code": "STU0003",
  "first_name": "Aman",
  "last_name": "Gupta",
  "email": "aman.gupta@example.com",
  "phone": "9990003333",
  "date_of_birth": "2004-05-12",
  "gender": "male",
  "address": "New Delhi",
  "enrollment_date": "2026-08-01",
  "status": "active"
}
```
**Response `201`** — the created student record.

### `PUT /students/:id`
**Roles:** staff, admin. Partial updates supported — send only the fields to change.

### `DELETE /students/:id`
**Roles:** admin only. Returns `204` on success.

---

## Courses

### `GET /courses`
Same query params as students (`search`, `status`, `page`, `limit`). `status` is `active` \| `archived`. Each result includes `enrolled_count`.

### `GET /courses/:id`
Returns a course plus its enrolled students (with grade/status).

### `POST /courses`
**Roles:** staff, admin
**Body**
```json
{
  "course_code": "CS102",
  "title": "Data Structures",
  "description": "Arrays, lists, trees, and graphs.",
  "credits": 4,
  "instructor": "Dr. A. Rao",
  "capacity": 35,
  "semester": "Fall 2026",
  "status": "active"
}
```

### `PUT /courses/:id`
**Roles:** staff, admin. Partial updates supported.

### `DELETE /courses/:id`
**Roles:** admin only.

### `POST /courses/:id/enroll`
**Roles:** staff, admin
**Body**
```json
{ "student_id": 3 }
```
Enrolls the given student in the course (unique per student/course pair).

---

## Attendance

### `GET /attendance`
**Query params:** `course_id`, `student_id`, `date` (YYYY-MM-DD), `page`, `limit` — all optional.

**Response `200`**
```json
{
  "data": [
    { "id": 10, "student_id": 1, "course_id": 1, "session_date": "2026-08-19", "status": "present", "first_name": "Riya", "...": "..." }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
}
```

### `POST /attendance/bulk`
**Roles:** staff, admin. Records (or updates) attendance for an entire class session in one call.

**Body**
```json
{
  "course_id": 1,
  "session_date": "2026-08-19",
  "records": [
    { "student_id": 1, "status": "present" },
    { "student_id": 2, "status": "absent" }
  ]
}
```
**Response `201`**
```json
{ "message": "Attendance recorded for 2 student(s)." }
```

### `PUT /attendance/:id`
**Roles:** staff, admin. Update a single record's status.

### `DELETE /attendance/:id`
**Roles:** admin only.

---

## Dashboard

### `GET /dashboard/stats`
Returns aggregate stats for the admin dashboard: student/course totals by status, active enrollment count, today's attendance breakdown, the 5 most recently added students, and a 6-month enrollment trend.

---

## Error Format

All errors follow:
```json
{ "message": "Human-readable error description." }
```
Validation errors (`422`) include an `errors` array with per-field details.

| Status | Meaning                          |
|--------|-----------------------------------|
| 400    | Bad request (e.g. missing fields) |
| 401    | Missing/invalid/expired token     |
| 403    | Authenticated but not authorized  |
| 404    | Resource not found                |
| 409    | Duplicate entry (unique constraint) |
| 422    | Validation failed                 |
| 500    | Server error                      |
