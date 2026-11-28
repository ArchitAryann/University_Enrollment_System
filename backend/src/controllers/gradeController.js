const { pool } = require('../config/db');

// Grade points lookup mapping
const GRADE_POINTS = {
  'A+': 4.0,
  'A': 4.0,
  'A-': 3.7,
  'B+': 3.3,
  'B': 3.0,
  'B-': 2.7,
  'C+': 2.3,
  'C': 2.0,
  'C-': 1.7,
  'D': 1.0,
  'F': 0.0,
};

// Submit/update grade for student in a section (Instructor or Admin)
async function submitGrade(req, res) {
  const connection = await pool.getConnection();

  try {
    const { enrollment_id, student_id, section_id, grade } = req.body;

    const normalizedGrade = (grade || '').toUpperCase().trim();
    if (!GRADE_POINTS.hasOwnProperty(normalizedGrade)) {
      return res.status(400).json({
        success: false,
        message: `Invalid letter grade. Supported grades: ${Object.keys(GRADE_POINTS).join(', ')}`,
      });
    }

    const gradePoints = GRADE_POINTS[normalizedGrade];
    const isPassed = normalizedGrade !== 'F';

    await connection.beginTransaction();

    // 1. Update enrollment record
    await connection.execute(
      `UPDATE enrollments 
       SET grade = ?, status = 'COMPLETED' 
       WHERE enrollment_id = ?`,
      [normalizedGrade, enrollment_id]
    );

    // 2. Fetch section's course, semester, year
    const [secRows] = await connection.execute(
      `SELECT course_id, semester, year FROM sections WHERE section_id = ?`,
      [section_id]
    );

    if (secRows.length > 0) {
      const { course_id, semester, year } = secRows[0];

      // Upsert into academic_records
      await connection.execute(
        `INSERT INTO academic_records (student_id, course_id, semester, year, final_grade, grade_points, is_passed)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE 
            final_grade = VALUES(final_grade),
            grade_points = VALUES(grade_points),
            is_passed = VALUES(is_passed)`,
        [student_id, course_id, semester, year, normalizedGrade, gradePoints, isPassed]
      );
    }

    await connection.commit();

    return res.json({
      success: true,
      message: `Grade '${normalizedGrade}' successfully submitted and transcript updated.`,
    });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
}

// Get student transcript with cumulative GPA calculation
async function getStudentTranscript(req, res) {
  try {
    const studentId = req.user.role === 'STUDENT' ? req.user.id : parseInt(req.params.studentId, 10);

    const [records] = await pool.execute(
      `SELECT 
          ar.record_id,
          ar.semester,
          ar.year,
          ar.final_grade,
          ar.grade_points,
          ar.is_passed,
          c.course_id,
          c.course_code,
          c.title AS course_title,
          c.credits,
          (c.credits * ar.grade_points) AS quality_points
       FROM academic_records ar
       JOIN courses c ON ar.course_id = c.course_id
       WHERE ar.student_id = ?
       ORDER BY ar.year ASC, ar.semester ASC, c.course_code ASC`,
      [studentId]
    );

    // Calculate CGPA summary
    let totalCreditsAttempted = 0;
    let totalCreditsEarned = 0;
    let totalQualityPoints = 0;

    for (const r of records) {
      totalCreditsAttempted += r.credits;
      if (r.is_passed) {
        totalCreditsEarned += r.credits;
      }
      totalQualityPoints += Number(r.quality_points);
    }

    const gpa = totalCreditsAttempted > 0 
      ? Number((totalQualityPoints / totalCreditsAttempted).toFixed(2)) 
      : 0.00;

    return res.json({
      success: true,
      summary: {
        totalCoursesCompleted: records.length,
        totalCreditsAttempted,
        totalCreditsEarned,
        cumulativeGpa: gpa,
      },
      records,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  submitGrade,
  getStudentTranscript,
};
