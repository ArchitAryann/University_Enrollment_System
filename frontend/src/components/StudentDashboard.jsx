import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import PrerequisiteModal from './PrerequisiteModal';
import CourseLearningHub from './CourseLearningHub';
import CollegeAcademicTracker from './CollegeAcademicTracker';
import StudentPerformanceDashboard from './StudentPerformanceDashboard';
import CalendarStudyPlanner from './CalendarStudyPlanner';
import StudentProfile from './StudentProfile';
import { 
  BookOpen, 
  PlayCircle, 
  Building2, 
  Activity, 
  Calendar, 
  User, 
  Search, 
  Filter, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  Award,
  CheckCircle,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'my-courses' | 'college-tracker' | 'performance' | 'calendar' | 'profile'

  // Catalog State
  const [courses, setCourses] = useState([]);
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [recommendedOnly, setRecommendedOnly] = useState(false);

  // Prerequisite check modal
  const [prereqModalOpen, setPrereqModalOpen] = useState(false);
  const [prereqData, setPrereqData] = useState(null);

  // Learning Hub Modal
  const [learningHubOpen, setLearningHubOpen] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState(null);

  // Enrolled courses count
  const [enrolledCourses, setEnrolledCourses] = useState([]);

  useEffect(() => {
    fetchDomains();
    fetchCourses();
    fetchEnrolledCourses();
  }, [searchTerm, selectedDomain, selectedDifficulty, recommendedOnly]);

  const fetchDomains = async () => {
    try {
      const res = await api.get('/domains');
      if (res.data.success) setDomains(res.data.domains);
    } catch (e) {
      console.error('Failed to load domains:', e);
    }
  };

  const fetchCourses = async () => {
    setLoading(true);
    try {
      let url = `/courses?search=${encodeURIComponent(searchTerm)}`;
      if (selectedDomain) url += `&domainId=${selectedDomain}`;
      if (selectedDifficulty) url += `&difficulty=${selectedDifficulty}`;
      if (recommendedOnly) url += `&isRecommended=true`;

      const res = await api.get(url);
      if (res.data.success) {
        setCourses(res.data.courses);
      }
    } catch (err) {
      console.error('Failed to load courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrolledCourses = async () => {
    try {
      const res = await api.get('/enrollments/my-courses');
      if (res.data.success) {
        setEnrolledCourses(res.data.enrollments);
      }
    } catch (e) {
      console.error('Failed to load enrolled courses:', e);
    }
  };

  const handleVerifyPrerequisites = async (courseId) => {
    try {
      const res = await api.post('/enrollments/validate', { course_id: courseId });
      if (res.data.success) {
        setPrereqData(res.data);
        setPrereqModalOpen(true);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Prerequisite validation failed.');
    }
  };

  const handleEnrollCourse = async (courseId) => {
    try {
      const res = await api.post('/enrollments/enroll', { course_id: courseId });
      if (res.data.success) {
        alert(res.data.message);
        fetchCourses();
        fetchEnrolledCourses();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Enrollment rejected.');
    }
  };

  const openLearningHub = (courseId) => {
    setActiveCourseId(courseId);
    setLearningHubOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Responsive Layout with Modern Sidebar */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Sidebar Navigation */}
        <aside className="lg:w-64 flex-shrink-0">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm sticky top-20 space-y-1.5">
            
            <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              Student Navigation
            </div>

            <button
              onClick={() => setActiveTab('catalog')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'catalog'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 dark:shadow-none'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <BookOpen className="w-4 h-4" />
                <span>Course Catalog</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('my-courses')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'my-courses'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 dark:shadow-none'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <PlayCircle className="w-4 h-4" />
                <span>My Learning Hub</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === 'my-courses' ? 'bg-indigo-700 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}>
                {enrolledCourses.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('college-tracker')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'college-tracker'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 dark:shadow-none'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Building2 className="w-4 h-4" />
                <span>College Tracker</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('performance')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'performance'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 dark:shadow-none'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Activity className="w-4 h-4" />
                <span>Analytics & Streak</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'calendar'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 dark:shadow-none'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Calendar className="w-4 h-4" />
                <span>Study Planner</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition-all ${
                activeTab === 'profile'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 dark:shadow-none'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <User className="w-4 h-4" />
                <span>Profile & Settings</span>
              </div>
            </button>

          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          
          {/* TAB 1: COURSE CATALOG */}
          {activeTab === 'catalog' && (
            <div className="space-y-6">
              
              {/* Search & Filter Bar */}
              <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  
                  {/* Search input */}
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      placeholder="Search courses by code, title, or keywords..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Domain Category Filter */}
                  <select
                    value={selectedDomain}
                    onChange={(e) => setSelectedDomain(e.target.value)}
                    className="text-xs font-bold bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 rounded-2xl px-3 py-2.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">All Categories</option>
                    {domains.map((d) => (
                      <option key={d.domain_id} value={d.domain_id}>{d.name}</option>
                    ))}
                  </select>

                  {/* Difficulty Filter */}
                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="text-xs font-bold bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 rounded-2xl px-3 py-2.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">All Difficulties</option>
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>

                  {/* Interest Match Toggle */}
                  <button
                    onClick={() => setRecommendedOnly(!recommendedOnly)}
                    className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-center transition-colors ${
                      recommendedOnly
                        ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-500" />
                    Recommended
                  </button>

                </div>
              </div>

              {/* Course Cards Grid */}
              {loading ? (
                <div className="p-12 text-center text-xs text-slate-400">Loading catalog courses...</div>
              ) : courses.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700">
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400">No courses match your search criteria.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {courses.map((c) => {
                    const isEnrolled = !!c.my_enrollment_status;
                    return (
                      <div
                        key={c.course_id}
                        className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                      >
                        <div>
                          {/* Image banner */}
                          <div className="h-36 bg-slate-900 relative overflow-hidden">
                            <img
                              src={c.thumbnail_url || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500'}
                              alt={c.title}
                              className="w-full h-full object-cover opacity-80"
                            />
                            <div className="absolute top-3 left-3 flex space-x-1.5">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-900/80 text-white backdrop-blur-sm">
                                {c.course_code}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                c.difficulty_level === 'BEGINNER' ? 'bg-emerald-500 text-white' :
                                c.difficulty_level === 'INTERMEDIATE' ? 'bg-blue-500 text-white' : 'bg-purple-600 text-white'
                              }`}>
                                {c.difficulty_level}
                              </span>
                            </div>

                            {c.is_interest_match && (
                              <div className="absolute top-3 right-3 bg-amber-500 text-white px-2 py-0.5 rounded-full text-[10px] font-black flex items-center shadow-md">
                                <Sparkles className="w-3 h-3 mr-1" /> Recommended
                              </div>
                            )}
                          </div>

                          <div className="p-5 space-y-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                              {c.title}
                            </h3>

                            <p className="text-xs text-slate-500 line-clamp-2">
                              {c.description}
                            </p>

                            <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pt-1">
                              <p>Instructor: <strong className="text-slate-800 dark:text-slate-200">{c.educator_name}</strong></p>
                              <p>Category: <span>{c.domain_name}</span> • <span>{c.duration_hours} hrs</span></p>
                            </div>

                            {/* Prerequisites badge list */}
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                                Prerequisites:
                              </span>
                              {c.prerequisites && c.prerequisites.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {c.prerequisites.map((p) => (
                                    <span
                                      key={p.prerequisiteCourseId}
                                      className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                                    >
                                      Requires {p.courseCode} (≥ {p.minScorePercentage}%)
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[11px] text-emerald-600 font-semibold">
                                  None (Direct Open Access)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Card Actions */}
                        <div className="p-5 pt-0 flex items-center space-x-2">
                          <button
                            onClick={() => handleVerifyPrerequisites(c.course_id)}
                            className="flex-1 py-2 px-3 text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 rounded-xl transition-colors flex items-center justify-center"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Check Prereqs
                          </button>

                          {isEnrolled ? (
                            <button
                              onClick={() => openLearningHub(c.course_id)}
                              className="py-2 px-4 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-colors flex items-center"
                            >
                              <PlayCircle className="w-3.5 h-3.5 mr-1" /> Learn
                            </button>
                          ) : (
                            <button
                              onClick={() => handleEnrollCourse(c.course_id)}
                              className="py-2 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors"
                            >
                              Enroll
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

          {/* TAB 2: MY ENROLLED COURSES & LEARNING HUB */}
          {activeTab === 'my-courses' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    My Enrolled Courses & Learning Hub
                  </h2>
                  <p className="text-xs text-slate-500">
                    Access lessons, study materials, take assessments, and download course completion certificates.
                  </p>
                </div>
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-3 py-1.5 rounded-xl">
                  {enrolledCourses.length} Registered Courses
                </span>
              </div>

              {enrolledCourses.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 p-12 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
                  <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">You are not enrolled in any courses yet</h3>
                  <button
                    onClick={() => setActiveTab('catalog')}
                    className="mt-4 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
                  >
                    Browse Course Catalog
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {enrolledCourses.map((enr) => (
                    <div
                      key={enr.enrollment_id}
                      className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm space-y-4"
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                          {enr.course_code}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          enr.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {enr.status}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                          {enr.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">Instructor: {enr.educator_name}</p>
                      </div>

                      {/* Progress bar */}
                      <div>
                        <div className="flex justify-between text-xs font-medium mb-1">
                          <span className="text-slate-500">Curriculum Progress</span>
                          <span className="font-bold text-indigo-600">{enr.progress_percentage}%</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-600 h-full rounded-full transition-all"
                            style={{ width: `${enr.progress_percentage}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-slate-400 mt-1 block">
                          {enr.completed_lessons} of {enr.total_lessons} lessons completed
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
                        {enr.certificate_code ? (
                          <span className="text-xs font-bold text-emerald-600 flex items-center">
                            <Award className="w-4 h-4 mr-1 text-emerald-500" /> Grade: {enr.certificate_grade}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Pass final exam to earn cert</span>
                        )}

                        <button
                          onClick={() => openLearningHub(enr.course_id)}
                          className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors flex items-center"
                        >
                          <PlayCircle className="w-4 h-4 mr-1.5" /> Continue Learning
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: COLLEGE ACADEMIC TRACKER */}
          {activeTab === 'college-tracker' && <CollegeAcademicTracker />}

          {/* TAB 4: PERFORMANCE & STREAK DASHBOARD */}
          {activeTab === 'performance' && <StudentPerformanceDashboard />}

          {/* TAB 5: CALENDAR STUDY PLANNER */}
          {activeTab === 'calendar' && <CalendarStudyPlanner />}

          {/* TAB 6: PROFILE & SETTINGS */}
          {activeTab === 'profile' && <StudentProfile />}

        </main>
      </div>

      {/* Prerequisite Verification Modal */}
      <PrerequisiteModal
        isOpen={prereqModalOpen}
        onClose={() => setPrereqModalOpen(false)}
        data={prereqData}
        onEnroll={handleEnrollCourse}
      />

      {/* Course Learning Hub Modal */}
      <CourseLearningHub
        isOpen={learningHubOpen}
        onClose={() => setLearningHubOpen(false)}
        courseId={activeCourseId}
        onCourseUpdated={() => {
          fetchCourses();
          fetchEnrolledCourses();
        }}
      />
    </div>
  );
}
