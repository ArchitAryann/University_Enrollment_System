const { pool } = require('../config/db');

// List courses with filtering, search, and interest recommendations
async function getCourses(req, res) {
  try {
    const studentId = req.user?.role === 'STUDENT' ? req.user.id : null;
    const { search = '', domainId, difficulty, isRecommended } = req.query;

    let query = `
      SELECT 
        c.*,
        d.name AS domain_name,
        d.code AS domain_code,
        d.icon AS domain_icon,
        u.full_name AS educator_name,
        ep.designation AS educator_designation,
        COUNT(DISTINCT e.enrollment_id) AS total_enrolled,
        -- Check if current user is enrolled
        ${studentId ? `(SELECT status FROM enrollments WHERE student_id = ${studentId} AND course_id = c.course_id LIMIT 1)` : 'NULL'} AS my_enrollment_status,
        -- Check if matches student interests
        ${studentId ? `EXISTS(SELECT 1 FROM student_interests WHERE student_id = ${studentId} AND domain_id = c.domain_id)` : 'FALSE'} AS is_interest_match
      FROM courses c
      JOIN domains d ON c.domain_id = d.domain_id
      JOIN users u ON c.educator_id = u.user_id
      LEFT JOIN educator_profiles ep ON u.user_id = ep.educator_id
      LEFT JOIN enrollments e ON c.course_id = e.course_id
      WHERE c.is_published = TRUE
    `;

    const params = [];

    if (search.trim()) {
      query += ` AND (c.title LIKE ? OR c.course_code LIKE ? OR c.description LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    if (domainId) {
      query += ` AND c.domain_id = ?`;
      params.push(parseInt(domainId, 10));
    }

    if (difficulty) {
      query += ` AND c.difficulty_level = ?`;
      params.push(difficulty.toUpperCase());
    }

    query += ` GROUP BY c.course_id, d.name, d.code, d.icon, u.full_name, ep.designation`;

    if (isRecommended === 'true' && studentId) {
      query += ` HAVING is_interest_match = 1`;
    }

    query += ` ORDER BY is_interest_match DESC, total_enrolled DESC, c.course_code ASC`;

    const [courses] = await pool.execute(query, params);

    // Fetch prerequisite summary for these courses
    const [allPrereqs] = await pool.execute(
      `SELECT 
          cp.course_id,
          cp.prerequisite_course_id,
          cp.min_score_percentage,
          req.course_code AS prereq_course_code,
          req.title AS prereq_title
       FROM course_prerequisites cp
       JOIN courses req ON cp.prerequisite_course_id = req.course_id`
    );

    const prereqMap = {};
    for (const p of allPrereqs) {
      if (!prereqMap[p.course_id]) prereqMap[p.course_id] = [];
      prereqMap[p.course_id].push({
        prerequisiteCourseId: p.prerequisite_course_id,
        courseCode: p.prereq_course_code,
        title: p.prereq_title,
        minScorePercentage: Number(p.min_score_percentage),
      });
    }

    const result = courses.map((course) => ({
      ...course,
      prerequisites: prereqMap[course.course_id] || [],
    }));

    return res.json({ success: true, courses: result });
  } catch (error) {
    console.error('Error in getCourses:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Get single course detailed view (syllabus, modules, lessons, resources, tests)
async function getCourseById(req, res) {
  try {
    const courseId = parseInt(req.params.id, 10);
    const userId = req.user?.id;
    const isStudent = req.user?.role === 'STUDENT';

    // 1. Fetch course details
    const [courses] = await pool.execute(
      `SELECT 
          c.*,
          d.name AS domain_name,
          d.code AS domain_code,
          u.full_name AS educator_name,
          u.email AS educator_email,
          ep.designation AS educator_designation,
          ep.college AS educator_college,
          ep.department AS educator_department,
          ep.bio AS educator_bio,
          COUNT(DISTINCT e.enrollment_id) AS total_enrolled
       FROM courses c
       JOIN domains d ON c.domain_id = d.domain_id
       JOIN users u ON c.educator_id = u.user_id
       LEFT JOIN educator_profiles ep ON u.user_id = ep.educator_id
       LEFT JOIN enrollments e ON c.course_id = e.course_id
       WHERE c.course_id = ?
       GROUP BY c.course_id, d.name, d.code, u.full_name, u.email, ep.designation, ep.college, ep.department, ep.bio`,
      [courseId]
    );

    if (courses.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    const course = courses[0];

    // 2. Fetch Prerequisites
    const [prerequisites] = await pool.execute(
      `SELECT 
          cp.prerequisite_course_id,
          cp.min_score_percentage,
          req.course_code,
          req.title,
          req.difficulty_level
       FROM course_prerequisites cp
       JOIN courses req ON cp.prerequisite_course_id = req.course_id
       WHERE cp.course_id = ?`,
      [courseId]
    );

    // 3. Fetch Modules & Lessons
    const [modules] = await pool.execute(
      `SELECT * FROM course_modules WHERE course_id = ? ORDER BY order_index ASC`,
      [courseId]
    );

    const [lessons] = await pool.execute(
      `SELECT l.*, 
          ${isStudent ? `EXISTS(SELECT 1 FROM lesson_progress WHERE student_id = ${userId} AND lesson_id = l.lesson_id) AS is_completed` : 'FALSE AS is_completed'}
       FROM lessons l
       JOIN course_modules m ON l.module_id = m.module_id
       WHERE m.course_id = ?
       ORDER BY l.order_index ASC`,
      [courseId]
    );

    // Group lessons by module
    const lessonsByModule = {};
    for (const l of lessons) {
      if (!lessonsByModule[l.module_id]) lessonsByModule[l.module_id] = [];
      lessonsByModule[l.module_id].push(l);
    }

    const modulesWithLessons = modules.map((m) => ({
      ...m,
      lessons: lessonsByModule[m.module_id] || [],
    }));

    // 4. Fetch Resources
    const [resources] = await pool.execute(
      `SELECT * FROM course_resources WHERE course_id = ? ORDER BY created_at ASC`,
      [courseId]
    );

    // 5. Fetch Assessments
    const [assessments] = await pool.execute(
      `SELECT 
          a.assessment_id,
          a.title,
          a.type,
          a.duration_minutes,
          a.total_marks,
          a.pass_marks,
          COUNT(q.question_id) AS total_questions,
          ${isStudent ? `(SELECT MAX(percentage) FROM assessment_attempts WHERE student_id = ${userId} AND assessment_id = a.assessment_id)` : 'NULL'} AS my_best_score,
          ${isStudent ? `EXISTS(SELECT 1 FROM assessment_attempts WHERE student_id = ${userId} AND assessment_id = a.assessment_id AND is_passed = TRUE)` : 'FALSE'} AS my_is_passed
       FROM assessments a
       LEFT JOIN questions q ON a.assessment_id = q.assessment_id
       WHERE a.course_id = ? AND a.is_active = TRUE
       GROUP BY a.assessment_id`,
      [courseId]
    );

    // 6. Check enrollment & progress if student
    let enrollment = null;
    let certificate = null;

    if (isStudent) {
      const [enrollRows] = await pool.execute(
        `SELECT * FROM enrollments WHERE student_id = ? AND course_id = ?`,
        [userId, courseId]
      );
      enrollment = enrollRows[0] || null;

      const [certRows] = await pool.execute(
        `SELECT * FROM certificates WHERE student_id = ? AND course_id = ?`,
        [userId, courseId]
      );
      certificate = certRows[0] || null;
    }

    return res.json({
      success: true,
      course,
      prerequisites,
      modules: modulesWithLessons,
      resources,
      assessments,
      enrollment,
      certificate,
    });
  } catch (error) {
    console.error('Error in getCourseById:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Create new course (Educator only)
async function createCourse(req, res) {
  const connection = await pool.getConnection();

  try {
    const educatorId = req.user.id;
    const {
      course_code,
      title,
      description,
      domain_id,
      difficulty_level = 'BEGINNER',
      duration_hours = 40,
      pass_percentage = 60.0,
      is_published = true,
      thumbnail_url,
      syllabus_text,
      prerequisites = [], // Array of prerequisite_course_ids
    } = req.body;

    if (!course_code || !title || !description || !domain_id) {
      return res.status(400).json({
        success: false,
        message: 'Course code, title, description, and domain category are required.',
      });
    }

    await connection.beginTransaction();

    const [result] = await connection.execute(
      `INSERT INTO courses (educator_id, domain_id, course_code, title, description, difficulty_level, duration_hours, pass_percentage, is_published, thumbnail_url, syllabus_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        educatorId,
        domain_id,
        course_code.toUpperCase().trim(),
        title.trim(),
        description.trim(),
        difficulty_level,
        duration_hours,
        pass_percentage,
        is_published ? 1 : 0,
        thumbnail_url || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500',
        syllabus_text || null,
      ]
    );

    const courseId = result.insertId;

    // Attach prerequisites
    if (Array.isArray(prerequisites) && prerequisites.length > 0) {
      for (const pId of prerequisites) {
        if (parseInt(pId, 10) !== courseId) {
          await connection.execute(
            `INSERT INTO course_prerequisites (course_id, prerequisite_course_id, min_score_percentage)
             VALUES (?, ?, ?)`,
            [courseId, parseInt(pId, 10), pass_percentage]
          );
        }
      }
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Course created successfully.',
      courseId,
    });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'A course with this course code already exists.' });
    }
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
}

// Update course (Educator can only edit own courses)
async function updateCourse(req, res) {
  const connection = await pool.getConnection();

  try {
    const courseId = parseInt(req.params.id, 10);
    const educatorId = req.user.id;
    const {
      title,
      description,
      domain_id,
      difficulty_level,
      duration_hours,
      pass_percentage,
      is_published,
      thumbnail_url,
      syllabus_text,
      prerequisites,
    } = req.body;

    // Verify ownership
    const [ownership] = await connection.execute(
      `SELECT course_id FROM courses WHERE course_id = ? AND educator_id = ?`,
      [courseId, educatorId]
    );

    if (ownership.length === 0) {
      return res.status(403).json({ success: false, message: 'Unauthorized. You can only edit courses you authored.' });
    }

    await connection.beginTransaction();

    await connection.execute(
      `UPDATE courses 
       SET title = COALESCE(?, title),
           description = COALESCE(?, description),
           domain_id = COALESCE(?, domain_id),
           difficulty_level = COALESCE(?, difficulty_level),
           duration_hours = COALESCE(?, duration_hours),
           pass_percentage = COALESCE(?, pass_percentage),
           is_published = COALESCE(?, is_published),
           thumbnail_url = COALESCE(?, thumbnail_url),
           syllabus_text = COALESCE(?, syllabus_text)
       WHERE course_id = ?`,
      [
        title,
        description,
        domain_id,
        difficulty_level,
        duration_hours,
        pass_percentage,
        is_published !== undefined ? (is_published ? 1 : 0) : null,
        thumbnail_url,
        syllabus_text,
        courseId,
      ]
    );

    // Update prerequisites if provided
    if (Array.isArray(prerequisites)) {
      await connection.execute('DELETE FROM course_prerequisites WHERE course_id = ?', [courseId]);
      for (const pId of prerequisites) {
        if (parseInt(pId, 10) !== courseId) {
          await connection.execute(
            `INSERT INTO course_prerequisites (course_id, prerequisite_course_id, min_score_percentage)
             VALUES (?, ?, ?)`,
            [courseId, parseInt(pId, 10), pass_percentage || 60.0]
          );
        }
      }
    }

    await connection.commit();

    return res.json({ success: true, message: 'Course updated successfully.' });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
}

// Get educator's own courses
async function getEducatorCourses(req, res) {
  try {
    const educatorId = req.user.id;

    const [courses] = await pool.execute(
      `SELECT 
          c.*,
          d.name AS domain_name,
          COUNT(DISTINCT e.enrollment_id) AS total_enrolled,
          COUNT(DISTINCT CASE WHEN e.status = 'COMPLETED' THEN e.enrollment_id END) AS total_completed,
          ROUND(AVG(aa.percentage), 1) AS avg_student_score
       FROM courses c
       JOIN domains d ON c.domain_id = d.domain_id
       LEFT JOIN enrollments e ON c.course_id = e.course_id
       LEFT JOIN assessments a ON c.course_id = a.course_id
       LEFT JOIN assessment_attempts aa ON a.assessment_id = aa.assessment_id
       WHERE c.educator_id = ?
       GROUP BY c.course_id, d.name
       ORDER BY c.created_at DESC`,
      [educatorId]
    );

    return res.json({ success: true, courses });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Add module to course
async function addModule(req, res) {
  try {
    const courseId = parseInt(req.params.id, 10);
    const { title, description, order_index = 1 } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Module title is required.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO course_modules (course_id, title, description, order_index) VALUES (?, ?, ?, ?)`,
      [courseId, title.trim(), description || null, order_index]
    );

    return res.status(201).json({
      success: true,
      message: 'Module added successfully.',
      moduleId: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Add lesson to module
async function addLesson(req, res) {
  try {
    const moduleId = parseInt(req.params.moduleId, 10);
    const { title, content_type = 'TEXT', content_body, duration_minutes = 15, order_index = 1 } = req.body;

    if (!title || !content_body) {
      return res.status(400).json({ success: false, message: 'Lesson title and content body are required.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO lessons (module_id, title, content_type, content_body, duration_minutes, order_index)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [moduleId, title.trim(), content_type, content_body, duration_minutes, order_index]
    );

    return res.status(201).json({
      success: true,
      message: 'Lesson added successfully.',
      lessonId: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Add resource to course
async function addResource(req, res) {
  try {
    const courseId = parseInt(req.params.id, 10);
    const { title, resource_type = 'NOTES', content_or_url } = req.body;

    if (!title || !content_or_url) {
      return res.status(400).json({ success: false, message: 'Title and resource content/URL are required.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO course_resources (course_id, title, resource_type, content_or_url) VALUES (?, ?, ?, ?)`,
      [courseId, title.trim(), resource_type, content_or_url]
    );

    return res.status(201).json({
      success: true,
      message: 'Resource attached successfully.',
      resourceId: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  getEducatorCourses,
  addModule,
  addLesson,
  addResource,
};
