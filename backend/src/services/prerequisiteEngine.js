const { pool } = require('../config/db');

/**
 * Validates prerequisite eligibility for a student wanting to enroll in a course.
 * Rules:
 * 1. Student cannot enroll if already enrolled.
 * 2. Course must be published.
 * 3. All prerequisite courses must have been passed in their FINAL_EXAM with >= min_score_percentage.
 *
 * @param {number} studentId
 * @param {number} courseId
 * @returns {Promise<{eligible: boolean, reasons: string[], course: object, prerequisites: object[]}>}
 */
async function validateCourseEnrollment(studentId, courseId) {
  const reasons = [];

  // 1. Fetch target course info
  const [courseRows] = await pool.execute(
    `SELECT c.*, d.name AS domain_name, u.full_name AS educator_name
     FROM courses c
     JOIN domains d ON c.domain_id = d.domain_id
     JOIN users u ON c.educator_id = u.user_id
     WHERE c.course_id = ?`,
    [courseId]
  );

  if (courseRows.length === 0) {
    return {
      eligible: false,
      reasons: ['The selected course does not exist.'],
      course: null,
      prerequisites: [],
    };
  }

  const course = courseRows[0];

  if (!course.is_published) {
    reasons.push('This course is currently in draft mode and not accepting enrollments.');
  }

  // 2. Check for duplicate enrollment
  const [existingEnrollment] = await pool.execute(
    `SELECT enrollment_id, status FROM enrollments WHERE student_id = ? AND course_id = ?`,
    [studentId, courseId]
  );

  if (existingEnrollment.length > 0) {
    reasons.push(`You are already enrolled in this course (Status: ${existingEnrollment[0].status}).`);
  }

  // 3. Evaluate Prerequisites
  // Find all prerequisites for the target course
  const [prereqRows] = await pool.execute(
    `SELECT 
        cp.prerequisite_course_id,
        cp.min_score_percentage,
        req.course_code,
        req.title,
        req.difficulty_level,
        d.name AS domain_name,
        -- Check if student has a passing attempt in the prerequisite's FINAL_EXAM
        (
            SELECT MAX(aa.percentage)
            FROM assessment_attempts aa
            JOIN assessments a ON aa.assessment_id = a.assessment_id
            WHERE aa.student_id = ? 
              AND a.course_id = cp.prerequisite_course_id 
              AND a.type = 'FINAL_EXAM'
              AND aa.is_passed = TRUE
        ) AS student_best_score,
        -- Check if student has earned a certificate for the prerequisite
        (
            SELECT certificate_code 
            FROM certificates 
            WHERE student_id = ? AND course_id = cp.prerequisite_course_id
            LIMIT 1
        ) AS certificate_code
     FROM course_prerequisites cp
     JOIN courses req ON cp.prerequisite_course_id = req.course_id
     JOIN domains d ON req.domain_id = d.domain_id
     WHERE cp.course_id = ?
     ORDER BY req.course_code ASC`,
    [studentId, studentId, courseId]
  );

  const evaluatedPrereqs = prereqRows.map((p) => {
    const hasPassed = p.student_best_score !== null && Number(p.student_best_score) >= Number(p.min_score_percentage);
    let statusMessage = '';

    if (p.student_best_score === null) {
      statusMessage = `Incomplete: You have not passed the final assessment for ${p.course_code}. Minimum required: ${p.min_score_percentage}%.`;
      reasons.push(`Missing Prerequisite: ${p.course_code} (${p.title}) has not been completed.`);
    } else if (Number(p.student_best_score) < Number(p.min_score_percentage)) {
      statusMessage = `Score below threshold: Earned ${p.student_best_score}%, but ${p.course_code} requires at least ${p.min_score_percentage}%.`;
      reasons.push(`Unsatisfied Prerequisite: Scored ${p.student_best_score}% in ${p.course_code}, below required ${p.min_score_percentage}%.`);
    } else {
      statusMessage = `Completed with score of ${p.student_best_score}% (Certificate: ${p.certificate_code || 'Verified'}).`;
    }

    return {
      courseId: p.prerequisite_course_id,
      courseCode: p.course_code,
      title: p.title,
      domain: p.domain_name,
      difficulty: p.difficulty_level,
      minScorePercentage: Number(p.min_score_percentage),
      studentScore: p.student_best_score ? Number(p.student_best_score) : null,
      certificateCode: p.certificate_code,
      satisfied: hasPassed,
      statusMessage,
    };
  });

  return {
    eligible: reasons.length === 0,
    reasons,
    course,
    prerequisites: evaluatedPrereqs,
  };
}

/**
 * Atomically enrolls student into a course using MySQL transaction
 */
async function enrollStudentInCourse(studentId, courseId) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Perform prerequisite & duplicate check
    const validation = await validateCourseEnrollment(studentId, courseId);
    if (!validation.eligible) {
      throw new Error(validation.reasons[0]);
    }

    // Insert into enrollments
    await connection.execute(
      `INSERT INTO enrollments (student_id, course_id, status, progress_percentage)
       VALUES (?, ?, 'ENROLLED', 0.0)`,
      [studentId, courseId]
    );

    // Log student activity
    await connection.execute(
      `INSERT INTO student_activity (student_id, activity_type, description)
       VALUES (?, 'COURSE_ENROLL', ?)`,
      [studentId, `Enrolled in course: ${validation.course.course_code} - ${validation.course.title}`]
    );

    await connection.commit();

    return {
      success: true,
      message: `Successfully enrolled in ${validation.course.course_code} - ${validation.course.title}!`,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  validateCourseEnrollment,
  enrollStudentInCourse,
};
