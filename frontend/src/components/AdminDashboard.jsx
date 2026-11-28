import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  BookOpen, 
  Layers, 
  Plus, 
  Trash2, 
  CheckCircle, 
  AlertCircle,
  Users,
  Shield,
  Clock,
  MapPin
} from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('courses'); // 'courses' | 'sections' | 'prereqs'
  
  // Data states
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [sections, setSections] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [instructors, setInstructors] = useState([]);
  
  // Form states
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [newCourse, setNewCourse] = useState({
    course_code: '',
    title: '',
    credits: 4,
    department_id: 1,
    description: '',
  });

  const [showSectionForm, setShowSectionForm] = useState(false);
  const [newSection, setNewSection] = useState({
    course_id: '',
    instructor_id: '',
    section_number: '01',
    semester: 'FALL',
    year: 2026,
    time_slot: 'MWF_09_10',
    room: 'Hall A-101',
    max_capacity: 30,
  });

  const [showPrereqForm, setShowPrereqForm] = useState(false);
  const [newPrereq, setNewPrereq] = useState({
    course_id: '',
    prerequisite_course_id: '',
    min_grade: 'C',
  });

  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [statsRes, courseRes, secRes, deptRes, instRes] = await Promise.all([
        api.get('/departments/stats'),
        api.get('/courses'),
        api.get('/sections?semester=FALL&year=2026'),
        api.get('/departments'),
        api.get('/departments/instructors'),
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (courseRes.data.success) setCourses(courseRes.data.courses);
      if (secRes.data.success) setSections(secRes.data.sections);
      if (deptRes.data.success) setDepartments(deptRes.data.departments);
      if (instRes.data.success) setInstructors(instRes.data.instructors);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await api.post('/courses', newCourse);
      setStatusMessage({ type: 'success', text: `Course ${newCourse.course_code} created successfully.` });
      setShowCourseForm(false);
      setNewCourse({ course_code: '', title: '', credits: 4, department_id: 1, description: '' });
      fetchAdminData();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || 'Failed to create course.' });
    }
  };

  const handleCreateSection = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sections', newSection);
      setStatusMessage({ type: 'success', text: `Section created successfully.` });
      setShowSectionForm(false);
      fetchAdminData();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || 'Failed to create section.' });
    }
  };

  const handleAddPrerequisite = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/courses/${newPrereq.course_id}/prerequisites`, {
        prerequisite_course_id: newPrereq.prerequisite_course_id,
        min_grade: newPrereq.min_grade,
      });
      setStatusMessage({ type: 'success', text: 'Prerequisite rule attached successfully.' });
      setShowPrereqForm(false);
      fetchAdminData();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || 'Failed to link prerequisite.' });
    }
  };

  const handleDeletePrerequisite = async (courseId, prereqId) => {
    if (!window.confirm('Delete this prerequisite rule?')) return;
    try {
      await api.delete(`/courses/${courseId}/prerequisites/${prereqId}`);
      setStatusMessage({ type: 'success', text: 'Prerequisite rule removed.' });
      fetchAdminData();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || 'Failed to delete prerequisite.' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center space-x-2 text-xs font-semibold text-purple-300 uppercase tracking-wider mb-2">
          <Shield className="w-4 h-4" /> Academic Administration & Governance
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Curriculum & Prerequisite Rule Management
        </h1>
        <p className="text-sm text-purple-200 mt-1">
          Administrator: <span className="text-white font-semibold">{user.fullName}</span> • System Role: <span className="text-white font-semibold">SUPER_ADMIN</span>
        </p>

        {/* Quick Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-6 border-t border-purple-700/50 text-xs">
            <div className="bg-purple-800/40 p-3 rounded-xl border border-purple-600/30">
              <span className="text-purple-300 block">Total Students</span>
              <span className="text-xl font-bold text-white mt-1 block">{stats.totalStudents}</span>
            </div>
            <div className="bg-purple-800/40 p-3 rounded-xl border border-purple-600/30">
              <span className="text-purple-300 block">Faculty Members</span>
              <span className="text-xl font-bold text-white mt-1 block">{stats.totalInstructors}</span>
            </div>
            <div className="bg-purple-800/40 p-3 rounded-xl border border-purple-600/30">
              <span className="text-purple-300 block">Active Courses</span>
              <span className="text-xl font-bold text-white mt-1 block">{stats.totalCourses}</span>
            </div>
            <div className="bg-purple-800/40 p-3 rounded-xl border border-purple-600/30">
              <span className="text-purple-300 block">Open Sections</span>
              <span className="text-xl font-bold text-white mt-1 block">{stats.activeSections}</span>
            </div>
            <div className="bg-purple-800/40 p-3 rounded-xl border border-purple-600/30">
              <span className="text-purple-300 block">Enrollments</span>
              <span className="text-xl font-bold text-emerald-300 mt-1 block">{stats.activeEnrollments}</span>
            </div>
          </div>
        )}
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-2xl border text-sm flex items-center justify-between ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center space-x-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600" />
            )}
            <span className="font-medium">{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs font-bold underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Admin Tab Switching */}
      <div className="flex space-x-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('courses')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'courses' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Courses & Prerequisites
        </button>
        <button
          onClick={() => setActiveTab('sections')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'sections' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Semester Sections & Seats
        </button>
      </div>

      {/* TAB 1: COURSES & PREREQUISITES */}
      {activeTab === 'courses' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">University Course Catalog</h2>
              <p className="text-xs text-slate-500">
                Manage curriculum courses and establish strict prerequisite dependency chains.
              </p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowPrereqForm(true)}
                className="inline-flex items-center px-3.5 py-2 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-xl border border-purple-200"
              >
                <Plus className="w-4 h-4 mr-1" /> Add Prerequisite Rule
              </button>
              <button
                onClick={() => setShowCourseForm(true)}
                className="inline-flex items-center px-3.5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm"
              >
                <Plus className="w-4 h-4 mr-1" /> New Course
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Credits</th>
                  <th className="py-3 px-4">Prerequisites</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((c) => (
                  <tr key={c.course_id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{c.course_code}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{c.title}</td>
                    <td className="py-3.5 px-4 text-slate-600">{c.dept_name}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-700">{c.credits}</td>
                    <td className="py-3.5 px-4">
                      {c.prerequisites && c.prerequisites.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {c.prerequisites.map((p) => (
                            <span
                              key={p.prerequisiteCourseId}
                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200"
                            >
                              {p.courseCode} (Min: {p.minGrade})
                              <button
                                onClick={() => handleDeletePrerequisite(c.course_id, p.prerequisiteCourseId)}
                                title="Remove prerequisite"
                                className="ml-1 text-rose-500 hover:text-rose-700"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">None (Entry-Level)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: SECTIONS & SEATS */}
      {activeTab === 'sections' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Fall 2026 Course Offerings & Sections</h2>
              <p className="text-xs text-slate-500">
                Define time slots, assign faculty instructors, and set room seat limits.
              </p>
            </div>
            <button
              onClick={() => setShowSectionForm(true)}
              className="inline-flex items-center px-3.5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm"
            >
              <Plus className="w-4 h-4 mr-1" /> New Section
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Sec</th>
                  <th className="py-3 px-4">Instructor</th>
                  <th className="py-3 px-4">Time Slot</th>
                  <th className="py-3 px-4">Room</th>
                  <th className="py-3 px-4">Enrolled / Max</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sections.map((s) => (
                  <tr key={s.section_id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {s.course_code} — <span className="font-normal text-slate-600">{s.course_title}</span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-purple-700">{s.section_number}</td>
                    <td className="py-3.5 px-4 text-slate-700">{s.instructor_name || 'Unassigned'}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">{s.time_slot}</td>
                    <td className="py-3.5 px-4 text-slate-600">{s.room}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {s.current_enrolled} / {s.max_capacity}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                        s.current_enrolled >= s.max_capacity ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {s.current_enrolled >= s.max_capacity ? 'FULL' : 'OPEN'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: New Course */}
      {showCourseForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateCourse} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Add New Master Course</h3>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Course Code (e.g. CS203)</label>
              <input
                type="text"
                required
                value={newCourse.course_code}
                onChange={(e) => setNewCourse({ ...newCourse, course_code: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Course Title</label>
              <input
                type="text"
                required
                value={newCourse.title}
                onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Credits (1-6)</label>
                <input
                  type="number"
                  min="1"
                  max="6"
                  required
                  value={newCourse.credits}
                  onChange={(e) => setNewCourse({ ...newCourse, credits: parseInt(e.target.value, 10) })}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Department</label>
                <select
                  value={newCourse.department_id}
                  onChange={(e) => setNewCourse({ ...newCourse, department_id: parseInt(e.target.value, 10) })}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  {departments.map((d) => (
                    <option key={d.department_id} value={d.department_id}>{d.dept_code} - {d.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Description</label>
              <textarea
                rows="2"
                value={newCourse.description}
                onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCourseForm(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm"
              >
                Create Course
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: New Prerequisite Rule */}
      {showPrereqForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddPrerequisite} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Define Prerequisite Dependency Rule</h3>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Target Course (Course being taken)</label>
              <select
                required
                value={newPrereq.course_id}
                onChange={(e) => setNewPrereq({ ...newPrereq, course_id: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value="">Select target course</option>
                {courses.map((c) => (
                  <option key={c.course_id} value={c.course_id}>{c.course_code} - {c.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Prerequisite Course (Must be completed first)</label>
              <select
                required
                value={newPrereq.prerequisite_course_id}
                onChange={(e) => setNewPrereq({ ...newPrereq, prerequisite_course_id: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value="">Select required prerequisite</option>
                {courses.map((c) => (
                  <option key={c.course_id} value={c.course_id}>{c.course_code} - {c.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Minimum Benchmark Grade Required</label>
              <select
                value={newPrereq.min_grade}
                onChange={(e) => setNewPrereq({ ...newPrereq, min_grade: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value="A">Grade A (4.0 points)</option>
                <option value="B">Grade B (3.0 points)</option>
                <option value="C">Grade C (2.0 points - Standard Passing)</option>
                <option value="D">Grade D (1.0 points)</option>
              </select>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPrereqForm(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm"
              >
                Link Prerequisite
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: New Section */}
      {showSectionForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateSection} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Open Course Section (Fall 2026)</h3>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Course</label>
              <select
                required
                value={newSection.course_id}
                onChange={(e) => setNewSection({ ...newSection, course_id: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value="">Select course</option>
                {courses.map((c) => (
                  <option key={c.course_id} value={c.course_id}>{c.course_code} - {c.title}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Section No.</label>
                <input
                  type="text"
                  required
                  value={newSection.section_number}
                  onChange={(e) => setNewSection({ ...newSection, section_number: e.target.value })}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Max Capacity</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={newSection.max_capacity}
                  onChange={(e) => setNewSection({ ...newSection, max_capacity: e.target.value })}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Instructor</label>
              <select
                value={newSection.instructor_id}
                onChange={(e) => setNewSection({ ...newSection, instructor_id: e.target.value })}
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value="">Select Instructor (Optional)</option>
                {instructors.map((i) => (
                  <option key={i.user_id} value={i.user_id}>{i.full_name} ({i.dept_code})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Time Slot</label>
                <select
                  value={newSection.time_slot}
                  onChange={(e) => setNewSection({ ...newSection, time_slot: e.target.value })}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  <option value="MWF_09_10">MWF 09:00 - 10:00</option>
                  <option value="MWF_10_11">MWF 10:00 - 11:00</option>
                  <option value="MWF_11_12">MWF 11:00 - 12:00</option>
                  <option value="TTH_09_10">TTH 09:00 - 10:30</option>
                  <option value="TTH_11_12">TTH 11:00 - 12:30</option>
                  <option value="TTH_14_15">TTH 14:00 - 15:30</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Classroom / Room</label>
                <input
                  type="text"
                  required
                  value={newSection.room}
                  onChange={(e) => setNewSection({ ...newSection, room: e.target.value })}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSectionForm(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm"
              >
                Open Section
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
