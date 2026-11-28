# University Course Enrollment & Prerequisite Engine

A production-grade, full-stack DBMS application built with **MySQL 8.0**, **Express.js (Node.js)**, **React (Vite)**, and **Tailwind CSS**.

---

## 🌟 Key Application Features

### 1. Authentication & Role Management
- **Role Selection during Registration**: Register and log in as either **Student** or **Educator**.
- **Separate Profiles**: `student_profiles` (Roll Number, College, Department, Year, Semester, CGPA, Interests) and `educator_profiles` (Employee ID, Designation, Qualification, Bio).
- **Security**: Passwords hashed with `bcryptjs` (10 rounds); API authentication powered by JSON Web Tokens (`jsonwebtoken`).
- **Profile Editing**: Edit bio, contact, academic details, and domain interests.

### 2. Core Prerequisite Engine & Course Enrollment
- **Server-Side Validation**: Evaluates whether a student has completed all required prerequisite courses by passing their respective final assessment with $\ge \text{min\_score\_percentage}$ (e.g. 60%).
- **Interactive Check**: Students can view all courses, but enrollment is strictly gated until pending prerequisites are fulfilled. The prerequisite inspection modal shows an itemized breakdown of missing vs satisfied requirements.
- **ACID Transaction Safety**: Prevents duplicate enrollment and race conditions using atomic MySQL transactions.
- **Smart Recommendations**: Recommends courses matching student-chosen domain interests (e.g. Software Engineering, Database Systems, AI/ML, Web Development).

### 3. Student Learning Hub & MCQ Assessment Engine
- **Course Modules & Lessons**: View curriculum outlines, study text/code modules, and mark lessons as complete with dynamic progress tracking.
- **Notes & Learning Resources**: Access instructor notes, references, and question banks.
- **Assessment Engine**: Take topic-wise tests, daily practice quizzes, and final examinations with automatic grading, instant score calculation, and question explanations.
- **Printable Completion Certificate**: Passing the final exam triggers automatic certificate generation (`CERT-<courseId>-<studentId>-<timestamp>`), complete with grade, score %, instructor signature, and printable modal.

### 4. College Academic Tracker
- **Personal College Subjects**: Independently manage internal university subjects (e.g., *CS-301 Computer Networks*).
- **Syllabus Coverage**: Add topics by unit and toggle completed status to track syllabus coverage percentage.
- **Internal Assessment Marks**: Track Mid-Term exams, assignments, AATs, and projects with obtained and maximum marks.
- **Attendance Monitoring**: Log total and attended classes with percentage calculation and warnings if below target (e.g. 75%).

### 5. Performance Dashboard & Study Planner
- **Unified Performance Analytics**: Integrated charts using **Recharts** displaying course assessment scores and college marks vs attendance.
- **Study Streak & Activity Timeline**: Tracks daily study streak and recent learning actions.
- **Monthly Planner Calendar**: Automatically reflects upcoming course examinations, college test dates, and personal study milestones.
- **Theme Support**: Functional and persistent Light and Dark theme modes.

### 6. Educator Portal & DBMS Query & Analytics Lab
- **Faculty Dashboard**: Stats cards (Courses Uploaded, Total Students, Avg Score, Completion Rate, Avg Attendance) and Recharts enrollment trends.
- **Curriculum & Quiz Authoring**: Create courses, set prerequisite rules, create course sessions, record attendance, and author MCQ assessments with custom questions, choices, and pass marks.
- **DBMS Query & Analytics Lab**: 10 predefined institutional reports demonstrating MySQL queries:
  1. Total students enrolled in each course
  2. Most popular courses (Window Function: `DENSE_RANK()`)
  3. Top-performing students (`HAVING` & aggregate functions)
  4. Students scoring below selected threshold
  5. Average marks per course (`STDDEV_SAMP`, `AVG`)
  6. Students with attendance below selected threshold
  7. Course completion statistics & dropout ratio
  8. Students who have not completed a course
  9. Monthly enrollment trends (`DATE_FORMAT`)
  10. Course-wise performance comparison by difficulty level (`FIELD()` sorting)
  - **Show SQL Feature**: Displays the exact parameterized MySQL query used for each report.

---

## 🏛️ Database Design & Advanced DBMS Concepts

- **3NF Relational Schema**: 24 tables with strict primary keys, foreign keys with cascading updates/deletes, check constraints, and unique indices.
- **Stored Procedure**: `sp_enroll_student_in_course` for ACID transaction verification.
- **Trigger**: `trg_after_assessment_attempt` automatically marks course completed and issues a certificate when a student passes a `FINAL_EXAM`.
- **Views**: `vw_course_performance_summary` and `vw_student_analytics` for aggregated reporting.

---

## 🚀 Setup & Execution Guide

### 1. Database Configuration
Ensure MySQL 8.0 is running locally. Update your credentials in `backend/.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=university_enrollment_db
JWT_SECRET=super_secret_university_enrollment_jwt_key_2026
```

### 2. Initialize Database Schema & Seed Data
From the root directory, run:
```bash
npm run seed
```
This executes `database/schema.sql` (creating tables, views, stored procedures, and triggers) and `database/seed.sql` (populating realistic test data).

### 3. Start the Servers
Terminal 1 (Backend REST API):
```bash
npm run dev:backend
```
*(Runs on http://localhost:5000)*

Terminal 2 (Frontend Client):
```bash
npm run dev:frontend
```
*(Runs on http://localhost:3000 with proxy to backend)*

---

## 🔑 Pre-Seeded Evaluation Accounts (Password: `password123`)

| Role | Name | Email | Scenario & Purpose |
| :--- | :--- | :--- | :--- |
| **Educator** | Dr. Alan Turing | `alan.turing@university.edu` | Course author, Question creator, Class attendance, and DBMS Query Lab |
| **Educator** | Dr. Ada Lovelace | `ada.lovelace@university.edu` | Author of Database Systems & Web courses |
| **Student** | John Doe | `john.doe@university.edu` | Has passed CS101 with Certificate; **eligible** to enroll in CS201 Data Structures |
| **Student** | Jane Smith | `jane.smith@university.edu` | Scored 33% on CS101 Final Exam; **blocked** from enrolling in CS201 |
| **Student** | Alex Kumar | `alex.kumar@university.edu` | Freshman student; demonstrates prerequisite locking |
