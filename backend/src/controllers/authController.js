const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

// Register new student or educator
async function register(req, res) {
  const connection = await pool.getConnection();

  try {
    const {
      email,
      password,
      role = 'STUDENT',
      full_name,
      phone,
      // Student specific
      roll_number,
      college,
      department,
      year = 1,
      semester = 1,
      interests = [], // Array of domain_ids
      // Educator specific
      employee_id,
      designation = 'Professor',
      qualification,
      bio,
    } = req.body;

    if (!email || !password || !full_name) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, and full name are required.',
      });
    }

    if (!['STUDENT', 'EDUCATOR'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be either STUDENT or EDUCATOR.',
      });
    }

    await connection.beginTransaction();

    // Check if email already exists
    const [existing] = await connection.execute('SELECT user_id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing.length > 0) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Insert user
    const [userResult] = await connection.execute(
      `INSERT INTO users (email, password_hash, role, full_name, phone)
       VALUES (?, ?, ?, ?, ?)`,
      [email.trim().toLowerCase(), password_hash, role, full_name.trim(), phone || null]
    );

    const userId = userResult.insertId;

    if (role === 'STUDENT') {
      const studentRoll = roll_number || `STU-${Date.now().toString().slice(-6)}`;
      const studentCollege = college || 'University College of Engineering';
      const studentDept = department || 'Computer Science & Engineering';

      await connection.execute(
        `INSERT INTO student_profiles (student_id, roll_number, college, department, year, semester, bio)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userId, studentRoll, studentCollege, studentDept, year, semester, bio || null]
      );

      // Insert student interests if provided
      if (Array.isArray(interests) && interests.length > 0) {
        for (const domainId of interests) {
          await connection.execute(
            `INSERT IGNORE INTO student_interests (student_id, domain_id) VALUES (?, ?)`,
            [userId, parseInt(domainId, 10)]
          );
        }
      }

      // Log activity
      await connection.execute(
        `INSERT INTO student_activity (student_id, activity_type, description)
         VALUES (?, 'LOGIN', 'Account created and registered as Student')`,
        [userId]
      );
    } else if (role === 'EDUCATOR') {
      const educatorEmp = employee_id || `EMP-${Date.now().toString().slice(-6)}`;
      const educatorCollege = college || 'University College of Engineering';
      const educatorDept = department || 'Computer Science & Engineering';

      await connection.execute(
        `INSERT INTO educator_profiles (educator_id, employee_id, college, department, designation, qualification, bio)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userId, educatorEmp, educatorCollege, educatorDept, designation, qualification || null, bio || null]
      );
    }

    await connection.commit();

    // Create JWT token
    const token = jwt.sign(
      { id: userId, email: email.trim().toLowerCase(), role, full_name: full_name.trim() },
      process.env.JWT_SECRET || 'super_secret_university_enrollment_jwt_key_2026',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.status(201).json({
      success: true,
      message: `Account registered successfully as ${role}!`,
      token,
      user: {
        id: userId,
        email: email.trim().toLowerCase(),
        role,
        fullName: full_name.trim(),
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
}

// Login
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const [rows] = await pool.execute(
      `SELECT u.*, 
          sp.roll_number, sp.college AS student_college, sp.department AS student_department, sp.year, sp.semester, sp.cgpa, sp.bio AS student_bio,
          ep.employee_id, ep.college AS educator_college, ep.department AS educator_department, ep.designation, ep.qualification, ep.bio AS educator_bio
       FROM users u
       LEFT JOIN student_profiles sp ON u.user_id = sp.student_id
       LEFT JOIN educator_profiles ep ON u.user_id = ep.educator_id
       WHERE u.email = ? AND u.is_active = TRUE`,
      [email.trim().toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. User not found.' });
    }

    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const tokenPayload = {
      id: user.user_id,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
    };

    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET || 'super_secret_university_enrollment_jwt_key_2026',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Fetch interests if student
    let interests = [];
    if (user.role === 'STUDENT') {
      const [interestRows] = await pool.execute(
        `SELECT d.domain_id, d.name, d.code, d.icon 
         FROM student_interests si
         JOIN domains d ON si.domain_id = d.domain_id
         WHERE si.student_id = ?`,
        [user.user_id]
      );
      interests = interestRows;

      // Log login activity
      await pool.execute(
        `INSERT INTO student_activity (student_id, activity_type, description)
         VALUES (?, 'LOGIN', 'Logged in to student portal')`,
        [user.user_id]
      );
    }

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.user_id,
        email: user.email,
        role: user.role,
        fullName: user.full_name,
        avatarUrl: user.avatar_url,
        phone: user.phone,
        profile: user.role === 'STUDENT' ? {
          rollNumber: user.roll_number,
          college: user.student_college,
          department: user.student_department,
          year: user.year,
          semester: user.semester,
          cgpa: user.cgpa,
          bio: user.student_bio,
          interests,
        } : {
          employeeId: user.employee_id,
          college: user.educator_college,
          department: user.educator_department,
          designation: user.designation,
          qualification: user.qualification,
          bio: user.educator_bio,
        },
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Get authenticated user details
async function getMe(req, res) {
  try {
    const [rows] = await pool.execute(
      `SELECT u.*, 
          sp.roll_number, sp.college AS student_college, sp.department AS student_department, sp.year, sp.semester, sp.cgpa, sp.bio AS student_bio,
          ep.employee_id, ep.college AS educator_college, ep.department AS educator_department, ep.designation, ep.qualification, ep.bio AS educator_bio
       FROM users u
       LEFT JOIN student_profiles sp ON u.user_id = sp.student_id
       LEFT JOIN educator_profiles ep ON u.user_id = ep.educator_id
       WHERE u.user_id = ?`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const user = rows[0];
    let interests = [];

    if (user.role === 'STUDENT') {
      const [interestRows] = await pool.execute(
        `SELECT d.domain_id, d.name, d.code, d.icon 
         FROM student_interests si
         JOIN domains d ON si.domain_id = d.domain_id
         WHERE si.student_id = ?`,
        [user.user_id]
      );
      interests = interestRows;
    }

    return res.json({
      success: true,
      user: {
        id: user.user_id,
        email: user.email,
        role: user.role,
        fullName: user.full_name,
        avatarUrl: user.avatar_url,
        phone: user.phone,
        profile: user.role === 'STUDENT' ? {
          rollNumber: user.roll_number,
          college: user.student_college,
          department: user.student_department,
          year: user.year,
          semester: user.semester,
          cgpa: user.cgpa,
          bio: user.student_bio,
          interests,
        } : {
          employeeId: user.employee_id,
          college: user.educator_college,
          department: user.educator_department,
          designation: user.designation,
          qualification: user.qualification,
          bio: user.educator_bio,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Update profile
async function updateProfile(req, res) {
  const connection = await pool.getConnection();

  try {
    const userId = req.user.id;
    const { full_name, phone, college, department, year, semester, bio, designation, qualification, interests } = req.body;

    await connection.beginTransaction();

    if (full_name || phone !== undefined) {
      await connection.execute(
        `UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone) WHERE user_id = ?`,
        [full_name, phone, userId]
      );
    }

    if (req.user.role === 'STUDENT') {
      await connection.execute(
        `UPDATE student_profiles 
         SET college = COALESCE(?, college),
             department = COALESCE(?, department),
             year = COALESCE(?, year),
             semester = COALESCE(?, semester),
             bio = COALESCE(?, bio)
         WHERE student_id = ?`,
        [college, department, year, semester, bio, userId]
      );

      // Update interests if provided
      if (Array.isArray(interests)) {
        await connection.execute('DELETE FROM student_interests WHERE student_id = ?', [userId]);
        for (const domainId of interests) {
          await connection.execute(
            'INSERT INTO student_interests (student_id, domain_id) VALUES (?, ?)',
            [userId, parseInt(domainId, 10)]
          );
        }
      }
    } else if (req.user.role === 'EDUCATOR') {
      await connection.execute(
        `UPDATE educator_profiles 
         SET college = COALESCE(?, college),
             department = COALESCE(?, department),
             designation = COALESCE(?, designation),
             qualification = COALESCE(?, qualification),
             bio = COALESCE(?, bio)
         WHERE educator_id = ?`,
        [college, department, designation, qualification, bio, userId]
      );
    }

    await connection.commit();

    return res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
}

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
};
