import { InterviewSession, ScheduledInterview, LeaderboardEntry, PerformanceMetrics } from '../types';

// Interview Sessions
export const saveInterviewSession = (session: InterviewSession) => {
  const sessions = getInterviewSessions();
  const existingIndex = sessions.findIndex(s => s.id === session.id);
  
  if (existingIndex >= 0) {
    sessions[existingIndex] = session;
  } else {
    sessions.push(session);
  }
  
  localStorage.setItem('interviewSessions', JSON.stringify(sessions));
};

export const getInterviewSessions = (userId?: string): InterviewSession[] => {
  const sessions = JSON.parse(localStorage.getItem('interviewSessions') || '[]');
  return userId ? sessions.filter((s: InterviewSession) => s.userId === userId) : sessions;
};

export const getInterviewSession = (id: string): InterviewSession | null => {
  const sessions = getInterviewSessions();
  return sessions.find(s => s.id === id) || null;
};

// Scheduled Interviews
export const saveScheduledInterview = (interview: ScheduledInterview) => {
  const scheduled = getScheduledInterviews();
  scheduled.push(interview);
  localStorage.setItem('scheduledInterviews', JSON.stringify(scheduled));
};

export const getScheduledInterviews = (userId?: string): ScheduledInterview[] => {
  const scheduled = JSON.parse(localStorage.getItem('scheduledInterviews') || '[]');
  return userId ? scheduled.filter((i: ScheduledInterview) => i.userId === userId) : scheduled;
};

export const updateScheduledInterview = (id: string, status: ScheduledInterview['status']) => {
  const scheduled = getScheduledInterviews();
  const index = scheduled.findIndex(i => i.id === id);
  if (index >= 0) {
    scheduled[index].status = status;
    localStorage.setItem('scheduledInterviews', JSON.stringify(scheduled));
  }
};

// Leaderboard
export const getLeaderboard = (): LeaderboardEntry[] => {
  const sessions = getInterviewSessions();
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  
  const userScores: Record<string, { scores: number[], name: string, avatar?: string }> = {};
  
  sessions.forEach(session => {
    if (session.status === 'completed') {
      if (!userScores[session.userId]) {
        const user = users.find((u: any) => u.id === session.userId);
        userScores[session.userId] = {
          scores: [],
          name: user?.name || 'Unknown',
          avatar: user?.avatar,
        };
      }
      userScores[session.userId].scores.push(session.totalScore);
    }
  });
  
  const leaderboard: LeaderboardEntry[] = Object.entries(userScores).map(([userId, data]) => ({
    userId,
    name: data.name,
    avatar: data.avatar,
    totalInterviews: data.scores.length,
    averageScore: Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length),
    bestScore: Math.max(...data.scores),
    rank: 0,
  }));
  
  leaderboard.sort((a, b) => b.averageScore - a.averageScore);
  leaderboard.forEach((entry, index) => {
    entry.rank = index + 1;
  });
  
  return leaderboard;
};

// Performance Metrics
export const getPerformanceMetrics = (userId: string): PerformanceMetrics => {
  const sessions = getInterviewSessions(userId).filter(s => s.status === 'completed');
  
  if (sessions.length === 0) {
    return {
      totalInterviews: 0,
      averageScore: 0,
      bestScore: 0,
      worstScore: 0,
      technicalAvg: 0,
      communicationAvg: 0,
      confidenceAvg: 0,
      categoryBreakdown: {},
      timeSpentPerQuestion: 0,
      improvementRate: 0,
    };
  }
  
  const scores = sessions.map(s => s.totalScore);
  const technicalScores = sessions.map(s => s.technicalScore);
  const communicationScores = sessions.map(s => s.communicationScore);
  const confidenceScores = sessions.map(s => s.confidenceScore);
  
  const categoryBreakdown: Record<string, number> = {};
  sessions.forEach(session => {
    session.questions.forEach(q => {
      if (!categoryBreakdown[q.category]) {
        categoryBreakdown[q.category] = 0;
      }
      const answer = session.answers.find(a => a.questionId === q.id);
      if (answer) {
        categoryBreakdown[q.category] += answer.score;
      }
    });
  });
  
  const totalTime = sessions.reduce((sum, s) => sum + s.duration, 0);
  const totalQuestions = sessions.reduce((sum, s) => sum + s.questions.length, 0);
  
  // Calculate improvement rate
  const firstHalf = sessions.slice(0, Math.ceil(sessions.length / 2));
  const secondHalf = sessions.slice(Math.floor(sessions.length / 2));
  const firstHalfAvg = firstHalf.reduce((sum, s) => sum + s.totalScore, 0) / firstHalf.length;
  const secondHalfAvg = secondHalf.reduce((sum, s) => sum + s.totalScore, 0) / secondHalf.length;
  const improvementRate = sessions.length > 1 ? ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100 : 0;
  
  return {
    totalInterviews: sessions.length,
    averageScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    bestScore: Math.max(...scores),
    worstScore: Math.min(...scores),
    technicalAvg: Math.round(technicalScores.reduce((a, b) => a + b, 0) / technicalScores.length),
    communicationAvg: Math.round(communicationScores.reduce((a, b) => a + b, 0) / communicationScores.length),
    confidenceAvg: Math.round(confidenceScores.reduce((a, b) => a + b, 0) / confidenceScores.length),
    categoryBreakdown,
    timeSpentPerQuestion: Math.round(totalTime / totalQuestions),
    improvementRate: Math.round(improvementRate),
  };
};
