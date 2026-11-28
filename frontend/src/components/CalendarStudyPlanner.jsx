import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Trash2, 
  Clock, 
  CheckCircle, 
  BookOpen, 
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Tag
} from 'lucide-react';

export default function CalendarStudyPlanner() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEventModal, setShowEventModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  // Month navigation
  const [currentDate, setCurrentDate] = useState(new Date(2026, 10, 1)); // November 2026

  const [newEvent, setNewEvent] = useState({
    title: '',
    event_type: 'PERSONAL',
    event_date: new Date().toISOString().split('T')[0],
    start_time: '10:00',
    end_time: '12:00',
    description: '',
  });

  useEffect(() => {
    fetchEvents();
  }, [currentDate]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      const res = await api.get(`/student/calendar?month=${month}&year=${year}`);
      if (res.data.success) {
        setEvents(res.data.events);
      }
    } catch (err) {
      console.error('Failed to load calendar events:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/student/calendar', newEvent);
      setStatusMessage({ type: 'success', text: 'Event added to study planner.' });
      setShowEventModal(false);
      setNewEvent({
        title: '',
        event_type: 'PERSONAL',
        event_date: new Date().toISOString().split('T')[0],
        start_time: '10:00',
        end_time: '12:00',
        description: '',
      });
      fetchEvents();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create event.');
    }
  };

  const handleDeleteEvent = async (eventId, source) => {
    if (source === 'COLLEGE_ASSESSMENT') {
      alert('This exam date is automatically synced from your College Academic Tracker subjects.');
      return;
    }
    if (!window.confirm('Delete this planner event?')) return;
    try {
      await api.delete(`/student/calendar/${eventId}`);
      setStatusMessage({ type: 'success', text: 'Event deleted.' });
      fetchEvents();
    } catch (err) {
      alert('Failed to delete event.');
    }
  };

  const getEventTypeBadge = (type) => {
    switch (type) {
      case 'COLLEGE_EXAM':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-200';
      case 'COURSE_EXAM':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200';
      case 'ASSIGNMENT':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200';
      default:
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200';
    }
  };

  const monthYearTitle = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6">
      
      {/* Header & Controls */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-1">
            <CalendarIcon className="w-4 h-4" /> Academic Study Planner
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Monthly Examination & Milestone Calendar
          </h2>
          <p className="text-xs text-slate-500">
            Automatically tracks exam dates from college subjects, enrolled course test schedules, and personal study sessions.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Month Stepper */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-700 rounded-xl p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-600 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold px-3 text-slate-800 dark:text-slate-100 min-w-32 text-center">
              {monthYearTitle}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 hover:bg-white dark:hover:bg-slate-600 rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setShowEventModal(true)}
            className="inline-flex items-center px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-colors"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Add Event
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs font-semibold rounded-2xl flex justify-between">
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} className="underline">Dismiss</button>
        </div>
      )}

      {/* Events List View */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
          Scheduled Milestones for {monthYearTitle} ({events.length})
        </h3>

        {events.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No examinations or study events scheduled for this month.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((ev, index) => (
              <div
                key={index}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all bg-slate-50/50 dark:bg-slate-800/40 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getEventTypeBadge(ev.event_type)}`}>
                      {ev.event_type.replace('_', ' ')}
                    </span>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {new Date(ev.event_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                    {ev.title}
                  </h4>

                  {ev.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {ev.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs text-slate-500">
                  <div className="flex items-center space-x-1 text-[11px]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{ev.start_time || 'All Day'}</span>
                  </div>

                  {ev.source === 'MANUAL' && (
                    <button
                      onClick={() => handleDeleteEvent(ev.event_id, ev.source)}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Add Manual Event */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateEvent} className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Planner Event</h3>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Study Graph Algorithms & Dijkstra"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Event Type</label>
                <select
                  value={newEvent.event_type}
                  onChange={(e) => setNewEvent({ ...newEvent, event_type: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                >
                  <option value="PERSONAL">Personal Study</option>
                  <option value="ASSIGNMENT">Assignment Due</option>
                  <option value="COLLEGE_EXAM">College Exam</option>
                  <option value="COURSE_EXAM">Course Exam</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={newEvent.event_date}
                  onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Start Time</label>
                <input
                  type="time"
                  value={newEvent.start_time}
                  onChange={(e) => setNewEvent({ ...newEvent, start_time: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">End Time</label>
                <input
                  type="time"
                  value={newEvent.end_time}
                  onChange={(e) => setNewEvent({ ...newEvent, end_time: e.target.value })}
                  className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Description / Notes</label>
              <textarea
                rows="2"
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                className="w-full text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl p-2.5"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEventModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm"
              >
                Schedule Event
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
