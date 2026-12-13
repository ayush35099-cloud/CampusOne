# CampusOne — Smart College ERP + Java Lab Learning System

**Course Code:** 1BAIL306 — OOPs with Java Programming (2025 Scheme, Semester III)  
**Current Status:** Phase 3 Complete (Full ERP Modules + Java Lab Hub with All 12 Experiments)

## Tech Stack
- **Frontend:** React 18, Vite 6, Tailwind CSS 3, Lucide React, Recharts (100% offline-first; zero runtime CDNs)
- **Backend:** Java 21, Spring Boot 3.4.1, Spring Security (JWT + BCrypt + `CampusUserDetailsService`), Spring Data JPA / JDBC, Maven Wrapper (`mvnw.cmd`)
- **Database:** Embedded H2 (file-persisted at `backend/data/campusone_db` in `MODE=MySQL`)

## Offline Setup & Running on Windows

> **Note:** Initial `mvnw.cmd` and `npm install` require internet once to cache dependencies locally in `~/.m2` and `node_modules/`. After that, CampusOne runs **100% offline**.

### 1. Start the Backend (Port 8080)
```cmd
cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\backend
set JAVA_HOME=C:\Program Files\Java\jdk-21.0.13.1
mvnw.cmd spring-boot:run -o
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

---

## Phase 3: Java Lab Hub (Course `1BAIL306`)

Log in as a student (`student1` / `student123`) and click **Java Lab Hub** in the sidebar or **Open Java Lab Hub** on the Student Dashboard.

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

## Troubleshooting
- **`JAVA_HOME not found`:** Run `set JAVA_HOME=C:\Program Files\Java\jdk-21.0.13.1` before `mvnw.cmd`.
- **Database lock error:** Ensure only one backend instance is running when using `backend/data/campusone_db`.

## Running Backend Tests (Offline)
```cmd
cd C:\Users\ayush\.gemini\antigravity\scratch\campusone\backend
set JAVA_HOME=C:\Program Files\Java\jdk-21.0.13.1
mvnw.cmd test -o
```
