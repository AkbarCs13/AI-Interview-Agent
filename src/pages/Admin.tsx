import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import { Shield, Users, BarChart3, Activity, TrendingUp, CheckCircle2, Clock, Brain } from 'lucide-react';
import { getInterviewSessions } from '../utils/storage';
import { InterviewSession } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);

  const dark = theme === 'dark';

  useEffect(() => {
    const all = getInterviewSessions();
    setSessions(all);
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    setAllUsers(users.map((u: any) => { const { password, ...rest } = u; return rest; }));
  }, []);

  if (user?.role !== 'admin') {
    return (
      <Layout>
        <div className={`min-h-screen flex items-center justify-center ${dark ? 'bg-gray-950' : 'bg-slate-50'}`}>
          <div className="text-center">
            <Shield className="h-16 w-16 text-rose-500 mx-auto mb-4" />
            <h2 className={`text-2xl font-bold mb-2 ${dark ? 'text-white' : 'text-gray-900'}`}>Access Denied</h2>
            <p className={dark ? 'text-gray-400' : 'text-gray-600'}>You need admin privileges to access this page.</p>
          </div>
        </div>
      </Layout>
    );
  }

  const completedSessions = sessions.filter(s => s.status === 'completed');
  const avgScore = completedSessions.length > 0
    ? Math.round(completedSessions.reduce((s, sess) => s + sess.totalScore, 0) / completedSessions.length)
    : 0;

  const roleDistribution = completedSessions.reduce((acc, s) => {
    acc[s.role] = (acc[s.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(roleDistribution).map(([name, value]) => ({ name, value }));
  const COLORS = ['#7C3AED', '#4F46E5', '#2563EB', '#0891B2', '#059669', '#D97706', '#DC2626'];

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dayStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const count = completedSessions.filter(s => new Date(s.startTime).toDateString() === date.toDateString()).length;
    const avgDayScore = completedSessions
      .filter(s => new Date(s.startTime).toDateString() === date.toDateString())
      .reduce((sum, s, _, arr) => sum + s.totalScore / arr.length, 0);
    return { date: dayStr, sessions: count, avgScore: Math.round(avgDayScore) || 0 };
  });

  const stats = [
    { label: 'Total Users', value: allUsers.length, icon: Users, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-500/10' },
    { label: 'Total Sessions', value: sessions.length, icon: Activity, color: 'from-violet-500 to-violet-600', bg: 'bg-violet-500/10' },
    { label: 'Completed', value: completedSessions.length, icon: CheckCircle2, color: 'from-emerald-500 to-emerald-600', bg: 'bg-emerald-500/10' },
    { label: 'Avg Score', value: `${avgScore}%`, icon: TrendingUp, color: 'from-amber-500 to-amber-600', bg: 'bg-amber-500/10' },
  ];

  const card = `rounded-2xl border ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm`;

  return (
    <Layout>
      <div className={`min-h-screen p-6 ${dark ? 'bg-gray-950' : 'bg-slate-50'}`}>
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-lg">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className={`text-2xl font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>Admin Dashboard</h1>
            <p className={`text-sm ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Platform overview & management</p>
          </div>
          <div className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-500">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-sm font-medium">System Online</span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat) => (
            <div key={stat.label} className={`${card} p-5`}>
              <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3 shadow-lg`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
              <p className={`text-2xl font-black ${dark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</p>
              <p className={`text-sm ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Activity Chart */}
          <div className={`${card} p-6 lg:col-span-2`}>
            <h2 className={`font-bold text-lg mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
              <BarChart3 className="inline h-5 w-5 mr-2 text-violet-500" />
              7-Day Activity
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={last7Days}>
                <defs>
                  <linearGradient id="colorSessions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? '#374151' : '#F3F4F6'} />
                <XAxis dataKey="date" tick={{ fill: dark ? '#9CA3AF' : '#6B7280', fontSize: 11 }} />
                <YAxis tick={{ fill: dark ? '#9CA3AF' : '#6B7280', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: dark ? '#1F2937' : '#fff', border: `1px solid ${dark ? '#374151' : '#E5E7EB'}`, borderRadius: 8, color: dark ? '#fff' : '#000' }} />
                <Area type="monotone" dataKey="sessions" stroke="#7C3AED" fill="url(#colorSessions)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Role Distribution */}
          <div className={`${card} p-6`}>
            <h2 className={`font-bold text-lg mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>Role Distribution</h2>
            {pieData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value" paddingAngle={3}>
                      {pieData.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: dark ? '#1F2937' : '#fff', borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {pieData.slice(0, 4).map((item, i) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                      <span className={`text-xs flex-1 truncate ${dark ? 'text-gray-300' : 'text-gray-700'}`}>{item.name}</span>
                      <span className={`text-xs font-bold ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-40">
                <Brain className={`h-10 w-10 mb-2 ${dark ? 'text-gray-600' : 'text-gray-300'}`} />
                <p className={`text-sm ${dark ? 'text-gray-500' : 'text-gray-400'}`}>No data yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Users Table */}
        <div className={card}>
          <div className={`px-6 py-4 border-b ${dark ? 'border-gray-800' : 'border-gray-100'} flex items-center justify-between`}>
            <h2 className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>
              <Users className="inline h-5 w-5 mr-2 text-violet-500" />
              Registered Users ({allUsers.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={dark ? 'bg-gray-800/50' : 'bg-gray-50'}>
                  {['User', 'Email', 'Role', 'Sessions', 'Avg Score', 'Joined'].map(h => (
                    <th key={h} className={`px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {allUsers.map((u) => {
                  const userSessions = completedSessions.filter(s => s.userId === u.id);
                  const userAvg = userSessions.length > 0
                    ? Math.round(userSessions.reduce((s, sess) => s + sess.totalScore, 0) / userSessions.length)
                    : 0;
                  return (
                    <tr key={u.id} className={dark ? 'hover:bg-gray-800/30' : 'hover:bg-gray-50'}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-sm font-bold ${u.role === 'admin' ? 'bg-rose-500/10 text-rose-500' : 'bg-violet-500/10 text-violet-500'}`}>
                            {u.name.charAt(0)}
                          </div>
                          <span className={`font-medium text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>{u.name}</span>
                        </div>
                      </td>
                      <td className={`px-6 py-4 text-sm ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{u.email}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${u.role === 'admin' ? 'bg-rose-500/10 text-rose-500' : 'bg-violet-500/10 text-violet-500'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className={`px-6 py-4 text-sm font-medium ${dark ? 'text-gray-300' : 'text-gray-700'}`}>{userSessions.length}</td>
                      <td className="px-6 py-4">
                        <span className={`text-sm font-bold ${userAvg >= 70 ? 'text-emerald-500' : userAvg >= 40 ? 'text-amber-500' : userAvg > 0 ? 'text-rose-500' : dark ? 'text-gray-500' : 'text-gray-400'}`}>
                          {userAvg > 0 ? `${userAvg}%` : '—'}
                        </span>
                      </td>
                      <td className={`px-6 py-4 text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Sessions */}
        {completedSessions.length > 0 && (
          <div className={`${card} mt-6`}>
            <div className={`px-6 py-4 border-b ${dark ? 'border-gray-800' : 'border-gray-100'}`}>
              <h2 className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>
                <Clock className="inline h-5 w-5 mr-2 text-violet-500" />
                Recent Sessions
              </h2>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {completedSessions.slice(-5).reverse().map((session) => {
                const sessionUser = allUsers.find(u => u.id === session.userId);
                return (
                  <div key={session.id} className={`flex items-center gap-4 px-6 py-3 ${dark ? 'hover:bg-gray-800/30' : 'hover:bg-gray-50'}`}>
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold ${dark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                      {sessionUser?.name.charAt(0) || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-medium text-sm truncate ${dark ? 'text-white' : 'text-gray-900'}`}>{session.role}</p>
                      <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{sessionUser?.name} · {new Date(session.startTime).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg ${session.totalScore >= 70 ? 'bg-emerald-500/10 text-emerald-500' : session.totalScore >= 40 ? 'bg-amber-500/10 text-amber-500' : 'bg-rose-500/10 text-rose-500'}`}>
                      {session.totalScore}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
