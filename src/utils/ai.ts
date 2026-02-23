import { Question, Answer } from '../types';

// Mock AI question generation based on role and difficulty
export const generateQuestions = (role: string, _difficulty: string, count: number = 10): Question[] => {
  const questionBank: Record<string, Question[]> = {
    'Frontend Developer': [
      {
        id: '1',
        question: 'Explain the difference between React hooks and class components.',
        category: 'React',
        difficulty: 'medium',
        keywords: ['hooks', 'state', 'lifecycle', 'functional', 'class'],
        type: 'technical',
        expectedAnswer: 'Hooks allow functional components to use state and lifecycle features previously only available in class components.'
      },
      {
        id: '2',
        question: 'What is the virtual DOM and how does it improve performance?',
        category: 'React',
        difficulty: 'medium',
        keywords: ['virtual dom', 'performance', 'reconciliation', 'diffing'],
        type: 'technical',
        expectedAnswer: 'Virtual DOM is a lightweight copy of the real DOM that React uses to optimize updates through efficient diffing and batching.'
      },
      {
        id: '3',
        question: 'Explain CSS Grid vs Flexbox. When would you use each?',
        category: 'CSS',
        difficulty: 'easy',
        keywords: ['grid', 'flexbox', 'layout', '2d', '1d'],
        type: 'technical',
        expectedAnswer: 'Flexbox is for one-dimensional layouts (row or column), while Grid is for two-dimensional layouts (rows and columns).'
      },
      {
        id: '4',
        question: 'How would you optimize the performance of a React application?',
        category: 'React',
        difficulty: 'hard',
        keywords: ['performance', 'memo', 'lazy', 'code splitting', 'useMemo', 'useCallback'],
        type: 'technical',
        expectedAnswer: 'Use React.memo, useMemo, useCallback, code splitting with lazy loading, virtualization for long lists, and avoid unnecessary re-renders.'
      },
    ],
    'Backend Developer': [
      {
        id: '5',
        question: 'Explain RESTful API design principles.',
        category: 'API Design',
        difficulty: 'medium',
        keywords: ['REST', 'HTTP', 'stateless', 'resources', 'CRUD'],
        type: 'technical',
        expectedAnswer: 'REST uses HTTP methods, stateless communication, resource-based URLs, and standard status codes for API design.'
      },
      {
        id: '6',
        question: 'What is the difference between SQL and NoSQL databases?',
        category: 'Database',
        difficulty: 'easy',
        keywords: ['SQL', 'NoSQL', 'relational', 'document', 'schema'],
        type: 'technical',
        expectedAnswer: 'SQL databases are relational with fixed schemas, while NoSQL databases are flexible, schema-less, and better for unstructured data.'
      },
      {
        id: '7',
        question: 'How do you handle authentication and authorization in Node.js?',
        category: 'Security',
        difficulty: 'hard',
        keywords: ['JWT', 'authentication', 'authorization', 'session', 'bcrypt'],
        type: 'technical',
        expectedAnswer: 'Use JWT tokens for stateless authentication, bcrypt for password hashing, and middleware for authorization checks.'
      },
    ],
    'Full Stack Developer': [
      {
        id: '8',
        question: 'Describe your approach to building a scalable web application.',
        category: 'System Design',
        difficulty: 'hard',
        keywords: ['scalability', 'microservices', 'caching', 'load balancing'],
        type: 'technical',
        expectedAnswer: 'Consider microservices architecture, implement caching strategies, use load balancers, database sharding, and CDNs.'
      },
      {
        id: '9',
        question: 'Tell me about a challenging project you worked on.',
        category: 'Experience',
        difficulty: 'medium',
        keywords: ['challenge', 'solution', 'teamwork', 'problem-solving'],
        type: 'behavioral',
        expectedAnswer: 'Describe a specific project, the challenges faced, your approach, and the successful outcome.'
      },
    ],
  };

  const behavioralQuestions: Question[] = [
    {
      id: 'b1',
      question: 'Describe a time when you had to work under pressure.',
      category: 'Behavioral',
      difficulty: 'medium',
      keywords: ['pressure', 'deadline', 'stress management', 'prioritization'],
      type: 'behavioral',
    },
    {
      id: 'b2',
      question: 'How do you handle disagreements with team members?',
      category: 'Teamwork',
      difficulty: 'easy',
      keywords: ['conflict resolution', 'communication', 'collaboration'],
      type: 'behavioral',
    },
  ];

  const codingQuestions: Question[] = [
    {
      id: 'c1',
      question: 'Write a function to reverse a string without using built-in reverse methods.',
      category: 'Coding',
      difficulty: 'easy',
      keywords: ['algorithm', 'string manipulation', 'loop'],
      type: 'coding',
    },
    {
      id: 'c2',
      question: 'Implement a debounce function in JavaScript.',
      category: 'Coding',
      difficulty: 'medium',
      keywords: ['debounce', 'closure', 'setTimeout', 'optimization'],
      type: 'coding',
    },
  ];

  const roleQuestions = questionBank[role] || questionBank['Full Stack Developer'];
  const allQuestions = [...roleQuestions, ...behavioralQuestions, ...codingQuestions];

  return allQuestions.slice(0, count);
};

// Mock AI answer evaluation
export const evaluateAnswer = (question: Question, answer: string, timeTaken: number): Answer => {
  const keywords = question.keywords || [];
  const answerLower = answer.toLowerCase();
  
  let keywordScore = 0;
  const foundKeywords: string[] = [];
  
  keywords.forEach(keyword => {
    if (answerLower.includes(keyword.toLowerCase())) {
      keywordScore += 10;
      foundKeywords.push(keyword);
    }
  });

  const lengthScore = Math.min(answer.length / 10, 30);
  const timeBonus = timeTaken < 120 ? 10 : timeTaken < 300 ? 5 : 0;
  
  let totalScore = Math.min(keywordScore + lengthScore + timeBonus, 100);
  totalScore = Math.round(totalScore);

  let feedback = '';
  if (totalScore >= 80) {
    feedback = `Excellent answer! You covered key concepts: ${foundKeywords.join(', ')}. Your explanation was comprehensive and well-structured.`;
  } else if (totalScore >= 60) {
    feedback = `Good answer. You mentioned: ${foundKeywords.join(', ')}. Consider elaborating more on ${keywords.filter(k => !foundKeywords.includes(k)).slice(0, 2).join(' and ')}.`;
  } else if (totalScore >= 40) {
    feedback = `Decent attempt. Try to include more relevant concepts like: ${keywords.filter(k => !foundKeywords.includes(k)).slice(0, 3).join(', ')}.`;
  } else {
    feedback = `Your answer needs improvement. Focus on these key areas: ${keywords.slice(0, 3).join(', ')}. Provide more detailed explanations and examples.`;
  }

  return {
    questionId: question.id,
    answer,
    score: totalScore,
    feedback,
    timeTaken,
  };
};

// Resume parsing simulation
export const parseResume = (_file: File): Promise<string[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simulated resume analysis
      const skills = ['React', 'Node.js', 'TypeScript', 'MongoDB', 'AWS', 'Docker'];
      resolve(skills);
    }, 1000);
  });
};
