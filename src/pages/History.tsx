import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import { History as HistoryIcon, Search, Filter, Trophy, Clock, ChevronRight } from 'lucide-react';
import { getInterviewSessions } from '../utils/storage';
import { InterviewSession } from '../types';

export const History: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const dark = theme === 'dark';

  useEffect(() => {
    if (user) {
      const all = getInterviewSessions(user.id).filter(s => s.status === 'completed');
      setSessions(all);
    }
  }, [user]);

  const filtered = sessions
    .filter(s => {
      const matchSearch = s.role.toLowerCase().includes(search.toLowerCase()) || s.difficulty.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === 'all' || s.difficulty === filter;
      return matchSearch && matchFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
      if (sortBy === 'oldest') return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
      if (sortBy === 'highest') return b.totalScore - a.totalScore;
      if (sortBy === 'lowest') return a.totalScore - b.totalScore;
      return 0;
    });

  const card = `rounded-2xl border ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm`;

  const getScoreColor = (score: number) =>
    score >= 75 ? 'text-emerald-500' : score >= 50 ? 'text-amber-500' : 'text-rose-500';
  const getScoreBg = (score: number) =>
    score >= 75 ? 'bg-emerald-500/10' : score >= 50 ? 'bg-amber-500/10' : 'bg-rose-500/10';

  return (
    <Layout>
      <div className={`min-h-screen p-6 ${dark ? 'bg-gray-950' : 'bg-slate-50'}`}>
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className={`text-2xl font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>
              <HistoryIcon className="inline h-6 w-6 mr-2 text-violet-500" />
              Interview History
            </h1>
            <p className={`text-sm mt-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{sessions.length} completed sessions</p>
          </div>
          <Link to="/interview/setup" className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-semibold text-sm hover:scale-105 transition-all shadow-lg">
            + New Interview
          </Link>
        </div>

        {/* Filters */}
        <div className={`${card} p-4 mb-6 flex flex-wrap gap-3 items-center`}>
          <div className={`flex items-center gap-2 flex-1 min-w-48 ${dark ? 'bg-gray-800' : 'bg-gray-100'} rounded-xl px-4 py-2`}>
            <Search className={`h-4 w-4 ${dark ? 'text-gray-400' : 'text-gray-500'}`} />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by role..."
              className={`bg-transparent outline-none text-sm flex-1 ${dark ? 'text-gray-300 placeholder-gray-500' : 'text-gray-700 placeholder-gray-400'}`}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className={`h-4 w-4 ${dark ? 'text-gray-400' : 'text-gray-500'}`} />
            <select value={filter} onChange={e => setFilter(e.target.value)}
              className={`px-3 py-2 rounded-xl text-sm border outline-none ${dark ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-white border-gray-200 text-gray-700'}`}
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Beginner</option>
              <option value="medium">Intermediate</option>
              <option value="hard">Expert</option>
            </select>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}
              className={`px-3 py-2 rounded-xl text-sm border outline-none ${dark ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-white border-gray-200 text-gray-700'}`}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Score</option>
              <option value="lowest">Lowest Score</option>
            </select>
          </div>
        </div>

        {/* Sessions */}
        {filtered.length === 0 ? (
          <div className={`${card} p-12 text-center`}>
            <HistoryIcon className={`h-12 w-12 mx-auto mb-4 ${dark ? 'text-gray-600' : 'text-gray-300'}`} />
            <p className={`text-lg font-semibold mb-2 ${dark ? 'text-gray-400' : 'text-gray-600'}`}>
              {sessions.length === 0 ? 'No interviews yet' : 'No results found'}
            </p>
            <p className={`text-sm mb-6 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
              {sessions.length === 0 ? 'Start your first mock interview to see your history here.' : 'Try adjusting your search or filters.'}
            </p>
            {sessions.length === 0 && (
              <Link to="/interview/setup" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-semibold hover:scale-105 transition-all">
                Start First Interview
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((session) => (
              <div key={session.id} className={`${card} p-5 hover:border-violet-500/30 transition-all group`}>
                <div className="flex items-center gap-4">
                  {/* Score Circle */}
                  <div className={`h-14 w-14 rounded-2xl flex flex-col items-center justify-center flex-shrink-0 ${getScoreBg(session.totalScore)}`}>
                    <span className={`text-lg font-black leading-none ${getScoreColor(session.totalScore)}`}>{session.totalScore}</span>
                    <span className={`text-xs ${getScoreColor(session.totalScore)}`}>%</span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>{session.role}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${dark ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>{session.difficulty}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${dark ? 'bg-gray-700 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>{session.questions.length} questions</span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs">
                      <span className={dark ? 'text-gray-400' : 'text-gray-500'}>
                        <Clock className="inline h-3 w-3 mr-1" />
                        {new Date(session.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className={dark ? 'text-gray-400' : 'text-gray-500'}>
                        Duration: {Math.floor(session.duration / 60)}m
                      </span>
                    </div>
                    {/* Mini score bars */}
                    <div className="flex gap-4 mt-3">
                      {[
                        { label: 'Technical', val: session.technicalScore },
                        { label: 'Communication', val: session.communicationScore },
                        { label: 'Confidence', val: session.confidenceScore },
                      ].map((metric) => (
                        <div key={metric.label} className="flex items-center gap-2 flex-1 min-w-0">
                          <span className={`text-xs flex-shrink-0 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>{metric.label.slice(0, 4)}</span>
                          <div className={`flex-1 h-1.5 rounded-full ${dark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                            <div className={`h-full rounded-full ${getScoreColor(metric.val).replace('text-', 'bg-').replace('-500', '-400')}`} style={{ width: `${metric.val}%` }}></div>
                          </div>
                          <span className={`text-xs flex-shrink-0 font-medium ${getScoreColor(metric.val)}`}>{metric.val}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {session.totalScore >= 75 && <Trophy className="h-5 w-5 text-amber-400" />}
                    <Link to={`/results/${session.id}`}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 text-white opacity-0 group-hover:opacity-100 transition-all hover:scale-105"
                    >
                      Review <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary Stats */}
        {sessions.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {[
              { label: 'Total Sessions', value: sessions.length },
              { label: 'Avg Score', value: `${Math.round(sessions.reduce((s, sess) => s + sess.totalScore, 0) / sessions.length)}%` },
              { label: 'Best Score', value: `${Math.max(...sessions.map(s => s.totalScore))}%` },
              { label: 'Total Time', value: `${Math.round(sessions.reduce((s, sess) => s + sess.duration, 0) / 3600)}h` },
            ].map((stat) => (
              <div key={stat.label} className={`${card} p-5 text-center`}>
                <p className={`text-2xl font-black mb-1 bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent`}>{stat.value}</p>
                <p className={`text-sm ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{stat.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};
