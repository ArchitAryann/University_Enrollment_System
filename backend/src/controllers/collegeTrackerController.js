const { pool } = require('../config/db');

// Get all college subjects for logged-in student with progress, attendance, and marks
async function getCollegeSubjects(req, res) {
  try {
    const studentId = req.user.id;

    // Fetch subjects
    const [subjects] = await pool.execute(
      `SELECT 
          scc.*,
          COALESCE(cat.total_classes, 0) AS total_classes,
          COALESCE(cat.attended_classes, 0) AS attended_classes,
          ROUND(COALESCE(cat.attended_classes, 0) * 100.0 / NULLIF(COALESCE(cat.total_classes, 0), 0), 1) AS attendance_percentage,
          -- Topic counts
          (SELECT COUNT(*) FROM college_syllabus_topics WHERE college_course_id = scc.college_course_id) AS total_topics,
          (SELECT COUNT(*) FROM college_syllabus_topics WHERE college_course_id = scc.college_course_id AND is_completed = TRUE) AS completed_topics
       FROM student_college_courses scc
       LEFT JOIN college_attendance cat ON scc.college_course_id = cat.college_course_id
       WHERE scc.student_id = ?
       ORDER BY scc.semester DESC, scc.subject_code ASC`,
      [studentId]
    );

    // Fetch topics for all subjects
    const [allTopics] = await pool.execute(
      `SELECT t.* 
       FROM college_syllabus_topics t
       JOIN student_college_courses scc ON t.college_course_id = scc.college_course_id
       WHERE scc.student_id = ?
       ORDER BY t.unit_number ASC, t.topic_id ASC`,
      [studentId]
    );

    // Fetch assessments/marks for all subjects
    const [allAssessments] = await pool.execute(
      `SELECT a.* 
       FROM college_assessments a
       JOIN student_college_courses scc ON a.college_course_id = scc.college_course_id
       WHERE scc.student_id = ?
       ORDER BY a.exam_date DESC, a.college_assessment_id DESC`,
      [studentId]
    );

    // Group topics and assessments by subject
    const topicsMap = {};
    for (const t of allTopics) {
      if (!topicsMap[t.college_course_id]) topicsMap[t.college_course_id] = [];
      topicsMap[t.college_course_id].push(t);
    }

    const assessmentsMap = {};
    for (const a of allAssessments) {
      if (!assessmentsMap[a.college_course_id]) assessmentsMap[a.college_course_id] = [];
      assessmentsMap[a.college_course_id].push(a);
    }

    const result = subjects.map((sub) => {
      const topicCount = sub.total_topics || 0;
      const completedCount = sub.completed_topics || 0;
      const syllabusProgress = topicCount > 0 
        ? Math.round((completedCount / topicCount) * 100) 
        : 0;

      return {
        ...sub,
        syllabusProgress,
        topics: topicsMap[sub.college_course_id] || [],
        assessments: assessmentsMap[sub.college_course_id] || [],
      };
    });

    return res.json({ success: true, subjects: result });
  } catch (error) {
    console.error('Error in getCollegeSubjects:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Add new college subject
async function addCollegeSubject(req, res) {
  const connection = await pool.getConnection();

  try {
    const studentId = req.user.id;
    const {
      subject_code,
      subject_name,
      semester = 1,
      academic_year = '2026-2027',
      credits = 3,
      target_attendance = 75.0,
      total_classes = 0,
      attended_classes = 0,
    } = req.body;

    if (!subject_code || !subject_name) {
      return res.status(400).json({ success: false, message: 'Subject code and subject name are required.' });
    }

    await connection.beginTransaction();

    const [result] = await connection.execute(
      `INSERT INTO student_college_courses (student_id, subject_code, subject_name, semester, academic_year, credits, target_attendance)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId,
        subject_code.toUpperCase().trim(),
        subject_name.trim(),
        parseInt(semester, 10),
        academic_year,
        parseInt(credits, 10),
        parseFloat(target_attendance),
      ]
    );

    const collegeCourseId = result.insertId;

    // Initialize attendance record
    await connection.execute(
      `INSERT INTO college_attendance (college_course_id, total_classes, attended_classes)
       VALUES (?, ?, ?)`,
      [collegeCourseId, parseInt(total_classes, 10) || 0, parseInt(attended_classes, 10) || 0]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'College subject added successfully.',
      collegeCourseId,
    });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'This subject code is already added for this semester.' });
    }
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
}

// Edit college subject
async function updateCollegeSubject(req, res) {
  try {
    const studentId = req.user.id;
    const subjectId = parseInt(req.params.id, 10);
    const { subject_name, semester, academic_year, credits, target_attendance } = req.body;

    const [result] = await pool.execute(
      `UPDATE student_college_courses 
       SET subject_name = COALESCE(?, subject_name),
           semester = COALESCE(?, semester),
           academic_year = COALESCE(?, academic_year),
           credits = COALESCE(?, credits),
           target_attendance = COALESCE(?, target_attendance)
       WHERE college_course_id = ? AND student_id = ?`,
      [subject_name, semester, academic_year, credits, target_attendance, subjectId, studentId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Subject not found or unauthorized.' });
    }

    return res.json({ success: true, message: 'Subject updated successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Delete college subject
async function deleteCollegeSubject(req, res) {
  try {
    const studentId = req.user.id;
    const subjectId = parseInt(req.params.id, 10);

    const [result] = await pool.execute(
      `DELETE FROM student_college_courses WHERE college_course_id = ? AND student_id = ?`,
      [subjectId, studentId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Subject not found or unauthorized.' });
    }

    return res.json({ success: true, message: 'Subject and related records deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Add syllabus topic
async function addSyllabusTopic(req, res) {
  try {
    const studentId = req.user.id;
    const subjectId = parseInt(req.params.id, 10);
    const { unit_number = 'Unit 1', topic_name } = req.body;

    if (!topic_name) {
      return res.status(400).json({ success: false, message: 'Topic name is required.' });
    }

    // Verify ownership
    const [sub] = await pool.execute(
      `SELECT college_course_id FROM student_college_courses WHERE college_course_id = ? AND student_id = ?`,
      [subjectId, studentId]
    );

    if (sub.length === 0) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO college_syllabus_topics (college_course_id, unit_number, topic_name, is_completed)
       VALUES (?, ?, ?, FALSE)`,
      [subjectId, unit_number, topic_name.trim()]
    );

    return res.status(201).json({
      success: true,
      message: 'Syllabus topic added.',
      topicId: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Toggle topic completion
async function toggleTopic(req, res) {
  try {
    const studentId = req.user.id;
    const topicId = parseInt(req.params.topicId, 10);

    // Verify ownership through join
    const [topicRows] = await pool.execute(
      `SELECT t.is_completed, t.topic_name, scc.student_id 
       FROM college_syllabus_topics t
       JOIN student_college_courses scc ON t.college_course_id = scc.college_course_id
       WHERE t.topic_id = ? AND scc.student_id = ?`,
      [topicId, studentId]
    );

    if (topicRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Topic not found or unauthorized.' });
    }

    const newStatus = !topicRows[0].is_completed;

    await pool.execute(
      `UPDATE college_syllabus_topics 
       SET is_completed = ?, completed_date = ? 
       WHERE topic_id = ?`,
      [newStatus, newStatus ? new Date() : null, topicId]
    );

    // Log activity if completed
    if (newStatus) {
      await pool.execute(
        `INSERT INTO student_activity (student_id, activity_type, description)
         VALUES (?, 'COLLEGE_UPDATE', ?)`,
        [studentId, `Completed college topic: ${topicRows[0].topic_name}`]
      );
    }

    return res.json({
      success: true,
      message: `Topic marked as ${newStatus ? 'completed' : 'incomplete'}.`,
      isCompleted: newStatus,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Delete topic
async function deleteTopic(req, res) {
  try {
    const studentId = req.user.id;
    const topicId = parseInt(req.params.topicId, 10);

    const [result] = await pool.execute(
      `DELETE t FROM college_syllabus_topics t
       JOIN student_college_courses scc ON t.college_course_id = scc.college_course_id
       WHERE t.topic_id = ? AND scc.student_id = ?`,
      [topicId, studentId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Topic not found.' });
    }

    return res.json({ success: true, message: 'Topic deleted.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Add college assessment marks (Internal exam, AAT, assignment, project)
async function addCollegeAssessment(req, res) {
  try {
    const studentId = req.user.id;
    const subjectId = parseInt(req.params.id, 10);
    const { title, assessment_type = 'INTERNAL_EXAM', max_marks, obtained_marks, exam_date } = req.body;

    if (!title || max_marks === undefined || obtained_marks === undefined) {
      return res.status(400).json({ success: false, message: 'Title, max marks, and obtained marks are required.' });
    }

    if (Number(obtained_marks) > Number(max_marks)) {
      return res.status(400).json({ success: false, message: 'Obtained marks cannot exceed maximum marks.' });
    }

    // Verify subject ownership
    const [sub] = await pool.execute(
      `SELECT subject_code FROM student_college_courses WHERE college_course_id = ? AND student_id = ?`,
      [subjectId, studentId]
    );

    if (sub.length === 0) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO college_assessments (college_course_id, title, assessment_type, max_marks, obtained_marks, exam_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [subjectId, title.trim(), assessment_type, max_marks, obtained_marks, exam_date || new Date()]
    );

    return res.status(201).json({
      success: true,
      message: 'Assessment marks recorded successfully.',
      assessmentId: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Delete college assessment
async function deleteCollegeAssessment(req, res) {
  try {
    const studentId = req.user.id;
    const assessmentId = parseInt(req.params.id, 10);

    const [result] = await pool.execute(
      `DELETE a FROM college_assessments a
       JOIN student_college_courses scc ON a.college_course_id = scc.college_course_id
       WHERE a.college_assessment_id = ? AND scc.student_id = ?`,
      [assessmentId, studentId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Assessment record not found.' });
    }

    return res.json({ success: true, message: 'Assessment record removed.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Update attendance for a college subject
async function updateCollegeAttendance(req, res) {
  try {
    const studentId = req.user.id;
    const subjectId = parseInt(req.params.id, 10);
    const { total_classes, attended_classes } = req.body;

    if (total_classes === undefined || attended_classes === undefined) {
      return res.status(400).json({ success: false, message: 'Total classes and attended classes are required.' });
    }

    if (parseInt(attended_classes, 10) > parseInt(total_classes, 10)) {
      return res.status(400).json({ success: false, message: 'Attended classes cannot exceed total classes.' });
    }

    // Verify ownership
    const [sub] = await pool.execute(
      `SELECT subject_code FROM student_college_courses WHERE college_course_id = ? AND student_id = ?`,
      [subjectId, studentId]
    );

    if (sub.length === 0) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    await pool.execute(
      `INSERT INTO college_attendance (college_course_id, total_classes, attended_classes)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE 
          total_classes = VALUES(total_classes),
          attended_classes = VALUES(attended_classes)`,
      [subjectId, parseInt(total_classes, 10), parseInt(attended_classes, 10)]
    );

    return res.json({ success: true, message: 'Attendance record updated successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  getCollegeSubjects,
  addCollegeSubject,
  updateCollegeSubject,
  deleteCollegeSubject,
  addSyllabusTopic,
  toggleTopic,
  deleteTopic,
  addCollegeAssessment,
  deleteCollegeAssessment,
  updateCollegeAttendance,
};
