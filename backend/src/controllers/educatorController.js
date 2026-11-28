const { pool } = require('../config/db');

// Educator dashboard statistics
async function getEducatorDashboardStats(req, res) {
  try {
    const educatorId = req.user.id;

    // 1. Overall stats
    const [[coursesStat]] = await pool.execute(
      `SELECT COUNT(*) AS total_courses FROM courses WHERE educator_id = ?`,
      [educatorId]
    );

    const [[enrollmentsStat]] = await pool.execute(
      `SELECT 
          COUNT(e.enrollment_id) AS total_enrollments,
          COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END) AS total_completions
       FROM courses c
       JOIN enrollments e ON c.course_id = e.course_id
       WHERE c.educator_id = ?`,
      [educatorId]
    );

    const [[scoreStat]] = await pool.execute(
      `SELECT ROUND(AVG(aa.percentage), 1) AS avg_student_score
       FROM courses c
       JOIN assessments a ON c.course_id = a.course_id
       JOIN assessment_attempts aa ON a.assessment_id = aa.assessment_id
       WHERE c.educator_id = ?`,
      [educatorId]
    );

    const [[attendanceStat]] = await pool.execute(
      `SELECT 
          ROUND(COUNT(CASE WHEN ar.status = 'PRESENT' THEN 1 END) * 100.0 / NULLIF(COUNT(ar.attendance_id), 0), 1) AS avg_attendance_percentage
       FROM course_sessions cs
       JOIN attendance_records ar ON cs.session_id = ar.session_id
       WHERE cs.educator_id = ?`,
      [educatorId]
    );

    // 2. Popular courses
    const [popularCourses] = await pool.execute(
      `SELECT 
          c.course_id,
          c.course_code,
          c.title,
          c.difficulty_level,
          d.name AS domain_name,
          COUNT(e.enrollment_id) AS enrollments_count,
          ROUND(AVG(aa.percentage), 1) AS avg_score,
          ROUND(COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END) * 100.0 / NULLIF(COUNT(e.enrollment_id), 0), 1) AS completion_rate
       FROM courses c
       JOIN domains d ON c.domain_id = d.domain_id
       LEFT JOIN enrollments e ON c.course_id = e.course_id
       LEFT JOIN assessments a ON c.course_id = a.course_id
       LEFT JOIN assessment_attempts aa ON a.assessment_id = aa.assessment_id
       WHERE c.educator_id = ?
       GROUP BY c.course_id, d.name
       ORDER BY enrollments_count DESC`,
      [educatorId]
    );

    // 3. Monthly enrollment trends
    const [monthlyTrends] = await pool.execute(
      `SELECT 
          DATE_FORMAT(e.enrollment_date, '%b %Y') AS month_label,
          COUNT(e.enrollment_id) AS count
       FROM courses c
       JOIN enrollments e ON c.course_id = e.course_id
       WHERE c.educator_id = ?
       GROUP BY DATE_FORMAT(e.enrollment_date, '%Y-%m'), DATE_FORMAT(e.enrollment_date, '%b %Y')
       ORDER BY DATE_FORMAT(e.enrollment_date, '%Y-%m') ASC
       LIMIT 6`,
      [educatorId]
    );

    const totalEnrollments = enrollmentsStat.total_enrollments || 0;
    const totalCompletions = enrollmentsStat.total_completions || 0;
    const completionRate = totalEnrollments > 0 
      ? Number(((totalCompletions / totalEnrollments) * 100).toFixed(1)) 
      : 0.0;

    return res.json({
      success: true,
      stats: {
        totalCourses: coursesStat.total_courses || 0,
        totalEnrollments,
        totalCompletions,
        completionRate,
        avgAssessmentScore: scoreStat.avg_student_score || 0.0,
        avgAttendancePercentage: attendanceStat.avg_attendance_percentage || 0.0,
      },
      popularCourses,
      monthlyTrends,
    });
  } catch (error) {
    console.error('Error in getEducatorDashboardStats:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Get student performance analytics for a course
async function getCourseStudentAnalytics(req, res) {
  try {
    const courseId = parseInt(req.params.courseId, 10);
    const educatorId = req.user.id;

    // Verify course belongs to educator
    const [courseRows] = await pool.execute(
      `SELECT course_code, title FROM courses WHERE course_id = ? AND educator_id = ?`,
      [courseId, educatorId]
    );

    if (courseRows.length === 0) {
      return res.status(403).json({ success: false, message: 'Unauthorized or course not found.' });
    }

    const [students] = await pool.execute(
      `SELECT 
          u.user_id AS student_id,
          u.full_name,
          u.email,
          sp.roll_number,
          sp.department,
          e.enrollment_id,
          e.enrollment_date,
          e.status AS enrollment_status,
          e.progress_percentage,
          e.completed_at,
          -- Student average score in this course
          (SELECT ROUND(AVG(aa.percentage), 1)
           FROM assessment_attempts aa
           JOIN assessments a ON aa.assessment_id = a.assessment_id
           WHERE aa.student_id = u.user_id AND a.course_id = ?) AS avg_score,
          -- Final exam score
          (SELECT MAX(aa.percentage)
           FROM assessment_attempts aa
           JOIN assessments a ON aa.assessment_id = a.assessment_id
           WHERE aa.student_id = u.user_id AND a.course_id = ? AND a.type = 'FINAL_EXAM') AS final_exam_score,
          -- Attendance rate in this course
          (SELECT ROUND(COUNT(CASE WHEN ar.status = 'PRESENT' THEN 1 END) * 100.0 / NULLIF(COUNT(ar.attendance_id), 0), 1)
           FROM course_sessions cs
           JOIN attendance_records ar ON cs.session_id = ar.session_id
           WHERE cs.course_id = ? AND ar.student_id = u.user_id) AS attendance_percentage
       FROM enrollments e
       JOIN users u ON e.student_id = u.user_id
       LEFT JOIN student_profiles sp ON u.user_id = sp.student_id
       WHERE e.course_id = ?
       ORDER BY e.enrollment_date DESC`,
      [courseId, courseId, courseId, courseId]
    );

    return res.json({
      success: true,
      course: courseRows[0],
      students,
    });
  } catch (error) {
    console.error('Error in getCourseStudentAnalytics:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Course sessions and attendance
async function getCourseSessions(req, res) {
  try {
    const courseId = parseInt(req.params.courseId, 10);
    const educatorId = req.user.id;

    const [sessions] = await pool.execute(
      `SELECT 
          cs.*,
          COUNT(ar.attendance_id) AS total_records,
          COUNT(CASE WHEN ar.status = 'PRESENT' THEN 1 END) AS present_count
       FROM course_sessions cs
       LEFT JOIN attendance_records ar ON cs.session_id = ar.session_id
       WHERE cs.course_id = ? AND cs.educator_id = ?
       GROUP BY cs.session_id
       ORDER BY cs.session_date DESC, cs.start_time DESC`,
      [courseId, educatorId]
    );

    return res.json({ success: true, sessions });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Create new course session
async function createSession(req, res) {
  try {
    const educatorId = req.user.id;
    const { course_id, session_title, session_date, start_time, end_time, room_or_link } = req.body;

    if (!course_id || !session_title || !session_date || !start_time || !end_time) {
      return res.status(400).json({ success: false, message: 'All session fields are required.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO course_sessions (course_id, educator_id, session_title, session_date, start_time, end_time, room_or_link)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [course_id, educatorId, session_title.trim(), session_date, start_time, end_time, room_or_link || 'Hall A-101']
    );

    return res.status(201).json({
      success: true,
      message: 'Course session created.',
      sessionId: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Record attendance for a session
async function recordAttendance(req, res) {
  const connection = await pool.getConnection();

  try {
    const sessionId = parseInt(req.params.sessionId, 10);
    const { attendance = [] } = req.body; // Array of { student_id, status: 'PRESENT' | 'ABSENT' | 'LATE' }

    await connection.beginTransaction();

    for (const record of attendance) {
      await connection.execute(
        `INSERT INTO attendance_records (session_id, student_id, status)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE status = VALUES(status), recorded_at = NOW()`,
        [sessionId, record.student_id, record.status]
      );
    }

    await connection.commit();

    return res.json({ success: true, message: 'Attendance records saved successfully.' });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
}

module.exports = {
  getEducatorDashboardStats,
  getCourseStudentAnalytics,
  getCourseSessions,
  createSession,
  recordAttendance,
};
