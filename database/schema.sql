-- ============================================================================
-- UNIVERSITY COURSE ENROLLMENT & PREREQUISITE ENGINE
-- Complete Relational Database Schema (MySQL 8.0)
-- 3NF Compliant • Stored Procedures • Triggers • Views • ACID Constraints
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `university_enrollment_db`
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE `university_enrollment_db`;

-- Temporarily disable foreign key checks for clean tear-down
SET FOREIGN_KEY_CHECKS = 0;
DROP TRIGGER IF EXISTS `trg_before_insert_course_prerequisites`;
DROP TRIGGER IF EXISTS `trg_before_update_course_prerequisites`;

DROP TRIGGER IF EXISTS `trg_after_assessment_attempt`;
DROP PROCEDURE IF EXISTS `sp_enroll_student_in_course`;
DROP VIEW IF EXISTS `vw_course_performance_summary`;
DROP VIEW IF EXISTS `vw_student_analytics`;

DROP TABLE IF EXISTS `college_attendance`;
DROP TABLE IF EXISTS `college_assessments`;
DROP TABLE IF EXISTS `college_syllabus_topics`;
DROP TABLE IF EXISTS `student_college_courses`;
DROP TABLE IF EXISTS `calendar_events`;
DROP TABLE IF EXISTS `student_activity`;
DROP TABLE IF EXISTS `certificates`;
DROP TABLE IF EXISTS `attendance_records`;
DROP TABLE IF EXISTS `course_sessions`;
DROP TABLE IF EXISTS `lesson_progress`;
DROP TABLE IF EXISTS `attempt_answers`;
DROP TABLE IF EXISTS `assessment_attempts`;
DROP TABLE IF EXISTS `question_options`;
DROP TABLE IF EXISTS `questions`;
DROP TABLE IF EXISTS `assessments`;
DROP TABLE IF EXISTS `enrollments`;
DROP TABLE IF EXISTS `course_resources`;
DROP TABLE IF EXISTS `lessons`;
DROP TABLE IF EXISTS `course_modules`;
DROP TABLE IF EXISTS `course_prerequisites`;
DROP TABLE IF EXISTS `courses`;
DROP TABLE IF EXISTS `student_interests`;
DROP TABLE IF EXISTS `domains`;
DROP TABLE IF EXISTS `educator_profiles`;
DROP TABLE IF EXISTS `student_profiles`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. Master Authentication & Role Management
-- ----------------------------------------------------------------------------
CREATE TABLE `users` (
    `user_id` INT AUTO_INCREMENT PRIMARY KEY,
    `email` VARCHAR(120) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` ENUM('STUDENT', 'EDUCATOR') NOT NULL,
    `full_name` VARCHAR(120) NOT NULL,
    `avatar_url` VARCHAR(255) NULL,
    `phone` VARCHAR(20) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_users_role` (`role`),
    INDEX `idx_users_email` (`email`)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. Role Profiles
-- ----------------------------------------------------------------------------
CREATE TABLE `student_profiles` (
    `student_id` INT PRIMARY KEY,
    `roll_number` VARCHAR(50) NOT NULL UNIQUE,
    `college` VARCHAR(150) NOT NULL,
    `department` VARCHAR(100) NOT NULL,
    `year` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    `semester` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    `cgpa` DECIMAL(3, 2) DEFAULT 0.00,
    `bio` TEXT NULL,
    CONSTRAINT `fk_student_profile_user`
        FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `educator_profiles` (
    `educator_id` INT PRIMARY KEY,
    `employee_id` VARCHAR(50) NOT NULL UNIQUE,
    `college` VARCHAR(150) NOT NULL,
    `department` VARCHAR(100) NOT NULL,
    `designation` VARCHAR(100) NOT NULL DEFAULT 'Professor',
    `qualification` VARCHAR(100) NULL,
    `bio` TEXT NULL,
    CONSTRAINT `fk_educator_profile_user`
        FOREIGN KEY (`educator_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. Academic Domains & Student Interests
-- ----------------------------------------------------------------------------
CREATE TABLE `domains` (
    `domain_id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL UNIQUE,
    `code` VARCHAR(20) NOT NULL UNIQUE,
    `description` VARCHAR(255) NULL,
    `icon` VARCHAR(50) DEFAULT 'BookOpen'
) ENGINE=InnoDB;

CREATE TABLE `student_interests` (
    `student_id` INT NOT NULL,
    `domain_id` INT NOT NULL,
    PRIMARY KEY (`student_id`, `domain_id`),
    CONSTRAINT `fk_student_interest_student`
        FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_student_interest_domain`
        FOREIGN KEY (`domain_id`) REFERENCES `domains` (`domain_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. Courses & Curriculum Architecture
-- ----------------------------------------------------------------------------
CREATE TABLE `courses` (
    `course_id` INT AUTO_INCREMENT PRIMARY KEY,
    `educator_id` INT NOT NULL,
    `domain_id` INT NOT NULL,
    `course_code` VARCHAR(20) NOT NULL UNIQUE,
    `title` VARCHAR(150) NOT NULL,
    `description` TEXT NOT NULL,
    `difficulty_level` ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED') NOT NULL DEFAULT 'BEGINNER',
    `duration_hours` SMALLINT UNSIGNED NOT NULL DEFAULT 40,
    `pass_percentage` DECIMAL(4, 1) NOT NULL DEFAULT 60.0,
    `is_published` BOOLEAN NOT NULL DEFAULT TRUE,
    `thumbnail_url` VARCHAR(255) NULL,
    `syllabus_text` TEXT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_courses_educator`
        FOREIGN KEY (`educator_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_courses_domain`
        FOREIGN KEY (`domain_id`) REFERENCES `domains` (`domain_id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_courses_domain` (`domain_id`),
    INDEX `idx_courses_published` (`is_published`),
    INDEX `idx_courses_difficulty` (`difficulty_level`)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. Prerequisite Engine (Self-referencing relationship with min score rule)
-- ----------------------------------------------------------------------------
CREATE TABLE `course_prerequisites` (
    `course_id` INT NOT NULL,
    `prerequisite_course_id` INT NOT NULL,
    `min_score_percentage` DECIMAL(4, 1) NOT NULL DEFAULT 60.0,
    PRIMARY KEY (`course_id`, `prerequisite_course_id`),
    CONSTRAINT `fk_prereq_course`
        FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_prereq_target`
        FOREIGN KEY (`prerequisite_course_id`) REFERENCES `courses` (`course_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

DELIMITER $$

CREATE TRIGGER `trg_before_insert_course_prerequisites`
BEFORE INSERT ON `course_prerequisites`
FOR EACH ROW
BEGIN
    IF NEW.`course_id` = NEW.`prerequisite_course_id` THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'A course cannot be a prerequisite of itself.';
    END IF;
END$$

CREATE TRIGGER `trg_before_update_course_prerequisites`
BEFORE UPDATE ON `course_prerequisites`
FOR EACH ROW
BEGIN
    IF NEW.`course_id` = NEW.`prerequisite_course_id` THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'A course cannot be a prerequisite of itself.';
    END IF;
END$$

DELIMITER ;


-- ----------------------------------------------------------------------------
-- 6. Course Modules, Lessons & Learning Resources
-- ----------------------------------------------------------------------------
CREATE TABLE `course_modules` (
    `module_id` INT AUTO_INCREMENT PRIMARY KEY,
    `course_id` INT NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `description` TEXT NULL,
    `order_index` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    CONSTRAINT `fk_modules_course`
        FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX `idx_modules_course_order` (`course_id`, `order_index`)
) ENGINE=InnoDB;

CREATE TABLE `lessons` (
    `lesson_id` INT AUTO_INCREMENT PRIMARY KEY,
    `module_id` INT NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `content_type` ENUM('TEXT', 'VIDEO', 'SLIDES', 'CODE') NOT NULL DEFAULT 'TEXT',
    `content_body` MEDIUMTEXT NOT NULL,
    `duration_minutes` SMALLINT UNSIGNED NOT NULL DEFAULT 15,
    `order_index` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    CONSTRAINT `fk_lessons_module`
        FOREIGN KEY (`module_id`) REFERENCES `course_modules` (`module_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX `idx_lessons_module_order` (`module_id`, `order_index`)
) ENGINE=InnoDB;

CREATE TABLE `course_resources` (
    `resource_id` INT AUTO_INCREMENT PRIMARY KEY,
    `course_id` INT NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `resource_type` ENUM('NOTES', 'QUESTION_BANK', 'REFERENCE_LINK', 'CODE_REPO') NOT NULL,
    `content_or_url` TEXT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_resources_course`
        FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. Enrollments & Lesson Progress Tracking
-- ----------------------------------------------------------------------------
CREATE TABLE `enrollments` (
    `enrollment_id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_id` INT NOT NULL,
    `course_id` INT NOT NULL,
    `enrollment_date` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `status` ENUM('ENROLLED', 'IN_PROGRESS', 'COMPLETED', 'DROPPED') NOT NULL DEFAULT 'ENROLLED',
    `progress_percentage` DECIMAL(4, 1) NOT NULL DEFAULT 0.0,
    `completed_at` DATETIME NULL,
    CONSTRAINT `uk_student_course_enrollment` UNIQUE (`student_id`, `course_id`),
    CONSTRAINT `fk_enrollments_student`
        FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_enrollments_course`
        FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX `idx_enrollments_status` (`status`)
) ENGINE=InnoDB;

CREATE TABLE `lesson_progress` (
    `student_id` INT NOT NULL,
    `lesson_id` INT NOT NULL,
    `is_completed` BOOLEAN NOT NULL DEFAULT TRUE,
    `completed_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`student_id`, `lesson_id`),
    CONSTRAINT `fk_progress_student`
        FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_progress_lesson`
        FOREIGN KEY (`lesson_id`) REFERENCES `lessons` (`lesson_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. Assessments & MCQ Engine
-- ----------------------------------------------------------------------------
CREATE TABLE `assessments` (
    `assessment_id` INT AUTO_INCREMENT PRIMARY KEY,
    `course_id` INT NOT NULL,
    `module_id` INT NULL,
    `title` VARCHAR(150) NOT NULL,
    `type` ENUM('TOPIC_TEST', 'DAILY_PRACTICE', 'FINAL_EXAM') NOT NULL DEFAULT 'TOPIC_TEST',
    `duration_minutes` SMALLINT UNSIGNED NOT NULL DEFAULT 30,
    `total_marks` SMALLINT UNSIGNED NOT NULL DEFAULT 100,
    `pass_marks` SMALLINT UNSIGNED NOT NULL DEFAULT 60,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_assessments_course`
        FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_assessments_module`
        FOREIGN KEY (`module_id`) REFERENCES `course_modules` (`module_id`)
        ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX `idx_assessments_course_type` (`course_id`, `type`)
) ENGINE=InnoDB;

CREATE TABLE `questions` (
    `question_id` INT AUTO_INCREMENT PRIMARY KEY,
    `assessment_id` INT NOT NULL,
    `question_text` TEXT NOT NULL,
    `marks` TINYINT UNSIGNED NOT NULL DEFAULT 10,
    `explanation` TEXT NULL,
    CONSTRAINT `fk_questions_assessment`
        FOREIGN KEY (`assessment_id`) REFERENCES `assessments` (`assessment_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `question_options` (
    `option_id` INT AUTO_INCREMENT PRIMARY KEY,
    `question_id` INT NOT NULL,
    `option_text` VARCHAR(255) NOT NULL,
    `is_correct` BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT `fk_options_question`
        FOREIGN KEY (`question_id`) REFERENCES `questions` (`question_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `assessment_attempts` (
    `attempt_id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_id` INT NOT NULL,
    `assessment_id` INT NOT NULL,
    `attempt_date` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `score_obtained` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `total_marks` SMALLINT UNSIGNED NOT NULL DEFAULT 100,
    `percentage` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    `is_passed` BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT `fk_attempts_student`
        FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_attempts_assessment`
        FOREIGN KEY (`assessment_id`) REFERENCES `assessments` (`assessment_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX `idx_attempts_student_assessment` (`student_id`, `assessment_id`)
) ENGINE=InnoDB;

CREATE TABLE `attempt_answers` (
    `attempt_id` INT NOT NULL,
    `question_id` INT NOT NULL,
    `selected_option_id` INT NULL,
    `is_correct` BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (`attempt_id`, `question_id`),
    CONSTRAINT `fk_answers_attempt`
        FOREIGN KEY (`attempt_id`) REFERENCES `assessment_attempts` (`attempt_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_answers_question`
        FOREIGN KEY (`question_id`) REFERENCES `questions` (`question_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_answers_option`
        FOREIGN KEY (`selected_option_id`) REFERENCES `question_options` (`option_id`)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 9. Sessions & Attendance Management
-- ----------------------------------------------------------------------------
CREATE TABLE `course_sessions` (
    `session_id` INT AUTO_INCREMENT PRIMARY KEY,
    `course_id` INT NOT NULL,
    `educator_id` INT NOT NULL,
    `session_title` VARCHAR(150) NOT NULL,
    `session_date` DATE NOT NULL,
    `start_time` TIME NOT NULL,
    `end_time` TIME NOT NULL,
    `room_or_link` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_sessions_course`
        FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_sessions_educator`
        FOREIGN KEY (`educator_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX `idx_sessions_course_date` (`course_id`, `session_date`)
) ENGINE=InnoDB;

CREATE TABLE `attendance_records` (
    `attendance_id` INT AUTO_INCREMENT PRIMARY KEY,
    `session_id` INT NOT NULL,
    `student_id` INT NOT NULL,
    `status` ENUM('PRESENT', 'ABSENT', 'LATE') NOT NULL DEFAULT 'PRESENT',
    `recorded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `uk_session_student_attendance` UNIQUE (`session_id`, `student_id`),
    CONSTRAINT `fk_attendance_session`
        FOREIGN KEY (`session_id`) REFERENCES `course_sessions` (`session_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_attendance_student`
        FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 10. Certificates (Issued on Passing Final Assessment)
-- ----------------------------------------------------------------------------
CREATE TABLE `certificates` (
    `certificate_id` INT AUTO_INCREMENT PRIMARY KEY,
    `certificate_code` VARCHAR(60) NOT NULL UNIQUE,
    `student_id` INT NOT NULL,
    `course_id` INT NOT NULL,
    `issue_date` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `score_percentage` DECIMAL(5, 2) NOT NULL,
    `grade` VARCHAR(5) NOT NULL DEFAULT 'A',
    CONSTRAINT `uk_student_course_certificate` UNIQUE (`student_id`, `course_id`),
    CONSTRAINT `fk_cert_student`
        FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_cert_course`
        FOREIGN KEY (`course_id`) REFERENCES `courses` (`course_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 11. Student Activity Log & Streak Tracker
-- ----------------------------------------------------------------------------
CREATE TABLE `student_activity` (
    `activity_id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_id` INT NOT NULL,
    `activity_type` ENUM('LOGIN', 'LESSON_VIEW', 'TEST_ATTEMPT', 'COLLEGE_UPDATE', 'COURSE_ENROLL') NOT NULL,
    `description` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_activity_student`
        FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX `idx_activity_student_date` (`student_id`, `created_at`)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 12. Calendar & Study Planner Events
-- ----------------------------------------------------------------------------
CREATE TABLE `calendar_events` (
    `event_id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_id` INT NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `event_type` ENUM('COURSE_EXAM', 'COLLEGE_EXAM', 'ASSIGNMENT', 'PERSONAL', 'SESSION') NOT NULL DEFAULT 'PERSONAL',
    `event_date` DATE NOT NULL,
    `start_time` TIME NULL,
    `end_time` TIME NULL,
    `description` TEXT NULL,
    `is_completed` BOOLEAN NOT NULL DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_events_student`
        FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX `idx_events_student_date` (`student_id`, `event_date`)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 13. College Academic Tracker (Independent from Platform Courses)
-- ----------------------------------------------------------------------------
CREATE TABLE `student_college_courses` (
    `college_course_id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_id` INT NOT NULL,
    `subject_code` VARCHAR(20) NOT NULL,
    `subject_name` VARCHAR(120) NOT NULL,
    `semester` TINYINT UNSIGNED NOT NULL,
    `academic_year` VARCHAR(20) NOT NULL,
    `credits` TINYINT UNSIGNED NOT NULL DEFAULT 3,
    `target_attendance` DECIMAL(4, 1) NOT NULL DEFAULT 75.0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `uk_student_college_subject` UNIQUE (`student_id`, `subject_code`, `semester`),
    CONSTRAINT `fk_college_course_student`
        FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `college_syllabus_topics` (
    `topic_id` INT AUTO_INCREMENT PRIMARY KEY,
    `college_course_id` INT NOT NULL,
    `unit_number` VARCHAR(10) NOT NULL DEFAULT 'Unit 1',
    `topic_name` VARCHAR(200) NOT NULL,
    `is_completed` BOOLEAN NOT NULL DEFAULT FALSE,
    `completed_date` DATE NULL,
    CONSTRAINT `fk_topics_college_course`
        FOREIGN KEY (`college_course_id`) REFERENCES `student_college_courses` (`college_course_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `college_assessments` (
    `college_assessment_id` INT AUTO_INCREMENT PRIMARY KEY,
    `college_course_id` INT NOT NULL,
    `title` VARCHAR(100) NOT NULL, -- e.g. Mid-Term 1, AAT 1, Lab Exam, End Sem
    `assessment_type` ENUM('INTERNAL_EXAM', 'ASSIGNMENT', 'AAT', 'PROJECT', 'END_SEM') NOT NULL,
    `max_marks` DECIMAL(5, 2) NOT NULL,
    `obtained_marks` DECIMAL(5, 2) NOT NULL,
    `exam_date` DATE NULL,
    CONSTRAINT `chk_marks_valid` CHECK (`obtained_marks` <= `max_marks`),
    CONSTRAINT `fk_assessments_college_course`
        FOREIGN KEY (`college_course_id`) REFERENCES `student_college_courses` (`college_course_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `college_attendance` (
    `record_id` INT AUTO_INCREMENT PRIMARY KEY,
    `college_course_id` INT NOT NULL UNIQUE,
    `total_classes` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `attended_classes` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `last_updated` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `chk_attended_within_total` CHECK (`attended_classes` <= `total_classes`),
    CONSTRAINT `fk_attendance_college_course`
        FOREIGN KEY (`college_course_id`) REFERENCES `student_college_courses` (`college_course_id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================================
-- 14. DBMS Views for Advanced Reporting & Analytics Lab
-- ============================================================================

-- View 1: Course Performance Summary
CREATE OR REPLACE VIEW `vw_course_performance_summary` AS
SELECT 
    c.course_id,
    c.course_code,
    c.title AS course_title,
    c.difficulty_level,
    d.name AS domain_name,
    u.full_name AS educator_name,
    COUNT(DISTINCT e.enrollment_id) AS total_enrolled,
    COUNT(DISTINCT CASE WHEN e.status = 'COMPLETED' THEN e.enrollment_id END) AS total_completed,
    ROUND(
        COUNT(DISTINCT CASE WHEN e.status = 'COMPLETED' THEN e.enrollment_id END) * 100.0 / 
        NULLIF(COUNT(DISTINCT e.enrollment_id), 0), 1
    ) AS completion_rate,
    ROUND(AVG(aa.percentage), 2) AS average_assessment_score,
    COUNT(DISTINCT cert.certificate_id) AS certificates_issued
FROM courses c
JOIN users u ON c.educator_id = u.user_id
JOIN domains d ON c.domain_id = d.domain_id
LEFT JOIN enrollments e ON c.course_id = e.course_id
LEFT JOIN assessments a ON c.course_id = a.course_id
LEFT JOIN assessment_attempts aa ON a.assessment_id = aa.assessment_id
LEFT JOIN certificates cert ON c.course_id = cert.course_id
GROUP BY c.course_id, c.course_code, c.title, c.difficulty_level, d.name, u.full_name;

-- View 2: Student Comprehensive Analytics View
CREATE OR REPLACE VIEW `vw_student_analytics` AS
SELECT 
    u.user_id AS student_id,
    u.full_name AS student_name,
    u.email,
    sp.roll_number,
    sp.college,
    sp.department,
    COUNT(DISTINCT e.enrollment_id) AS platform_courses_enrolled,
    COUNT(DISTINCT CASE WHEN e.status = 'COMPLETED' THEN e.enrollment_id END) AS platform_courses_completed,
    ROUND(AVG(aa.percentage), 2) AS avg_platform_score,
    COUNT(DISTINCT scc.college_course_id) AS college_subjects_tracked,
    ROUND(AVG(ca.obtained_marks * 100.0 / NULLIF(ca.max_marks, 0)), 2) AS avg_college_marks_percentage,
    ROUND(SUM(cat.attended_classes) * 100.0 / NULLIF(SUM(cat.total_classes), 0), 1) AS overall_college_attendance_percentage
FROM users u
JOIN student_profiles sp ON u.user_id = sp.student_id
LEFT JOIN enrollments e ON u.user_id = e.student_id
LEFT JOIN assessment_attempts aa ON u.user_id = aa.student_id
LEFT JOIN student_college_courses scc ON u.user_id = scc.student_id
LEFT JOIN college_assessments ca ON scc.college_course_id = ca.college_course_id
LEFT JOIN college_attendance cat ON scc.college_course_id = cat.college_course_id
WHERE u.role = 'STUDENT'
GROUP BY u.user_id, u.full_name, u.email, sp.roll_number, sp.college, sp.department;

-- ============================================================================
-- 15. Stored Procedure: Safe Prerequisite Verification & Enrollment
-- ============================================================================
DELIMITER $$

CREATE PROCEDURE `sp_enroll_student_in_course`(
    IN p_student_id INT,
    IN p_course_id INT,
    OUT p_status VARCHAR(50),
    OUT p_message VARCHAR(255)
)
proc_block: BEGIN
    DECLARE v_already_enrolled INT DEFAULT 0;
    DECLARE v_pending_prereqs INT DEFAULT 0;
    DECLARE v_course_title VARCHAR(150);

    -- 1. Check if course exists
    SELECT title INTO v_course_title FROM courses WHERE course_id = p_course_id;
    IF v_course_title IS NULL THEN
        SET p_status = 'ERROR';
        SET p_message = 'Course does not exist.';
        LEAVE proc_block;
    END IF;

    -- 2. Prevent duplicate enrollment
    SELECT COUNT(*) INTO v_already_enrolled 
    FROM enrollments 
    WHERE student_id = p_student_id AND course_id = p_course_id;

    IF v_already_enrolled > 0 THEN
        SET p_status = 'REJECTED_DUPLICATE';
        SET p_message = CONCAT('Student is already enrolled in ', v_course_title);
        LEAVE proc_block;
    END IF;

    -- 3. Verify that all required prerequisites have been completed
    -- A prerequisite is completed when student has passed its FINAL_EXAM with >= min_score_percentage
    SELECT COUNT(*) INTO v_pending_prereqs
    FROM course_prerequisites cp
    WHERE cp.course_id = p_course_id
      AND cp.prerequisite_course_id NOT IN (
          SELECT a.course_id
          FROM assessment_attempts aa
          JOIN assessments a ON aa.assessment_id = a.assessment_id
          WHERE aa.student_id = p_student_id
            AND a.type = 'FINAL_EXAM'
            AND aa.is_passed = TRUE
            AND aa.percentage >= cp.min_score_percentage
      );

    IF v_pending_prereqs > 0 THEN
        SET p_status = 'REJECTED_PREREQUISITE';
        SET p_message = CONCAT('Cannot enroll. You have ', v_pending_prereqs, ' incomplete prerequisite course(s).');
        LEAVE proc_block;
    END IF;

    -- 4. Atomically insert enrollment record
    START TRANSACTION;
        INSERT INTO enrollments (student_id, course_id, status, progress_percentage)
        VALUES (p_student_id, p_course_id, 'ENROLLED', 0.0);

        INSERT INTO student_activity (student_id, activity_type, description)
        VALUES (p_student_id, 'COURSE_ENROLL', CONCAT('Enrolled in ', v_course_title));
    COMMIT;

    SET p_status = 'SUCCESS';
    SET p_message = CONCAT('Successfully enrolled in ', v_course_title, '!');
END$$

DELIMITER ;

-- ============================================================================
-- 16. Trigger: Automatic Course Completion & Certificate Generation on Final Exam Pass
-- ============================================================================
DELIMITER $$

CREATE TRIGGER `trg_after_assessment_attempt`
AFTER INSERT ON `assessment_attempts`
FOR EACH ROW
BEGIN
    DECLARE v_assessment_type VARCHAR(20);
    DECLARE v_course_id INT;
    DECLARE v_grade VARCHAR(5);
    DECLARE v_cert_code VARCHAR(60);

    -- Get assessment details
    SELECT `type`, `course_id` INTO v_assessment_type, v_course_id
    FROM `assessments`
    WHERE `assessment_id` = NEW.assessment_id;

    -- If this is a FINAL_EXAM and student PASSED:
    IF v_assessment_type = 'FINAL_EXAM' AND NEW.is_passed = TRUE THEN
        -- 1. Mark enrollment as COMPLETED with 100% progress
        UPDATE `enrollments`
        SET `status` = 'COMPLETED',
            `progress_percentage` = 100.0,
            `completed_at` = NOW()
        WHERE `student_id` = NEW.student_id AND `course_id` = v_course_id;

        -- 2. Determine grade
        IF NEW.percentage >= 90.0 THEN SET v_grade = 'A+';
        ELSEIF NEW.percentage >= 80.0 THEN SET v_grade = 'A';
        ELSEIF NEW.percentage >= 70.0 THEN SET v_grade = 'B';
        ELSEIF NEW.percentage >= 60.0 THEN SET v_grade = 'C';
        ELSE SET v_grade = 'P';
        END IF;

        -- 3. Generate unique verifiable certificate code
        SET v_cert_code = CONCAT('CERT-', v_course_id, '-', NEW.student_id, '-', UNIX_TIMESTAMP(NOW()));

        -- 4. Insert Certificate record (ignoring duplicate)
        INSERT IGNORE INTO `certificates` 
            (`certificate_code`, `student_id`, `course_id`, `issue_date`, `score_percentage`, `grade`)
        VALUES 
            (v_cert_code, NEW.student_id, v_course_id, NOW(), NEW.percentage, v_grade);
    END IF;
END$$

DELIMITER ;
