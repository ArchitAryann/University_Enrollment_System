import React from 'react';
import { X, CheckCircle2, XCircle, AlertCircle, ShieldAlert, ArrowRight } from 'lucide-react';

export default function PrerequisiteModal({ isOpen, onClose, data, onEnroll }) {
  if (!isOpen || !data) return null;

  const { eligible, reasons = [], section, prerequisites = [] } = data;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className={`p-5 flex items-start justify-between border-b ${
          eligible ? 'bg-emerald-50/80 border-emerald-100' : 'bg-rose-50/80 border-rose-100'
        }`}>
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              eligible ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
            }`}>
              {eligible ? <CheckCircle2 className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {eligible ? 'Prerequisite Requirements Satisfied' : 'Registration Check Failed'}
              </h3>
              <p className="text-xs text-slate-600">
                Course: <span className="font-semibold text-slate-900">{section?.course_code}</span> — {section?.course_title} (Section {section?.section_number})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-white/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Failure Reasons list if any */}
          {reasons.length > 0 && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
              <div className="flex items-center text-xs font-bold text-rose-800 uppercase tracking-wide">
                <AlertCircle className="w-4 h-4 mr-1.5" /> Blocked Reasons
              </div>
              <ul className="list-disc list-inside text-sm text-rose-700 space-y-1">
                {reasons.map((r, idx) => (
                  <li key={idx} className="leading-snug">{r}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Detailed Prerequisite Evaluation Breakdown */}
          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Prerequisite Dependency Chain & Academic Evaluation
            </h4>

            {prerequisites.length === 0 ? (
              <div className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                This course has no prerequisite dependencies. It is open to all eligible students.
              </div>
            ) : (
              <div className="space-y-3">
                {prerequisites.map((p, index) => (
                  <div
                    key={index}
                    className={`p-3.5 rounded-xl border transition-all ${
                      p.satisfied
                        ? 'bg-emerald-50/50 border-emerald-200'
                        : 'bg-rose-50/50 border-rose-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-sm text-slate-900">{p.courseCode}</span>
                          <span className="text-xs text-slate-600">— {p.title}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1 flex items-center space-x-2">
                          <span>Benchmark Grade Required: <strong className="text-slate-700">{p.minGrade}</strong> ({p.minGradePoints.toFixed(1)} pts)</span>
                          <span>•</span>
                          <span>
                            Your Earned Grade:{' '}
                            <strong className={p.satisfied ? 'text-emerald-700' : 'text-rose-700'}>
                              {p.studentGrade || 'Not Completed'}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                          p.satisfied
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {p.satisfied ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Satisfied
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5 mr-1" /> Missing / Low Grade
                          </>
                        )}
                      </span>
                    </div>

                    <p className={`text-xs mt-2 font-medium ${
                      p.satisfied ? 'text-emerald-700' : 'text-rose-600'
                    }`}>
                      {p.statusMessage}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors"
          >
            Close
          </button>

          {eligible && onEnroll && (
            <button
              onClick={() => {
                onClose();
                onEnroll(section.section_id);
              }}
              className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors"
            >
              Proceed to Enroll
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
