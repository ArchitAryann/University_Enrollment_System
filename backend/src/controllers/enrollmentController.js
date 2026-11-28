const { pool } = require('../config/db');
const { validateCourseEnrollment, enrollStudentInCourse } = require('../services/prerequisiteEngine');

// Check eligibility (Dry-run prerequisite check)
async function checkEligibility(req, res) {
  try {
    const studentId = req.user.id;
    const courseId = parseInt(req.body.course_id, 10);

    if (!courseId) {
      return res.status(400).json({ success: false, message: 'Course ID is required.' });
    }

    const evaluation = await validateCourseEnrollment(studentId, courseId);
    return res.json({ success: true, ...evaluation });
  } catch (error) {
    console.error('Eligibility check error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Enroll student in course
async function enroll(req, res) {
  try {
    const studentId = req.user.id;
    const courseId = parseInt(req.body.course_id, 10);

    if (!courseId) {
      return res.status(400).json({ success: false, message: 'Course ID is required.' });
    }

    const result = await enrollStudentInCourse(studentId, courseId);
    return res.json(result);
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
}

// Get student's enrolled courses with progress
async function getMyEnrolledCourses(req, res) {
  try {
    const studentId = req.user.id;

    const [enrollments] = await pool.execute(
      `SELECT 
          e.enrollment_id,
          e.enrollment_date,
          e.status,
          e.progress_percentage,
          e.completed_at,
          c.course_id,
          c.course_code,
          c.title,
          c.description,
          c.difficulty_level,
          c.duration_hours,
          c.thumbnail_url,
          d.name AS domain_name,
          u.full_name AS educator_name,
          cert.certificate_code,
          cert.grade AS certificate_grade,
          -- Total lessons count
          (SELECT COUNT(l.lesson_id) 
           FROM lessons l 
           JOIN course_modules m ON l.module_id = m.module_id 
           WHERE m.course_id = c.course_id) AS total_lessons,
          -- Completed lessons count
          (SELECT COUNT(lp.lesson_id) 
           FROM lesson_progress lp 
           JOIN lessons l ON lp.lesson_id = l.lesson_id 
           JOIN course_modules m ON l.module_id = m.module_id 
           WHERE lp.student_id = ? AND m.course_id = c.course_id) AS completed_lessons
       FROM enrollments e
       JOIN courses c ON e.course_id = c.course_id
       JOIN domains d ON c.domain_id = d.domain_id
       JOIN users u ON c.educator_id = u.user_id
       LEFT JOIN certificates cert ON e.student_id = cert.student_id AND e.course_id = cert.course_id
       WHERE e.student_id = ?
       ORDER BY e.status ASC, e.enrollment_date DESC`,
      [studentId, studentId]
    );

    return res.json({ success: true, enrollments });
  } catch (error) {
    console.error('Error in getMyEnrolledCourses:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Mark lesson completed and update course progress
async function markLessonComplete(req, res) {
  const connection = await pool.getConnection();

  try {
    const studentId = req.user.id;
    const lessonId = parseInt(req.params.lessonId, 10);

    // Get course id of this lesson
    const [lessonRows] = await connection.execute(
      `SELECT m.course_id, l.title AS lesson_title 
       FROM lessons l 
       JOIN course_modules m ON l.module_id = m.module_id 
       WHERE l.lesson_id = ?`,
      [lessonId]
    );

    if (lessonRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Lesson not found.' });
    }

    const { course_id, lesson_title } = lessonRows[0];

    await connection.beginTransaction();

    // Insert progress record
    await connection.execute(
      `INSERT INTO lesson_progress (student_id, lesson_id, is_completed, completed_at)
       VALUES (?, ?, TRUE, NOW())
       ON DUPLICATE KEY UPDATE is_completed = TRUE, completed_at = NOW()`,
      [studentId, lessonId]
    );

    // Calculate updated course progress percentage
    const [[{ total_lessons }]] = await connection.execute(
      `SELECT COUNT(l.lesson_id) AS total_lessons 
       FROM lessons l 
       JOIN course_modules m ON l.module_id = m.module_id 
       WHERE m.course_id = ?`,
      [course_id]
    );

    const [[{ completed_lessons }]] = await connection.execute(
      `SELECT COUNT(lp.lesson_id) AS completed_lessons 
       FROM lesson_progress lp 
       JOIN lessons l ON lp.lesson_id = l.lesson_id 
       JOIN course_modules m ON l.module_id = m.module_id 
       WHERE lp.student_id = ? AND m.course_id = ?`,
      [studentId, course_id]
    );

    const progressPercentage = total_lessons > 0 
      ? Math.min(100.0, Number(((completed_lessons / total_lessons) * 100).toFixed(1))) 
      : 0.0;

    await connection.execute(
      `UPDATE enrollments 
       SET progress_percentage = ?,
           status = CASE WHEN ? = 100.0 AND status <> 'COMPLETED' THEN 'IN_PROGRESS' ELSE status END
       WHERE student_id = ? AND course_id = ?`,
      [progressPercentage, progressPercentage, studentId, course_id]
    );

    // Log activity
    await connection.execute(
      `INSERT INTO student_activity (student_id, activity_type, description)
       VALUES (?, 'LESSON_VIEW', ?)`,
      [studentId, `Completed lesson: ${lesson_title}`]
    );

    await connection.commit();

    return res.json({
      success: true,
      message: 'Lesson marked as completed.',
      progressPercentage,
      completedLessons: completed_lessons,
      totalLessons: total_lessons,
    });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
}

// Drop course
async function dropCourse(req, res) {
  try {
    const studentId = req.user.id;
    const courseId = parseInt(req.params.courseId, 10);

    const [result] = await pool.execute(
      `UPDATE enrollments SET status = 'DROPPED' WHERE student_id = ? AND course_id = ?`,
      [studentId, courseId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Enrollment record not found.' });
    }

    return res.json({ success: true, message: 'Course enrollment dropped.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  checkEligibility,
  enroll,
  getMyEnrolledCourses,
  markLessonComplete,
  dropCourse,
};
