import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import { Trophy, Medal, Crown } from 'lucide-react';
import { getLeaderboard } from '../utils/storage';
import { LeaderboardEntry } from '../types';

export const Leaderboard: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [filter, setFilter] = useState<'all' | 'week' | 'month'>('all');

  const dark = theme === 'dark';

  useEffect(() => {
    const lb = getLeaderboard();
    // Add mock entries for demonstration
    const mockEntries: LeaderboardEntry[] = [
      { userId: 'mock1', name: 'Sarah Chen', totalInterviews: 24, averageScore: 94, bestScore: 99, rank: 1 },
      { userId: 'mock2', name: 'Alex Kumar', totalInterviews: 18, averageScore: 91, bestScore: 97, rank: 2 },
      { userId: 'mock3', name: 'Maria Garcia', totalInterviews: 31, averageScore: 88, bestScore: 96, rank: 3 },
      { userId: 'mock4', name: 'James Wilson', totalInterviews: 12, averageScore: 85, bestScore: 93, rank: 4 },
      { userId: 'mock5', name: 'Priya Sharma', totalInterviews: 20, averageScore: 82, bestScore: 91, rank: 5 },
      { userId: 'mock6', name: 'David Lee', totalInterviews: 9, averageScore: 79, bestScore: 88, rank: 6 },
      { userId: 'mock7', name: 'Emma Brown', totalInterviews: 15, averageScore: 76, bestScore: 87, rank: 7 },
      { userId: 'mock8', name: 'Carlos Martinez', totalInterviews: 7, averageScore: 73, bestScore: 84, rank: 8 },
    ];
    const realEntries = lb.map((e, i) => ({ ...e, rank: i + 1 }));
    const combined = [...realEntries, ...mockEntries.filter(m => !lb.some(r => r.userId === m.userId))];
    combined.sort((a, b) => b.averageScore - a.averageScore).forEach((e, i) => e.rank = i + 1);
    setEntries(combined.slice(0, 20));
  }, []);

  const topThree = entries.slice(0, 3);
  const userEntry = entries.find(e => e.userId === user?.id);
  const card = `rounded-2xl border ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm`;

  const podiumColors = [
    { bg: 'from-amber-400 to-yellow-500', ring: 'ring-amber-400', icon: Crown, label: '1st', size: 'h-20 w-20' },
    { bg: 'from-slate-300 to-gray-400', ring: 'ring-slate-300', icon: Medal, label: '2nd', size: 'h-16 w-16' },
    { bg: 'from-amber-600 to-orange-600', ring: 'ring-amber-600', icon: Medal, label: '3rd', size: 'h-16 w-16' },
  ];

  return (
    <Layout>
      <div className={`min-h-screen p-6 ${dark ? 'bg-gray-950' : 'bg-slate-50'}`}>
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 items-center justify-center mb-3 shadow-lg shadow-amber-400/25">
            <Trophy className="h-8 w-8 text-white" />
          </div>
          <h1 className={`text-3xl font-black ${dark ? 'text-white' : 'text-gray-900'}`}>Global Leaderboard</h1>
          <p className={`text-sm mt-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Top performers across all interview categories</p>
          <div className={`inline-flex gap-1 mt-4 p-1 rounded-xl ${dark ? 'bg-gray-800' : 'bg-gray-100'}`}>
            {['all', 'week', 'month'].map(f => (
              <button key={f} onClick={() => setFilter(f as any)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === f ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white' : dark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}
              >
                {f === 'all' ? 'All Time' : f === 'week' ? 'This Week' : 'This Month'}
              </button>
            ))}
          </div>
        </div>

        {/* Your Rank Banner */}
        {userEntry && (
          <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <span className="font-black text-xl">#{userEntry.rank}</span>
            </div>
            <div className="flex-1">
              <p className="text-violet-200 text-xs font-medium">YOUR CURRENT RANK</p>
              <p className="font-bold text-lg">{userEntry.name}</p>
              <p className="text-violet-200 text-xs">{userEntry.totalInterviews} interviews · {userEntry.averageScore}% avg</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-black">{userEntry.averageScore}%</p>
              <p className="text-violet-200 text-xs">Average Score</p>
            </div>
          </div>
        )}

        {/* Podium */}
        {topThree.length >= 3 && (
          <div className={`${card} p-8 mb-6`}>
            <h2 className={`text-center font-bold text-lg mb-8 ${dark ? 'text-white' : 'text-gray-900'}`}>🏆 Top Champions</h2>
            <div className="flex items-end justify-center gap-6">
              {/* 2nd */}
              <div className="flex flex-col items-center gap-3">
                <div className={`relative ${podiumColors[1].size} rounded-2xl bg-gradient-to-br ${podiumColors[1].bg} flex items-center justify-center ring-4 ${podiumColors[1].ring} shadow-lg`}>
                  <span className="text-2xl font-black text-white">{topThree[1]?.name.charAt(0)}</span>
                  <div className="absolute -top-3 -right-2 h-7 w-7 rounded-full bg-slate-400 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">2</span>
                  </div>
                </div>
                <div className="text-center">
                  <p className={`font-bold text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>{topThree[1]?.name}</p>
                  <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{topThree[1]?.averageScore}% avg</p>
                </div>
                <div className={`h-20 w-24 rounded-t-xl flex items-end justify-center pb-2 ${dark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                  <span className={`font-bold ${dark ? 'text-gray-300' : 'text-gray-600'}`}>Silver</span>
                </div>
              </div>

              {/* 1st */}
              <div className="flex flex-col items-center gap-3">
                <Crown className="h-8 w-8 text-amber-400" />
                <div className={`relative ${podiumColors[0].size} rounded-2xl bg-gradient-to-br ${podiumColors[0].bg} flex items-center justify-center ring-4 ${podiumColors[0].ring} shadow-xl shadow-amber-400/30`}>
                  <span className="text-3xl font-black text-white">{topThree[0]?.name.charAt(0)}</span>
                  <div className="absolute -top-3 -right-2 h-7 w-7 rounded-full bg-amber-500 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">1</span>
                  </div>
                </div>
                <div className="text-center">
                  <p className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>{topThree[0]?.name}</p>
                  <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{topThree[0]?.averageScore}% avg</p>
                </div>
                <div className={`h-32 w-24 rounded-t-xl flex items-end justify-center pb-2 bg-gradient-to-t from-amber-400/30 to-yellow-400/10 border-t-2 border-amber-400`}>
                  <span className="font-bold text-amber-500">Gold</span>
                </div>
              </div>

              {/* 3rd */}
              <div className="flex flex-col items-center gap-3">
                <div className={`relative ${podiumColors[2].size} rounded-2xl bg-gradient-to-br ${podiumColors[2].bg} flex items-center justify-center ring-4 ${podiumColors[2].ring} shadow-lg`}>
                  <span className="text-2xl font-black text-white">{topThree[2]?.name.charAt(0)}</span>
                  <div className="absolute -top-3 -right-2 h-7 w-7 rounded-full bg-orange-700 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">3</span>
                  </div>
                </div>
                <div className="text-center">
                  <p className={`font-bold text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>{topThree[2]?.name}</p>
                  <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{topThree[2]?.averageScore}% avg</p>
                </div>
                <div className={`h-14 w-24 rounded-t-xl flex items-end justify-center pb-2 ${dark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                  <span className={`font-bold text-sm ${dark ? 'text-gray-300' : 'text-gray-600'}`}>Bronze</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Full Leaderboard Table */}
        <div className={card}>
          <div className={`px-6 py-4 border-b ${dark ? 'border-gray-800' : 'border-gray-100'} flex items-center justify-between`}>
            <h2 className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>Full Rankings</h2>
            <div className="flex items-center gap-1 text-xs">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className={dark ? 'text-gray-400' : 'text-gray-500'}>Live</span>
            </div>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {entries.map((entry) => {
              const isCurrentUser = entry.userId === user?.id;
              return (
                <div key={entry.userId} className={`flex items-center gap-4 px-6 py-4 transition-colors ${isCurrentUser ? dark ? 'bg-violet-500/5' : 'bg-violet-50' : dark ? 'hover:bg-gray-800/50' : 'hover:bg-gray-50'}`}>
                  {/* Rank */}
                  <div className="w-10 text-center flex-shrink-0">
                    {entry.rank <= 3 ? (
                      <span className="text-xl">{['🥇', '🥈', '🥉'][entry.rank - 1]}</span>
                    ) : (
                      <span className={`text-sm font-bold ${dark ? 'text-gray-400' : 'text-gray-500'}`}>#{entry.rank}</span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm ${isCurrentUser ? 'bg-gradient-to-br from-violet-500 to-indigo-500 text-white' : entry.rank === 1 ? 'bg-gradient-to-br from-amber-400 to-yellow-500 text-white' : dark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                    {entry.name.charAt(0).toUpperCase()}
                  </div>

                  {/* Name */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>{entry.name}</span>
                      {isCurrentUser && <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-500 font-medium">You</span>}
                      {entry.rank === 1 && <Crown className="h-4 w-4 text-amber-400" />}
                    </div>
                    <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{entry.totalInterviews} interviews completed</p>
                  </div>

                  {/* Score Bar */}
                  <div className="hidden md:flex flex-col items-end gap-1 w-32">
                    <div className={`w-full h-1.5 rounded-full ${dark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                      <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" style={{ width: `${entry.averageScore}%` }}></div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-center hidden sm:block">
                      <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Best</p>
                      <p className={`text-sm font-bold ${dark ? 'text-gray-200' : 'text-gray-800'}`}>{entry.bestScore}%</p>
                    </div>
                    <div className="text-center">
                      <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Avg</p>
                      <p className={`text-sm font-black ${entry.averageScore >= 90 ? 'text-emerald-500' : entry.averageScore >= 70 ? 'text-violet-500' : entry.averageScore >= 50 ? 'text-amber-500' : 'text-rose-500'}`}>
                        {entry.averageScore}%
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Layout>
  );
};
