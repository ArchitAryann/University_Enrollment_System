const { pool } = require('../config/db');

async function getAllDepartments(req, res) {
  try {
    const [departments] = await pool.execute(
      `SELECT department_id, dept_code, name, building FROM departments ORDER BY dept_code ASC`
    );
    return res.json({ success: true, departments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Get instructors for dropdown selection (Admin section creation)
async function getInstructors(req, res) {
  try {
    const [instructors] = await pool.execute(
      `SELECT u.user_id, u.roll_or_emp_id, u.full_name, u.email, d.dept_code
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.department_id
       WHERE u.role = 'INSTRUCTOR' AND u.is_active = TRUE
       ORDER BY u.full_name ASC`
    );
    return res.json({ success: true, instructors });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// System analytics summary (Admin dashboard)
async function getSystemStats(req, res) {
  try {
    const [[studentsCount]] = await pool.execute(`SELECT COUNT(*) AS count FROM users WHERE role = 'STUDENT'`);
    const [[instructorsCount]] = await pool.execute(`SELECT COUNT(*) AS count FROM users WHERE role = 'INSTRUCTOR'`);
    const [[coursesCount]] = await pool.execute(`SELECT COUNT(*) AS count FROM courses`);
    const [[sectionsCount]] = await pool.execute(`SELECT COUNT(*) AS count FROM sections WHERE semester = 'FALL' AND year = 2026`);
    const [[enrollmentsCount]] = await pool.execute(`SELECT COUNT(*) AS count FROM enrollments WHERE status = 'ENROLLED'`);

    return res.json({
      success: true,
      stats: {
        totalStudents: studentsCount.count,
        totalInstructors: instructorsCount.count,
        totalCourses: coursesCount.count,
        activeSections: sectionsCount.count,
        activeEnrollments: enrollmentsCount.count,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  getAllDepartments,
  getInstructors,
  getSystemStats,
};
