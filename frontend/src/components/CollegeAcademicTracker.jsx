import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { 
  Building2, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  AlertCircle, 
  Calendar, 
  Award, 
  BookOpen, 
  Users, 
  CheckSquare, 
  Square,
  Percent,
  X
} from 'lucide-react';

export default function CollegeAcademicTracker() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState(null);

  // Modals state
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [newSubject, setNewSubject] = useState({
    subject_code: '',
    subject_name: '',
    semester: 5,
    academic_year: '2026-2027',
    credits: 3,
    target_attendance: 75.0,
    total_classes: 30,
    attended_classes: 25,
  });

  const [selectedSubjectForTopic, setSelectedSubjectForTopic] = useState(null);
  const [newTopic, setNewTopic] = useState({ unit_number: 'Unit 1', topic_name: '' });

  const [selectedSubjectForExam, setSelectedSubjectForExam] = useState(null);
  const [newExam, setNewExam] = useState({
    title: '',
    assessment_type: 'INTERNAL_EXAM',
    max_marks: 30,
    obtained_marks: 25,
    exam_date: new Date().toISOString().split('T')[0],
  });

  const [editingAttendanceSub, setEditingAttendanceSub] = useState(null);
  const [attendanceForm, setAttendanceForm] = useState({ total_classes: 0, attended_classes: 0 });

  useEffect(() => {
    fetchCollegeSubjects();
  }, []);

  const fetchCollegeSubjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/college/subjects');
      if (res.data.success) {
        setSubjects(res.data.subjects);
      }
    } catch (err) {
      console.error('Failed to load college subjects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/college/subjects', newSubject);
      setStatusMessage({ type: 'success', text: `College subject ${newSubject.subject_code} added successfully!` });
      setShowSubjectModal(false);
      setNewSubject({
        subject_code: '',
        subject_name: '',
        semester: 5,
        academic_year: '2026-2027',
        credits: 3,
        target_attendance: 75.0,
        total_classes: 30,
        attended_classes: 25,
      });
      fetchCollegeSubjects();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add subject.' });
    }
  };

  const handleDeleteSubject = async (subjectId, subjectCode) => {
    if (!window.confirm(`Are you sure you want to delete ${subjectCode} and all its records?`)) return;
    try {
      await api.delete(`/college/subjects/${subjectId}`);
      setStatusMessage({ type: 'success', text: `Subject ${subjectCode} removed.` });
      fetchCollegeSubjects();
    } catch (err) {
      setStatusMessage({ type: 'error', text: err.response?.data?.message || 'Failed to delete subject.' });
    }
  };

  const handleAddTopic = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/college/subjects/${selectedSubjectForTopic.college_course_id}/topics`, newTopic);
      setStatusMessage({ type: 'success', text: 'Syllabus topic added.' });
      setSelectedSubjectForTopic(null);
      setNewTopic({ unit_number: 'Unit 1', topic_name: '' });
      fetchCollegeSubjects();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add topic.');
    }
  };

  const handleToggleTopic = async (topicId) => {
    try {
      await api.put(`/college/topics/${topicId}/toggle`);
      fetchCollegeSubjects();
    } catch (err) {
      alert('Failed to toggle topic completion.');
    }
  };

  const handleDeleteTopic = async (topicId) => {
    try {
      await api.delete(`/college/topics/${topicId}`);
      fetchCollegeSubjects();
    } catch (err) {
      alert('Failed to delete topic.');
    }
  };

  const handleAddExam = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/college/subjects/${selectedSubjectForExam.college_course_id}/assessments`, newExam);
      setStatusMessage({ type: 'success', text: 'Assessment marks recorded successfully.' });
      setSelectedSubjectForExam(null);
      fetchCollegeSubjects();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record marks.');
    }
  };

  const handleDeleteExam = async (assessmentId) => {
    try {
      await api.delete(`/college/assessments/${assessmentId}`);
      fetchCollegeSubjects();
    } catch (err) {
      alert('Failed to delete assessment.');
    }
  };

  const handleSaveAttendance = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/college/subjects/${editingAttendanceSub.college_course_id}/attendance`, attendanceForm);
      setStatusMessage({ type: 'success', text: 'Attendance updated.' });
      setEditingAttendanceSub(null);
      fetchCollegeSubjects();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update attendance.');
    }
  };

  // Overall attendance calculation
  const totalClassesSum = subjects.reduce((acc, s) => acc + (s.total_classes || 0), 0);
  const attendedClassesSum = subjects.reduce((acc, s) => acc + (s.attended_classes || 0), 0);
  const overallAttendance = totalClassesSum > 0 ? ((attendedClassesSum / totalClassesSum) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4" /> Personal College Academic Records
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            College Curriculum, Syllabus & Attendance Tracker
          </h2>
          <p className="text-xs text-slate-500 max-w-xl">
            Track your semester university subjects, internal assessment marks (Mid-Terms, AATs, Assignments), syllabus unit completion, and minimum 75% attendance compliance.
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <div className="text-right">
            <span className="text-[11px] text-slate-500 uppercase tracking-wider block">Overall Attendance</span>
            <span className={`text-xl font-black ${
              Number(overallAttendance) >= 75 ? 'text-emerald-600' : 'text-rose-600'
            }`}>
              {overallAttendance}%
            </span>
          </div>

          <button
            onClick={() => setShowSubjectModal(true)}
            className="inline-flex items-center px-4 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-colors"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Add College Subject
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-2xl border text-sm flex items-center justify-between ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            )}
            <span className="font-medium text-xs">{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs font-bold underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <Building2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">No college subjects added yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Add your current semester subjects (e.g. Computer Networks, Automata, Compiler Design) to track marks, syllabus coverage, and attendance.
          </p>
          <button
            onClick={() => setShowSubjectModal(true)}
            className="mt-4 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
          >
            Add Subject
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {subjects.map((sub) => {
            const isAttendanceShort = (sub.attendance_percentage || 0) < sub.target_attendance;
            return (
              <div
                key={sub.college_course_id}
                className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-6"
              >
                {/* Subject Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-700/60 gap-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        {sub.subject_code}
                      </span>
                      <span className="text-xs text-slate-500">
                        Semester {sub.semester} • {sub.academic_year} • {sub.credits} Credits
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                      {sub.subject_name}
                    </h3>
                  </div>

                  {/* Attendance Badge & Controls */}
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => {
                        setEditingAttendanceSub(sub);
                        setAttendanceForm({
                          total_classes: sub.total_classes || 0,
                          attended_classes: sub.attended_classes || 0,
                        });
                      }}
                      className={`p-3 rounded-2xl border text-left transition-colors ${
                        isAttendanceShort
                          ? 'bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800'
                          : 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400 font-medium mr-3">Attendance</span>
                        <span className={`font-black ${isAttendanceShort ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {sub.attendance_percentage || 0}%
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {sub.attended_classes} / {sub.total_classes} classes (Target: {sub.target_attendance}%)
                      </p>
                    </button>

                    <button
                      onClick={() => handleDeleteSubject(sub.college_course_id, sub.subject_code)}
                      title="Delete Subject"
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Two Column Layout: Syllabus Topics & Assessments */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Left Column: Syllabus Coverage */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                          Syllabus Units & Topics ({sub.syllabusProgress}% Completed)
                        </h4>
                        <div className="w-48 bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden mt-1">
                          <div
                            className="bg-indigo-600 h-full rounded-full transition-all"
                            style={{ width: `${sub.syllabusProgress}%` }}
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedSubjectForTopic(sub)}
                        className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" /> Add Topic
                      </button>
                    </div>

                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {sub.topics.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No syllabus topics added yet.</p>
                      ) : (
                        sub.topics.map((top) => (
                          <div
                            key={top.topic_id}
                            className={`p-2.5 rounded-xl border text-xs flex items-center justify-between transition-colors ${
                              top.is_completed
                                ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 line-through text-slate-400'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-medium'
                            }`}
                          >
                            <div className="flex items-center space-x-2 truncate">
                              <button
                                onClick={() => handleToggleTopic(top.topic_id)}
                                className="text-slate-400 hover:text-indigo-600"
                              >
                                {top.is_completed ? (
                                  <CheckSquare className="w-4 h-4 text-emerald-500" />
                                ) : (
                                  <Square className="w-4 h-4" />
                                )}
                              </button>
                              <span className="font-bold text-[10px] text-slate-500 bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded">
                                {top.unit_number}
                              </span>
                              <span className="truncate">{top.topic_name}</span>
                            </div>

                            <button
                              onClick={() => handleDeleteTopic(top.topic_id)}
                              className="text-slate-300 hover:text-rose-500 ml-2"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Right Column: Internal Assessments & Marks */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                        Internal Examinations & Assessments
                      </h4>
                      <button
                        onClick={() => setSelectedSubjectForExam(sub)}
                        className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" /> Add Marks
                      </button>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {sub.assessments.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No exams/assignments logged yet.</p>
                      ) : (
                        sub.assessments.map((exam) => {
                          const percentage = Math.round((exam.obtained_marks / exam.max_marks) * 100);
                          return (
                            <div
                              key={exam.college_assessment_id}
                              className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between"
                            >
                              <div>
                                <span className="font-bold text-slate-900 dark:text-white block">
                                  {exam.title}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  {exam.assessment_type.replace('_', ' ')} • {new Date(exam.exam_date).toLocaleDateString()}
                                </span>
                              </div>

                              <div className="flex items-center space-x-3">
                                <div className="text-right">
                                  <span className="font-black text-slate-900 dark:text-white">
                                    {exam.obtained_marks} / {exam.max_marks}
                                  </span>
                                  <span className="text-[10px] text-indigo-600 font-bold block">
                                    ({percentage}%)
                                  </span>
                                </div>
                                <button
                                  onClick={() => handleDeleteExam(exam.college_assessment_id)}
                                  className="text-slate-400 hover:text-rose-500"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Add College Subject */}
      {showSubjectModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddSubject} className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Add College Subject</h3>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Subject Code</label>
              <input
                type="text"
                required
                placeholder="e.g. CS-301"
                value={newSubject.subject_code}
                onChange={(e) => setNewSubject({ ...newSubject, subject_code: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Subject Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Computer Networks"
                value={newSubject.subject_name}
                onChange={(e) => setNewSubject({ ...newSubject, subject_name: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Semester</label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  required
                  value={newSubject.semester}
                  onChange={(e) => setNewSubject({ ...newSubject, semester: parseInt(e.target.value, 10) })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Credits</label>
                <input
                  type="number"
                  min="1"
                  max="6"
                  required
                  value={newSubject.credits}
                  onChange={(e) => setNewSubject({ ...newSubject, credits: parseInt(e.target.value, 10) })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Total Classes</label>
                <input
                  type="number"
                  value={newSubject.total_classes}
                  onChange={(e) => setNewSubject({ ...newSubject, total_classes: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Attended Classes</label>
                <input
                  type="number"
                  value={newSubject.attended_classes}
                  onChange={(e) => setNewSubject({ ...newSubject, attended_classes: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSubjectModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
              >
                Add Subject
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Add Topic */}
      {selectedSubjectForTopic && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddTopic} className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Add Topic to {selectedSubjectForTopic.subject_code}
            </h3>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Unit Number</label>
              <input
                type="text"
                required
                value={newTopic.unit_number}
                onChange={(e) => setNewTopic({ ...newTopic, unit_number: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Topic Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Sliding Window Protocol & CRC"
                value={newTopic.topic_name}
                onChange={(e) => setNewTopic({ ...newTopic, topic_name: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedSubjectForTopic(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
              >
                Add Topic
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Add Exam Marks */}
      {selectedSubjectForExam && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddExam} className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Log Assessment Marks for {selectedSubjectForExam.subject_code}
            </h3>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Mid-Term 1 Exam"
                value={newExam.title}
                onChange={(e) => setNewExam({ ...newExam, title: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Assessment Type</label>
                <select
                  value={newExam.assessment_type}
                  onChange={(e) => setNewExam({ ...newExam, assessment_type: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                >
                  <option value="INTERNAL_EXAM">Internal Exam</option>
                  <option value="ASSIGNMENT">Assignment</option>
                  <option value="AAT">AAT</option>
                  <option value="PROJECT">Project</option>
                  <option value="END_SEM">End Semester</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Date</label>
                <input
                  type="date"
                  value={newExam.exam_date}
                  onChange={(e) => setNewExam({ ...newExam, exam_date: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Max Marks</label>
                <input
                  type="number"
                  required
                  value={newExam.max_marks}
                  onChange={(e) => setNewExam({ ...newExam, max_marks: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Obtained Marks</label>
                <input
                  type="number"
                  required
                  value={newExam.obtained_marks}
                  onChange={(e) => setNewExam({ ...newExam, obtained_marks: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedSubjectForExam(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
              >
                Save Marks
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Edit Attendance */}
      {editingAttendanceSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSaveAttendance} className="bg-white dark:bg-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Update Attendance for {editingAttendanceSub.subject_code}
            </h3>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Total Classes Conducted</label>
              <input
                type="number"
                min="0"
                required
                value={attendanceForm.total_classes}
                onChange={(e) => setAttendanceForm({ ...attendanceForm, total_classes: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Classes Attended</label>
              <input
                type="number"
                min="0"
                required
                value={attendanceForm.attended_classes}
                onChange={(e) => setAttendanceForm({ ...attendanceForm, attended_classes: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingAttendanceSub(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
              >
                Update Attendance
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
