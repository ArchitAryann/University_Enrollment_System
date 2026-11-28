import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Lock, Mail, ArrowRight, Shield, User, Sparkles, UserPlus, Building2 } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  
  // Login states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123');

  // Register states
  const [regData, setRegData] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'STUDENT',
    roll_or_emp: '',
    college: 'University College of Engineering',
    department: 'Computer Science & Engineering',
  });

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload = {
        email: regData.email,
        password: regData.password,
        role: regData.role,
        full_name: regData.full_name,
        college: regData.college,
        department: regData.department,
        ...(regData.role === 'STUDENT' ? { roll_number: regData.roll_or_emp } : { employee_id: regData.roll_or_emp }),
      };

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      // Auto login with new account
      await login(regData.email, regData.password);
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoAccount = (demoEmail) => {
    setIsRegisterMode(false);
    setEmail(demoEmail);
    setPassword('password123');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20 mb-4">
          <GraduationCap className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          University Course Enrollment
        </h1>
        <p className="mt-1 text-sm text-indigo-300 font-medium">
          Automated Prerequisite Engine & Academic LMS
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white dark:bg-slate-800 py-8 px-6 sm:px-10 shadow-2xl rounded-3xl border border-slate-100 dark:border-slate-700 space-y-6">
          
          {/* Mode Switcher */}
          <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-2xl text-xs font-bold">
            <button
              onClick={() => { setIsRegisterMode(false); setError(null); }}
              className={`flex-1 py-2 rounded-xl transition-all ${
                !isRegisterMode ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsRegisterMode(true); setError(null); }}
              className={`flex-1 py-2 rounded-xl transition-all ${
                isRegisterMode ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Register Account
            </button>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs rounded-xl font-medium">
              {error}
            </div>
          )}

          {!isRegisterMode ? (
            // LOGIN FORM
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Institutional Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. john.doe@university.edu"
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-white"
                  />
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">Default password for demo accounts: <code>password123</code></span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md transition-all disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Sign In to Portal'}
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </button>
            </form>
          ) : (
            // REGISTRATION FORM
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Select Role</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegData({ ...regData, role: 'STUDENT' })}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center ${
                      regData.role === 'STUDENT' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 dark:bg-slate-700 text-slate-600'
                    }`}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegData({ ...regData, role: 'EDUCATOR' })}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center ${
                      regData.role === 'EDUCATOR' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 dark:bg-slate-700 text-slate-600'
                    }`}
                  >
                    Educator
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Grace Hopper"
                  value={regData.full_name}
                  onChange={(e) => setRegData({ ...regData, full_name: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@university.edu"
                  value={regData.email}
                  onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Password</label>
                <input
                  type="password"
                  required
                  placeholder="Choose strong password"
                  value={regData.password}
                  onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {regData.role === 'STUDENT' ? 'Roll Number' : 'Employee ID'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={regData.role === 'STUDENT' ? 'e.g. CS2026-101' : 'e.g. EMP-CSE-202'}
                  value={regData.roll_or_emp}
                  onChange={(e) => setRegData({ ...regData, roll_or_emp: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md transition-all"
              >
                {loading ? 'Creating Profile...' : 'Complete Registration'}
              </button>
            </form>
          )}

          {/* 1-Click Evaluation Accounts */}
          {!isRegisterMode && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center mb-2">
                <Sparkles className="w-3 h-3 mr-1 text-indigo-500" /> 1-Click Evaluation Credentials
              </span>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setDemoAccount('alan.turing@university.edu')}
                  className="w-full text-left p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 border border-blue-200 dark:border-blue-800 transition-colors flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-blue-900 dark:text-blue-200 block">Faculty: Dr. Alan Turing</span>
                    <span className="text-[10px] text-blue-700 dark:text-blue-400">Courses, Question Creator & Query Lab</span>
                  </div>
                  <span className="text-[10px] font-bold bg-blue-200 text-blue-900 px-2 py-0.5 rounded">EDUCATOR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDemoAccount('john.doe@university.edu')}
                  className="w-full text-left p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800 transition-colors flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-emerald-900 dark:text-emerald-200 block">Student 1: John Doe (Satisfies CS201)</span>
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-400">Passed CS101 with Certificate • Eligible</span>
                  </div>
                  <span className="text-[10px] font-bold bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded">STUDENT</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDemoAccount('jane.smith@university.edu')}
                  className="w-full text-left p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 border border-amber-200 dark:border-amber-800 transition-colors flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-amber-900 dark:text-amber-200 block">Student 2: Jane Smith (Prereq Blocked)</span>
                    <span className="text-[10px] text-amber-700 dark:text-amber-400">Scored 33% in CS101 • Blocked from CS201</span>
                  </div>
                  <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded">PREREQ TEST</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
