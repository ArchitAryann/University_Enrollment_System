import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Users, Award, CheckCircle, BookOpen, Clock, AlertCircle } from 'lucide-react';

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gradeInputs, setGradeInputs] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    fetchInstructorSections();
  }, []);

  const fetchInstructorSections = async () => {
    setLoading(true);
    try {
      const res = await api.get('/sections?semester=FALL&year=2026');
      if (res.data.success) {
        // Filter sections assigned to this instructor (or show all if instructor_id matches)
        const mySecs = res.data.sections.filter((s) => s.instructor_id === user.id);
        setSections(mySecs.length > 0 ? mySecs : res.data.sections);
        if (mySecs.length > 0) {
          loadRoster(mySecs[0].section_id);
        } else if (res.data.sections.length > 0) {
          loadRoster(res.data.sections[0].section_id);
        }
      }
    } catch (err) {
      console.error('Failed to load instructor sections:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadRoster = async (sectionId) => {
    setStatusMessage(null);
    try {
      const res = await api.get(`/sections/${sectionId}/roster`);
      if (res.data.success) {
        setSelectedSection(res.data.section);
        setRoster(res.data.roster);
        // Prepopulate grade inputs
        const initialGrades = {};
        res.data.roster.forEach((stu) => {
          initialGrades[stu.enrollment_id] = stu.grade || '';
        });
        setGradeInputs(initialGrades);
      }
    } catch (err) {
      console.error('Failed to load roster:', err);
    }
  };

  const handleGradeChange = (enrollmentId, val) => {
    setGradeInputs((prev) => ({
      ...prev,
      [enrollmentId]: val.toUpperCase(),
    }));
  };

  const submitGradeForStudent = async (student) => {
    setStatusMessage(null);
    const assignedGrade = gradeInputs[student.enrollment_id];

    if (!assignedGrade) {
      alert('Please select or type a letter grade (e.g. A, B, C, D, F).');
      return;
    }

    try {
      const res = await api.post('/grades/submit', {
        enrollment_id: student.enrollment_id,
        student_id: student.student_id,
        section_id: selectedSection.section_id,
        grade: assignedGrade,
      });

      setStatusMessage({
        type: 'success',
        text: `Submitted grade '${assignedGrade}' for ${student.full_name} (${student.roll_or_emp_id}). Academic record updated!`,
      });

      // Refresh roster
      loadRoster(selectedSection.section_id);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to submit grade.',
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center space-x-2 text-xs font-semibold text-blue-300 uppercase tracking-wider mb-2">
          <BookOpen className="w-4 h-4" /> Faculty Academic Portal
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Instructor Grade & Section Management
        </h1>
        <p className="text-sm text-blue-200 mt-1">
          Faculty: <span className="text-white font-semibold">{user.fullName}</span> • Employee ID: <span className="text-white font-semibold">{user.rollOrEmpId}</span> • Department: <span className="text-white font-semibold">{user.departmentCode}</span>
        </p>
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
              <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            )}
            <span className="font-medium">{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-xs font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: Assigned Sections list */}
        <div className="lg:col-span-1 space-y-3">
          <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
            Assigned Sections
          </h2>

          <div className="space-y-2">
            {sections.map((sec) => {
              const isSelected = selectedSection?.section_id === sec.section_id;
              return (
                <button
                  key={sec.section_id}
                  onClick={() => loadRoster(sec.section_id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                      : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                      isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {sec.course_code}
                    </span>
                    <span className={`text-xs ${isSelected ? 'text-indigo-200' : 'text-slate-500'}`}>
                      Sec {sec.section_number}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm mt-2 leading-snug">{sec.course_title}</h3>

                  <div className={`text-xs mt-2 space-y-0.5 ${isSelected ? 'text-indigo-200' : 'text-slate-500'}`}>
                    <p>Slot: {sec.time_slot} ({sec.room})</p>
                    <p>Enrolled: {sec.current_enrolled} / {sec.max_capacity} students</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Class Roster & Grade Entry */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            {selectedSection ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200">
                  <div>
                    <div className="inline-block px-2.5 py-0.5 rounded text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-1">
                      {selectedSection.course_code} — Section {selectedSection.section_number}
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Class Roster & Letter Grade Entry
                    </h2>
                    <p className="text-xs text-slate-500">
                      Grades submitted here automatically become part of the student's academic record and satisfy future prerequisites.
                    </p>
                  </div>

                  <div className="text-right mt-3 sm:mt-0">
                    <span className="text-xs text-slate-500 block">Total Enrolled</span>
                    <span className="text-lg font-extrabold text-indigo-600">
                      {roster.length} Students
                    </span>
                  </div>
                </div>

                {roster.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 text-sm">
                    No students currently registered in this course section.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider">
                          <th className="py-3 px-4">Roll Number</th>
                          <th className="py-3 px-4">Student Name</th>
                          <th className="py-3 px-4">Email</th>
                          <th className="py-3 px-4">Registered On</th>
                          <th className="py-3 px-4">Current Grade</th>
                          <th className="py-3 px-4">Assign Grade</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {roster.map((stu) => (
                          <tr key={stu.enrollment_id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-4 font-bold text-slate-900">{stu.roll_or_emp_id}</td>
                            <td className="py-3 px-4 font-semibold text-slate-800">{stu.full_name}</td>
                            <td className="py-3 px-4 text-slate-500">{stu.email}</td>
                            <td className="py-3 px-4 text-slate-500">
                              {new Date(stu.enrollment_date).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4">
                              {stu.grade ? (
                                <span className="inline-block px-2 py-0.5 rounded font-extrabold text-xs bg-indigo-50 text-indigo-700 border border-indigo-200">
                                  {stu.grade}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">Pending</span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={gradeInputs[stu.enrollment_id] || ''}
                                onChange={(e) => handleGradeChange(stu.enrollment_id, e.target.value)}
                                className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              >
                                <option value="">Select Grade</option>
                                <option value="A">A (4.0)</option>
                                <option value="B">B (3.0)</option>
                                <option value="C">C (2.0)</option>
                                <option value="D">D (1.0)</option>
                                <option value="F">F (0.0 - Fail)</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => submitGradeForStudent(stu)}
                                className="px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
                              >
                                Submit
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            ) : (
              <div className="p-12 text-center text-slate-400">
                Select a course section from the left panel to manage its student roster and submit grades.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
