import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import {
  TrendingUp, Award, Clock, Target, Play, Calendar,
  FileText, BarChart3, Zap, Trophy, Brain, ChevronRight,
  ArrowUpRight, ArrowDownRight, Sparkles
} from 'lucide-react';
import { getInterviewSessions, getPerformanceMetrics, getScheduledInterviews } from '../utils/storage';
import { PerformanceMetrics, ScheduledInterview, InterviewSession } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [upcoming, setUpcoming] = useState<ScheduledInterview[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [recentSessions, setRecentSessions] = useState<InterviewSession[]>([]);

  const dark = theme === 'dark';

  useEffect(() => {
    if (user) {
      const m = getPerformanceMetrics(user.id);
      setMetrics(m);
      const scheduled = getScheduledInterviews(user.id).filter(i => i.status === 'scheduled' && new Date(i.scheduledTime) > new Date()).slice(0, 3);
      setUpcoming(scheduled);
      const sessions = getInterviewSessions(user.id).filter(s => s.status === 'completed');
      setRecentSessions(sessions.slice(-5).reverse());
      const data = sessions.slice(-7).map((s, i) => ({
        name: `S${i + 1}`,
        score: s.totalScore,
        technical: s.technicalScore,
        communication: s.communicationScore,
      }));
      setChartData(data);
    }
  }, [user]);

  const card = `rounded-2xl border ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm`;

  const stats = [
    {
      name: 'Total Interviews',
      value: metrics?.totalInterviews || 0,
      icon: FileText,
      gradient: 'from-blue-500 to-cyan-500',
      change: '+12% this week',
      up: true,
    },
    {
      name: 'Average Score',
      value: `${metrics?.averageScore || 0}%`,
      icon: Target,
      gradient: 'from-violet-500 to-purple-500',
      change: metrics?.improvementRate ? `${metrics.improvementRate > 0 ? '+' : ''}${metrics.improvementRate}% trend` : 'No data yet',
      up: (metrics?.improvementRate || 0) >= 0,
    },
    {
      name: 'Best Score',
      value: `${metrics?.bestScore || 0}%`,
      icon: Award,
      gradient: 'from-amber-400 to-orange-500',
      change: 'Personal best',
      up: true,
    },
    {
      name: 'Time Practiced',
      value: `${Math.round((recentSessions.reduce((s, sess) => s + sess.duration, 0)) / 60)}m`,
      icon: Clock,
      gradient: 'from-emerald-400 to-teal-500',
      change: 'This session',
      up: true,
    },
  ];

  const getScoreColor = (s: number) => s >= 75 ? 'text-emerald-500' : s >= 50 ? 'text-amber-500' : 'text-rose-500';
  const getScoreBg = (s: number) => s >= 75 ? 'bg-emerald-500/10' : s >= 50 ? 'bg-amber-500/10' : 'bg-rose-500/10';

  return (
    <Layout>
      <div className={`min-h-screen p-6 ${dark ? 'bg-gray-950' : 'bg-slate-50'}`}>
        {/* Welcome Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-2xl font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>
                Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
                <span className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">{user?.name?.split(' ')[0]}!</span>
              </h1>
              <p className={`text-sm mt-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>
                {metrics?.totalInterviews === 0 ? "Ready to start your interview journey? 🚀" : `You've completed ${metrics?.totalInterviews} interviews. Keep it up! 💪`}
              </p>
            </div>
            <Link to="/interview/setup"
              className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-violet-500/25 hover:scale-105 transition-all"
            >
              <Zap className="h-4 w-4" /> Start Interview
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, i) => (
            <div key={stat.name} className={`${card} p-5 hover:border-violet-500/30 transition-all group animate-fadeIn`} style={{ animationDelay: `${i * 80}ms` }}>
              <div className="flex items-start justify-between mb-4">
                <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                  <stat.icon className="h-5 w-5 text-white" />
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium ${stat.up ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {stat.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {stat.change}
                </div>
              </div>
              <p className={`text-3xl font-black mb-1 ${dark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</p>
              <p className={`text-xs font-medium ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{stat.name}</p>
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Performance Chart */}
          <div className={`${card} p-6 lg:col-span-2`}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className={`font-bold text-lg ${dark ? 'text-white' : 'text-gray-900'}`}>Performance Trend</h2>
                <p className={`text-xs mt-0.5 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Last {chartData.length} sessions</p>
              </div>
              <BarChart3 className={`h-5 w-5 ${dark ? 'text-gray-500' : 'text-gray-400'}`} />
            </div>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="gScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gTech" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={dark ? '#1F2937' : '#F9FAFB'} />
                  <XAxis dataKey="name" tick={{ fill: dark ? '#6B7280' : '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: dark ? '#6B7280' : '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: dark ? '#111827' : '#fff', border: `1px solid ${dark ? '#374151' : '#E5E7EB'}`, borderRadius: 12, fontSize: 12 }} />
                  <Area type="monotone" dataKey="score" stroke="#7C3AED" fill="url(#gScore)" strokeWidth={2.5} dot={{ fill: '#7C3AED', r: 4, strokeWidth: 0 }} />
                  <Area type="monotone" dataKey="technical" stroke="#2563EB" fill="url(#gTech)" strokeWidth={1.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-56 flex flex-col items-center justify-center gap-3">
                <Brain className={`h-10 w-10 ${dark ? 'text-gray-700' : 'text-gray-300'}`} />
                <p className={`text-sm ${dark ? 'text-gray-500' : 'text-gray-400'}`}>Complete your first interview to see trends</p>
                <Link to="/interview/setup" className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl text-sm font-medium">
                  Start Now
                </Link>
              </div>
            )}
          </div>

          {/* Skills Radar / Quick Actions */}
          <div className="space-y-4">
            {/* Quick Actions */}
            <div className={`${card} p-5`}>
              <h2 className={`font-bold mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>Quick Actions</h2>
              <div className="space-y-2">
                <Link to="/interview/setup" className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:scale-105 transition-all group">
                  <Play className="h-5 w-5" />
                  <div className="flex-1">
                    <p className="font-semibold text-sm">Start Interview</p>
                    <p className="text-xs text-violet-200">AI-powered mock session</p>
                  </div>
                  <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
                <Link to="/schedule" className={`flex items-center gap-3 p-3 rounded-xl border transition-all hover:border-violet-500/30 ${dark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <Calendar className="h-5 w-5 text-blue-500" />
                  <div className="flex-1">
                    <p className={`font-semibold text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>Schedule</p>
                    <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Plan future sessions</p>
                  </div>
                </Link>
                <Link to="/leaderboard" className={`flex items-center gap-3 p-3 rounded-xl border transition-all hover:border-violet-500/30 ${dark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <Trophy className="h-5 w-5 text-amber-500" />
                  <div className="flex-1">
                    <p className={`font-semibold text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>Leaderboard</p>
                    <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Compare with others</p>
                  </div>
                </Link>
                <Link to="/history" className={`flex items-center gap-3 p-3 rounded-xl border transition-all hover:border-violet-500/30 ${dark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-200 hover:bg-gray-50'}`}>
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                  <div className="flex-1">
                    <p className={`font-semibold text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>History</p>
                    <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Review past sessions</p>
                  </div>
                </Link>
              </div>
            </div>

            {/* Skills Overview */}
            {metrics && metrics.totalInterviews > 0 && (
              <div className={`${card} p-5`}>
                <h2 className={`font-bold mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>Skills Overview</h2>
                <div className="space-y-3">
                  {[
                    { label: 'Technical', val: metrics.technicalAvg, color: 'from-violet-500 to-purple-500' },
                    { label: 'Communication', val: metrics.communicationAvg, color: 'from-blue-500 to-cyan-500' },
                    { label: 'Confidence', val: metrics.confidenceAvg, color: 'from-emerald-500 to-teal-500' },
                  ].map(skill => (
                    <div key={skill.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className={dark ? 'text-gray-400' : 'text-gray-600'}>{skill.label}</span>
                        <span className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>{skill.val}%</span>
                      </div>
                      <div className={`h-2 rounded-full ${dark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                        <div className={`h-full rounded-full bg-gradient-to-r ${skill.color} transition-all duration-700`} style={{ width: `${skill.val}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Sessions */}
          <div className={card}>
            <div className={`flex items-center justify-between px-6 py-4 border-b ${dark ? 'border-gray-800' : 'border-gray-100'}`}>
              <h2 className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>Recent Interviews</h2>
              <Link to="/history" className="text-xs text-violet-500 hover:text-violet-400 font-medium flex items-center gap-1">
                View all <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
            {recentSessions.length === 0 ? (
              <div className="p-10 text-center">
                <Sparkles className={`h-10 w-10 mx-auto mb-3 ${dark ? 'text-gray-700' : 'text-gray-200'}`} />
                <p className={`text-sm ${dark ? 'text-gray-500' : 'text-gray-400'}`}>No sessions yet — start your first!</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {recentSessions.map(session => (
                  <Link key={session.id} to={`/results/${session.id}`} className={`flex items-center gap-3 px-6 py-3 transition-colors ${dark ? 'hover:bg-gray-800/50' : 'hover:bg-gray-50'}`}>
                    <div className={`h-10 w-10 rounded-xl flex flex-col items-center justify-center flex-shrink-0 ${getScoreBg(session.totalScore)}`}>
                      <span className={`text-sm font-black leading-none ${getScoreColor(session.totalScore)}`}>{session.totalScore}</span>
                      <span className={`text-xs leading-none ${getScoreColor(session.totalScore)}`}>%</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${dark ? 'text-white' : 'text-gray-900'}`}>{session.role}</p>
                      <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {session.difficulty} · {new Date(session.startTime).toLocaleDateString()}
                      </p>
                    </div>
                    <ChevronRight className={`h-4 w-4 ${dark ? 'text-gray-600' : 'text-gray-300'}`} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming + Motivational */}
          <div className="space-y-4">
            {/* Upcoming Interviews */}
            <div className={card}>
              <div className={`flex items-center justify-between px-6 py-4 border-b ${dark ? 'border-gray-800' : 'border-gray-100'}`}>
                <h2 className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>Upcoming</h2>
                <Link to="/schedule" className="text-xs text-violet-500 hover:text-violet-400 font-medium flex items-center gap-1">
                  Schedule <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
              {upcoming.length === 0 ? (
                <div className="p-6 text-center">
                  <Calendar className={`h-8 w-8 mx-auto mb-2 ${dark ? 'text-gray-700' : 'text-gray-200'}`} />
                  <p className={`text-sm ${dark ? 'text-gray-500' : 'text-gray-400'}`}>No scheduled sessions</p>
                  <Link to="/schedule" className="inline-flex mt-3 text-xs text-violet-500 hover:underline">Schedule one now →</Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {upcoming.map(interview => (
                    <div key={interview.id} className="flex items-center gap-3 px-6 py-3">
                      <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                        <Calendar className="h-5 w-5 text-blue-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold truncate ${dark ? 'text-white' : 'text-gray-900'}`}>{interview.role}</p>
                        <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {new Date(interview.scheduledTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-lg ${dark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>{interview.difficulty}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Tip of the Day */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-violet-200" />
                <span className="text-violet-200 text-xs font-bold uppercase tracking-wide">AI Tip of the Day</span>
              </div>
              <p className="font-semibold mb-1">Use the STAR Framework</p>
              <p className="text-violet-200 text-sm leading-relaxed">
                Structure behavioral answers with <strong>Situation</strong>, <strong>Task</strong>, <strong>Action</strong>, and <strong>Result</strong> to impress interviewers with clear, concise responses.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
