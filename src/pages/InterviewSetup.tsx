import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import {
  Upload, Briefcase, Target, Clock, Brain, Code2, Users,
  ChevronRight, Sparkles, Mic, FileText, Zap, CheckCircle2
} from 'lucide-react';
import { generateQuestions } from '../utils/ai';
import { saveInterviewSession } from '../utils/storage';
import { InterviewSession } from '../types';

const roles = [
  { label: 'Frontend Developer', icon: '🖥️', tags: ['React', 'CSS', 'JS'] },
  { label: 'Backend Developer', icon: '⚙️', tags: ['Node.js', 'APIs', 'DB'] },
  { label: 'Full Stack Developer', icon: '🚀', tags: ['MERN', 'REST', 'SQL'] },
  { label: 'DevOps Engineer', icon: '🛠️', tags: ['Docker', 'CI/CD', 'K8s'] },
  { label: 'Data Scientist', icon: '📊', tags: ['Python', 'ML', 'Stats'] },
  { label: 'Product Manager', icon: '📋', tags: ['Strategy', 'Roadmap', 'UX'] },
  { label: 'UI/UX Designer', icon: '🎨', tags: ['Figma', 'Design', 'UX'] },
  { label: 'Software Architect', icon: '🏗️', tags: ['System Design', 'Patterns'] },
];

const difficulties = [
  { value: 'easy', label: 'Beginner', desc: 'Basic concepts & fundamentals', color: 'from-emerald-400 to-green-500', icon: '🌱' },
  { value: 'medium', label: 'Intermediate', desc: 'Real-world problems & design', color: 'from-amber-400 to-orange-500', icon: '⚡' },
  { value: 'hard', label: 'Expert', desc: 'Advanced systems & optimization', color: 'from-rose-400 to-red-500', icon: '🔥' },
];

const questionTypes = [
  { value: 'mixed', label: 'Mixed', icon: Sparkles, desc: 'Technical + Behavioral + Coding' },
  { value: 'technical', label: 'Technical', icon: Brain, desc: 'Deep technical knowledge' },
  { value: 'behavioral', label: 'Behavioral', icon: Users, desc: 'Soft skills & experience' },
  { value: 'coding', label: 'Coding', icon: Code2, desc: 'Live coding challenges' },
];

export const InterviewSetup: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('Full Stack Developer');
  const [difficulty, setDifficulty] = useState('medium');
  const [duration, setDuration] = useState('30');
  const [questionType, setQuestionType] = useState('mixed');
  const [questionCount, setQuestionCount] = useState(8);
  const [enableVoice, setEnableVoice] = useState(true);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const dark = theme === 'dark';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setResumeFile(file);
  };

  const startInterview = async () => {
    if (!user) return;
    setIsLoading(true);

    await new Promise(r => setTimeout(r, 1500));

    const questions = generateQuestions(role, difficulty, questionCount);
    const session: InterviewSession = {
      id: `session_${Date.now()}`,
      userId: user.id,
      role,
      difficulty,
      questions,
      answers: [],
      startTime: new Date().toISOString(),
      totalScore: 0,
      technicalScore: 0,
      communicationScore: 0,
      confidenceScore: 0,
      status: 'in-progress',
      duration: parseInt(duration) * 60,
    };

    saveInterviewSession(session);
    navigate(`/interview/${session.id}`);
  };

  const card = `rounded-2xl border p-6 ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm`;

  return (
    <Layout>
      <div className={`min-h-screen p-6 ${dark ? 'bg-gray-950' : 'bg-slate-50'}`}>
        <div className="max-w-5xl mx-auto">

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>Configure Your Interview</h1>
                <p className={`text-sm ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Set up your AI-powered mock interview session</p>
              </div>
            </div>

            {/* Step Progress */}
            <div className="flex items-center gap-2 mt-6">
              {[1, 2, 3].map((s) => (
                <React.Fragment key={s}>
                  <div
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${step === s
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg'
                      : step > s
                        ? 'bg-emerald-500 text-white'
                        : dark ? 'bg-gray-800 text-gray-400' : 'bg-gray-200 text-gray-500'
                      }`}
                    onClick={() => step > s && setStep(s)}
                  >
                    {step > s ? <CheckCircle2 className="h-4 w-4" /> : <span>{s}</span>}
                    <span className="hidden sm:inline">
                      {s === 1 ? 'Role & Level' : s === 2 ? 'Preferences' : 'Ready'}
                    </span>
                  </div>
                  {s < 3 && <div className={`flex-1 h-px ${step > s ? 'bg-emerald-400' : dark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Step 1: Role & Difficulty */}
          {step === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <div className={card}>
                <h2 className={`text-lg font-bold mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
                  <Briefcase className="inline h-5 w-5 mr-2 text-violet-500" />
                  Select Your Role
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {roles.map((r) => (
                    <button
                      key={r.label}
                      onClick={() => setRole(r.label)}
                      className={`p-4 rounded-xl border-2 text-left transition-all hover:scale-105 ${role === r.label
                        ? 'border-violet-500 bg-violet-500/10'
                        : dark ? 'border-gray-700 hover:border-gray-600' : 'border-gray-200 hover:border-gray-300'
                        }`}
                    >
                      <div className="text-2xl mb-2">{r.icon}</div>
                      <p className={`font-semibold text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>{r.label}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {r.tags.map(t => (
                          <span key={t} className={`text-xs px-1.5 py-0.5 rounded ${dark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>{t}</span>
                        ))}
                      </div>
                      {role === r.label && <CheckCircle2 className="h-4 w-4 text-violet-500 mt-2" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className={card}>
                <h2 className={`text-lg font-bold mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
                  <Target className="inline h-5 w-5 mr-2 text-violet-500" />
                  Difficulty Level
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  {difficulties.map((d) => (
                    <button
                      key={d.value}
                      onClick={() => setDifficulty(d.value)}
                      className={`p-5 rounded-xl border-2 text-left transition-all hover:scale-105 ${difficulty === d.value
                        ? 'border-violet-500 bg-violet-500/10'
                        : dark ? 'border-gray-700 hover:border-gray-600' : 'border-gray-200 hover:border-gray-300'
                        }`}
                    >
                      <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${d.color} flex items-center justify-center text-xl mb-3`}>
                        {d.icon}
                      </div>
                      <p className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>{d.label}</p>
                      <p className={`text-xs mt-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{d.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-violet-500/25 hover:scale-105 transition-all"
                >
                  Continue <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Preferences */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div className={card}>
                <h2 className={`text-lg font-bold mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
                  <Brain className="inline h-5 w-5 mr-2 text-violet-500" />
                  Question Type
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {questionTypes.map((qt) => (
                    <button
                      key={qt.value}
                      onClick={() => setQuestionType(qt.value)}
                      className={`p-4 rounded-xl border-2 text-left transition-all hover:scale-105 ${questionType === qt.value
                        ? 'border-violet-500 bg-violet-500/10'
                        : dark ? 'border-gray-700 hover:border-gray-600' : 'border-gray-200 hover:border-gray-300'
                        }`}
                    >
                      <qt.icon className={`h-6 w-6 mb-2 ${questionType === qt.value ? 'text-violet-500' : dark ? 'text-gray-400' : 'text-gray-500'}`} />
                      <p className={`font-semibold text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>{qt.label}</p>
                      <p className={`text-xs mt-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{qt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={card}>
                  <h2 className={`text-lg font-bold mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
                    <Clock className="inline h-5 w-5 mr-2 text-violet-500" />
                    Duration & Questions
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${dark ? 'text-gray-300' : 'text-gray-600'}`}>Duration</label>
                      <div className="grid grid-cols-4 gap-2">
                        {['15', '30', '45', '60'].map((d) => (
                          <button
                            key={d}
                            onClick={() => setDuration(d)}
                            className={`py-2 rounded-lg text-sm font-semibold transition-all ${duration === d
                              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white'
                              : dark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              }`}
                          >
                            {d}m
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${dark ? 'text-gray-300' : 'text-gray-600'}`}>
                        Number of Questions: <span className="text-violet-500 font-bold">{questionCount}</span>
                      </label>
                      <input
                        type="range" min="3" max="15" value={questionCount}
                        onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                        className="w-full accent-violet-600"
                      />
                      <div className="flex justify-between text-xs mt-1">
                        <span className={dark ? 'text-gray-500' : 'text-gray-400'}>3 (Quick)</span>
                        <span className={dark ? 'text-gray-500' : 'text-gray-400'}>15 (Full)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={card}>
                  <h2 className={`text-lg font-bold mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
                    <Mic className="inline h-5 w-5 mr-2 text-violet-500" />
                    Features
                  </h2>
                  <div className="space-y-3">
                    <label className={`flex items-center justify-between p-3 rounded-xl ${dark ? 'bg-gray-800' : 'bg-gray-50'} cursor-pointer`}>
                      <div className="flex items-center gap-3">
                        <Mic className={`h-5 w-5 ${enableVoice ? 'text-violet-500' : dark ? 'text-gray-500' : 'text-gray-400'}`} />
                        <div>
                          <p className={`font-medium text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>Voice-to-Text</p>
                          <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Answer with microphone</p>
                        </div>
                      </div>
                      <div
                        onClick={() => setEnableVoice(!enableVoice)}
                        className={`h-6 w-11 rounded-full transition-colors cursor-pointer ${enableVoice ? 'bg-violet-600' : dark ? 'bg-gray-700' : 'bg-gray-300'}`}
                      >
                        <div className={`h-5 w-5 rounded-full bg-white shadow mt-0.5 transition-transform ${enableVoice ? 'translate-x-5' : 'translate-x-0.5'}`}></div>
                      </div>
                    </label>
                    <div className={`flex items-center gap-3 p-3 rounded-xl ${dark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      <div>
                        <p className={`font-medium text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>AI Evaluation</p>
                        <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Real-time scoring</p>
                      </div>
                      <span className="ml-auto text-xs text-emerald-500 font-medium">Always On</span>
                    </div>
                    <div className={`flex items-center gap-3 p-3 rounded-xl ${dark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      <div>
                        <p className={`font-medium text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>Smart Timer</p>
                        <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Auto-submit on timeout</p>
                      </div>
                      <span className="ml-auto text-xs text-emerald-500 font-medium">Always On</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Resume Upload */}
              <div className={card}>
                <h2 className={`text-lg font-bold mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
                  <FileText className="inline h-5 w-5 mr-2 text-violet-500" />
                  Upload Resume <span className={`text-sm font-normal ${dark ? 'text-gray-400' : 'text-gray-500'}`}>(Optional — for personalized questions)</span>
                </h2>
                <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 cursor-pointer transition-all ${resumeFile
                  ? 'border-emerald-500 bg-emerald-500/5'
                  : dark ? 'border-gray-700 hover:border-violet-500 hover:bg-violet-500/5' : 'border-gray-300 hover:border-violet-400 hover:bg-violet-50'
                  }`}>
                  <Upload className={`h-8 w-8 mb-3 ${resumeFile ? 'text-emerald-500' : dark ? 'text-gray-500' : 'text-gray-400'}`} />
                  {resumeFile ? (
                    <div className="text-center">
                      <p className="text-emerald-500 font-semibold">✓ {resumeFile.name}</p>
                      <p className={`text-xs mt-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Resume loaded — questions will be personalized</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <p className={`font-medium ${dark ? 'text-gray-300' : 'text-gray-700'}`}>Drop your resume here or <span className="text-violet-500">browse</span></p>
                      <p className={`text-xs mt-1 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>PDF, DOC, DOCX supported</p>
                    </div>
                  )}
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>

              <div className="flex justify-between">
                <button onClick={() => setStep(1)} className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${dark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                  Back
                </button>
                <button onClick={() => setStep(3)} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-violet-500/25 hover:scale-105 transition-all">
                  Continue <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Confirm & Start */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <div className={card}>
                <h2 className={`text-lg font-bold mb-6 ${dark ? 'text-white' : 'text-gray-900'}`}>
                  <CheckCircle2 className="inline h-5 w-5 mr-2 text-emerald-500" />
                  Review & Start
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { label: 'Role', value: role, icon: '💼' },
                    { label: 'Difficulty', value: difficulties.find(d => d.value === difficulty)?.label || difficulty, icon: '🎯' },
                    { label: 'Duration', value: `${duration} minutes`, icon: '⏱️' },
                    { label: 'Questions', value: `${questionCount} questions`, icon: '❓' },
                    { label: 'Type', value: questionTypes.find(q => q.value === questionType)?.label || questionType, icon: '🧠' },
                    { label: 'Voice Input', value: enableVoice ? 'Enabled' : 'Disabled', icon: '🎤' },
                  ].map((item) => (
                    <div key={item.label} className={`p-4 rounded-xl ${dark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                      <p className={`text-xs font-medium mb-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{item.icon} {item.label}</p>
                      <p className={`font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips */}
              <div className={`${card} border-violet-500/30 bg-violet-500/5`}>
                <h3 className="font-bold text-violet-500 mb-3">💡 Quick Tips for Success</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Speak clearly and at a steady pace',
                    'Use the STAR method for behavioral questions',
                    'Think out loud to show your reasoning',
                    'Ask for clarification if needed',
                  ].map((tip) => (
                    <div key={tip} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-violet-500 mt-0.5 flex-shrink-0" />
                      <p className={`text-sm ${dark ? 'text-gray-300' : 'text-gray-700'}`}>{tip}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center">
                <button onClick={() => setStep(2)} className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${dark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                  Back
                </button>
                <button
                  onClick={startInterview}
                  disabled={isLoading}
                  className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-bold text-lg shadow-2xl shadow-violet-500/25 hover:scale-105 transition-all disabled:opacity-70"
                >
                  {isLoading ? (
                    <>
                      <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Preparing Interview...
                    </>
                  ) : (
                    <>
                      <Zap className="h-5 w-5" />
                      Launch Interview
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
