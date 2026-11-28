const { pool } = require('../config/db');

// Predefined DBMS Query & Analytics Lab Reports
const REPORTS = {
  1: {
    id: 1,
    title: 'Total Students Enrolled in Each Course',
    description: 'Aggregates enrollment counts per course with breakdown by status (Completed, In Progress, Enrolled). Demonstrates LEFT JOIN, GROUP BY, and conditional aggregation with COUNT(CASE WHEN...).',
    sql: `SELECT 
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
ORDER BY total_enrolled DESC, c.course_code ASC;`,
    queryFn: async () => {
      const [rows] = await pool.execute(REPORTS[1].sql);
      return rows;
    },
  },

  2: {
    id: 2,
    title: 'Most Popular Courses',
    description: 'Ranks courses using MySQL Window Functions (DENSE_RANK() OVER) based on student registration counts.',
    sql: `SELECT 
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
ORDER BY enrollment_count DESC;`,
    queryFn: async () => {
      const [rows] = await pool.execute(REPORTS[2].sql);
      return rows;
    },
  },

  3: {
    id: 3,
    title: 'Top-Performing Students Across Assessments',
    description: 'Finds students with the highest average assessment scores. Demonstrates multi-table joins, aggregate functions (AVG, MAX, COUNT), and HAVING clause filtering.',
    sql: `SELECT 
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
ORDER BY average_score_percentage DESC, tests_passed DESC;`,
    queryFn: async () => {
      const [rows] = await pool.execute(REPORTS[3].sql);
      return rows;
    },
  },

  4: {
    id: 4,
    title: 'Students Scoring Below a Selected Threshold',
    description: 'Filters assessment attempts where percentage is below a threshold (default 60%). Highlights students requiring academic mentoring.',
    sql: `SELECT 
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
WHERE aa.percentage < ?
ORDER BY aa.percentage ASC;`,
    queryFn: async (params) => {
      const threshold = parseFloat(params.threshold) || 60.0;
      const [rows] = await pool.execute(REPORTS[4].sql, [threshold]);
      return rows;
    },
  },

  5: {
    id: 5,
    title: 'Average Marks Per Course',
    description: 'Calculates overall average, minimum, maximum, and standard deviation (STDDEV_SAMP) of assessment scores across all course offerings.',
    sql: `SELECT 
    c.course_code,
    c.title AS course_title,
    c.difficulty_level,
    COUNT(aa.attempt_id) AS total_submissions,
    ROUND(AVG(aa.percentage), 2) AS average_percentage,
    ROUND(MIN(aa.percentage), 2) AS lowest_percentage,
    ROUND(MAX(aa.percentage), 2) AS highest_percentage,
    ROUND(COALESCE(STDDEV_SAMP(aa.percentage), 0), 2) AS score_std_deviation
FROM courses c
JOIN assessments a ON c.course_id = a.course_id
JOIN assessment_attempts aa ON a.assessment_id = aa.assessment_id
GROUP BY c.course_id, c.course_code, c.title, c.difficulty_level
ORDER BY average_percentage DESC;`,
    queryFn: async () => {
      const [rows] = await pool.execute(REPORTS[5].sql);
      return rows;
    },
  },

  6: {
    id: 6,
    title: 'Students with Attendance Below Selected Percentage',
    description: 'Identifies students whose session attendance is below a threshold (default 75%). Demonstrates GROUP BY with HAVING clause on calculated attendance rates.',
    sql: `SELECT 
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
HAVING attendance_percentage < ? OR attendance_percentage IS NULL;`,
    queryFn: async (params) => {
      const minAttendance = parseFloat(params.minAttendance) || 75.0;
      const [rows] = await pool.execute(REPORTS[6].sql, [minAttendance]);
      return rows;
    },
  },

  7: {
    id: 7,
    title: 'Course Completion Statistics',
    description: 'Computes completion percentage and dropout ratios across courses to evaluate course difficulty and curriculum pacing.',
    sql: `SELECT 
    c.course_code,
    c.title,
    COUNT(e.enrollment_id) AS total_registered,
    COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END) AS completed_students,
    COUNT(CASE WHEN e.status = 'DROPPED' THEN 1 END) AS dropped_students,
    ROUND(COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END) * 100.0 / NULLIF(COUNT(e.enrollment_id), 0), 1) AS completion_percentage
FROM courses c
LEFT JOIN enrollments e ON c.course_id = e.course_id
GROUP BY c.course_id, c.course_code, c.title
ORDER BY total_registered DESC;`,
    queryFn: async () => {
      const [rows] = await pool.execute(REPORTS[7].sql);
      return rows;
    },
  },

  8: {
    id: 8,
    title: 'Students Who Have Not Completed a Course',
    description: 'Finds students whose active enrollment status has not yet reached "COMPLETED", sorted by enrollment date.',
    sql: `SELECT 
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
ORDER BY e.enrollment_date ASC;`,
    queryFn: async () => {
      const [rows] = await pool.execute(REPORTS[8].sql);
      return rows;
    },
  },

  9: {
    id: 9,
    title: 'Monthly Enrollment Trends',
    description: 'Time-series analysis of course registrations by month using DATE_FORMAT for institutional capacity planning.',
    sql: `SELECT 
    DATE_FORMAT(e.enrollment_date, '%Y-%m') AS enrollment_month,
    COUNT(e.enrollment_id) AS total_enrollments,
    COUNT(DISTINCT e.student_id) AS unique_students_enrolled,
    COUNT(DISTINCT e.course_id) AS unique_courses_chosen
FROM enrollments e
GROUP BY DATE_FORMAT(e.enrollment_date, '%Y-%m')
ORDER BY enrollment_month ASC;`,
    queryFn: async () => {
      const [rows] = await pool.execute(REPORTS[9].sql);
      return rows;
    },
  },

  10: {
    id: 10,
    title: 'Course-Wise Performance Comparison by Difficulty Level',
    description: 'Benchmarks academic performance and completion rates grouped by course difficulty (Beginner vs Intermediate vs Advanced) using custom FIELD() sorting.',
    sql: `SELECT 
    c.difficulty_level,
    COUNT(DISTINCT c.course_id) AS total_courses,
    COUNT(DISTINCT e.enrollment_id) AS total_enrollments,
    ROUND(COALESCE(AVG(aa.percentage), 0), 2) AS overall_avg_score,
    ROUND(COUNT(CASE WHEN e.status = 'COMPLETED' THEN 1 END) * 100.0 / NULLIF(COUNT(e.enrollment_id), 0), 1) AS avg_completion_rate
FROM courses c
LEFT JOIN enrollments e ON c.course_id = e.course_id
LEFT JOIN assessments a ON c.course_id = a.course_id
LEFT JOIN assessment_attempts aa ON a.assessment_id = aa.assessment_id
GROUP BY c.difficulty_level
ORDER BY FIELD(c.difficulty_level, 'BEGINNER', 'INTERMEDIATE', 'ADVANCED');`,
    queryFn: async () => {
      const [rows] = await pool.execute(REPORTS[10].sql);
      return rows;
    },
  },
};

// List available reports metadata
async function getReportsList(req, res) {
  const list = Object.values(REPORTS).map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
  }));
  return res.json({ success: true, reports: list });
}

// Execute specific report
async function executeReport(req, res) {
  try {
    const reportId = parseInt(req.params.id, 10);
    const report = REPORTS[reportId];

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found.' });
    }

    const data = await report.queryFn(req.query);

    return res.json({
      success: true,
      report: {
        id: report.id,
        title: report.title,
        description: report.description,
        sql: report.sql,
      },
      data,
    });
  } catch (error) {
    console.error('Error in executeReport:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  getReportsList,
  executeReport,
};
