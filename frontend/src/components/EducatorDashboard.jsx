import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import DBMSQueryLab from './DBMSQueryLab';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  LineChart,
  Line
} from 'recharts';
import { 
  BookOpen, 
  Plus, 
  Users, 
  Activity, 
  Terminal, 
  Layers, 
  Calendar, 
  CheckCircle, 
  Clock, 
  Award,
  TrendingUp,
  FileText,
  Edit,
  Trash2,
  AlertCircle,
  HelpCircle,
  Check
} from 'lucide-react';

export default function EducatorDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'my-courses' | 'create-course' | 'analytics' | 'attendance' | 'query-lab'

  // Dashboard Stats State
  const [statsData, setStatsData] = useState(null);
  const [myCourses, setMyCourses] = useState([]);
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState(null);

  // Course Creation Wizard State
  const [newCourse, setNewCourse] = useState({
    course_code: '',
    title: '',
    description: '',
    domain_id: 1,
    difficulty_level: 'BEGINNER',
    duration_hours: 40,
    pass_percentage: 60.0,
    is_published: true,
    syllabus_text: '',
    prerequisites: [],
  });

  // Course Selected for Student Analytics & Attendance
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [courseStudents, setCourseStudents] = useState([]);
  const [courseSessions, setCourseSessions] = useState([]);

  // Session Creation State
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [newSession, setNewSession] = useState({
    session_title: '',
    session_date: new Date().toISOString().split('T')[0],
    start_time: '10:00',
    end_time: '11:00',
    room_or_link: 'Hall A-101',
  });

  // New Assessment Creation Modal State
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [newAssessment, setNewAssessment] = useState({
    course_id: '',
    title: '',
    type: 'TOPIC_TEST',
    duration_minutes: 30,
    pass_marks: 60,
    questions: [
      {
        question_text: '',
        marks: 10,
        explanation: '',
        options: [
          { option_text: '', is_correct: true },
          { option_text: '', is_correct: false },
          { option_text: '', is_correct: false },
          { option_text: '', is_correct: false },
        ]
      }
    ]
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [statsRes, coursesRes, domainsRes] = await Promise.all([
        api.get('/educator/dashboard'),
        api.get('/courses/educator/my-courses'),
        api.get('/domains'),
      ]);

      if (statsRes.data.success) setStatsData(statsRes.data);
      if (coursesRes.data.success) {
        setMyCourses(coursesRes.data.courses);
        if (coursesRes.data.courses.length > 0) {
          setSelectedCourseId(coursesRes.data.courses[0].course_id);
          loadCourseStudentAnalytics(coursesRes.data.courses[0].course_id);
          loadCourseSessions(coursesRes.data.courses[0].course_id);
        }
      }
      if (domainsRes.data.success) setDomains(domainsRes.data.domains);
    } catch (err) {
      console.error('Failed to load educator data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadCourseStudentAnalytics = async (courseId) => {
    try {
      const res = await api.get(`/educator/courses/${courseId}/students`);
      if (res.data.success) {
        setCourseStudents(res.data.students);
      }
    } catch (err) {
      console.error('Failed to load student analytics:', err);
    }
  };

  const loadCourseSessions = async (courseId) => {
    try {
      const res = await api.get(`/educator/courses/${courseId}/sessions`);
      if (res.data.success) {
        setCourseSessions(res.data.sessions);
      }
    } catch (err) {
      console.error('Failed to load course sessions:', err);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/courses', newCourse);
      if (res.data.success) {
        setStatusMessage({ type: 'success', text: `Course ${newCourse.course_code} created successfully!` });
        setActiveTab('my-courses');
        setNewCourse({
          course_code: '',
          title: '',
          description: '',
          domain_id: 1,
          difficulty_level: 'BEGINNER',
          duration_hours: 40,
          pass_percentage: 60.0,
          is_published: true,
          syllabus_text: '',
          prerequisites: [],
        });
        fetchInitialData();
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || 'Failed to create course.' });
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/educator/sessions', {
        ...newSession,
        course_id: selectedCourseId,
      });
      if (res.data.success) {
        setStatusMessage({ type: 'success', text: 'Course session created successfully.' });
        setShowSessionModal(false);
        loadCourseSessions(selectedCourseId);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create session.');
    }
  };

  const handleCreateAssessment = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/assessments', {
        ...newAssessment,
        course_id: selectedCourseId,
      });
      if (res.data.success) {
        setStatusMessage({ type: 'success', text: 'Assessment created with questions and options.' });
        setShowAssessmentModal(false);
        fetchInitialData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create assessment.');
    }
  };

  const addQuestionField = () => {
    setNewAssessment((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          question_text: '',
          marks: 10,
          explanation: '',
          options: [
            { option_text: '', is_correct: true },
            { option_text: '', is_correct: false },
            { option_text: '', is_correct: false },
            { option_text: '', is_correct: false },
          ]
        }
      ]
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center space-x-2 text-indigo-400 font-bold text-xs uppercase tracking-wider mb-2">
          <BookOpen className="w-4 h-4" /> Faculty Academic Administration
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Educator Curriculum & Analytics Portal
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Faculty Author: <span className="text-white font-semibold">{user.fullName}</span> • Employee ID: <span className="text-white font-semibold">{user.profile?.employeeId}</span> • Department: <span className="text-white font-semibold">{user.profile?.department}</span>
        </p>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center ${
              activeTab === 'dashboard' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Activity className="w-4 h-4 mr-1.5" /> Dashboard & Stats
          </button>

          <button
            onClick={() => setActiveTab('my-courses')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center ${
              activeTab === 'my-courses' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-4 h-4 mr-1.5" /> My Courses ({myCourses.length})
          </button>

          <button
            onClick={() => setActiveTab('create-course')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center ${
              activeTab === 'create-course' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Plus className="w-4 h-4 mr-1.5" /> Create Course Wizard
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center ${
              activeTab === 'analytics' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Users className="w-4 h-4 mr-1.5" /> Student Performance
          </button>

          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center ${
              activeTab === 'attendance' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4 mr-1.5" /> Sessions & Attendance
          </button>

          <button
            onClick={() => setActiveTab('query-lab')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center ${
              activeTab === 'query-lab' ? 'bg-indigo-600 text-white shadow-md' : 'text-indigo-300 bg-indigo-950/60 hover:bg-indigo-900'
            }`}
          >
            <Terminal className="w-4 h-4 mr-1.5" /> DBMS Query & Analytics Lab
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-2xl border text-sm flex items-center justify-between ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} className="text-xs font-bold underline">
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: DASHBOARD STATS */}
      {activeTab === 'dashboard' && statsData && (
        <div className="space-y-6">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Courses Uploaded</span>
              <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
                {statsData.stats.totalCourses}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Total Students</span>
              <span className="text-2xl font-black text-indigo-600 mt-1 block">
                {statsData.stats.totalEnrollments}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Average Score</span>
              <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
                {statsData.stats.avgAssessmentScore}%
              </span>
            </div>
            <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Completion Rate</span>
              <span className="text-2xl font-black text-emerald-600 mt-1 block">
                {statsData.stats.completionRate}%
              </span>
            </div>
            <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Avg Attendance</span>
              <span className="text-2xl font-black text-blue-600 mt-1 block">
                {statsData.stats.avgAttendancePercentage}%
              </span>
            </div>
          </div>

          {/* Recharts Visual Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Monthly Enrollment Volume Trends
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={statsData.monthlyTrends || []}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="month_label" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} name="Enrollments" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Most Popular Courses & Enrollment Density
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statsData.popularCourses || []}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="course_code" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="enrollments_count" fill="#4f46e5" name="Enrolled Students" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MY COURSES */}
      {activeTab === 'my-courses' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Courses Authored by You</h2>
              <p className="text-xs text-slate-500">Manage curriculum modules, assessment questions, and prerequisite rules.</p>
            </div>
            <button
              onClick={() => setActiveTab('create-course')}
              className="inline-flex items-center px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Create Course
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myCourses.map((c) => (
              <div
                key={c.course_id}
                className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-3"
              >
                <div className="flex justify-between items-start">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                    {c.course_code}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    c.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'
                  }`}>
                    {c.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white">{c.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{c.description}</p>

                <div className="flex items-center space-x-4 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-700">
                  <span>Enrolled: <strong>{c.total_enrolled}</strong></span>
                  <span>Completed: <strong>{c.total_completed}</strong></span>
                  <span>Avg Score: <strong>{c.avg_student_score || 0}%</strong></span>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    onClick={() => {
                      setSelectedCourseId(c.course_id);
                      setShowAssessmentModal(true);
                    }}
                    className="px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl flex items-center"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" /> Add Assessment
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCourseId(c.course_id);
                      loadCourseStudentAnalytics(c.course_id);
                      setActiveTab('analytics');
                    }}
                    className="px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
                  >
                    View Students
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CREATE COURSE WIZARD */}
      {activeTab === 'create-course' && (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-sm max-w-3xl mx-auto space-y-6">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create New Course</h2>
            <p className="text-xs text-slate-500">
              Fill in curriculum details, prerequisite constraints, and pass benchmarks.
            </p>
          </div>

          <form onSubmit={handleCreateCourse} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Course Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS205"
                  value={newCourse.course_code}
                  onChange={(e) => setNewCourse({ ...newCourse, course_code: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Domain Category</label>
                <select
                  value={newCourse.domain_id}
                  onChange={(e) => setNewCourse({ ...newCourse, domain_id: parseInt(e.target.value, 10) })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                >
                  {domains.map((d) => (
                    <option key={d.domain_id} value={d.domain_id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Course Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Distributed Consensus & Raft Protocols"
                value={newCourse.title}
                onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Description</label>
              <textarea
                rows="3"
                required
                value={newCourse.description}
                onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Difficulty Level</label>
                <select
                  value={newCourse.difficulty_level}
                  onChange={(e) => setNewCourse({ ...newCourse, difficulty_level: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Duration (Hours)</label>
                <input
                  type="number"
                  min="1"
                  value={newCourse.duration_hours}
                  onChange={(e) => setNewCourse({ ...newCourse, duration_hours: parseInt(e.target.value, 10) })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Pass Mark Benchmark (%)</label>
                <input
                  type="number"
                  min="40"
                  max="100"
                  value={newCourse.pass_percentage}
                  onChange={(e) => setNewCourse({ ...newCourse, pass_percentage: parseFloat(e.target.value) })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Select Required Prerequisites</label>
              <select
                multiple
                value={newCourse.prerequisites}
                onChange={(e) => {
                  const values = Array.from(e.target.selectedOptions, (option) => option.value);
                  setNewCourse({ ...newCourse, prerequisites: values });
                }}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 h-28"
              >
                {myCourses.map((mc) => (
                  <option key={mc.course_id} value={mc.course_id}>{mc.course_code} - {mc.title}</option>
                ))}
              </select>
              <span className="text-[11px] text-slate-400 mt-1 block">Hold Ctrl/Cmd to select multiple prerequisites.</span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Syllabus Outline Text</label>
              <textarea
                rows="4"
                placeholder="Unit 1: Overview\nUnit 2: Implementation"
                value={newCourse.syllabus_text}
                onChange={(e) => setNewCourse({ ...newCourse, syllabus_text: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setActiveTab('my-courses')}
                className="px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md"
              >
                Publish Course
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: STUDENT PERFORMANCE ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Student Course Roster & Performance</h2>
              <p className="text-xs text-slate-500">Inspect assessment attempts, curriculum progress %, and session attendance.</p>
            </div>

            <select
              value={selectedCourseId || ''}
              onChange={(e) => {
                const cId = parseInt(e.target.value, 10);
                setSelectedCourseId(cId);
                loadCourseStudentAnalytics(cId);
              }}
              className="text-xs font-bold bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl px-3 py-2 text-slate-800 dark:text-slate-100"
            >
              {myCourses.map((c) => (
                <option key={c.course_id} value={c.course_id}>{c.course_code} - {c.title}</option>
              ))}
            </select>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
            {courseStudents.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400">
                No students enrolled in this course yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700 text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-750">
                    <tr className="text-slate-500 font-bold uppercase tracking-wider">
                      <th className="py-3 px-4">Roll Number</th>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Enrolled On</th>
                      <th className="py-3 px-4">Curriculum Progress</th>
                      <th className="py-3 px-4">Avg Score</th>
                      <th className="py-3 px-4">Final Exam Score</th>
                      <th className="py-3 px-4">Attendance</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {courseStudents.map((stu) => (
                      <tr key={stu.student_id} className="hover:bg-slate-50 dark:hover:bg-slate-750">
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{stu.roll_number}</td>
                        <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">{stu.full_name}</td>
                        <td className="py-3 px-4 text-slate-500">{new Date(stu.enrollment_date).toLocaleDateString()}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold">{stu.progress_percentage}%</span>
                            <div className="w-16 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${stu.progress_percentage}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-bold text-indigo-600">{stu.avg_score ? `${stu.avg_score}%` : 'N/A'}</td>
                        <td className="py-3 px-4 font-bold">{stu.final_exam_score ? `${stu.final_exam_score}%` : 'Pending'}</td>
                        <td className="py-3 px-4 font-semibold">{stu.attendance_percentage ? `${stu.attendance_percentage}%` : 'N/A'}</td>
                        <td className="py-3 px-4 text-right">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            stu.enrollment_status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {stu.enrollment_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: ATTENDANCE & SESSIONS */}
      {activeTab === 'attendance' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Classroom Sessions & Attendance</h2>
              <p className="text-xs text-slate-500">Record and review attendance logs for enrolled course cohorts.</p>
            </div>

            <div className="flex items-center space-x-3">
              <select
                value={selectedCourseId || ''}
                onChange={(e) => {
                  const cId = parseInt(e.target.value, 10);
                  setSelectedCourseId(cId);
                  loadCourseSessions(cId);
                }}
                className="text-xs font-bold bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl px-3 py-2 text-slate-800 dark:text-slate-100"
              >
                {myCourses.map((c) => (
                  <option key={c.course_id} value={c.course_id}>{c.course_code} - {c.title}</option>
                ))}
              </select>

              <button
                onClick={() => setShowSessionModal(true)}
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm flex items-center"
              >
                <Plus className="w-4 h-4 mr-1" /> New Session
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courseSessions.map((sess) => (
              <div
                key={sess.session_id}
                className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-3"
              >
                <div className="flex justify-between items-start">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">{sess.session_title}</span>
                  <span className="text-xs font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2.5 py-0.5 rounded-lg">
                    {new Date(sess.session_date).toLocaleDateString()}
                  </span>
                </div>

                <div className="text-xs text-slate-500 space-y-1">
                  <p>Time: {sess.start_time} - {sess.end_time} • Venue: {sess.room_or_link}</p>
                  <p>Attendance: <strong>{sess.present_count}</strong> students present</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: DBMS QUERY & ANALYTICS LAB */}
      {activeTab === 'query-lab' && <DBMSQueryLab />}

      {/* Modal: New Course Session */}
      {showSessionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateSession} className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Create Course Session</h3>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Session Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Lecture 05: Relational Algebra & Joins"
                value={newSession.session_title}
                onChange={(e) => setNewSession({ ...newSession, session_title: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Session Date</label>
              <input
                type="date"
                required
                value={newSession.session_date}
                onChange={(e) => setNewSession({ ...newSession, session_date: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Start Time</label>
                <input
                  type="time"
                  required
                  value={newSession.start_time}
                  onChange={(e) => setNewSession({ ...newSession, start_time: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">End Time</label>
                <input
                  type="time"
                  required
                  value={newSession.end_time}
                  onChange={(e) => setNewSession({ ...newSession, end_time: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Classroom / Link</label>
              <input
                type="text"
                required
                value={newSession.room_or_link}
                onChange={(e) => setNewSession({ ...newSession, room_or_link: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSessionModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
              >
                Schedule Session
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: New Assessment */}
      {showAssessmentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleCreateAssessment} className="bg-white dark:bg-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Create Assessment Test</h3>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Assessment Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Relational Calculus & 3NF Quiz"
                value={newAssessment.title}
                onChange={(e) => setNewAssessment({ ...newAssessment, title: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Type</label>
                <select
                  value={newAssessment.type}
                  onChange={(e) => setNewAssessment({ ...newAssessment, type: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                >
                  <option value="TOPIC_TEST">Topic Test</option>
                  <option value="DAILY_PRACTICE">Daily Practice</option>
                  <option value="FINAL_EXAM">Final Exam</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Duration (Mins)</label>
                <input
                  type="number"
                  value={newAssessment.duration_minutes}
                  onChange={(e) => setNewAssessment({ ...newAssessment, duration_minutes: parseInt(e.target.value, 10) })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Pass Mark (%)</label>
                <input
                  type="number"
                  value={newAssessment.pass_marks}
                  onChange={(e) => setNewAssessment({ ...newAssessment, pass_marks: parseInt(e.target.value, 10) })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>
            </div>

            {/* Questions Builder */}
            <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-700">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">MCQ Questions</span>
                <button
                  type="button"
                  onClick={addQuestionField}
                  className="text-xs font-bold text-indigo-600 hover:underline flex items-center"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Add Question
                </button>
              </div>

              {newAssessment.questions.map((q, qIndex) => (
                <div key={qIndex} className="p-4 bg-slate-50 dark:bg-slate-750 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-indigo-600">Question {qIndex + 1}</span>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Enter question text"
                    value={q.question_text}
                    onChange={(e) => {
                      const updated = [...newAssessment.questions];
                      updated[qIndex].question_text = e.target.value;
                      setNewAssessment({ ...newAssessment, questions: updated });
                    }}
                    className="w-full text-xs border border-slate-300 dark:border-slate-600 rounded-xl p-2 bg-white dark:bg-slate-700"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt, oIndex) => (
                      <div key={oIndex} className="flex items-center space-x-1.5">
                        <input
                          type="radio"
                          name={`q_${qIndex}_correct`}
                          checked={opt.is_correct}
                          onChange={() => {
                            const updated = [...newAssessment.questions];
                            updated[qIndex].options.forEach((o, i) => { o.is_correct = i === oIndex; });
                            setNewAssessment({ ...newAssessment, questions: updated });
                          }}
                        />
                        <input
                          type="text"
                          required
                          placeholder={`Option ${oIndex + 1}`}
                          value={opt.option_text}
                          onChange={(e) => {
                            const updated = [...newAssessment.questions];
                            updated[qIndex].options[oIndex].option_text = e.target.value;
                            setNewAssessment({ ...newAssessment, questions: updated });
                          }}
                          className="w-full text-[11px] border border-slate-300 dark:border-slate-600 rounded-lg p-1.5 bg-white dark:bg-slate-700"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setShowAssessmentModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
              >
                Save Assessment
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
