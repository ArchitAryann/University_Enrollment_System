import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { 
  Database, 
  Terminal, 
  Code, 
  Play, 
  Filter, 
  CheckCircle, 
  Info, 
  ChevronRight,
  TrendingUp,
  Table,
  Layers,
  Sparkles
} from 'lucide-react';

export default function DBMSQueryLab() {
  const [reports, setReports] = useState([]);
  const [selectedReportId, setSelectedReportId] = useState(1);
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showSql, setShowSql] = useState(true);

  // Filter params
  const [threshold, setThreshold] = useState(60);
  const [minAttendance, setMinAttendance] = useState(75);

  useEffect(() => {
    fetchReportsList();
  }, []);

  useEffect(() => {
    runReport(selectedReportId);
  }, [selectedReportId]);

  const fetchReportsList = async () => {
    try {
      const res = await api.get('/analytics-lab/reports');
      if (res.data.success) {
        setReports(res.data.reports);
      }
    } catch (err) {
      console.error('Failed to load reports list:', err);
    }
  };

  const runReport = async (reportId) => {
    setLoading(true);
    try {
      const res = await api.get(`/analytics-lab/reports/${reportId}?threshold=${threshold}&minAttendance=${minAttendance}`);
      if (res.data.success) {
        setReportData(res.data);
      }
    } catch (err) {
      console.error('Failed to run query report:', err);
    } finally {
      setLoading(false);
    }
  };

  const columns = reportData?.data?.length > 0 ? Object.keys(reportData.data[0]) : [];

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="flex items-center space-x-2 text-indigo-400 font-bold text-xs uppercase tracking-wider mb-2">
          <Terminal className="w-4 h-4" /> Academic Relational Analytics Engine
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          DBMS Query & Analytics Lab
        </h1>
        <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
          Interactive SQL reporting laboratory executing complex joins, window functions (DENSE_RANK), aggregate groupings, subqueries, and views on MySQL 8.
        </p>

        <div className="mt-4 flex items-center space-x-3 text-xs text-indigo-200">
          <span className="flex items-center"><CheckCircle className="w-3.5 h-3.5 mr-1 text-emerald-400" /> Parameterized Safe Execution</span>
          <span>•</span>
          <span className="flex items-center"><Code className="w-3.5 h-3.5 mr-1 text-amber-400" /> Transparent SQL Inspection</span>
        </div>
      </div>

      {/* Main Layout: Reports Selector & Query Output */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: 10 Report Cards */}
        <div className="lg:col-span-1 space-y-2">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            Predefined Analytical Reports (10)
          </h3>

          <div className="space-y-1.5 max-h-[75vh] overflow-y-auto pr-1">
            {reports.map((r) => {
              const isSelected = selectedReportId === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedReportId(r.id)}
                  className={`w-full text-left p-3 rounded-2xl border text-xs transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md font-bold'
                      : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="truncate">{r.id}. {r.title}</span>
                    <ChevronRight className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Execution Canvas, Parameter Filters, SQL Viewer & Table */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Report Metadata & Filter Toolbar */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 gap-3">
              <div>
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  Report #{reportData?.report?.id} • MySQL Engine
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {reportData?.report?.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1 max-w-xl">
                  {reportData?.report?.description}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowSql(!showSql)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex items-center ${
                    showSql
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600'
                  }`}
                >
                  <Code className="w-3.5 h-3.5 mr-1" /> {showSql ? 'Hide SQL Query' : 'Show SQL Query'}
                </button>

                <button
                  onClick={() => runReport(selectedReportId)}
                  disabled={loading}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors flex items-center"
                >
                  <Play className="w-3.5 h-3.5 mr-1" /> {loading ? 'Running...' : 'Re-Run'}
                </button>
              </div>
            </div>

            {/* Filter controls if applicable for Report 4 or 6 */}
            {selectedReportId === 4 && (
              <div className="flex items-center space-x-3 text-xs bg-slate-50 dark:bg-slate-750 p-3 rounded-2xl">
                <Filter className="w-4 h-4 text-indigo-600" />
                <span className="font-bold text-slate-700 dark:text-slate-300">Passing Threshold (%):</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  className="w-20 px-2 py-1 text-xs border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 font-bold"
                />
                <button
                  onClick={() => runReport(4)}
                  className="px-3 py-1 text-xs font-bold text-white bg-indigo-600 rounded-lg"
                >
                  Apply
                </button>
              </div>
            )}

            {selectedReportId === 6 && (
              <div className="flex items-center space-x-3 text-xs bg-slate-50 dark:bg-slate-750 p-3 rounded-2xl">
                <Filter className="w-4 h-4 text-indigo-600" />
                <span className="font-bold text-slate-700 dark:text-slate-300">Minimum Attendance Threshold (%):</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={minAttendance}
                  onChange={(e) => setMinAttendance(e.target.value)}
                  className="w-20 px-2 py-1 text-xs border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-700 font-bold"
                />
                <button
                  onClick={() => runReport(6)}
                  className="px-3 py-1 text-xs font-bold text-white bg-indigo-600 rounded-lg"
                >
                  Apply
                </button>
              </div>
            )}

            {/* SQL Query Viewer */}
            {showSql && reportData?.report?.sql && (
              <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 overflow-x-auto shadow-inner border border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pb-2 mb-2 border-b border-slate-800">
                  <span className="flex items-center">
                    <Terminal className="w-3.5 h-3.5 mr-1 text-indigo-400" /> MySQL 8.0 Parameterized Query
                  </span>
                  <span className="text-emerald-400 font-bold">Read-Only Safety Guard Enabled</span>
                </div>
                <pre className="text-xs font-mono text-indigo-200 leading-relaxed overflow-x-auto whitespace-pre-wrap">
                  {reportData.report.sql}
                </pre>
              </div>
            )}

            {/* Results Table */}
            <div className="pt-2">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Query Execution Dataset ({reportData?.data?.length || 0} Records Returned)
                </h4>
              </div>

              {loading ? (
                <div className="p-12 text-center text-xs text-slate-400">Executing database query...</div>
              ) : (!reportData?.data || reportData.data.length === 0) ? (
                <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                  No records match the query filter criteria.
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-2xl">
                  <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700 text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-750">
                      <tr>
                        {columns.map((col, idx) => (
                          <th key={idx} className="py-3 px-4 font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                            {col.replace(/_/g, ' ')}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-800">
                      {reportData.data.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors">
                          {columns.map((col, cIdx) => (
                            <td key={cIdx} className="py-3 px-4 text-slate-700 dark:text-slate-300 font-medium">
                              {row[col] !== null && row[col] !== undefined ? String(row[col]) : <span className="text-slate-400 italic">NULL</span>}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
