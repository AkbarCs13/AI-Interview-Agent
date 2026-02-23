import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import {
  Mic, MicOff, ChevronRight, CheckCircle2, Clock, Code2,
  MessageSquare, AlertCircle, Brain, Volume2, SkipForward, Flag
} from 'lucide-react';
import { getInterviewSession, saveInterviewSession } from '../utils/storage';
import { evaluateAnswer } from '../utils/ai';
import { InterviewSession as IInterviewSession } from '../types';

export const InterviewSession: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { theme } = useTheme();

  const [session, setSession] = useState<IInterviewSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [questionTime, setQuestionTime] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [submitted, setSubmitted] = useState<Record<number, boolean>>({});
  const [showHint, setShowHint] = useState(false);
  const [liveScore, setLiveScore] = useState<number | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const questionStartRef = useRef(Date.now());
  const recognitionRef = useRef<any>(null);
  const totalTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const questionTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const dark = theme === 'dark';

  useEffect(() => {
    if (id) {
      const loaded = getInterviewSession(id);
      if (loaded) {
        setSession(loaded);
        setTotalTime(loaded.duration);
      } else {
        navigate('/dashboard');
      }
    }
  }, [id, navigate]);

  // Total timer
  useEffect(() => {
    if (!session) return;
    totalTimerRef.current = setInterval(() => {
      setTotalTime(prev => {
        if (prev <= 1) {
          finishInterview();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (totalTimerRef.current) clearInterval(totalTimerRef.current); };
  }, [session?.id]);

  // Per-question timer
  useEffect(() => {
    setQuestionTime(0);
    questionStartRef.current = Date.now();
    questionTimerRef.current = setInterval(() => setQuestionTime(p => p + 1), 1000);
    return () => { if (questionTimerRef.current) clearInterval(questionTimerRef.current); };
  }, [currentIndex]);

  // Speech recognition
  useEffect(() => {
    const SR = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (SR) {
      const rec = new SR();
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (e: any) => {
        const transcript = Array.from(e.results).map((r: any) => r[0].transcript).join('');
        setAnswer(transcript);
      };
      rec.onerror = () => setIsRecording(false);
      recognitionRef.current = rec;
    }
  }, []);

  // Live score preview
  useEffect(() => {
    if (answer.length > 20 && session) {
      const timer = setTimeout(() => {
        const q = session.questions[currentIndex];
        const kw = q.keywords || [];
        const found = kw.filter(k => answer.toLowerCase().includes(k.toLowerCase()));
        const preview = Math.min(Math.round((found.length / Math.max(kw.length, 1)) * 70 + (answer.length / 20)), 100);
        setLiveScore(preview);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setLiveScore(null);
    }
  }, [answer, currentIndex, session]);

  const toggleRecording = () => {
    if (!recognitionRef.current) return alert('Voice recognition not supported. Try Chrome.');
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const submitAnswer = useCallback(async () => {
    if (!session || !answer.trim()) return;
    setIsEvaluating(true);

    await new Promise(r => setTimeout(r, 800));

    const q = session.questions[currentIndex];
    const timeTaken = Math.floor((Date.now() - questionStartRef.current) / 1000);
    const evaluation = evaluateAnswer(q, answer, timeTaken);

    const updatedAnswers = [...session.answers];
    updatedAnswers[currentIndex] = evaluation;
    const updatedSession = { ...session, answers: updatedAnswers };
    saveInterviewSession(updatedSession);
    setSession(updatedSession);
    setSubmitted(prev => ({ ...prev, [currentIndex]: true }));
    setIsEvaluating(false);

    if (currentIndex < session.questions.length - 1) {
      setTimeout(() => {
        setCurrentIndex(currentIndex + 1);
        setAnswer('');
        setShowHint(false);
        setLiveScore(null);
      }, 600);
    } else {
      finishInterview(updatedSession);
    }
  }, [session, answer, currentIndex]);

  const finishInterview = useCallback((finalSession?: IInterviewSession) => {
    if (totalTimerRef.current) clearInterval(totalTimerRef.current);
    if (questionTimerRef.current) clearInterval(questionTimerRef.current);
    const s = finalSession || session;
    if (!s) return;

    const answers = s.answers.filter(Boolean);
    const avg = answers.length > 0 ? answers.reduce((sum, a) => sum + a.score, 0) / answers.length : 0;
    const variance = () => Math.round(avg + (Math.random() * 20 - 10));

    const completed: IInterviewSession = {
      ...s,
      status: 'completed',
      endTime: new Date().toISOString(),
      totalScore: Math.round(avg),
      technicalScore: Math.min(100, Math.max(0, variance())),
      communicationScore: Math.min(100, Math.max(0, variance())),
      confidenceScore: Math.min(100, Math.max(0, variance())),
      duration: s.duration - totalTime,
    };
    saveInterviewSession(completed);
    navigate(`/results/${s.id}`);
  }, [session, totalTime, navigate]);

  if (!session) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${dark ? 'bg-gray-950' : 'bg-slate-50'}`}>
        <div className="text-center">
          <div className="h-12 w-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className={dark ? 'text-gray-400' : 'text-gray-600'}>Loading interview...</p>
        </div>
      </div>
    );
  }

  const q = session.questions[currentIndex];
  const progress = ((currentIndex + 1) / session.questions.length) * 100;
  const totalMin = Math.floor(totalTime / 60);
  const totalSec = totalTime % 60;
  const qMin = Math.floor(questionTime / 60);
  const qSec = questionTime % 60;
  const isLast = currentIndex === session.questions.length - 1;
  const alreadySubmitted = submitted[currentIndex];

  const diffColor = q.difficulty === 'hard' ? 'text-rose-500 bg-rose-500/10' :
    q.difficulty === 'medium' ? 'text-amber-500 bg-amber-500/10' : 'text-emerald-500 bg-emerald-500/10';

  const typeIcon = q.type === 'coding' ? <Code2 className="h-4 w-4" /> :
    q.type === 'behavioral' ? <MessageSquare className="h-4 w-4" /> : <Brain className="h-4 w-4" />;

  return (
    <div className={`min-h-screen ${dark ? 'bg-gray-950' : 'bg-slate-50'}`}>
      {/* Top Header */}
      <div className={`sticky top-0 z-50 ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border-b shadow-sm`}>
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Title */}
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className={`font-bold text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>{session.role}</h1>
                <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Q{currentIndex + 1}/{session.questions.length} · {session.difficulty}</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="flex-1 max-w-md">
              <div className="flex justify-between text-xs mb-1">
                <span className={dark ? 'text-gray-400' : 'text-gray-500'}>Progress</span>
                <span className={dark ? 'text-gray-400' : 'text-gray-500'}>{Math.round(progress)}%</span>
              </div>
              <div className={`h-2 rounded-full ${dark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Timers */}
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-mono font-bold ${dark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                <Clock className="h-4 w-4 text-blue-400" />
                Q: {String(qMin).padStart(2,'0')}:{String(qSec).padStart(2,'0')}
              </div>
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-mono font-bold ${totalTime < 300 ? 'bg-red-500/10 text-red-500' : dark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                <Flag className={`h-4 w-4 ${totalTime < 300 ? 'text-red-500' : 'text-orange-400'}`} />
                {String(totalMin).padStart(2,'0')}:{String(totalSec).padStart(2,'0')}
              </div>
              <button
                onClick={() => finishInterview()}
                className="px-4 py-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 text-sm font-semibold transition-all border border-red-500/20"
              >
                End Interview
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Question + Answer Panel */}
          <div className="lg:col-span-2 space-y-4">
            {/* Question Card */}
            <div className={`rounded-2xl border p-6 ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm`}>
              <div className="flex items-center gap-2 mb-4">
                <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${diffColor}`}>
                  {q.difficulty.toUpperCase()}
                </span>
                <span className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${dark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
                  {typeIcon} {q.type.charAt(0).toUpperCase() + q.type.slice(1)}
                </span>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${dark ? 'bg-violet-500/10 text-violet-400' : 'bg-violet-50 text-violet-700'}`}>
                  {q.category}
                </span>
              </div>

              <h2 className={`text-xl font-semibold leading-relaxed ${dark ? 'text-white' : 'text-gray-900'}`}>
                {q.question}
              </h2>

              {showHint && q.expectedAnswer && (
                <div className={`mt-4 p-4 rounded-xl border-l-4 border-amber-400 ${dark ? 'bg-amber-500/5' : 'bg-amber-50'}`}>
                  <p className="text-xs font-bold text-amber-500 mb-1">💡 HINT</p>
                  <p className={`text-sm ${dark ? 'text-gray-300' : 'text-gray-700'}`}>{q.expectedAnswer}</p>
                </div>
              )}

              <div className="flex gap-2 mt-4">
                {q.expectedAnswer && !alreadySubmitted && (
                  <button
                    onClick={() => setShowHint(!showHint)}
                    className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all ${dark ? 'text-amber-400 hover:bg-amber-500/10' : 'text-amber-600 hover:bg-amber-50'}`}
                  >
                    <AlertCircle className="h-3.5 w-3.5" /> {showHint ? 'Hide' : 'Show'} Hint
                  </button>
                )}
                <button
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all ${dark ? 'text-blue-400 hover:bg-blue-500/10' : 'text-blue-600 hover:bg-blue-50'}`}
                >
                  <Volume2 className="h-3.5 w-3.5" /> Read Aloud
                </button>
              </div>
            </div>

            {/* Answer Section */}
            <div className={`rounded-2xl border ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm overflow-hidden`}>
              {/* Toolbar */}
              <div className={`flex items-center justify-between px-5 py-3 border-b ${dark ? 'border-gray-800 bg-gray-800/50' : 'border-gray-100 bg-gray-50'}`}>
                <span className={`text-sm font-semibold ${dark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {q.type === 'coding' ? '💻 Write Your Code' : '✍️ Your Answer'}
                </span>
                <div className="flex items-center gap-2">
                  {liveScore !== null && (
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold ${liveScore >= 70 ? 'bg-emerald-500/10 text-emerald-500' : liveScore >= 40 ? 'bg-amber-500/10 text-amber-500' : 'bg-rose-500/10 text-rose-500'}`}>
                      Live: ~{liveScore}%
                    </div>
                  )}
                  <button
                    onClick={toggleRecording}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : dark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                  >
                    {isRecording ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                    {isRecording ? 'Stop' : 'Voice'}
                  </button>
                </div>
              </div>

              {/* Textarea */}
              <div className="p-5">
                {alreadySubmitted ? (
                  <div className={`rounded-xl p-4 border-2 border-emerald-500/30 ${dark ? 'bg-emerald-500/5' : 'bg-emerald-50'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      <span className="text-emerald-600 font-semibold text-sm">Answer Submitted</span>
                      {session.answers[currentIndex] && (
                        <span className={`ml-auto text-sm font-bold px-2 py-0.5 rounded-lg ${session.answers[currentIndex].score >= 70 ? 'bg-emerald-500/10 text-emerald-500' : session.answers[currentIndex].score >= 40 ? 'bg-amber-500/10 text-amber-500' : 'bg-rose-500/10 text-rose-500'}`}>
                          {session.answers[currentIndex].score}%
                        </span>
                      )}
                    </div>
                    <p className={`text-sm whitespace-pre-wrap ${dark ? 'text-gray-300' : 'text-gray-700'}`}>{answer || session.answers[currentIndex]?.answer}</p>
                    {session.answers[currentIndex]?.feedback && (
                      <div className={`mt-3 pt-3 border-t ${dark ? 'border-gray-700' : 'border-gray-200'}`}>
                        <p className="text-xs font-bold text-violet-500 mb-1">AI FEEDBACK</p>
                        <p className={`text-sm ${dark ? 'text-gray-300' : 'text-gray-700'}`}>{session.answers[currentIndex].feedback}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    className={`w-full rounded-xl p-4 outline-none resize-none border transition-all focus:border-violet-500 font-${q.type === 'coding' ? 'mono' : 'sans'} text-sm leading-relaxed ${dark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`}
                    rows={q.type === 'coding' ? 14 : 8}
                    placeholder={q.type === 'coding' ? '// Write your solution here...\nfunction solution() {\n\n}' : 'Type your detailed answer here. Be specific, use examples, and cover key concepts...'}
                    disabled={alreadySubmitted}
                  />
                )}
                {isRecording && (
                  <div className="flex items-center gap-2 mt-2">
                    <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></div>
                    <span className="text-xs text-red-500 font-medium">Listening... speak clearly</span>
                    <span className={`ml-auto text-xs ${dark ? 'text-gray-500' : 'text-gray-400'}`}>{answer.length} chars</span>
                  </div>
                )}
              </div>

              {/* Submit Row */}
              {!alreadySubmitted && (
                <div className={`flex items-center justify-between px-5 py-4 border-t ${dark ? 'border-gray-800' : 'border-gray-100'}`}>
                  <span className={`text-xs ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
                    {answer.length} characters · ~{Math.ceil(answer.split(' ').filter(Boolean).length / 120)} min read
                  </span>
                  <div className="flex gap-3">
                    {!isLast && (
                      <button
                        onClick={() => { setAnswer(''); setCurrentIndex(i => i + 1); setShowHint(false); }}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${dark ? 'text-gray-400 hover:bg-gray-800' : 'text-gray-500 hover:bg-gray-100'}`}
                      >
                        <SkipForward className="h-4 w-4" /> Skip
                      </button>
                    )}
                    <button
                      onClick={submitAnswer}
                      disabled={!answer.trim() || isEvaluating}
                      className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold transition-all ${!answer.trim() || isEvaluating
                        ? 'opacity-50 cursor-not-allowed bg-gray-400 text-white'
                        : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg hover:shadow-violet-500/25 hover:scale-105'
                        }`}
                    >
                      {isEvaluating ? (
                        <><div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Evaluating...</>
                      ) : isLast ? (
                        <><CheckCircle2 className="h-4 w-4" /> Submit & Finish</>
                      ) : (
                        <>Submit & Next <ChevronRight className="h-4 w-4" /></>
                      )}
                    </button>
                  </div>
                </div>
              )}
              {alreadySubmitted && !isLast && (
                <div className={`flex justify-end px-5 py-4 border-t ${dark ? 'border-gray-800' : 'border-gray-100'}`}>
                  <button
                    onClick={() => { setCurrentIndex(i => i + 1); setAnswer(''); setShowHint(false); setLiveScore(null); }}
                    className="flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg hover:scale-105 transition-all"
                  >
                    Next Question <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-4">
            {/* Question Map */}
            <div className={`rounded-2xl border p-5 ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm`}>
              <h3 className={`font-bold text-sm mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>Question Map</h3>
              <div className="grid grid-cols-5 gap-2">
                {session.questions.map((sq, i) => (
                  <button
                    key={sq.id}
                    onClick={() => { setCurrentIndex(i); setAnswer(session.answers[i]?.answer || ''); setShowHint(false); }}
                    className={`h-9 w-full rounded-lg text-xs font-bold transition-all ${i === currentIndex
                      ? 'bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow-lg'
                      : session.answers[i]
                        ? 'bg-emerald-500 text-white'
                        : submitted[i]
                          ? 'bg-orange-400 text-white'
                          : dark ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                  >
                    {session.answers[i] ? '✓' : i + 1}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 mt-4 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs">
                  <div className="h-3 w-3 rounded bg-gradient-to-br from-violet-500 to-indigo-500"></div>
                  <span className={dark ? 'text-gray-400' : 'text-gray-500'}>Current</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <div className="h-3 w-3 rounded bg-emerald-500"></div>
                  <span className={dark ? 'text-gray-400' : 'text-gray-500'}>Done</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <div className={`h-3 w-3 rounded ${dark ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
                  <span className={dark ? 'text-gray-400' : 'text-gray-500'}>Pending</span>
                </div>
              </div>
            </div>

            {/* Score Tracker */}
            {session.answers.length > 0 && (
              <div className={`rounded-2xl border p-5 ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm`}>
                <h3 className={`font-bold text-sm mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>Live Scores</h3>
                <div className="space-y-3">
                  {session.answers.filter(Boolean).map((a, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className={`text-xs font-medium w-5 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Q{i + 1}</span>
                      <div className={`flex-1 h-2 rounded-full ${dark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                        <div
                          className={`h-full rounded-full transition-all ${a.score >= 70 ? 'bg-emerald-500' : a.score >= 40 ? 'bg-amber-500' : 'bg-rose-500'}`}
                          style={{ width: `${a.score}%` }}
                        />
                      </div>
                      <span className={`text-xs font-bold w-8 text-right ${a.score >= 70 ? 'text-emerald-500' : a.score >= 40 ? 'text-amber-500' : 'text-rose-500'}`}>{a.score}%</span>
                    </div>
                  ))}
                  <div className={`pt-3 mt-3 border-t ${dark ? 'border-gray-700' : 'border-gray-100'}`}>
                    <div className="flex justify-between items-center">
                      <span className={`text-xs font-medium ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Current Avg</span>
                      <span className="text-sm font-bold text-violet-500">
                        {Math.round(session.answers.filter(Boolean).reduce((s, a) => s + a.score, 0) / session.answers.filter(Boolean).length)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tips */}
            <div className={`rounded-2xl border p-5 ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm`}>
              <h3 className={`font-bold text-sm mb-3 ${dark ? 'text-white' : 'text-gray-900'}`}>💡 Interview Tips</h3>
              <div className="space-y-2.5">
                {[
                  'Structure: Situation → Task → Action → Result',
                  'Use technical terms relevant to the role',
                  'Provide concrete examples from experience',
                  'For coding: explain your thought process',
                  'Keep answers focused (2-3 minutes ideal)',
                ].map((tip, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-violet-400 text-xs mt-0.5">•</span>
                    <p className={`text-xs leading-relaxed ${dark ? 'text-gray-400' : 'text-gray-600'}`}>{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
