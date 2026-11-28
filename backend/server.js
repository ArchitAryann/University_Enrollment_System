const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { testConnection } = require('./src/config/db');

dotenv.config();

const authRoutes = require('./src/routes/authRoutes');
const courseRoutes = require('./src/routes/courseRoutes');
const enrollmentRoutes = require('./src/routes/enrollmentRoutes');
const assessmentRoutes = require('./src/routes/assessmentRoutes');
const collegeRoutes = require('./src/routes/collegeRoutes');
const studentRoutes = require('./src/routes/studentRoutes');
const educatorRoutes = require('./src/routes/educatorRoutes');
const analyticsLabRoutes = require('./src/routes/analyticsLabRoutes');
const certificateRoutes = require('./src/routes/certificateRoutes');
const domainRoutes = require('./src/routes/domainRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/college', collegeRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/educator', educatorRoutes);
app.use('/api/analytics-lab', analyticsLabRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/domains', domainRoutes);

// System Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'University Course Enrollment & Prerequisite Engine API',
  });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An unexpected error occurred on the server.',
  });
});

// Start Express Server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  await testConnection();
});

module.exports = app;
