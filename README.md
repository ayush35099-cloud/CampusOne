# CampusOne — Smart College ERP + Java Lab Learning System

**Course Code:** 1BAIL306 (2025 Scheme)  
**Current Status:** Phase 2 Complete (Full ERP Modules + Persistent H2 Database + Role-Based Security)

## Tech Stack
- **Frontend:** React 18, Vite 6, Tailwind CSS 3, Lucide React, Recharts
- **Backend:** Java 21, Spring Boot 3.4.1, Spring Security (JWT + BCrypt), Spring Data JPA / JDBC, Maven Wrapper (`mvnw.cmd`)
- **Database:** Embedded H2 (file-persisted at `backend/data/campusone_db` in `MODE=MySQL`)

## How to Run

### 1. Start the Backend (Port 8080)
```cmd
cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\backend
set JAVA_HOME=C:\Program Files\Java\jdk-21.0.13.1
mvnw.cmd spring-boot:run
```

### 2. Start the Frontend (Port 5173)
```cmd
cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

## Demo Credentials
| Role | Username | Password |
| :--- | :--- | :--- |
| **Student** | `student1` | `student123` |
| **Faculty** | `faculty1` | `faculty123` |
| **Admin** | `admin` | `admin123` |

## Phase 2 REST API Endpoints

### Auth & Dashboards
- `POST /api/auth/login` — Authenticate and receive JWT token
- `GET /api/auth/me` — Get current user info
- `POST /api/auth/logout` — Logout
- `GET /api/dashboard/{student|faculty|admin}` — Role-specific dashboard analytics

### Students & Faculty (Admin / Faculty / Student)
- `GET /api/students` — Search & filter students (`search`, `departmentId`, `semester`, `section`) [ADMIN, FACULTY]
- `GET /api/students/me` — Own student profile [STUDENT]
- `POST /api/students` | `PUT /api/students/{id}` | `DELETE /api/students/{id}` [ADMIN]
- `GET /api/faculty` — Search & filter faculty
- `POST /api/faculty` | `PUT /api/faculty/{id}` | `DELETE /api/faculty/{id}` [ADMIN]
- `GET /api/departments` | `POST /api/departments` [ADMIN]
- `GET /api/subjects` | `POST /api/subjects` | `PUT /api/subjects/{id}` | `DELETE /api/subjects/{id}` [ADMIN]

### Attendance & Marks
- `GET /api/attendance/student` — Student overall %, subject-wise %, and history [STUDENT]
- `GET /api/attendance/session` | `POST /api/attendance/session` — Load/save/edit attendance [FACULTY, ADMIN]
- `GET /api/attendance/history` — Subject attendance history [FACULTY, ADMIN]
- `GET /api/marks/student` — Student IA-1/2/3, internal, assignment, practical, total, grade [STUDENT]
- `GET /api/marks/subject` | `POST /api/marks` — Load/save IA & subject marks with validation [FACULTY, ADMIN]

### Timetable, Assignments & Announcements
- `GET /api/timetable` — Role-aware timetable [AUTHENTICATED]
- `POST /api/timetable` | `PUT /api/timetable/{id}` | `DELETE /api/timetable/{id}` — Conflict-checked CRUD [ADMIN]
- `GET /api/assignments` | `POST /api/assignments` | `PUT /api/assignments/{id}` | `DELETE /api/assignments/{id}`
- `POST /api/assignments/{id}/submit` — Student text/file submission (<= 2 MB) [STUDENT]
- `GET /api/assignments/{id}/submissions` | `POST /api/assignments/submissions/{submissionId}/evaluate` [FACULTY, ADMIN]
- `GET /api/announcements` | `POST /api/announcements` | `PUT /api/announcements/{id}` | `DELETE /api/announcements/{id}`

## Running Backend Tests
```cmd
cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\backend
set JAVA_HOME=C:\Program Files\Java\jdk-21.0.13.1
mvnw.cmd test
```
