import React, { useState, useEffect } from 'react';
import api from '../api/client';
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
  Line,
  AreaChart,
  Area
} from 'recharts';
import { 
  Award, 
  Flame, 
  CheckCircle2, 
  BookOpen, 
  TrendingUp, 
  Calendar, 
  Clock, 
  Activity,
  Layers,
  CheckCircle
} from 'lucide-react';

export default function StudentPerformanceDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, [selectedCourseFilter]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const url = selectedCourseFilter 
        ? `/student/analytics?courseId=${selectedCourseFilter}` 
        : `/student/analytics`;
      const res = await api.get(url);
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load performance analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="p-12 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-slate-500">Generating Comprehensive Performance Analytics...</p>
      </div>
    );
  }

  const { summary, enrolledSummary = [], collegeSummary = [], assessmentHistory = [], activities = [], charts } = data;

  return (
    <div className="space-y-6">
      
      {/* Top Controls Bar */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center">
            <Activity className="w-5 h-5 mr-2 text-indigo-600 dark:text-indigo-400" />
            Unified Academic Performance & Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Real-time synchronization across platform skill courses and college semester examinations.
          </p>
        </div>

        {/* Filter Dropdown */}
        <div className="flex items-center space-x-2">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Course Scope:</label>
          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="text-xs font-bold bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl px-3 py-2 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Courses & Subjects</option>
            {enrolledSummary.map((c) => (
              <option key={c.course_id} value={c.course_id}>{c.course_code} - {c.course_title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Statistic Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Platform Average</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-slate-900 dark:text-white mt-2 block">
            {summary.overallPlatformAvg}%
          </span>
          <span className="text-[11px] text-slate-500">Across final & topic assessments</span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Courses Finished</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-emerald-600 mt-2 block">
            {summary.completedCourses} / {summary.totalEnrolled}
          </span>
          <span className="text-[11px] text-slate-500">Certified completions</span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">College Average</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-slate-900 dark:text-white mt-2 block">
            {summary.overallCollegeMarks}%
          </span>
          <span className="text-[11px] text-slate-500">{summary.totalCollegeSubjects} semester subjects</span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Study Streak</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950 flex items-center justify-center text-amber-500">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-amber-500 mt-2 block">
            {summary.studyStreakDays} Days
          </span>
          <span className="text-[11px] text-slate-500">Continuous daily learning</span>
        </div>
      </div>

      {/* Recharts Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Platform Course Performance */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Platform Courses Assessment Scores & Progress
            </h3>
            <p className="text-xs text-slate-500">Comparison of average assessment scores vs syllabus completion %</p>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.performanceChart || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="score" fill="#6366f1" name="Score %" radius={[6, 6, 0, 0]} />
                <Bar dataKey="progress" fill="#10b981" name="Syllabus Progress %" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: College Subjects Marks vs Attendance */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              College Subjects: Marks & Attendance Percentage
            </h3>
            <p className="text-xs text-slate-500">Attendance adherence vs academic assessment results</p>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.collegeMarksChart || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Area type="monotone" dataKey="marks" stroke="#3b82f6" fill="#93c5fd" fillOpacity={0.4} name="Marks %" />
                <Area type="monotone" dataKey="attendance" stroke="#10b981" fill="#a7f3d0" fillOpacity={0.4} name="Attendance %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Two Column Section: Assessment Attempt History & Daily Study Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left (2 cols): Assessment Attempts History */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Recent Assessment History & Submissions
          </h3>

          {assessmentHistory.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No assessments completed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700 text-left text-xs">
                <thead>
                  <tr className="text-slate-500 font-semibold uppercase tracking-wider">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Course</th>
                    <th className="py-2.5 px-3">Assessment</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Score</th>
                    <th className="py-2.5 px-3 text-right">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {assessmentHistory.map((att) => (
                    <tr key={att.attempt_id} className="hover:bg-slate-50 dark:hover:bg-slate-750">
                      <td className="py-2.5 px-3 text-slate-500">
                        {new Date(att.attempt_date).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                        {att.course_code}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                        {att.assessment_title}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          {att.assessment_type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                        {att.percentage}% ({att.score_obtained}/{att.total_marks})
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span className={`inline-block font-extrabold px-2 py-0.5 rounded text-[10px] ${
                          att.is_passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {att.is_passed ? 'PASSED' : 'FAILED'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right (1 col): Daily Activity Timeline */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Study Activity Timeline
            </h3>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {activities.map((act, index) => (
              <div key={index} className="flex items-start space-x-3 text-xs border-l-2 border-indigo-500 pl-3 py-1">
                <div className="flex-1">
                  <p className="font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                    {act.description}
                  </p>
                  <span className="text-[10px] text-slate-400">
                    {new Date(act.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
