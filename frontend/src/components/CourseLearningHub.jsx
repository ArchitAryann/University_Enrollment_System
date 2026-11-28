import React, { useState, useEffect } from 'react';
import api from '../api/client';
import CertificateModal from './CertificateModal';
import { 
  X, 
  BookOpen, 
  CheckCircle, 
  FileText, 
  Award, 
  HelpCircle, 
  PlayCircle, 
  Clock, 
  ChevronRight, 
  Check, 
  AlertCircle,
  Sparkles,
  Download
} from 'lucide-react';

export default function CourseLearningHub({ isOpen, onClose, courseId, onCourseUpdated }) {
  if (!isOpen || !courseId) return null;

  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('lessons'); // 'lessons' | 'resources' | 'assessments' | 'syllabus'
  const [selectedLesson, setSelectedLesson] = useState(null);
  
  // MCQ Assessment taking state
  const [takingAssessment, setTakingAssessment] = useState(null); // assessment object
  const [assessmentAnswers, setAssessmentAnswers] = useState({});
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [submittingTest, setSubmittingTest] = useState(false);

  // Certificate Modal state
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [certificateData, setCertificateData] = useState(null);

  useEffect(() => {
    loadCourseDetails();
  }, [courseId]);

  const loadCourseDetails = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/courses/${courseId}`);
      if (res.data.success) {
        setCourseData(res.data);
        // Select first lesson by default if available
        if (res.data.modules?.length > 0 && res.data.modules[0].lessons?.length > 0) {
          setSelectedLesson(res.data.modules[0].lessons[0]);
        }
        if (res.data.certificate) {
          setCertificateData({
            ...res.data.certificate,
            course_code: res.data.course.course_code,
            course_title: res.data.course.title,
            student_name: res.data.course.student_name,
            educator_name: res.data.course.educator_name,
          });
        }
      }
    } catch (err) {
      console.error('Failed to load course hub:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkLessonComplete = async (lessonId) => {
    try {
      const res = await api.post(`/enrollments/lessons/${lessonId}/complete`);
      if (res.data.success) {
        // Update local lesson state
        setCourseData((prev) => {
          const updatedModules = prev.modules.map((m) => ({
            ...m,
            lessons: m.lessons.map((l) => l.lesson_id === lessonId ? { ...l, is_completed: true } : l),
          }));
          return {
            ...prev,
            modules: updatedModules,
            enrollment: {
              ...prev.enrollment,
              progress_percentage: res.data.progressPercentage,
            },
          };
        });
        if (onCourseUpdated) onCourseUpdated();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update lesson progress.');
    }
  };

  const startAssessment = async (assessmentId) => {
    try {
      const res = await api.get(`/assessments/${assessmentId}`);
      if (res.data.success) {
        setTakingAssessment(res.data.assessment);
        setAssessmentAnswers({});
        setAssessmentResult(null);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load assessment.');
    }
  };

  const handleSelectOption = (questionId, optionId) => {
    setAssessmentAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleSubmitAssessment = async () => {
    if (!takingAssessment) return;
    setSubmittingTest(true);

    try {
      const res = await api.post(`/assessments/${takingAssessment.assessment_id}/attempt`, {
        answers: assessmentAnswers,
      });

      if (res.data.success) {
        setAssessmentResult(res.data.result);
        if (res.data.result.certificate) {
          setCertificateData({
            ...res.data.result.certificate,
            course_code: courseData.course.course_code,
            course_title: courseData.course.title,
            educator_name: courseData.course.educator_name,
          });
        }
        loadCourseDetails();
        if (onCourseUpdated) onCourseUpdated();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit test attempt.');
    } finally {
      setSubmittingTest(false);
    }
  };

  if (loading || !courseData) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Loading Course Learning Hub...</p>
        </div>
      </div>
    );
  }

  const { course, modules = [], resources = [], assessments = [], enrollment, certificate } = courseData;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-5xl w-full h-[90vh] shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
        
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
              {course.course_code}
            </span>
            <div>
              <h2 className="text-base font-bold text-white line-clamp-1">{course.title}</h2>
              <p className="text-xs text-slate-400">
                Instructor: {course.educator_name} ({course.educator_designation || 'Faculty'}) • {course.domain_name}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {certificate && (
              <button
                onClick={() => setCertModalOpen(true)}
                className="inline-flex items-center px-3 py-1.5 text-xs font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-500/50 rounded-xl hover:bg-emerald-900 transition-colors"
              >
                <Award className="w-4 h-4 mr-1.5 text-emerald-400" /> View Certificate
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Progress Bar Header */}
        {enrollment && (
          <div className="bg-indigo-50 dark:bg-indigo-950/40 px-6 py-2.5 border-b border-indigo-100 dark:border-indigo-900/50 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2 text-indigo-900 dark:text-indigo-200 font-semibold">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Course Syllabus Progress: <strong>{enrollment.progress_percentage}%</strong></span>
            </div>
            <div className="w-48 bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${enrollment.progress_percentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Main Hub Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-6">
          <button
            onClick={() => { setActiveTab('lessons'); setTakingAssessment(null); }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center space-x-1.5 transition-colors ${
              activeTab === 'lessons'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <PlayCircle className="w-4 h-4" /> <span>Modules & Lessons</span>
          </button>

          <button
            onClick={() => { setActiveTab('assessments'); }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center space-x-1.5 transition-colors ${
              activeTab === 'assessments'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-4 h-4" /> <span>Assessments & Quizzes ({assessments.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('resources'); setTakingAssessment(null); }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center space-x-1.5 transition-colors ${
              activeTab === 'resources'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" /> <span>Notes & Resources ({resources.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('syllabus'); setTakingAssessment(null); }}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center space-x-1.5 transition-colors ${
              activeTab === 'syllabus'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" /> <span>Course Syllabus & Info</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto">
          
          {/* TAB 1: MODULES & LESSONS */}
          {activeTab === 'lessons' && (
            <div className="grid grid-cols-1 md:grid-cols-3 h-full">
              {/* Left Column: Lesson Tree */}
              <div className="border-r border-slate-200 dark:border-slate-800 p-4 space-y-4 overflow-y-auto h-full max-h-[65vh]">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Curriculum Modules
                </h3>

                {modules.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No lessons uploaded yet.</p>
                ) : (
                  modules.map((mod) => (
                    <div key={mod.module_id} className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/60 px-3 py-2 rounded-xl">
                        {mod.title}
                      </div>
                      <div className="pl-2 space-y-1">
                        {mod.lessons?.map((les) => {
                          const isSelected = selectedLesson?.lesson_id === les.lesson_id;
                          return (
                            <button
                              key={les.lesson_id}
                              onClick={() => setSelectedLesson(les)}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                                isSelected
                                  ? 'bg-indigo-600 text-white font-bold shadow-sm'
                                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <div className="flex items-center space-x-2 truncate">
                                {les.is_completed ? (
                                  <CheckCircle className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-white' : 'text-emerald-500'}`} />
                                ) : (
                                  <PlayCircle className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                                )}
                                <span className="truncate">{les.title}</span>
                              </div>
                              <span className={`text-[10px] ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                                {les.duration_minutes}m
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Right Column: Selected Lesson Viewer */}
              <div className="md:col-span-2 p-6 overflow-y-auto h-full max-h-[65vh] space-y-6">
                {selectedLesson ? (
                  <div className="space-y-4">
                    <div className="flex items-start justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                          Lesson Material • {selectedLesson.content_type}
                        </span>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                          {selectedLesson.title}
                        </h2>
                        <span className="text-xs text-slate-500 flex items-center mt-1">
                          <Clock className="w-3.5 h-3.5 mr-1" /> Estimated duration: {selectedLesson.duration_minutes} minutes
                        </span>
                      </div>

                      {enrollment && (
                        <button
                          onClick={() => handleMarkLessonComplete(selectedLesson.lesson_id)}
                          className={`inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all ${
                            selectedLesson.is_completed
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                          }`}
                        >
                          <Check className="w-4 h-4 mr-1.5" />
                          {selectedLesson.is_completed ? 'Completed' : 'Mark Completed'}
                        </button>
                      )}
                    </div>

                    {/* Lesson Content Body */}
                    <div className="prose dark:prose-invert max-w-none text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-800/40 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                      {selectedLesson.content_body}
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center text-slate-400">
                    Select a lesson from the left menu to view learning content.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ASSESSMENTS & MCQ ENGINE */}
          {activeTab === 'assessments' && (
            <div className="p-6">
              {!takingAssessment ? (
                // Assessment List
                <div className="space-y-4">
                  <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Course Assessments & Examinations
                    </h3>
                    <p className="text-xs text-slate-500">
                      Passing the Final Examination satisfies prerequisite requirements for subsequent courses and generates your verifiable completion certificate.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {assessments.map((a) => (
                      <div
                        key={a.assessment_id}
                        className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex justify-between items-start">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              a.type === 'FINAL_EXAM'
                                ? 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                                : 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300'
                            }`}>
                              {a.type.replace('_', ' ')}
                            </span>
                            {a.my_is_passed && (
                              <span className="text-xs font-bold text-emerald-600 flex items-center">
                                <CheckCircle className="w-3.5 h-3.5 mr-1" /> Passed ({a.my_best_score}%)
                              </span>
                            )}
                          </div>

                          <h4 className="text-base font-bold text-slate-900 dark:text-white mt-2">
                            {a.title}
                          </h4>

                          <div className="mt-3 text-xs text-slate-500 space-y-1">
                            <p>Duration: {a.duration_minutes} mins • Total Marks: {a.total_marks}</p>
                            <p>Pass Threshold: {a.pass_marks}% passing mark</p>
                          </div>
                        </div>

                        <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-700 flex justify-end">
                          <button
                            onClick={() => startAssessment(a.assessment_id)}
                            className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors"
                          >
                            {a.my_is_passed ? 'Retake Assessment' : 'Take Assessment'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                // Interactive MCQ Test Screen
                <div className="space-y-6 max-w-3xl mx-auto">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <button
                        onClick={() => setTakingAssessment(null)}
                        className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline mb-1"
                      >
                        ← Back to assessments
                      </button>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {takingAssessment.title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {takingAssessment.questions?.length} Questions • Pass threshold: {takingAssessment.pass_marks}%
                      </p>
                    </div>

                    {assessmentResult && (
                      <div className={`px-4 py-2 rounded-xl text-center font-bold text-xs ${
                        assessmentResult.isPassed
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-rose-100 text-rose-800 border border-rose-300'
                      }`}>
                        Score: {assessmentResult.percentage}% ({assessmentResult.isPassed ? 'PASSED' : 'FAILED'})
                      </div>
                    )}
                  </div>

                  {/* Question Cards */}
                  <div className="space-y-6">
                    {takingAssessment.questions?.map((q, idx) => {
                      const review = assessmentResult?.questionReview?.find((r) => r.questionId === q.question_id);
                      return (
                        <div
                          key={q.question_id}
                          className={`p-5 rounded-2xl border transition-all ${
                            review
                              ? review.isCorrect
                                ? 'bg-emerald-50/40 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800'
                                : 'bg-rose-50/40 border-rose-200 dark:bg-rose-950/20 dark:border-rose-800'
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <div className="flex justify-between items-start mb-3">
                            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                              Question {idx + 1} ({q.marks} marks)
                            </span>
                            {review && (
                              <span className={`text-xs font-bold ${
                                review.isCorrect ? 'text-emerald-600' : 'text-rose-600'
                              }`}>
                                {review.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                              </span>
                            )}
                          </div>

                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-4">
                            {q.question_text}
                          </p>

                          {/* Options */}
                          <div className="space-y-2">
                            {q.options?.map((opt) => {
                              const isSelected = assessmentAnswers[q.question_id] === opt.option_id;
                              let optionClass = 'bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-700';

                              if (review) {
                                if (opt.option_id === review.correctOptionId) {
                                  optionClass = 'bg-emerald-100 dark:bg-emerald-900/60 border-emerald-400 text-emerald-900 dark:text-emerald-100 font-bold';
                                } else if (isSelected && !review.isCorrect) {
                                  optionClass = 'bg-rose-100 dark:bg-rose-900/60 border-rose-400 text-rose-900 dark:text-rose-100';
                                }
                              } else if (isSelected) {
                                optionClass = 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-900 dark:text-indigo-100 font-bold';
                              }

                              return (
                                <button
                                  key={opt.option_id}
                                  type="button"
                                  disabled={!!assessmentResult}
                                  onClick={() => handleSelectOption(q.question_id, opt.option_id)}
                                  className={`w-full text-left p-3 rounded-xl border text-xs flex items-center justify-between transition-colors ${optionClass}`}
                                >
                                  <span>{opt.option_text}</span>
                                  {isSelected && <span className="text-indigo-600 dark:text-indigo-400 font-bold">Selected</span>}
                                </button>
                              );
                            })}
                          </div>

                          {/* Explanation if reviewed */}
                          {review && review.explanation && (
                            <div className="mt-3 p-3 bg-white/80 dark:bg-slate-800/80 rounded-xl text-xs text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                              <strong>Explanation:</strong> {review.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Submit Action */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <span className="text-xs text-slate-500">
                      Answered: {Object.keys(assessmentAnswers).length} / {takingAssessment.questions?.length}
                    </span>

                    {!assessmentResult ? (
                      <button
                        onClick={handleSubmitAssessment}
                        disabled={submittingTest || Object.keys(assessmentAnswers).length === 0}
                        className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-xl shadow-md transition-all"
                      >
                        {submittingTest ? 'Evaluating...' : 'Submit Assessment'}
                      </button>
                    ) : (
                      <div className="flex space-x-3">
                        {assessmentResult.isPassed && (
                          <button
                            onClick={() => setCertModalOpen(true)}
                            className="px-4 py-2 text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 rounded-xl"
                          >
                            View Completion Certificate
                          </button>
                        )}
                        <button
                          onClick={() => setTakingAssessment(null)}
                          className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 rounded-xl"
                        >
                          Close Review
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: NOTES & RESOURCES */}
          {activeTab === 'resources' && (
            <div className="p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Course Notes, Code & Question Banks
              </h3>

              {resources.length === 0 ? (
                <p className="text-xs text-slate-400">No additional resources attached to this course.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {resources.map((res) => (
                    <div
                      key={res.resource_id}
                      className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-2"
                    >
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                        {res.resource_type.replace('_', ' ')}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{res.title}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
                        {res.content_or_url}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SYLLABUS & INSTRUCTOR INFO */}
          {activeTab === 'syllabus' && (
            <div className="p-6 space-y-6 max-w-3xl">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
                  Official Course Syllabus
                </h3>
                <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  {course.syllabus_text || course.description}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
                  Faculty Instructor
                </h3>
                <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{course.educator_name}</p>
                  <p className="text-slate-500">{course.educator_designation} • {course.educator_college}</p>
                  <p className="text-slate-600 dark:text-slate-400">{course.educator_bio}</p>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={certModalOpen}
        onClose={() => setCertModalOpen(false)}
        certificate={certificateData}
      />
    </div>
  );
}
