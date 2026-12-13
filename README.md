# CampusOne — Smart College ERP + Java Lab Learning System

**Course Code:** 1BAIL306 — OOPs with Java Programming (2025 Scheme, Semester III)  
**Repository:** https://github.com/ayush35099-cloud/CampusOne  
**Current Status:** Phase 1, Phase 2, Phase 3, Phase 4, and Phase 5 Complete  
**Full Phase 1–5 Documentation:** [DOCS.md](DOCS.md)

CampusOne is a full-stack College ERP and integrated Java Programming Lab learning platform built with **Java 21**, **Spring Boot 3.4.1**, **H2 Embedded Database**, and **React 18 + Vite 6 + Tailwind CSS 3**.

---

## Architecture & Tech Stack

- **Frontend (`frontend/`):** React 18, Vite 6, Tailwind CSS 3, Lucide React, Recharts (100% offline-first; no runtime external font or script CDNs)
- **Backend (`backend/`):** Java 21, Spring Boot 3.4.1, Spring Web, Spring Security (JWT + BCrypt + `CampusUserDetailsService`), Spring Data JPA, Spring JDBC, Maven Wrapper (`mvnw.cmd`)
- **Database:** Embedded H2 (`jdbc:h2:file:./data/campusone_db;MODE=MySQL;DB_CLOSE_DELAY=-1`) with automatic schema management and `DataSeeder` sample data
- **Standalone Java Lab Programs (`java-lab-programs/`):** 12 standalone Java 21 source directories (`exp01`–`exp12`) aligned with the `1BAIL306` syllabus

---

## Offline Windows Installation & Setup Guide

### Prerequisites
- **Java 21 JDK** (e.g., `C:\Program Files\Java\jdk-21.0.13.1`)
- **Node.js 24+** and **npm 11+**
- *(No global Maven or MySQL installation is required; `mvnw.cmd` and embedded H2 are included.)*

### Step 1: Initial One-Time Dependency Cache (Requires Internet Once)
1. **Backend dependencies:**
   ```cmd
   cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\backend
   set JAVA_HOME=C:\Program Files\Java\jdk-21.0.13.1
   mvnw.cmd test-compile
   ```
2. **Frontend dependencies:**
   ```cmd
   cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\frontend
   npm install
   ```
After this initial setup, Maven dependencies are cached in `%USERPROFILE%\.m2` and frontend packages in `frontend\node_modules\`, so CampusOne runs **100% offline**.

### Step 2: Run the Backend (Port 8080)
```cmd
cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\backend
set JAVA_HOME=C:\Program Files\Java\jdk-21.0.13.1
mvnw.cmd spring-boot:run -o
```

### Step 3: Run the Frontend (Port 5173)
```cmd
cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

### Demo Credentials
| Role | Username | Password | Sample Identity |
| :--- | :--- | :--- | :--- |
| **Student** | `student1` | `student123` | Aarav Sharma (`1BG25CS001`, Sem 3 Sec A, CSE) |
| **Faculty** | `faculty1` | `faculty123` | Prof. Ananya Deshmukh (`FAC-CSE-01`, CSE) |
| **Admin** | `admin` | `admin123` | Dr. Rajesh Kulkarni (Administrator) |

---

## Android Access, PWA Installation & Capacitor Readiness

### 1. Browser PWA Installation (Windows & Android)
- **Local Desktop (Chrome / Edge):** Build and serve the production bundle (`npm run build` then `npx vite preview --port 4173`) or access `http://localhost:4173` — Chrome/Edge treats `localhost` as a secure context and displays the **Install App** prompt (`beforeinstallprompt`).
- **Android Same-Wi-Fi Access:**
  1. Find your Windows computer's local IPv4 address by running `ipconfig` in Command Prompt (e.g., `192.168.1.42`).
  2. Allow inbound TCP ports `8080` (Spring Boot) and `5173`/`4173` (Vite) in **Windows Defender Firewall** on your Private network.
  3. On your Android phone (connected to the same Wi-Fi), open `http://<YOUR_LAPTOP_IP>:5173` in Chrome.
  4. On the CampusOne login screen, click **Configure Backend Server URL (Android / LAN)** and enter `http://<YOUR_LAPTOP_IP>:8080`, then click **Save**.
- **HTTPS Requirement for Android PWA Install:** Android Chrome requires **HTTPS** (or `localhost`) for full Service Worker registration and **Add to Home Screen** standalone PWA installation. Accessing an ordinary `http://192.168.x.x` LAN IP works in the browser, but Chrome will not treat plain HTTP LAN IPs as a secure context for PWA installation unless served over HTTPS (e.g., via a local TLS reverse proxy or HTTPS hosting).

### 2. Offline App Shell vs. Live ERP Operations
- **Offline App Shell:** `sw.js` precaches `/index.html`, `/offline.html`, `/manifest.webmanifest`, local icons, and static JS/CSS bundles (`campusone-shell-v1`). When offline, `PwaStatusBar` displays an offline banner and navigation falls back to `offline.html` if the app shell is not yet cached.
- **No Sensitive API Caching:** `/api/` and `/h2-console` requests are **never cached** by the Service Worker. Login, JWTs, attendance, marks, and assignment submissions always require a live backend connection and will never silently fake success offline.

### 3. Capacitor Android Packaging Readiness
- `frontend/capacitor.config.ts` is configured (`appId: 'edu.campusone.erp'`, `appName: 'CampusOne'`, `webDir: 'dist'`, `server.androidScheme: 'https'`).
- `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, and `typescript` are installed and validated with `npx cap doctor`.
- **Generating an APK (requires Android Studio + Android SDK on Windows):**
  ```cmd
  cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\frontend
  npm run build
  npx cap add android
  npx cap sync android
  npx cap open android
  ```
  Build the signed/debug APK inside Android Studio. *(Note: An APK has not been built or tested yet in this environment because Android Studio / Android SDK is not installed.)*

---

## Phase 1: Foundation, Authentication & Role Dashboards

- **Relational Database & Seeding:** Entities for `Department`, `User`, `Student`, `Faculty`, `Subject`, `AttendanceRecord`, `MarkRecord`, `TimetableEntry`, `Assignment`, and `Announcement`, seeded on first startup by `DataSeeder`.
- **JWT + BCrypt Security:**
  - `JwtService` signs/parses HMAC-SHA256 JWT tokens (`campusone.jwt.expiration-ms=86400000`).
  - `JwtAuthFilter` validates `Authorization: Bearer <token>` headers on every request.
  - `CampusUserDetailsService` loads users and `ROLE_<ROLE>` authorities from `UserRepository`.
  - `SecurityConfig` enforces stateless sessions, CORS, BCrypt password hashing, and role-based access control.
- **Role-Based Dashboards:**
  - **Student Dashboard:** Overall attendance %, enrolled subjects, average marks, pending assignments, Recharts performance bar chart, upcoming classes, assignments, and announcements.
  - **Faculty Dashboard:** Assigned students/subjects, attendance completion, students below 75% attendance alert table, subject-wise average marks chart, teaching schedule, and notices.
  - **Admin Dashboard:** Total students, faculty, subjects, departments, overall attendance %, department statistics, and academic performance analytics chart.
- **Phase 1 APIs:**
  - `GET /api/health` — Service health check
  - `POST /api/auth/login` — Authenticate and receive JWT token
  - `GET /api/auth/me` — Current authenticated user details
  - `POST /api/auth/logout` — Logout endpoint
  - `GET /api/dashboard/student` (`ROLE_STUDENT`)
  - `GET /api/dashboard/faculty` (`ROLE_FACULTY`)
  - `GET /api/dashboard/admin` (`ROLE_ADMIN`)
- **Phase 1 Tests (`CampusOnePhase1Test`):** 2 JUnit 5 tests verifying student login, dashboard retrieval, and 403 Forbidden role isolation for faculty/admin endpoints.

---

## Phase 2: Complete ERP Modules

- **Student Management (`StudentController`):**
  - Search by name, USN, email, or department code; filter by department, semester, and section.
  - Admin CRUD with unique USN/username/email validation, transactional cleanup on delete, and Student **My Profile** view.
- **Faculty & Academic Management (`FacultyController`, `AcademicController`):**
  - Search/filter faculty, Admin CRUD, assign subjects to faculty, and manage departments and subjects.
- **Attendance Management (`AttendanceController`):**
  - Faculty select subject, semester, section, and date to mark or edit Present/Absent status (persisted via upsert on student+subject+date) and view subject history.
  - Students view calculated overall %, subject-wise %, present/absent/total counts, `<75%` threshold warnings, and full date-wise history.
- **Marks & Internal Assessment (`MarksController`):**
  - Faculty enter IA-1, IA-2, IA-3 (0–30 each), assignment marks (0–25), and practical marks (0–25) with backend range validation and automatic grade calculation (`O`, `A+`, `A`, `B+`, `B`, `C`, `F`).
  - Students view IA-wise and subject-wise marks, overall percentage, failed subject count, and Recharts performance charts.
- **Timetable Management (`TimetableController`):**
  - Admin creates, edits, and deletes timetable slots with backend overlap conflict detection for the same faculty, classroom, or semester+section.
  - Students and faculty view their weekly timetable and today's schedule.
- **Assignment Management (`AssignmentController`):**
  - Faculty create, update, and delete assignments (with subject ownership checks), view student submissions, download attached files, and grade submissions with feedback.
  - Students submit text answers and/or validated files ($\le 2\text{ MB}$; allowed extensions: `pdf`, `txt`, `java`, `md`, `zip`, `doc`, `docx`).
- **Announcements & Notices (`AnnouncementController`):**
  - Category filtering (`ALL`, `ACADEMIC`, `EXAMINATION`, `EVENTS`, `GENERAL`), latest-first sorting, and ownership-enforced edit/delete for Faculty and Admin.
- **Phase 2 APIs:**
  - `GET /api/students` | `GET /api/students/me` | `POST /api/students` | `PUT /api/students/{id}` | `DELETE /api/students/{id}`
  - `GET /api/faculty` | `POST /api/faculty` | `PUT /api/faculty/{id}` | `DELETE /api/faculty/{id}`
  - `GET /api/departments` | `POST /api/departments`
  - `GET /api/subjects` | `POST /api/subjects` | `PUT /api/subjects/{id}` | `DELETE /api/subjects/{id}`
  - `GET /api/attendance/student` | `GET /api/attendance/session` | `POST /api/attendance/session` | `GET /api/attendance/history`
  - `GET /api/marks/student` | `GET /api/marks/subject` | `POST /api/marks`
  - `GET /api/timetable` | `POST /api/timetable` | `PUT /api/timetable/{id}` | `DELETE /api/timetable/{id}`
  - `GET /api/assignments` | `POST /api/assignments` | `PUT /api/assignments/{id}` | `DELETE /api/assignments/{id}`
  - `POST /api/assignments/{id}/submit` | `GET /api/assignments/{id}/submissions` | `POST /api/assignments/submissions/{submissionId}/evaluate` | `GET /api/assignments/submissions/{submissionId}/file`
  - `GET /api/announcements` | `POST /api/announcements` | `PUT /api/announcements/{id}` | `DELETE /api/announcements/{id}`
- **Phase 2 Tests (`CampusOnePhase2Test`):** 6 JUnit 5 tests covering Student CRUD & authorization, Faculty CRUD, Attendance save/edit/calculation, Marks validation & retrieval, Timetable conflict detection, and Assignment submission + Announcement ownership.

---

## Phase 3: Java Lab Hub (Course `1BAIL306`)

Log in as a student (`student1` / `student123`) and click **Java Lab Hub** in the sidebar or **Open Java Lab Hub** on the Student Dashboard.

### Phase 3 APIs & Persistence
- `JavaLabProgress` entity (`java_lab_progress` table) persists per-student completion status in H2 with student data isolation.
- `GET /api/javalab/experiments` — Lists all 12 experiments with student completion status and progress percentage.
- `GET /api/javalab/experiments/{number}` — Returns experiment metadata and completion status.
- `POST /api/javalab/experiments/{number}/toggle` — Toggles completion for the logged-in student (`ROLE_STUDENT`).
- `GET /api/javalab/progress/aggregate` — Aggregate lab completion across students (`ROLE_ADMIN`, `ROLE_FACULTY`).
- `GET /api/javalab/streams-erp-demo` — Runs live Java Streams analytics (`filter`, `mapToDouble`, `average`, `max`, `min`, `count`) on CampusOne's H2 `marks` table.
- **Phase 3 Tests (`CampusOnePhase3Test`):** 3 JUnit 5 tests verifying experiment listing/detail, completion tracking & student isolation, and role-based authorization + live Streams ERP demo.

### All 12 Experiments
1. **Toolchain, Classes, Objects and Constructors** (`java-lab-programs/exp01/CubeDemo.java`)
2. **Method Overloading and Overriding** (`java-lab-programs/exp02/PolymorphismDemo.java`)
3. **Packages, Interfaces and Dynamic Polymorphism** (`java-lab-programs/exp03/PackagesAndInterfacesDemo.java`)
4. **Built-in and User-defined Exceptions** (`java-lab-programs/exp04/ExceptionHandlingDemo.java`)
5. **Generics and Collections Framework** (`java-lab-programs/exp05/GenericsCollectionsDemo.java`)
6. **Functional Programming** (`java-lab-programs/exp06/FunctionalProgrammingDemo.java`)
7. **Streams API: Student Performance Analysis** (`java-lab-programs/exp07/StreamsPerformanceDemo.java` + Live ERP H2 Demo)
8. **Multithreaded Application with Three Threads** (`java-lab-programs/exp08/ThreeThreadDemo.java`)
9. **Swing GUI and Event Handling** (`java-lab-programs/exp09/SwingStudentFormDemo.java` — Windows Desktop GUI)
10. **TCP Client-Server and Chat Application** (`java-lab-programs/exp10/TcpChatServer.java` & `TcpChatClient.java`)
11. **JDBC CRUD Operations on Student Database** (`java-lab-programs/exp11/JdbcCrudDemo.java`)
12. **Servlet-based Student Information Web Application** (`java-lab-programs/exp12/StudentServlet.java` & `student_form.html`)

### Running Standalone Java Lab Programs Locally
- **Experiments 1, 2, 4, 5, 6, 7, 8:**
  ```cmd
  cd java-lab-programs\exp01
  javac CubeDemo.java
  java CubeDemo
  ```
- **Experiment 3 (Packages):**
  ```cmd
  cd java-lab-programs\exp03
  javac campusone\lab\Notifier.java PackagesAndInterfacesDemo.java
  java PackagesAndInterfacesDemo
  ```
- **Experiment 9 (Windows Desktop Swing GUI — does not run inside browser/Android):**
  ```cmd
  cd java-lab-programs\exp09
  javac SwingStudentFormDemo.java
  java SwingStudentFormDemo
  ```
- **Experiment 10 (Localhost TCP Chat — open 2 terminals):**
  ```cmd
  REM Terminal 1 (Server)
  cd java-lab-programs\exp10
  javac TcpChatServer.java TcpChatClient.java
  java TcpChatServer

  REM Terminal 2 (Client)
  cd java-lab-programs\exp10
  java TcpChatClient
  ```
- **Experiment 11 (Standalone JDBC CRUD using cached H2 JDBC driver):**
  ```cmd
  cd java-lab-programs\exp11
  javac JdbcCrudDemo.java
  java -cp ".;%USERPROFILE%\.m2\repository\com\h2database\h2\2.3.232\h2-2.3.232.jar" JdbcCrudDemo
  ```
- **Experiment 12 (Jakarta Servlet for Tomcat 10+):**
  ```cmd
  cd java-lab-programs\exp12
  javac -cp "%USERPROFILE%\.m2\repository\org\apache\tomcat\embed\tomcat-embed-core\10.1.34\tomcat-embed-core-10.1.34.jar" StudentServlet.java
  ```
  Deploy `StudentServlet.class` (under `WEB-INF/classes/`) and `student_form.html` into an Apache Tomcat 10+ `webapps/` directory.

---

## Phase 4: Integration, Security & Quality Assurance

- **Security Hardening:**
  - `JwtAuthFilter` validates every token against `TokenRevocationService` and `CampusUserDetailsService.loadUserByUsername()` (verifying the user is active/enabled).
  - `POST /api/auth/logout` revokes the presented Bearer JWT in `TokenRevocationService` until its expiration, returning `401 Unauthorized` on subsequent reuse. *(Note: revocation state is in-memory for the current JVM process.)*
  - `SecurityConfig` configures an explicit `AuthenticationEntryPoint` so missing, invalid, or expired tokens return `401 Unauthorized` (instead of `403`).
- **End-to-End Integration Improvements:**
  - Added authenticated assignment file download (`downloadSubmissionFile`) in `AssignmentsPage.jsx`.
  - Added `LabProgressPage.jsx` (`GET /api/javalab/progress/aggregate`) for Faculty and Admin to monitor cohort Java Lab completion.
- **Offline Verification:**
  - Confirmed zero runtime external CDNs/fonts, local H2 persistence across full JVM restarts, and offline Maven test execution (`mvnw.cmd test -o`).
  - Desktop Swing (Exp 9) and Tomcat Servlet deployment (Exp 12) require a local desktop JDK / Tomcat 10+ environment; PWA installability and service worker caching remain scheduled for Phase 5.
- **Phase 4 Tests (`CampusOnePhase4Test`):** 4 JUnit 5 tests covering 401 on missing/bad/expired tokens, JWT logout revocation, faculty subject ownership enforcement, and assignment file upload/download/evaluation isolation.

---

## Running Tests & Production Build

- **Backend JUnit 5 Suite (Offline, 15 tests total across Phases 1–4):**
  ```cmd
  cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\backend
  set JAVA_HOME=C:\Program Files\Java\jdk-21.0.13.1
  mvnw.cmd test -o
  ```
- **Frontend Production Build:**
  ```cmd
  cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\frontend
  npm run build
  ```

## Troubleshooting
- **`JAVA_HOME not found`:** Run `set JAVA_HOME=C:\Program Files\Java\jdk-21.0.13.1` before `mvnw.cmd`.
- **Database lock error:** Ensure only one backend instance is running when accessing `backend/data/campusone_db`. (Tests use an isolated in-memory H2 database configured in `backend/src/test/resources/application.properties`.)
