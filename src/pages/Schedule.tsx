import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import { Calendar, Clock, Plus, CheckCircle2, XCircle, Trash2, Bell, ChevronRight } from 'lucide-react';
import { getScheduledInterviews, saveScheduledInterview, updateScheduledInterview } from '../utils/storage';
import { ScheduledInterview } from '../types';
import { Link } from 'react-router-dom';

const roles = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'DevOps Engineer', 'Data Scientist', 'Product Manager'];
const difficulties = ['easy', 'medium', 'hard'];

export const Schedule: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [interviews, setInterviews] = useState<ScheduledInterview[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [role, setRole] = useState('Full Stack Developer');
  const [difficulty, setDifficulty] = useState('medium');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const dark = theme === 'dark';

  useEffect(() => {
    if (user) {
      setInterviews(getScheduledInterviews(user.id));
    }
  }, [user]);

  const handleSchedule = async () => {
    if (!user || !date || !time) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));

    const interview: ScheduledInterview = {
      id: `sched_${Date.now()}`,
      userId: user.id,
      role,
      difficulty,
      scheduledTime: new Date(`${date}T${time}`).toISOString(),
      status: 'scheduled',
    };

    saveScheduledInterview(interview);
    setInterviews(getScheduledInterviews(user.id));
    setSaving(false);
    setSuccess(true);
    setTimeout(() => { setSuccess(false); setShowForm(false); setDate(''); setTime(''); setNote(''); }, 2000);
  };

  const handleCancel = (id: string) => {
    updateScheduledInterview(id, 'cancelled');
    setInterviews(getScheduledInterviews(user?.id));
  };

  const upcoming = interviews.filter(i => i.status === 'scheduled' && new Date(i.scheduledTime) > new Date());
  const past = interviews.filter(i => i.status !== 'scheduled' || new Date(i.scheduledTime) <= new Date());

  const card = `rounded-2xl border ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm`;
  const diffColors: Record<string, string> = {
    easy: 'bg-emerald-500/10 text-emerald-500',
    medium: 'bg-amber-500/10 text-amber-500',
    hard: 'bg-rose-500/10 text-rose-500',
  };

  return (
    <Layout>
      <div className={`min-h-screen p-6 ${dark ? 'bg-gray-950' : 'bg-slate-50'}`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className={`text-2xl font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>
              <Calendar className="inline h-6 w-6 mr-2 text-violet-500" />
              Interview Schedule
            </h1>
            <p className={`text-sm mt-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{upcoming.length} upcoming sessions</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-semibold text-sm hover:scale-105 transition-all shadow-lg"
          >
            <Plus className="h-4 w-4" /> Schedule Interview
          </button>
        </div>

        {/* Schedule Form */}
        {showForm && (
          <div className={`${card} p-6 mb-6 border-violet-500/30 animate-fadeIn`}>
            <h2 className={`text-lg font-bold mb-5 ${dark ? 'text-white' : 'text-gray-900'}`}>
              <Bell className="inline h-5 w-5 mr-2 text-violet-500" />
              Schedule New Interview
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${dark ? 'text-gray-300' : 'text-gray-700'}`}>Role</label>
                <select value={role} onChange={e => setRole(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm ${dark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                >
                  {roles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${dark ? 'text-gray-300' : 'text-gray-700'}`}>Difficulty</label>
                <div className="flex gap-2">
                  {difficulties.map(d => (
                    <button key={d} onClick={() => setDifficulty(d)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${difficulty === d ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white' : dark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                    >
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${dark ? 'text-gray-300' : 'text-gray-700'}`}>Date</label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]}
                  className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm ${dark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${dark ? 'text-gray-300' : 'text-gray-700'}`}>Time</label>
                <input type="time" value={time} onChange={e => setTime(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm ${dark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                />
              </div>
              <div className="md:col-span-2">
                <label className={`block text-sm font-medium mb-2 ${dark ? 'text-gray-300' : 'text-gray-700'}`}>Notes (Optional)</label>
                <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="e.g., Focus on system design"
                  className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm ${dark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'}`}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleSchedule} disabled={!date || !time || saving}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all ${!date || !time ? 'opacity-50 cursor-not-allowed bg-gray-400 text-white' : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:scale-105 shadow-lg'}`}
              >
                {saving ? <><div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Scheduling...</> : success ? <><CheckCircle2 className="h-4 w-4" /> Scheduled!</> : 'Confirm Schedule'}
              </button>
              <button onClick={() => setShowForm(false)}
                className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all ${dark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming */}
          <div>
            <h2 className={`font-bold text-lg mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
              ⏰ Upcoming ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <div className={`${card} p-10 text-center`}>
                <Calendar className={`h-10 w-10 mx-auto mb-3 ${dark ? 'text-gray-600' : 'text-gray-300'}`} />
                <p className={`font-medium ${dark ? 'text-gray-400' : 'text-gray-600'}`}>No upcoming sessions</p>
                <p className={`text-sm mt-1 mb-4 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>Schedule your next interview</p>
                <button onClick={() => setShowForm(true)} className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl text-sm font-medium">
                  + Schedule Now
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcoming.sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime()).map(interview => {
                  const dt = new Date(interview.scheduledTime);
                  const isToday = dt.toDateString() === new Date().toDateString();
                  return (
                    <div key={interview.id} className={`${card} p-5 border-l-4 border-violet-500`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {isToday && <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500 text-white font-bold">TODAY</span>}
                            <span className={`text-xs px-2 py-0.5 rounded-full ${diffColors[interview.difficulty]}`}>{interview.difficulty}</span>
                          </div>
                          <h3 className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>{interview.role}</h3>
                          <div className="flex items-center gap-3 mt-2 text-sm">
                            <span className={`flex items-center gap-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>
                              <Calendar className="h-3.5 w-3.5" />
                              {dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                            </span>
                            <span className={`flex items-center gap-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>
                              <Clock className="h-3.5 w-3.5" />
                              {dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Link to="/interview/setup"
                            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:scale-105 transition-all"
                          >
                            Start <ChevronRight className="h-3 w-3" />
                          </Link>
                          <button onClick={() => handleCancel(interview.id)}
                            className={`p-2 rounded-xl transition-all ${dark ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Past */}
          <div>
            <h2 className={`font-bold text-lg mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
              📋 Past & Cancelled ({past.length})
            </h2>
            {past.length === 0 ? (
              <div className={`${card} p-10 text-center`}>
                <p className={`${dark ? 'text-gray-500' : 'text-gray-400'} text-sm`}>No past sessions yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {past.map(interview => (
                  <div key={interview.id} className={`${card} p-5 opacity-70`}>
                    <div className="flex items-center gap-3">
                      {interview.status === 'cancelled' ? (
                        <XCircle className="h-5 w-5 text-rose-400 flex-shrink-0" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <h3 className={`font-semibold text-sm ${dark ? 'text-gray-300' : 'text-gray-700'}`}>{interview.role}</h3>
                        <p className={`text-xs mt-0.5 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
                          {new Date(interview.scheduledTime).toLocaleDateString()} · {interview.status}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${diffColors[interview.difficulty]}`}>{interview.difficulty}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Calendar Preview */}
        <div className={`${card} p-6 mt-6`}>
          <h2 className={`font-bold text-lg mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
            📅 This Month's Overview
          </h2>
          <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className={`font-semibold py-2 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {(() => {
              const now = new Date();
              const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
              const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
              const cells = [];
              for (let i = 0; i < firstDay; i++) {
                cells.push(<div key={`empty-${i}`} />);
              }
              for (let d = 1; d <= daysInMonth; d++) {
                const thisDate = new Date(now.getFullYear(), now.getMonth(), d);
                const hasInterview = upcoming.some(i => new Date(i.scheduledTime).toDateString() === thisDate.toDateString());
                const isToday = d === now.getDate();
                cells.push(
                  <div key={d} className={`aspect-square flex items-center justify-center rounded-lg text-xs font-medium transition-all ${isToday ? 'bg-gradient-to-br from-violet-500 to-indigo-500 text-white font-bold' : hasInterview ? dark ? 'bg-emerald-500/20 text-emerald-400 font-bold' : 'bg-emerald-100 text-emerald-700 font-bold' : dark ? 'text-gray-500 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}>
                    {d}
                    {hasInterview && !isToday && <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-emerald-400"></span>}
                  </div>
                );
              }
              return cells;
            })()}
          </div>
        </div>
      </div>
    </Layout>
  );
};
