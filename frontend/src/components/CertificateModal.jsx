import React from 'react';
import { X, Award, Printer, CheckCircle, ShieldCheck } from 'lucide-react';

export default function CertificateModal({ isOpen, onClose, certificate }) {
  if (!isOpen || !certificate) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        
        {/* Top Control Bar */}
        <div className="p-4 bg-slate-100 dark:bg-slate-800 flex justify-between items-center border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
            <Award className="w-4 h-4" /> Official Course Completion Certificate
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
            >
              <Printer className="w-3.5 h-3.5 mr-1.5" /> Print / Save as PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Certificate Canvas */}
        <div className="p-8 sm:p-12 bg-white text-slate-900 print:p-0">
          <div className="border-8 border-double border-indigo-900/40 p-8 sm:p-12 rounded-2xl relative text-center space-y-6">
            
            {/* Corner Embellishments */}
            <div className="absolute top-4 left-4 text-xs font-black text-indigo-900/30 uppercase tracking-widest">
              ACADEMIC VERIFIED
            </div>
            <div className="absolute top-4 right-4 text-xs font-mono text-slate-400">
              ID: {certificate.certificate_code}
            </div>

            {/* University Crest / Icon */}
            <div className="mx-auto w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <Award className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <h2 className="text-sm font-bold tracking-widest uppercase text-indigo-600">
                University Course Enrollment & Prerequisite Engine
              </h2>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
                Certificate of Academic Achievement
              </h1>
              <p className="text-xs text-slate-500 italic">
                This is to certify that
              </p>
            </div>

            {/* Student Name */}
            <div className="py-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 underline decoration-indigo-500 decoration-2 underline-offset-8">
                {certificate.student_name || 'Student Candidate'}
              </span>
            </div>

            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              has successfully completed all rigorous curriculum modules, laboratory coursework, and achieved a passing score on the comprehensive final examination for
            </p>

            {/* Course Title */}
            <div className="bg-indigo-50/70 p-4 rounded-xl border border-indigo-100 max-w-md mx-auto">
              <span className="block text-xs font-bold text-indigo-700 tracking-wider">
                {certificate.course_code}
              </span>
              <span className="text-lg font-bold text-slate-900">
                {certificate.course_title}
              </span>
            </div>

            {/* Metrics */}
            <div className="flex justify-center items-center space-x-6 text-xs text-slate-600 pt-2">
              <div>
                <span className="block font-bold text-slate-900 text-sm">{certificate.score_percentage}%</span>
                <span className="text-[11px] text-slate-500">Exam Score</span>
              </div>
              <div className="h-6 w-px bg-slate-300" />
              <div>
                <span className="block font-bold text-emerald-600 text-sm">Grade {certificate.grade || 'A'}</span>
                <span className="text-[11px] text-slate-500">Academic Standing</span>
              </div>
              <div className="h-6 w-px bg-slate-300" />
              <div>
                <span className="block font-bold text-slate-900 text-sm">
                  {new Date(certificate.issue_date || Date.now()).toLocaleDateString()}
                </span>
                <span className="text-[11px] text-slate-500">Date of Issue</span>
              </div>
            </div>

            {/* Footer Signatures */}
            <div className="pt-8 border-t border-slate-200 grid grid-cols-2 gap-8 text-xs text-slate-500">
              <div>
                <div className="font-serif italic text-base text-slate-800 font-bold mb-1">
                  {certificate.educator_name || 'Course Instructor'}
                </div>
                <div className="border-t border-slate-400 w-36 mx-auto pt-1 font-medium">
                  Educator & Course Author
                </div>
              </div>
              <div>
                <div className="font-serif italic text-base text-slate-800 font-bold mb-1">
                  University Academic Council
                </div>
                <div className="border-t border-slate-400 w-36 mx-auto pt-1 font-medium">
                  Autonomous Verification Office
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
