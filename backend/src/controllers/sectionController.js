const { pool } = require('../config/db');

// List sections with optional filters (semester, year, courseId)
async function getSections(req, res) {
  try {
    const { semester = 'FALL', year = 2026, courseId } = req.query;

    let query = `
      SELECT 
        s.section_id,
        s.course_id,
        s.section_number,
        s.semester,
        s.year,
        s.time_slot,
        s.room,
        s.max_capacity,
        s.current_enrolled,
        (s.max_capacity - s.current_enrolled) AS available_seats,
        c.course_code,
        c.title AS course_title,
        c.credits,
        d.dept_code,
        d.name AS dept_name,
        inst.user_id AS instructor_id,
        inst.full_name AS instructor_name
      FROM sections s
      JOIN courses c ON s.course_id = c.course_id
      JOIN departments d ON c.department_id = d.department_id
      LEFT JOIN users inst ON s.instructor_id = inst.user_id
      WHERE 1=1
    `;

    const params = [];

    if (semester) {
      query += ` AND s.semester = ?`;
      params.push(semester);
    }
    if (year) {
      query += ` AND s.year = ?`;
      params.push(parseInt(year, 10));
    }
    if (courseId) {
      query += ` AND s.course_id = ?`;
      params.push(parseInt(courseId, 10));
    }

    query += ` ORDER BY c.course_code ASC, s.section_number ASC`;

    const [sections] = await pool.execute(query, params);

    return res.json({ success: true, sections });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Create new section (Admin only)
async function createSection(req, res) {
  try {
    const {
      course_id,
      instructor_id,
      section_number = '01',
      semester = 'FALL',
      year = 2026,
      time_slot,
      room,
      max_capacity,
    } = req.body;

    if (!course_id || !time_slot || !room || !max_capacity) {
      return res.status(400).json({
        success: false,
        message: 'Course ID, time slot, room, and max capacity are required.',
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO sections (course_id, instructor_id, section_number, semester, year, time_slot, room, max_capacity, current_enrolled)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        course_id,
        instructor_id || null,
        section_number,
        semester.toUpperCase(),
        parseInt(year, 10),
        time_slot,
        room,
        parseInt(max_capacity, 10),
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Course section created successfully.',
      sectionId: result.insertId,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'This section number already exists for this course in the specified term.',
      });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Get enrolled students for a section (Instructor or Admin)
async function getSectionRoster(req, res) {
  try {
    const sectionId = parseInt(req.params.id, 10);

    const [students] = await pool.execute(
      `SELECT 
          e.enrollment_id,
          e.enrollment_date,
          e.status,
          e.grade,
          u.user_id AS student_id,
          u.roll_or_emp_id,
          u.full_name,
          u.email,
          d.dept_code
       FROM enrollments e
       JOIN users u ON e.student_id = u.user_id
       LEFT JOIN departments d ON u.department_id = d.department_id
       WHERE e.section_id = ? AND e.status = 'ENROLLED'
       ORDER BY u.roll_or_emp_id ASC`,
      [sectionId]
    );

    const [sectionInfo] = await pool.execute(
      `SELECT s.*, c.course_code, c.title AS course_title
       FROM sections s
       JOIN courses c ON s.course_id = c.course_id
       WHERE s.section_id = ?`,
      [sectionId]
    );

    return res.json({
      success: true,
      section: sectionInfo[0] || null,
      roster: students,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  getSections,
  createSection,
  getSectionRoster,
};
