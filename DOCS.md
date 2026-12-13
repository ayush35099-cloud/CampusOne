# CAMPUSONE
## Smart College ERP + Java Lab Learning System
### Complete Project Documentation – Phase 1 to Phase 5

---

## 1. Project Overview

CampusOne is a college management and learning platform designed to bring academic activities, college administration and Java programming laboratory learning into one application.

Traditional college systems often manage attendance, marks, assignments, timetables and announcements separately. Students may need to access different platforms to obtain academic information.

CampusOne provides a centralized platform for students, faculty and administrators.

### Main Objectives

- Centralize college academic information.
- Digitize attendance and marks management.
- Simplify assignment creation and evaluation.
- Manage faculty, students, subjects and timetables.
- Provide a Java programming laboratory learning environment.
- Track student academic and practical progress.
- Support local operation without depending on cloud services.

### User Roles

1. Student
2. Faculty
3. Admin

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 |
| Frontend tooling | Vite 6 |
| Styling | Tailwind CSS 3 |
| Icons | Lucide React |
| Charts | Recharts |
| Backend | Java 21 |
| Framework | Spring Boot 3.4.1 |
| Security | Spring Security |
| Authentication | JWT |
| Password hashing | BCrypt |
| Database | H2 |
| ORM | Spring Data JPA / Hibernate |
| Build tool | Maven Wrapper |
| Frontend package manager | npm |

### Architecture

The frontend communicates with the Spring Boot REST API. The backend processes requests, verifies authentication and authorization, and accesses the H2 database through Spring Data JPA.

The H2 database uses file-based persistence (`jdbc:h2:file:./data/campusone_db`) for normal application operation.

---

# PHASE 1 – FOUNDATION, AUTHENTICATION AND DASHBOARDS

## 3. Phase 1 Overview

Phase 1 established the foundation of CampusOne.

The objective was to create the project architecture, configure the database, implement authentication and provide separate dashboards for students, faculty and administrators.

### 3.1 Backend Foundation

Implemented:
- Java 21 environment.
- Spring Boot 3.4.1.
- Maven Wrapper (`mvnw.cmd`).
- Spring Data JPA.
- H2 embedded database.
- REST API architecture.
- Entity and repository structure.

### 3.2 Database Entities

The initial database model included:
- `users` (`User`)
- `students` (`Student`)
- `faculty` (`Faculty`)
- `departments` (`Department`)
- `subjects` (`Subject`)
- `attendance` (`AttendanceRecord`)
- `marks` (`MarkRecord`)
- `timetable` (`TimetableEntry`)
- `assignments` (`Assignment`)
- `announcements` (`Announcement`)

### 3.3 Authentication and Authorization

Implemented:
- JWT-based authentication (`JwtService`, `JwtAuthFilter`).
- BCrypt password hashing (`BCryptPasswordEncoder`).
- Spring Security integration (`SecurityConfig`).
- Role-based access control (`STUDENT`, `FACULTY`, `ADMIN`).
- User authentication service (`CampusUserDetailsService`).

### 3.4 Role-Based Dashboards

**Student dashboard**
- Academic overview (attendance %, enrolled subjects, average marks, pending assignments).
- Recharts academic performance bar chart.
- Upcoming classes, assignments, and announcements.

**Faculty dashboard**
- Assigned students and subjects, attendance completion.
- Low-attendance (`<75%`) student alert table.
- Subject-wise average marks chart, teaching schedule, and notices.

**Admin dashboard**
- Total students, faculty, subjects, departments, and overall attendance %.
- Department statistics and academic performance analytics chart.

### 3.5 Important APIs

- `GET /api/health`
- `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `GET /api/dashboard/student`
- `GET /api/dashboard/faculty`
- `GET /api/dashboard/admin`

### 3.6 Phase 1 Testing

- `CampusOnePhase1Test`: **2 tests passed**.

**Result:** Foundation, authentication and role-based dashboards implemented.

---

# PHASE 2 – COMPLETE ERP MODULES

## 4. Phase 2 Overview

Phase 2 transformed the foundation into a functional college ERP system.

### 4.1 Student Management
- Add, update, and delete student records (Admin).
- Search by name, USN, email, or department; filter by department, semester, and section.
- Student **My Profile** view (`/api/students/me`).

### 4.2 Faculty Management
- Add, update, and delete faculty details (Admin).
- Assign subjects to faculty and filter by department/search.

### 4.3 Department and Subject Management
- Department and subject CRUD (`AcademicController`).

### 4.4 Attendance Management
- Faculty select subject, semester, section, and date to mark or edit Present/Absent and view subject history.
- Students view overall %, subject-wise %, total/present/absent counts, `<75%` warnings, and date-wise history.

### 4.5 Marks and Internal Assessment
- Assessment categories: `IA-1` (0–30), `IA-2` (0–30), `IA-3` (0–30), `Assignment` (0–25), `Practical` (0–25).
- Automatic total and grade calculation (`O`, `A+`, `A`, `B+`, `B`, `C`, `F`) and Recharts charts.

### 4.6 Timetable Management
- Admin creates, edits, and deletes timetable entries with conflict checks for faculty, classroom, and semester+section overlaps.
- Students and faculty view weekly timetable and today's classes.

### 4.7 Assignment Management
- Faculty create, edit, and delete assignments, view submissions, download attached files, and evaluate with marks and feedback.
- Students view assignments, submit text or validated files ($\le 2\text{ MB}$: `pdf`, `txt`, `java`, `md`, `zip`, `doc`, `docx`), and view grades/feedback.

### 4.8 Announcement Management
- Publish, edit, delete, and category-filter announcements (`ALL`, `ACADEMIC`, `EXAMINATION`, `EVENTS`, `GENERAL`) with ownership enforcement.

### 4.9 Important Backend Components

- `AcademicController`
- `StudentController`
- `FacultyController`
- `AttendanceController`
- `MarksController`
- `TimetableController`
- `AssignmentController`
- `AnnouncementController`
- `CampusUserDetailsService`
- `GlobalExceptionHandler`

### 4.10 Phase 2 Testing

- `CampusOnePhase2Test`: **6 tests passed**.
- Combined Phase 1 and Phase 2: **8 tests passed**.

**Result:** Core college ERP modules implemented.

---

# PHASE 3 – JAVA LAB HUB

## 5. Phase 3 Overview

Phase 3 introduced the Java Lab Hub for `1BAIL306` – OOPs with Java Programming (2025 Scheme, Semester III).

### 5.1 Features

- All 12 syllabus experiments with search and status filtering (`ALL`, `COMPLETED`, `PENDING`).
- Detail view tabs: Aim & Theory, Flowchart, Source Code & Block Explanations, Output & Run, Viva Q&A.
- Previous/Next navigation, Copy code, Download `.java` file, and persistent per-student completion tracking (`java_lab_progress`).
- Faculty/Admin aggregate lab progress view.

### 5.2 All 12 Java Experiments

| No. | Experiment | Main Concept |
|---|---|---|
| 1 | Classes, Objects and Constructors (`CubeDemo.java`) | Object-oriented programming & `this()` chaining |
| 2 | Method Overloading and Overriding (`PolymorphismDemo.java`) | Compile-time & runtime polymorphism |
| 3 | Packages, Interfaces and Dynamic Polymorphism (`PackagesAndInterfacesDemo.java`) | Abstraction, packages & dynamic dispatch |
| 4 | Built-in and User-defined Exceptions (`ExceptionHandlingDemo.java`) | Exception handling (`try/catch/finally/throw/throws`) |
| 5 | Generics and Collections Framework (`GenericsCollectionsDemo.java`) | Generic types, `ArrayList`, `LinkedList`, `HashSet`, `HashMap` |
| 6 | Functional Programming (`FunctionalProgrammingDemo.java`) | Lambdas, `Predicate`, `Function`, `Consumer`, `Supplier` |
| 7 | Streams API – Student Performance Analysis (`StreamsPerformanceDemo.java`) | Java Streams & live ERP H2 marks analysis |
| 8 | Multithreaded Application (`ThreeThreadDemo.java`) | Three threads, `synchronized`, `wait()`, `notifyAll()` |
| 9 | Swing GUI and Event Handling (`SwingStudentFormDemo.java`) | Desktop GUI (`JFrame`, `ActionListener`) |
| 10 | TCP Client-Server and Chat Application (`TcpChatServer.java`, `TcpChatClient.java`) | Localhost TCP socket communication |
| 11 | JDBC CRUD Operations (`JdbcCrudDemo.java`) | Standalone JDBC (`PreparedStatement`, `ResultSet`) |
| 12 | Servlet-based Student Information Web Application (`StudentServlet.java`, `student_form.html`) | Jakarta Servlet 6.0 (`HttpServlet`, `doPost()`) |

### 5.3 Java Lab APIs

- `GET /api/javalab/experiments`
- `GET /api/javalab/experiments/{number}`
- `POST /api/javalab/experiments/{number}/toggle`
- `GET /api/javalab/progress/aggregate`
- `GET /api/javalab/streams-erp-demo`

### 5.4 Phase 3 Testing

- `CampusOnePhase3Test`: **3 tests passed**.
- Combined Phase 1–3: **11 tests passed**.

**Result:** Java Lab Hub and all 12 experiment learning modules implemented.

---

# PHASE 4 – INTEGRATION, SECURITY AND QUALITY ASSURANCE

## 6. Phase 4 Overview

Phase 4 focused on integrating existing features, hardening security, testing H2 persistence across restarts, and verifying offline operation.

### 6.1 Bugs Discovered & Fixed

1. `JwtAuthFilter` did not check whether the user account was still enabled (`CampusUserDetailsService.loadUserByUsername()` + `isEnabled()` now enforced).
2. Missing or invalid authentication returned `403` instead of `401` (`AuthenticationEntryPoint` added in `SecurityConfig`).
3. JWT logout did not revoke the presented token (`TokenRevocationService` added and wired into `AuthController.logout()` and `JwtAuthFilter`).
4. Student assignment submission download was missing from the frontend (`downloadSubmissionFile` added to `AssignmentsPage.jsx`).
5. Faculty and admin lacked a dedicated Java Lab aggregate progress page (`LabProgressPage.jsx` added and wired into `Layout.jsx` and `App.jsx`).

### 6.2 Security & Persistence Verification

- Missing token, wrong password, expired JWT, and post-logout revoked JWT all return `401 Unauthorized`.
- Role isolation (`403 Forbidden`) verified for student$\to$admin, student$\to$other student's submission file, and faculty$\to$unassigned subject.
- Passwords are never returned in API responses.
- Two-boot H2 persistence verified on an isolated file-backed database: completed lab progress persisted across JVM stop and restart.

### 6.3 Java Lab Verification

| Experiments | Result |
|---|---|
| 1–8 | Compiled and executed |
| 9 – Swing | Compiled (`javac`); interactive GUI launch not tested in headless environment |
| 10 – TCP chat | Compiled and executed on `127.0.0.1:5050` |
| 11 – JDBC | Compiled and executed against H2 |
| 12 – Servlet | Compiled (`javac` with Tomcat 10.1 API); external Tomcat deployment not tested |

### 6.4 Offline & Automated Test Results

- Zero external runtime CDN or font dependencies.
- Backend offline test suite (`mvnw.cmd test -o`): **15/15 passed** (`CampusOnePhase1Test`: 2, `CampusOnePhase2Test`: 6, `CampusOnePhase3Test`: 3, `CampusOnePhase4Test`: 4; `0` failures, `0` errors, `0` skipped).
- Frontend production build (`npm run build`): **Passed** (`vite build`, 2014 modules transformed in `6.06s`).

---

## 7. GitHub Development History

Official repository: https://github.com/ayush35099-cloud/CampusOne

| Milestone | Commit Hash |
|---|---|
| Phase 2 completion | `306e5a395f8a1a99b1dbbf5fd90154519d70a5b9` |
| Phase 3 completion | `6d662007e62846e2f41a93ae46e93fd0cdc8ee77` |
| Complete Phase 1–3 README documentation | `c067d3333587591ff80b4339bddd48132fcd46ff` |
| Phase 4 completion | `00551adab22a3861641e2f323cd24f6a8f88d47d` |

---

## 8. Known Remaining Limitations

- Swing interactive GUI launch (Exp 9) and external Tomcat Servlet deployment (Exp 12) were verified via compilation only in the automated environment.
- `TokenRevocationService` stores revoked JWTs in memory for the current JVM process and resets on server restart (tokens still expire via `campusone.jwt.expiration-ms`).
- No dedicated frontend unit-test runner or ESLint script is configured in `frontend/package.json`.
- PWA manifest, service worker offline caching, app icons, and Android Add to Home Screen support are implemented in **Phase 5** (APK generation in Android Studio remains unbuilt until Android SDK is installed).

---

# PHASE 5 – PWA, ANDROID INSTALLATION, OFFLINE SUPPORT AND CAPACITOR READINESS

## 9. Phase 5 Overview

Phase 5 added Progressive Web App (PWA) installability, local icon branding, secure Service Worker caching, an offline fallback page, configurable backend API base URLs, and Capacitor Android packaging readiness.

### 9.1 PWA Manifest & Local Icons
- **Manifest (`frontend/public/manifest.webmanifest`):**
  - `name` / `short_name`: `CampusOne`
  - `description`: `Smart College ERP and Java Lab Learning System`
  - `display`: `standalone`, `orientation`: `portrait-primary`
  - `theme_color`: `#064e3b`, `background_color`: `#f8fafc`
  - `start_url`: `/`, `scope`: `/`
- **Local PNG Icons (`frontend/public/icons/`):**
  - `icon-192.png` (192x192), `icon-512.png` (512x512)
  - `maskable-192.png` (192x192 maskable), `maskable-512.png` (512x512 maskable)
  - `apple-touch-icon.png` (180x180), `favicon-64.png` (64x64)

### 9.2 Service Worker & Security (`frontend/public/sw.js`)
- **Precache (`campusone-shell-v1`):** App shell (`/`, `/index.html`), `/offline.html`, `/manifest.webmanifest`, and all local icons.
- **Navigation Strategy:** Network-first with fallback to cached `/index.html`, then `/offline.html`.
- **Static Assets:** Cache-first for `/assets/`, `/icons/`, `.js`, `.css`, `.png`, `.svg`, `.webmanifest`.
- **Security Rules:** `/api/` and `/h2-console` are explicitly bypassed—never cached—so login responses, JWTs, student/faculty data, and assignment files are never stored in shared SW caches.
- **Controlled Updates:** New Service Workers wait until the user clicks **Reload to Update** in `PwaStatusBar.jsx` (`SKIP_WAITING` message).

### 9.3 Configurable API Base URL & CORS
- `frontend/src/api/client.js` supports `VITE_API_BASE_URL` and runtime `localStorage` override (`campusone_api_base`) configurable from `LoginPage.jsx` for Android same-Wi-Fi (`http://<LAN_IP>:8080`) or Capacitor packaging.
- `SecurityConfig.java` CORS allows `http://localhost:*`, `https://localhost`, `https://localhost:*`, `capacitor://localhost`, `http://127.0.0.1:*`, `http://192.168.*.*:*`, and `http://10.*.*.*:*`.

### 9.4 Capacitor Readiness (`frontend/capacitor.config.ts`)
- Configured `appId: 'edu.campusone.erp'`, `appName: 'CampusOne'`, `webDir: 'dist'`, `server.androidScheme: 'https'`.
- Installed `@capacitor/core`, `@capacitor/cli`, `@capacitor/android` (9.2.0) and `typescript`; validated with `npx cap doctor`.
- Native APK build is **NOT TESTED** in this environment (requires Android Studio + Android SDK).

### 9.5 Phase 5 Verification Results
- **Backend Tests (`mvnw.cmd test -o`):** **15/15 passed** (`0` failures, `0` errors).
- **Frontend Production Build (`npm run build`):** **Passed** (`vite build`, 2015 modules transformed).
- **PWA Asset Serving (`vite preview`):** Verified HTTP `200` for `/manifest.webmanifest` (`name=CampusOne`, `display=standalone`, `icons=4`), `/sw.js`, `/offline.html`, and `/icons/icon-192.png`.
- **Capacitor CLI (`npx cap doctor`):** **Passed** (`9.2.0` installed).
