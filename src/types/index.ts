export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
  createdAt: string;
  [key: string]: any;
}

export interface Question {
  id: string;
  question: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  keywords: string[];
  expectedAnswer?: string;
  type: 'technical' | 'behavioral' | 'coding';
}

export interface Answer {
  questionId: string;
  answer: string;
  score: number;
  feedback: string;
  timeTaken: number;
}

export interface InterviewSession {
  id: string;
  userId: string;
  role: string;
  difficulty: string;
  questions: Question[];
  answers: Answer[];
  startTime: string;
  endTime?: string;
  totalScore: number;
  technicalScore: number;
  communicationScore: number;
  confidenceScore: number;
  status: 'in-progress' | 'completed' | 'scheduled';
  duration: number;
}

export interface ScheduledInterview {
  id: string;
  userId: string;
  role: string;
  difficulty: string;
  scheduledTime: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  avatar?: string;
  totalInterviews: number;
  averageScore: number;
  bestScore: number;
  rank: number;
}

export interface PerformanceMetrics {
  totalInterviews: number;
  averageScore: number;
  bestScore: number;
  worstScore: number;
  technicalAvg: number;
  communicationAvg: number;
  confidenceAvg: number;
  categoryBreakdown: Record<string, number>;
  timeSpentPerQuestion: number;
  improvementRate: number;
}
