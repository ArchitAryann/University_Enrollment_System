import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { GraduationCap, LogOut, Sun, Moon, Shield, Award } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-sm transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo & Project Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-100 dark:shadow-none">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900 dark:text-white tracking-tight leading-none">
                UniEnroll <span className="text-indigo-600 dark:text-indigo-400 font-normal">| Engine</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                University Course Enrollment & Prerequisite Engine
              </div>
            </div>
          </div>

          {/* User profile & actions */}
          {user && (
            <div className="flex items-center space-x-3">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-xs font-bold text-slate-900 dark:text-white">{user.fullName}</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {user.role === 'STUDENT' ? `Roll: ${user.profile?.rollNumber || 'Student'}` : `Emp ID: ${user.profile?.employeeId || 'Faculty'}`}
                </span>
              </div>

              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                user.role === 'EDUCATOR' 
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' 
                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
              }`}>
                {user.role}
              </span>

              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                title="Toggle Theme"
                className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                {theme === 'light' ? <Moon className="w-4 h-4 text-indigo-600" /> : <Sun className="w-4 h-4 text-amber-400" />}
              </button>

              <button
                onClick={logout}
                title="Log out"
                className="inline-flex items-center px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 rounded-xl transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 mr-1" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
