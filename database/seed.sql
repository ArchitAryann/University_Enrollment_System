-- ============================================================================
-- UNIVERSITY COURSE ENROLLMENT & PREREQUISITE ENGINE
-- Comprehensive Sample Seed Data (MySQL 8.0)
-- Password for all seed accounts: password123
-- Hash: $2b$10$QIgeJsw61tdhSGExNdKHaOxGf8OsKC/OJsEvmL0C1psv2AQlVXr/y
-- ============================================================================

USE `university_enrollment_db`;

-- ----------------------------------------------------------------------------
-- 1. Domains (Categories)
-- ----------------------------------------------------------------------------
INSERT INTO `domains` (`domain_id`, `name`, `code`, `description`, `icon`) VALUES
(1, 'Software Engineering', 'SWE', 'Core programming, architecture, clean code & design patterns', 'Code'),
(2, 'Database & Storage Systems', 'DBMS', 'Relational models, SQL engines, indexing, ACID transactions & NoSQL', 'Database'),
(3, 'Artificial Intelligence & Data Science', 'AI_DS', 'Machine learning, neural networks, predictive models & computer vision', 'Cpu'),
(4, 'Web & Cloud Technologies', 'WEB_CLOUD', 'Modern frontend, scalable Node.js microservices & cloud deployment', 'Globe'),
(5, 'Computer Networks & Security', 'NET_SEC', 'Protocols, cryptography, distributed systems & network architecture', 'Shield');

-- ----------------------------------------------------------------------------
-- 2. Users (Educators and Students)
-- Password: password123
-- ----------------------------------------------------------------------------
INSERT INTO `users` (`user_id`, `email`, `password_hash`, `role`, `full_name`, `avatar_url`, `phone`) VALUES
-- Educators
(1, 'alan.turing@university.edu', '$2b$10$QIgeJsw61tdhSGExNdKHaOxGf8OsKC/OJsEvmL0C1psv2AQlVXr/y', 'EDUCATOR', 'Dr. Alan Turing', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', '+1-555-0101'),
(2, 'ada.lovelace@university.edu', '$2b$10$QIgeJsw61tdhSGExNdKHaOxGf8OsKC/OJsEvmL0C1psv2AQlVXr/y', 'EDUCATOR', 'Dr. Ada Lovelace', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', '+1-555-0102'),

-- Students
(3, 'john.doe@university.edu', '$2b$10$QIgeJsw61tdhSGExNdKHaOxGf8OsKC/OJsEvmL0C1psv2AQlVXr/y', 'STUDENT', 'John Doe', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', '+1-555-0201'),
(4, 'jane.smith@university.edu', '$2b$10$QIgeJsw61tdhSGExNdKHaOxGf8OsKC/OJsEvmL0C1psv2AQlVXr/y', 'STUDENT', 'Jane Smith', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', '+1-555-0202'),
(5, 'alex.kumar@university.edu', '$2b$10$QIgeJsw61tdhSGExNdKHaOxGf8OsKC/OJsEvmL0C1psv2AQlVXr/y', 'STUDENT', 'Alex Kumar', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', '+1-555-0203');

-- ----------------------------------------------------------------------------
-- 3. Profiles
-- ----------------------------------------------------------------------------
INSERT INTO `educator_profiles` (`educator_id`, `employee_id`, `college`, `department`, `designation`, `qualification`, `bio`) VALUES
(1, 'EMP-CSE-101', 'University College of Engineering', 'Computer Science & Engineering', 'Professor & Head', 'Ph.D. in Computer Science', 'Specializing in Theoretical Computation, Algorithms, and System Architecture with 15+ years of academic research.'),
(2, 'EMP-CSE-102', 'University College of Engineering', 'Computer Science & Engineering', 'Associate Professor', 'Ph.D. in Database Engineering', 'Specializing in Distributed Database Systems, Query Optimization, and Cloud Architecture.');

INSERT INTO `student_profiles` (`student_id`, `roll_number`, `college`, `department`, `year`, `semester`, `cgpa`, `bio`) VALUES
(3, 'CS2024-001', 'University College of Engineering', 'Computer Science & Engineering', 3, 5, 8.85, 'Senior undergraduate enthusiastic about Data Structures, Systems Engineering, and Database Internals.'),
(4, 'CS2024-002', 'University College of Engineering', 'Computer Science & Engineering', 2, 3, 7.15, 'Sophomore student working on foundational coding and discrete mathematics.'),
(5, 'CS2024-003', 'University College of Engineering', 'Computer Science & Engineering', 1, 1, 9.10, 'Freshman passionate about programming and open-source web technologies.');

-- Student Interests (Used for Smart Recommendations)
INSERT INTO `student_interests` (`student_id`, `domain_id`) VALUES
(3, 1), (3, 2), (3, 3), -- John Doe: SWE, DBMS, AI
(4, 1), (4, 4),         -- Jane Smith: SWE, Web
(5, 1), (5, 4), (5, 3); -- Alex Kumar: SWE, Web, AI

-- ----------------------------------------------------------------------------
-- 4. Courses Master Catalog
-- ----------------------------------------------------------------------------
INSERT INTO `courses` (`course_id`, `educator_id`, `domain_id`, `course_code`, `title`, `description`, `difficulty_level`, `duration_hours`, `pass_percentage`, `is_published`, `thumbnail_url`, `syllabus_text`) VALUES
(1, 1, 1, 'CS101', 'Programming Fundamentals & Problem Solving', 'Comprehensive introduction to structured programming in C/C++, variables, control flow, functions, arrays, pointers, and memory layout.', 'BEGINNER', 40, 60.0, TRUE, 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500', 'Unit 1: Primitive data types and control structures\nUnit 2: Functions, scoping, recursion\nUnit 3: Arrays, strings, and pointers\nUnit 4: Dynamic memory allocation and structures'),

(2, 1, 1, 'CS201', 'Data Structures & Algorithms', 'Study of linear and non-linear data structures: stacks, queues, linked lists, binary search trees, AVL trees, heaps, graph algorithms, and asymptotic complexity.', 'INTERMEDIATE', 60, 60.0, TRUE, 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=500', 'Unit 1: Stacks, Queues, and Linked Lists\nUnit 2: Trees and Balanced Binary Search Trees\nUnit 3: Priority Queues, Heaps, and Hashing\nUnit 4: Graph algorithms: BFS, DFS, Dijkstra, MST'),

(3, 2, 2, 'CS202', 'Database Management Systems', 'Core principles of relational database design, E-R modeling, relational algebra, SQL DDL/DML, normalization up to BCNF, transactions, and indexing.', 'INTERMEDIATE', 50, 60.0, TRUE, 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=500', 'Unit 1: Relational Model and Formal Query Languages\nUnit 2: SQL and Complex Queries\nUnit 3: Schema Normalization (1NF, 2NF, 3NF, BCNF)\nUnit 4: ACID Transactions and Concurrency Control'),

(4, 2, 2, 'CS301', 'Advanced Database Architecture & Distributed Systems', 'In-depth exploration of database internals: B+ Tree indexes, write-ahead logging (WAL), distributed consensus (Raft/Paxos), sharding, and replication.', 'ADVANCED', 45, 65.0, TRUE, 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=500', 'Unit 1: Storage Engines and Buffer Pool Management\nUnit 2: Query Optimization and Execution Pipelines\nUnit 3: Distributed Transactions and 2-Phase Commit\nUnit 4: Distributed Consensus and Sharding Strategies'),

(5, 1, 3, 'AI101', 'Foundations of Artificial Intelligence & Machine Learning', 'Introduction to AI problem solving: state-space search, heuristic search (A*), constraint satisfaction, supervised learning, and gradient descent.', 'ADVANCED', 55, 60.0, TRUE, 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=500', 'Unit 1: Uninformed and Heuristic Search Algorithms\nUnit 2: Adversarial Search and Game Theory\nUnit 3: Supervised Learning and Linear Regression\nUnit 4: Neural Networks and Deep Learning Fundamentals'),

(6, 2, 4, 'WEB101', 'Full-Stack Web Development with React & Node', 'Modern web engineering: semantic HTML, responsive styling with Tailwind CSS, asynchronous JavaScript, React hooks, Express RESTful APIs, and MySQL integration.', 'BEGINNER', 45, 60.0, TRUE, 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=500', 'Unit 1: Responsive Web Foundations & Modern CSS\nUnit 2: React Component Model & State Hooks\nUnit 3: Express Backend Routing and Middleware\nUnit 4: RESTful API Integration and Authentication');

-- ----------------------------------------------------------------------------
-- 5. Course Prerequisites
-- Models real-world dependency chain:
-- CS101 -> CS201 -> CS202 -> CS301
-- CS201 -> AI101
-- ----------------------------------------------------------------------------
INSERT INTO `course_prerequisites` (`course_id`, `prerequisite_course_id`, `min_score_percentage`) VALUES
-- CS201 requires CS101 (min score 60%)
(2, 1, 60.0),

-- CS202 requires CS201 (min score 60%)
(3, 2, 60.0),

-- CS301 requires CS202 (min score 65%)
(4, 3, 65.0),

-- AI101 requires CS201 (min score 60%)
(5, 2, 60.0);

-- ----------------------------------------------------------------------------
-- 6. Course Modules & Lessons for CS101 & CS202
-- ----------------------------------------------------------------------------
INSERT INTO `course_modules` (`module_id`, `course_id`, `title`, `description`, `order_index`) VALUES
(1, 1, 'Module 1: Getting Started with C/C++', 'Development environment, syntax, variables, operators, and basic I/O operations.', 1),
(2, 1, 'Module 2: Pointers and Memory Architecture', 'Deep dive into stack vs heap memory, pointer arithmetic, and reference semantics.', 2),
(3, 3, 'Module 1: Relational Data Model & E-R Design', 'Conceptual modeling, entity relationships, cardinalities, and mapping to relational schema.', 1),
(4, 3, 'Module 2: Normalization & Query Tuning', 'Functional dependencies, 1NF to BCNF decomposition, and SQL indexing.', 2);

INSERT INTO `lessons` (`lesson_id`, `module_id`, `title`, `content_type`, `content_body`, `duration_minutes`, `order_index`) VALUES
(1, 1, 'Introduction to Variables & Primitive Types', 'TEXT', 'Variables represent named memory locations. In statically typed languages like C and C++, every variable must be declared with an explicit data type before it can be used. Key primitive types include int, float, double, and char.\n\nMemory is allocated on the stack automatically when entering local block scopes.', 15, 1),
(2, 1, 'Conditional Flow & Loops', 'TEXT', 'Control structures dictate the execution order of statements based on boolean evaluations. The if-else construct provides branching logic, while while, do-while, and for loops enable iteration over sequences and repetitive algorithmic routines.', 20, 2),
(3, 2, 'Pointers Fundamentals & The Address-Of Operator', 'TEXT', 'A pointer is a variable that stores the memory address of another variable. The address-of operator (&) extracts the memory location, while the dereference operator (*) accesses the value stored at the referenced address.', 25, 1),
(4, 3, 'Understanding Relational Schemas & Keys', 'TEXT', 'A relational database represents data as two-dimensional tables called relations. Each row constitutes a tuple, and each column corresponds to an attribute. Primary keys uniquely identify tuples, while Foreign keys establish referential integrity between tables.', 20, 1),
(5, 4, 'Functional Dependencies & Normal Forms', 'TEXT', 'Normalization systematically reduces data redundancy and prevents insertion, update, and deletion anomalies. Third Normal Form (3NF) requires every non-key attribute to be directly dependent on the candidate key and nothing but the candidate key.', 30, 1);

INSERT INTO `course_resources` (`resource_id`, `course_id`, `title`, `resource_type`, `content_or_url`) VALUES
(1, 1, 'CS101 Cheat Sheet: Pointer Arithmetic & Syntax', 'NOTES', 'Comprehensive reference guide covering pointer declarations, arrays, function pointers, and common memory pitfalls like dangling references.'),
(2, 1, 'CS101 Important Exam Questions Bank', 'QUESTION_BANK', 'List of 25 frequently asked university theory questions regarding dynamic memory allocation (malloc vs new), call-by-value vs call-by-reference.'),
(3, 3, 'DBMS 3NF Decomposition Algorithm Notes', 'NOTES', 'Step-by-step mathematical proof and algorithmic steps to achieve lossless join and dependency-preserving 3NF schema decomposition.');

-- ----------------------------------------------------------------------------
-- 7. Assessments, Questions & Options
-- ----------------------------------------------------------------------------
-- CS101 Final Assessment
INSERT INTO `assessments` (`assessment_id`, `course_id`, `module_id`, `title`, `type`, `duration_minutes`, `total_marks`, `pass_marks`) VALUES
(1, 1, NULL, 'CS101 Comprehensive Final Assessment', 'FINAL_EXAM', 30, 30, 18),
(2, 1, 1, 'Module 1 Topic Test: Control Flow & Types', 'TOPIC_TEST', 15, 20, 12),
(3, 3, NULL, 'CS202 Comprehensive Final Assessment', 'FINAL_EXAM', 45, 40, 24);

-- Questions for Assessment 1 (CS101 Final Exam)
INSERT INTO `questions` (`question_id`, `assessment_id`, `question_text`, `marks`, `explanation`) VALUES
(1, 1, 'What is the size of a standard integer pointer on a 64-bit architecture?', 10, 'On 64-bit operating systems, all memory addresses and pointers require 8 bytes (64 bits), regardless of the data type they point to.'),
(2, 1, 'Which operator is used to access the value at the memory address held by a pointer?', 10, 'The asterisk (*) operator is used for dereferencing a pointer to read or write the value at that target memory address.'),
(3, 1, 'Where is memory allocated when using the `malloc()` function in C?', 10, 'The malloc() function dynamically allocates raw memory from the heap segment, which persists until explicitly deallocated using free().');

INSERT INTO `question_options` (`option_id`, `question_id`, `option_text`, `is_correct`) VALUES
(1, 1, '2 bytes', FALSE),
(2, 1, '4 bytes', FALSE),
(3, 1, '8 bytes', TRUE),
(4, 1, '16 bytes', FALSE),

(5, 2, 'The Address-of operator (&)', FALSE),
(6, 2, 'The Dereference operator (*)', TRUE),
(7, 2, 'The Arrow operator (->)', FALSE),
(8, 2, 'The Scope resolution operator (::)', FALSE),

(9, 3, 'Stack Segment', FALSE),
(10, 3, 'Heap Segment', TRUE),
(11, 3, 'Data Segment', FALSE),
(12, 3, 'Code Segment', FALSE);

-- Questions for Assessment 3 (CS202 DBMS Final Exam)
INSERT INTO `questions` (`question_id`, `assessment_id`, `question_text`, `marks`, `explanation`) VALUES
(4, 3, 'Which normal form ensures that no non-prime attribute is transitively dependent on any candidate key?', 20, 'Third Normal Form (3NF) eliminates transitive dependencies on candidate keys.'),
(5, 3, 'Which ACID property guarantees that either all database operations of a transaction succeed, or none do?', 20, 'Atomicity ensures all-or-nothing execution.');

INSERT INTO `question_options` (`option_id`, `question_id`, `option_text`, `is_correct`) VALUES
(13, 4, '1NF', FALSE),
(14, 4, '2NF', FALSE),
(15, 4, '3NF', TRUE),
(16, 4, 'BCNF', FALSE),

(17, 5, 'Atomicity', TRUE),
(18, 5, 'Consistency', FALSE),
(19, 5, 'Isolation', FALSE),
(20, 5, 'Durability', FALSE);

-- ----------------------------------------------------------------------------
-- 8. Existing Enrollments, Attempts & Certificates
-- John Doe (user_id = 3): Has passed CS101 with 100%, certificate issued -> Can enroll in CS201!
-- Jane Smith (user_id = 4): Attempted CS101 but failed with 33% -> Blocked from CS201!
-- ----------------------------------------------------------------------------
INSERT INTO `enrollments` (`enrollment_id`, `student_id`, `course_id`, `enrollment_date`, `status`, `progress_percentage`, `completed_at`) VALUES
-- John Doe
(1, 3, 1, '2026-08-01 10:00:00', 'COMPLETED', 100.0, '2026-08-15 11:30:00'),
(2, 3, 6, '2026-08-02 12:00:00', 'IN_PROGRESS', 50.0, NULL),

-- Jane Smith
(3, 4, 1, '2026-08-10 14:00:00', 'IN_PROGRESS', 40.0, NULL),

-- Alex Kumar
(4, 5, 1, '2026-08-20 09:30:00', 'ENROLLED', 0.0, NULL);

-- Assessment Attempts
INSERT INTO `assessment_attempts` (`attempt_id`, `student_id`, `assessment_id`, `attempt_date`, `score_obtained`, `total_marks`, `percentage`, `is_passed`) VALUES
-- John Doe passed CS101 final assessment
(1, 3, 1, '2026-08-15 11:30:00', 30, 30, 100.00, TRUE),

-- Jane Smith failed CS101 final assessment (scored only 10/30 = 33.33% < 60% pass mark)
(2, 4, 1, '2026-08-16 16:00:00', 10, 30, 33.33, FALSE);

-- Certificate for John Doe
REPLACE INTO `certificates` (`certificate_id`, `certificate_code`, `student_id`, `course_id`, `issue_date`, `score_percentage`, `grade`) VALUES
(1, 'CERT-CS101-3-20260815', 3, 1, '2026-08-15 11:30:00', 100.00, 'A+');



-- Lesson Progress for John Doe
INSERT INTO `lesson_progress` (`student_id`, `lesson_id`, `is_completed`) VALUES
(3, 1, TRUE),
(3, 2, TRUE),
(3, 3, TRUE);

-- ----------------------------------------------------------------------------
-- 9. Sessions & Attendance
-- ----------------------------------------------------------------------------
INSERT INTO `course_sessions` (`session_id`, `course_id`, `educator_id`, `session_title`, `session_date`, `start_time`, `end_time`, `room_or_link`) VALUES
(1, 1, 1, 'Lecture 01: Welcome & Course Overview', '2026-08-05', '09:00:00', '10:00:00', 'Hall A-101'),
(2, 1, 1, 'Lecture 02: Pointers and Memory Debugging', '2026-08-07', '09:00:00', '10:00:00', 'Hall A-101'),
(3, 6, 2, 'Hands-on Lab 01: Setup Vite & Tailwind', '2026-08-08', '14:00:00', '16:00:00', 'CS Lab 202');

INSERT INTO `attendance_records` (`session_id`, `student_id`, `status`, `recorded_at`) VALUES
(1, 3, 'PRESENT', '2026-08-05 09:05:00'),
(1, 4, 'PRESENT', '2026-08-05 09:04:00'),
(1, 5, 'ABSENT',  '2026-08-05 09:10:00'),
(2, 3, 'PRESENT', '2026-08-07 09:03:00'),
(2, 4, 'LATE',    '2026-08-07 09:20:00');

-- ----------------------------------------------------------------------------
-- 10. College Academic Tracker Data (John Doe's College Subjects)
-- ----------------------------------------------------------------------------
INSERT INTO `student_college_courses` (`college_course_id`, `student_id`, `subject_code`, `subject_name`, `semester`, `academic_year`, `credits`, `target_attendance`) VALUES
(1, 3, 'CS-301', 'Computer Networks & Protocols', 5, '2026-2027', 4, 75.0),
(2, 3, 'CS-302', 'Theory of Computation & Automata', 5, '2026-2027', 4, 75.0),
(3, 3, 'CS-303', 'Software Engineering & Agile Methodologies', 5, '2026-2027', 3, 80.0);

-- College Syllabus Topics
INSERT INTO `college_syllabus_topics` (`college_course_id`, `unit_number`, `topic_name`, `is_completed`, `completed_date`) VALUES
(1, 'Unit 1', 'OSI Reference Model vs TCP/IP Protocol Architecture', TRUE, '2026-08-10'),
(1, 'Unit 1', 'Physical Layer transmission media, framing & error detection', TRUE, '2026-08-12'),
(1, 'Unit 2', 'Data Link Layer: Sliding Window protocols & HDLC', TRUE, '2026-08-18'),
(1, 'Unit 3', 'Network Layer: IPv4/IPv6 addressing, Subnetting & CIDR', FALSE, NULL),
(1, 'Unit 4', 'Routing Algorithms: Distance Vector vs Link State (OSPF)', FALSE, NULL),

(2, 'Unit 1', 'Deterministic & Non-Deterministic Finite Automata (DFA/NFA)', TRUE, '2026-08-15'),
(2, 'Unit 2', 'Regular Expressions and Pumping Lemma for Regular Languages', TRUE, '2026-08-22'),
(2, 'Unit 3', 'Context-Free Grammars and Pushdown Automata (PDA)', FALSE, NULL);

-- College Assessments & Marks
INSERT INTO `college_assessments` (`college_course_id`, `title`, `assessment_type`, `max_marks`, `obtained_marks`, `exam_date`) VALUES
(1, 'Mid-Term Exam 1', 'INTERNAL_EXAM', 30.0, 27.5, '2026-09-05'),
(1, 'Assignment 1: Socket Programming in C', 'ASSIGNMENT', 10.0, 9.5, '2026-09-12'),
(1, 'AAT (Alternative Assessment Task) on Wireshark', 'AAT', 10.0, 9.0, '2026-09-20'),

(2, 'Mid-Term Exam 1: Automata Construction', 'INTERNAL_EXAM', 30.0, 24.0, '2026-09-08'),
(2, 'Assignment 1: NFA to DFA Conversion proofs', 'ASSIGNMENT', 10.0, 8.5, '2026-09-15');

-- College Attendance
INSERT INTO `college_attendance` (`college_course_id`, `total_classes`, `attended_classes`) VALUES
(1, 32, 30), -- 93.75% attendance
(2, 28, 25), -- 89.29% attendance
(3, 24, 22); -- 91.67% attendance

-- ----------------------------------------------------------------------------
-- 11. Calendar & Study Planner Events
-- ----------------------------------------------------------------------------
INSERT INTO `calendar_events` (`student_id`, `title`, `event_type`, `event_date`, `start_time`, `end_time`, `description`, `is_completed`) VALUES
(3, 'CS-301 Mid-Term 2 Examination', 'COLLEGE_EXAM', '2026-11-28', '10:00:00', '12:00:00', 'Covers Unit 2 and Unit 3: Subnetting, Routing protocols', FALSE),
(3, 'CS201 Data Structures Registration Deadline', 'COURSE_EXAM', '2026-11-30', '23:59:00', NULL, 'Last date to complete enrollment for Fall semester', FALSE),
(3, 'Distributed Systems Project Submission', 'ASSIGNMENT', '2026-12-05', '17:00:00', NULL, 'Submit team code repository and architecture report', FALSE),
(3, 'DBMS Query Optimization Review', 'PERSONAL', '2026-12-02', '18:00:00', '20:00:00', 'Study B+ tree indexing and join algorithms', FALSE);

-- ----------------------------------------------------------------------------
-- 12. Student Activity Logs (For Study Streaks & Activity Graph)
-- ----------------------------------------------------------------------------
INSERT INTO `student_activity` (`student_id`, `activity_type`, `description`, `created_at`) VALUES
(3, 'LOGIN', 'Logged in to student portal', DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3, 'LESSON_VIEW', 'Completed lesson: Understanding Relational Schemas', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(3, 'TEST_ATTEMPT', 'Completed CS101 Final Exam with 100% score', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(3, 'COLLEGE_UPDATE', 'Updated college subject CS-301 attendance', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 'LOGIN', 'Logged in to student portal', NOW());
