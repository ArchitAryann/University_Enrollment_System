const { pool } = require('../config/db');

// Get all certificates earned by logged-in student
async function getMyCertificates(req, res) {
  try {
    const studentId = req.user.id;

    const [certificates] = await pool.execute(
      `SELECT 
          cert.*,
          c.course_code,
          c.title AS course_title,
          c.duration_hours,
          d.name AS domain_name,
          u.full_name AS student_name,
          inst.full_name AS educator_name
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.course_id
       JOIN domains d ON c.domain_id = d.domain_id
       JOIN users u ON cert.student_id = u.user_id
       JOIN users inst ON c.educator_id = inst.user_id
       WHERE cert.student_id = ?
       ORDER BY cert.issue_date DESC`,
      [studentId]
    );

    return res.json({ success: true, certificates });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Get single certificate by ID or Code (for printable certificate view)
async function getCertificateByCode(req, res) {
  try {
    const { code } = req.params;

    const [certificates] = await pool.execute(
      `SELECT 
          cert.*,
          c.course_code,
          c.title AS course_title,
          c.duration_hours,
          d.name AS domain_name,
          u.full_name AS student_name,
          sp.roll_number,
          sp.college,
          inst.full_name AS educator_name,
          ep.designation AS educator_designation
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.course_id
       JOIN domains d ON c.domain_id = d.domain_id
       JOIN users u ON cert.student_id = u.user_id
       LEFT JOIN student_profiles sp ON u.user_id = sp.student_id
       JOIN users inst ON c.educator_id = inst.user_id
       LEFT JOIN educator_profiles ep ON inst.user_id = ep.educator_id
       WHERE cert.certificate_code = ? OR cert.certificate_id = ?`,
      [code, parseInt(code, 10) || 0]
    );

    if (certificates.length === 0) {
      return res.status(404).json({ success: false, message: 'Certificate not found.' });
    }

    return res.json({ success: true, certificate: certificates[0] });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  getMyCertificates,
  getCertificateByCode,
};
