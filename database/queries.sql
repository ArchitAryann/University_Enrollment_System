-- ============================================================================
-- UNIVERSITY COURSE ENROLLMENT & PREREQUISITE ENGINE
-- DBMS Query & Analytics Lab - Standard Queries & Reports
-- ============================================================================

USE `university_enrollment_db`;

-- ----------------------------------------------------------------------------
-- Report 1: Total Students Enrolled in Each Course
-- Aggregates total registrations and breakdown by enrollment status
-- ----------------------------------------------------------------------------
SELECT 
    c.course_id,
    c.course_code,
    c.title AS course_title,
    d.name AS domain_name,
    u.full_name AS educator_name,
    COUNT(e.enrollment_id) AS total_enrolled,
    COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END) AS completed_count,
    COUNT(CASE WHEN e.status = 'IN_PROGRESS' THEN 1 END) AS in_progress_count,
    COUNT(CASE WHEN e.status = 'ENROLLED' THEN 1 END) AS newly_enrolled_count
FROM courses c
JOIN users u ON c.educator_id = u.user_id
JOIN domains d ON c.domain_id = d.domain_id
LEFT JOIN enrollments e ON c.course_id = e.course_id
GROUP BY c.course_id, c.course_code, c.title, d.name, u.full_name
ORDER BY total_enrolled DESC, c.course_code ASC;

-- ----------------------------------------------------------------------------
-- Report 2: Most Popular Courses (Ranked by Active & Completed Registrations)
-- ----------------------------------------------------------------------------
SELECT 
    c.course_code,
    c.title,
    c.difficulty_level,
    d.name AS domain_name,
    COUNT(e.enrollment_id) AS enrollment_count,
    DENSE_RANK() OVER (ORDER BY COUNT(e.enrollment_id) DESC) AS popularity_rank
FROM courses c
JOIN domains d ON c.domain_id = d.domain_id
LEFT JOIN enrollments e ON c.course_id = e.course_id
GROUP BY c.course_id, c.course_code, c.title, c.difficulty_level, d.name
ORDER BY enrollment_count DESC;

-- ----------------------------------------------------------------------------
-- Report 3: Top-Performing Students Across Assessments
-- Calculates overall average score, total tests taken, and passed tests
-- ----------------------------------------------------------------------------
SELECT 
    u.user_id AS student_id,
    u.full_name AS student_name,
    u.email,
    sp.roll_number,
    sp.department,
    COUNT(aa.attempt_id) AS total_assessments_taken,
    COUNT(CASE WHEN aa.is_passed = TRUE THEN 1 END) AS tests_passed,
    ROUND(AVG(aa.percentage), 2) AS average_score_percentage,
    MAX(aa.percentage) AS peak_score_percentage
FROM users u
JOIN student_profiles sp ON u.user_id = sp.student_id
JOIN assessment_attempts aa ON u.user_id = aa.student_id
WHERE u.role = 'STUDENT'
GROUP BY u.user_id, u.full_name, u.email, sp.roll_number, sp.department
HAVING COUNT(aa.attempt_id) >= 1
ORDER BY average_score_percentage DESC, tests_passed DESC;

-- ----------------------------------------------------------------------------
-- Report 4: Students Scoring Below a Selected Threshold (e.g. < 60%)
-- Identifies at-risk learners needing academic mentoring or remediation
-- Parameter: :minThreshold (e.g., 60.0)
-- ----------------------------------------------------------------------------
SELECT 
    u.full_name AS student_name,
    sp.roll_number,
    c.course_code,
    c.title AS course_title,
    a.title AS assessment_title,
    aa.score_obtained,
    aa.total_marks,
    aa.percentage,
    aa.is_passed,
    aa.attempt_date
FROM assessment_attempts aa
JOIN users u ON aa.student_id = u.user_id
JOIN student_profiles sp ON u.user_id = sp.student_id
JOIN assessments a ON aa.assessment_id = a.assessment_id
JOIN courses c ON a.course_id = c.course_id
WHERE aa.percentage < 60.0
ORDER BY aa.percentage ASC;

-- ----------------------------------------------------------------------------
-- Report 5: Average Marks Per Course Across All Assessment Attempts
-- ----------------------------------------------------------------------------
SELECT 
    c.course_code,
    c.title AS course_title,
    c.difficulty_level,
    COUNT(aa.attempt_id) AS total_submissions,
    ROUND(AVG(aa.percentage), 2) AS average_percentage,
    ROUND(MIN(aa.percentage), 2) AS lowest_percentage,
    ROUND(MAX(aa.percentage), 2) AS highest_percentage,
    ROUND(STDDEV_SAMP(aa.percentage), 2) AS score_std_deviation
FROM courses c
JOIN assessments a ON c.course_id = a.course_id
JOIN assessment_attempts aa ON a.assessment_id = aa.assessment_id
GROUP BY c.course_id, c.course_code, c.title, c.difficulty_level
ORDER BY average_percentage DESC;

-- ----------------------------------------------------------------------------
-- Report 6: Students with Attendance Below Selected Percentage (e.g. < 75%)
-- Combines course session attendance and personal college attendance
-- Parameter: :attendanceThreshold (e.g., 75.0)
-- ----------------------------------------------------------------------------
SELECT 
    u.full_name AS student_name,
    sp.roll_number,
    c.course_code,
    c.title AS course_title,
    COUNT(ar.attendance_id) AS total_sessions_conducted,
    COUNT(CASE WHEN ar.status = 'PRESENT' THEN 1 END) AS sessions_attended,
    ROUND(COUNT(CASE WHEN ar.status = 'PRESENT' THEN 1 END) * 100.0 / NULLIF(COUNT(ar.attendance_id), 0), 1) AS attendance_percentage
FROM enrollments e
JOIN courses c ON e.course_id = c.course_id
JOIN users u ON e.student_id = u.user_id
JOIN student_profiles sp ON u.user_id = sp.student_id
LEFT JOIN course_sessions cs ON c.course_id = cs.course_id
LEFT JOIN attendance_records ar ON cs.session_id = ar.session_id AND ar.student_id = u.user_id
GROUP BY u.user_id, u.full_name, sp.roll_number, c.course_id, c.course_code, c.title
HAVING attendance_percentage < 75.0 OR attendance_percentage IS NULL;

-- ----------------------------------------------------------------------------
-- Report 7: Course Completion Statistics (Pass Rate & Drop-Out Ratio)
-- ----------------------------------------------------------------------------
SELECT 
    c.course_code,
    c.title,
    COUNT(e.enrollment_id) AS total_registered,
    COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END) AS completed_students,
    COUNT(CASE WHEN e.status = 'DROPPED' THEN 1 END) AS dropped_students,
    ROUND(COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END) * 100.0 / NULLIF(COUNT(e.enrollment_id), 0), 1) AS completion_percentage
FROM courses c
LEFT JOIN enrollments e ON c.course_id = e.course_id
GROUP BY c.course_id, c.course_code, c.title;

-- ----------------------------------------------------------------------------
-- Report 8: Students Who Have Not Completed a Course
-- Identifies students enrolled in a course whose status is still pending completion
-- ----------------------------------------------------------------------------
SELECT 
    u.full_name AS student_name,
    u.email,
    sp.roll_number,
    c.course_code,
    c.title AS course_title,
    e.enrollment_date,
    e.progress_percentage,
    e.status
FROM enrollments e
JOIN users u ON e.student_id = u.user_id
JOIN student_profiles sp ON u.user_id = sp.student_id
JOIN courses c ON e.course_id = c.course_id
WHERE e.status <> 'COMPLETED'
ORDER BY e.enrollment_date ASC;

-- ----------------------------------------------------------------------------
-- Report 9: Monthly Enrollment Trends
-- Tracks monthly signup volume for institutional capacity planning
-- ----------------------------------------------------------------------------
SELECT 
    DATE_FORMAT(e.enrollment_date, '%Y-%m') AS enrollment_month,
    COUNT(e.enrollment_id) AS total_enrollments,
    COUNT(DISTINCT e.student_id) AS unique_students_enrolled,
    COUNT(DISTINCT e.course_id) AS unique_courses_chosen
FROM enrollments e
GROUP BY DATE_FORMAT(e.enrollment_date, '%Y-%m')
ORDER BY enrollment_month ASC;

-- ----------------------------------------------------------------------------
-- Report 10: Course-Wise Performance Comparison
-- Benchmark difficulty across beginner, intermediate, and advanced courses
-- ----------------------------------------------------------------------------
SELECT 
    c.difficulty_level,
    COUNT(DISTINCT c.course_id) AS total_courses,
    COUNT(DISTINCT e.enrollment_id) AS total_enrollments,
    ROUND(AVG(aa.percentage), 2) AS overall_avg_score,
    ROUND(COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END) * 100.0 / NULLIF(COUNT(e.enrollment_id), 0), 1) AS avg_completion_rate
FROM courses c
LEFT JOIN enrollments e ON c.course_id = e.course_id
LEFT JOIN assessments a ON c.course_id = a.course_id
LEFT JOIN assessment_attempts aa ON a.assessment_id = aa.assessment_id
GROUP BY c.difficulty_level
ORDER BY FIELD(c.difficulty_level, 'BEGINNER', 'INTERMEDIATE', 'ADVANCED');
