/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { User, BookOpen, Users, Award, ChevronLeft, TrendingUp, ChevronDown, Gift } from 'lucide-react';

// Add to top of file
// Data for the 6 dimensions
const INITIAL_RADAR_DATA = [
  { subject: '产品了解度', A: 85, fullMark: 100 },
  { subject: '个人素质', A: 90, fullMark: 100 },
  { subject: '安全意识', A: 95, fullMark: 100 },
  { subject: '技术熟练度', A: 80, fullMark: 100 },
  { subject: '创新进取', A: 88, fullMark: 100 },
  { subject: '文化认同', A: 75, fullMark: 100 },
];

const INITIAL_OTHER_USERS = [
  { id: 1, name: '李强', score: 96.5, dept: '生产二部', isMe: false },
  { id: 2, name: '王伟', score: 95.0, dept: '生产二部', isMe: false },
  { id: 3, name: '陈建国', score: 94.2, dept: '生产一部', isMe: false },
  { id: 4, name: '刘洋', score: 93.8, dept: '生产三部', isMe: false },
  { id: 5, name: '赵军', score: 92.5, dept: '生产二部', isMe: false },
  { id: 6, name: '黄敏', score: 91.0, dept: '生产二部', isMe: false },
  { id: 7, name: '周杰', score: 89.5, dept: '生产一部', isMe: false },
  { id: 9, name: '吴磊', score: 87.0, dept: '生产三部', isMe: false },
  { id: 10, name: '郑宇', score: 86.5, dept: '生产二部', isMe: false },
];

import { EXAM_QUESTIONS } from './data/questions';


// Simple ExamRunner component
function ExamRunner({ mode, selectedBank, onExit }: { mode: 'learning' | 'competition' | 'exam', selectedBank: string, onExit: (score?: number, total?: number, pointsEarned?: number) => void }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [competitionState, setCompetitionState] = useState<'matching' | 'playing'>('matching');
  const [opponentProgress, setOpponentProgress] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);

  const maxQuestions = mode === 'learning' ? 5 : mode === 'competition' ? 10 : 50;
  const questions = React.useMemo(() => {
    const bankQ = selectedBank === '全部' ? EXAM_QUESTIONS : EXAM_QUESTIONS.filter(q => q.bank === selectedBank);
    const totalQuestions = Math.min(maxQuestions, bankQ.length);
    return [...bankQ].sort(() => 0.5 - Math.random()).slice(0, totalQuestions);
  }, [maxQuestions, selectedBank]);
  const totalQuestions = questions.length;
  const q = questions[currentIdx] || questions[0];

  if (!q) {
    return <div className="flex items-center justify-center h-full bg-[#F2F2F7] text-gray-500 font-semibold text-lg">题库空空如也~</div>;
  }

  // Mock matching for competition mode
  React.useEffect(() => {
    if (mode === 'competition' && competitionState === 'matching') {
      const t = setTimeout(() => setCompetitionState('playing'), 2500);
      return () => clearTimeout(t);
    }
  }, [mode, competitionState]);

  // Mock opponent progress
  React.useEffect(() => {
    if (mode === 'competition' && competitionState === 'playing' && !finished) {
      const interval = setInterval(() => {
        setOpponentProgress(p => {
          const next = p + 1;
          if (next <= totalQuestions) {
             if (Math.random() > 0.3) setOpponentScore(s => s + 1);
          }
          return next;
        });
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [mode, competitionState, finished, totalQuestions]);

  const submitAnswer = (userAns: string | string[]) => {
    if (feedback) return; // Prevent multiple clicks

    let isCorrect = false;
    let correctAnsStr = '';
    
    if (q.type === '多选题' && Array.isArray(userAns) && Array.isArray(q.answer)) {
      isCorrect = userAns.length === q.answer.length && userAns.every(o => q.answer.includes(o));
      correctAnsStr = q.answer.join('、\n');
    } else {
      isCorrect = userAns === q.answer;
      correctAnsStr = q.answer as string;
    }
    
    if (mode === 'learning' || mode === 'competition') {
      setFeedback(isCorrect ? '答对了!' : `答错了，正确答案是:\n${correctAnsStr}`);
      if (isCorrect) setScore(s => s + 1);
      setTimeout(() => {
        setFeedback(null);
        setSelectedOptions([]);
        if (currentIdx < totalQuestions - 1) {
          setCurrentIdx(i => i + 1);
        } else {
          setFinished(true);
        }
      }, 2500);
    } else {
      // Exam mode: no feedback, just next
      if (isCorrect) setScore(s => s + 1);
      setSelectedOptions([]);
      if (currentIdx < totalQuestions - 1) {
        setCurrentIdx(i => i + 1);
      } else {
        setFinished(true);
      }
    }
  };

  const handleToggleOption = (option: string) => {
    if (feedback) return;
    setSelectedOptions(prev => 
      prev.includes(option) ? prev.filter(o => o !== option) : [...prev, option]
    );
  };

  if (mode === 'competition' && competitionState === 'matching') {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-[#F2F2F7]">
        <div className="w-12 h-12 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin mb-6"></div>
        <h2 className="text-[20px] font-semibold mb-2 text-black">匹配中...</h2>
        <p className="text-[15px] text-gray-500">正在寻找实力相近的同事</p>
      </div>
    );
  }

  if (finished) return (
    <div className="flex flex-col h-full bg-[#F2F2F7]">
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-black/[0.03] text-center w-full max-w-sm">
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Award className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-[20px] font-bold mb-2 text-black">考试结束</h2>
          <div className="text-[36px] font-bold text-[#007AFF] tracking-tight mb-1">{score} <span className="text-[17px] text-gray-400 font-semibold">/ {totalQuestions}</span></div>
          {mode === 'competition' ? (
             <div className="text-[#007AFF] font-bold mt-1 mb-7 bg-blue-50/50 backdrop-blur-md py-1.5 px-4 rounded-full inline-block">
               {score > opponentScore ? '胜利！积分 +50' : score === opponentScore ? '平局！积分 +10' : '失败！再接再厉'}
             </div>
          ) : (
             <div className="text-[#007AFF] font-bold mt-1 mb-7 bg-blue-50/50 backdrop-blur-md py-1.5 px-4 rounded-full inline-block">
               {mode === 'exam' ? `积分 +${score * 5}` : `积分 +${score * 2}`}
             </div>
          )}

          {mode === 'competition' && (
             <div className="bg-gray-50 p-4 rounded-2xl mb-8 flex justify-between items-center">
                <div className="text-center w-1/3">
                   <div className="text-[13px] text-gray-500 mb-1">您</div>
                   <div className="text-[22px] font-bold text-black">{score}</div>
                </div>
                <div className="text-[17px] font-bold text-gray-300 w-1/3">VS</div>
                <div className="text-center w-1/3">
                   <div className="text-[13px] text-gray-500 mb-1">对手</div>
                   <div className="text-[22px] font-bold text-black">{opponentScore}</div>
                </div>
             </div>
          )}

          <button onClick={() => {
            let pts = 0;
            if (mode === 'competition') {
              if (score > opponentScore) pts = 50;
              else if (score === opponentScore) pts = 10;
            } else if (mode === 'learning') {
              pts = score * 2;
            } else if (mode === 'exam') {
              pts = score * 5;
            }
            onExit(score, totalQuestions, pts);
          }} className="w-full px-6 py-3.5 bg-[#007AFF] active:bg-[#0056b3] transition-colors text-white rounded-xl font-semibold text-[16px] shadow-[0_4px_12px_rgba(0,122,255,0.2)]">
            完成
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#F2F2F7] relative z-20">
      <div className="flex items-center justify-between px-2 h-14 bg-[#F2F2F7]/70 backdrop-blur-2xl shrink-0 sticky top-0 z-10 border-b border-black/[0.05]">
        <button onClick={onExit} className="flex items-center px-2 text-[17px] text-gray-500 active:opacity-50 transition-opacity font-normal w-1/3">
          <ChevronLeft className="w-5 h-5 -ml-1" /> 退出
        </button>
        <div className="text-[17px] font-semibold text-black flex-1 text-center truncate">
           {mode === 'learning' ? '学习模式' : mode === 'competition' ? '比赛模式' : '考试模式'}
        </div>
        <div className="w-1/3"></div>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        <div className="bg-white rounded-2xl shadow-sm mb-4 overflow-hidden border border-black/[0.03]">
          <div className="flex justify-between items-center px-4 py-3 border-b border-black/[0.03] bg-gray-50/50 backdrop-blur-sm">
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-bold text-white bg-[#007AFF] px-2 py-0.5 rounded-md">{q.type}</span>
              <span className="text-[13px] font-semibold text-gray-500 tracking-wide">{q.topic}</span>
            </div>
            <span className="text-[13px] font-semibold text-gray-400">{currentIdx + 1} / {totalQuestions}</span>
          </div>
          
          {mode === 'competition' && (
             <div className="px-4 py-2 shrink-0 border-b border-gray-100 flex justify-between items-center bg-orange-50/30">
                <span className="text-[13px] font-medium text-orange-500">对手进度: {Math.min(opponentProgress, totalQuestions)} / {totalQuestions}</span>
             </div>
          )}

          <div className="p-4 py-6 min-h-[160px] flex flex-col justify-center">
            {q.ascii && (
              <pre className="text-[11px] leading-[1.2] font-mono text-gray-700 bg-gray-50 p-4 rounded-xl mb-4 w-full overflow-x-auto border border-gray-100 shadow-inner">
                {q.ascii}
              </pre>
            )}
            <p className="text-[18px] font-medium leading-relaxed text-black w-full">{q.content}</p>
          </div>
        </div>
        
        {feedback && (
          <div className={`p-4 mb-4 whitespace-pre-line rounded-2xl text-[15px] font-medium text-center ${feedback.includes('答对了') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {feedback}
          </div>
        )}

        {q.type === '多选题' ? (
          <div className="space-y-3">
            {q.options.map(option => (
              <button 
                key={option} 
                onClick={() => handleToggleOption(option)}
                className={`w-full py-3.5 px-4 active:scale-[0.99] rounded-xl text-left transition-all font-medium text-[15px] border border-black/[0.03] shadow-sm ${selectedOptions.includes(option) ? 'bg-[#007AFF] border-[#007AFF] text-white shadow-[#007AFF]/20' : 'bg-white/80 backdrop-blur-sm text-black active:bg-gray-50'}`}
              >
                {option}
              </button>
            ))}
            <button 
              onClick={() => submitAnswer(selectedOptions)}
              disabled={selectedOptions.length === 0 || !!feedback}
              className="w-full py-3.5 px-4 bg-black text-white disabled:bg-gray-200 disabled:text-gray-400 rounded-xl font-bold text-[15px] mt-6"
            >
              确认提交
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {q.options.map(option => (
              <button 
                key={option} 
                onClick={() => submitAnswer(option)}
                className="w-full py-3.5 px-4 bg-white active:scale-[0.99] active:bg-gray-50 rounded-xl text-left transition-all font-medium text-[15px] text-black border border-black/[0.03] shadow-sm"
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [activeMode, setActiveMode] = useState<'profile' | 'exam_hall' | 'learning' | 'competition' | 'exam' | 'ranking' | 'rewards'>('profile');
  const [radarData, setRadarData] = useState(INITIAL_RADAR_DATA);
  const [overallScore, setOverallScore] = useState(88.5);
  const [selectedBank, setSelectedBank] = useState<string>('全部');
  const [isBankExpanded, setIsBankExpanded] = useState<boolean>(false);
  const [points, setPoints] = useState(120);

  const BANKS = ['全部', '风力发电', '再生油', '远大活楼', '不锈钢芯板', '中央空调', '空气品质', '路桥建设'];

  const allUsers = [...INITIAL_OTHER_USERS, { id: 8, name: '张晓峰', score: overallScore, dept: '生产二部', isMe: true }].sort((a, b) => b.score - a.score);
  const myRank = allUsers.findIndex(u => u.isMe) + 1;
  const beatPercent = ((120 - myRank) / 120 * 100).toFixed(0);

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center md:py-8 font-sans">
      <div className="w-full h-[100dvh] md:h-[844px] max-w-[390px] bg-[#F2F2F7] flex flex-col relative md:rounded-[3rem] md:shadow-2xl overflow-hidden md:border-[14px] border-black">
        
        {/* Only show header and tabs outside of ExamRunner */}
        {!['learning', 'competition', 'exam', 'ranking'].includes(activeMode) && (
          <header className="h-14 bg-white/70 backdrop-blur-2xl text-black flex items-center justify-between px-5 shrink-0 z-20 sticky top-0 border-b border-black/[0.02]">
            <div className="flex items-center space-x-2">
               <div className="w-5 h-5 bg-[#007AFF] rounded-md flex items-center justify-center">
                 <div className="w-2.5 h-2.5 border-[2px] border-white rotate-45"></div>
               </div>
               <h1 className="text-[16px] font-semibold tracking-tight">远大认证</h1>
            </div>
            <div className="w-7 h-7 rounded-full bg-blue-50/50 backdrop-blur-md text-[#007AFF] flex items-center justify-center text-[12px] font-bold border border-blue-100/50">
              张
            </div>
          </header>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-[#F2F2F7] relative">
          {['learning', 'competition', 'exam'].includes(activeMode) ? (
            <div className="absolute inset-0 z-30">
              <ExamRunner mode={activeMode as 'learning' | 'competition' | 'exam'} selectedBank={selectedBank} onExit={(score, total, pointsEarned) => {
                 if (pointsEarned) {
                   setPoints(prev => prev + pointsEarned);
                 }
                 if (activeMode === 'exam' && score !== undefined && total !== undefined) {
                    const accuracy = score / total;
                    const diff = accuracy > 0.8 ? 5 : accuracy < 0.6 ? -5 : 2;
                    
                    setRadarData(prev => prev.map(item => ({
                      ...item,
                      A: Math.min(100, Math.max(0, item.A + diff))
                    })));

                    setOverallScore(prev => {
                       const newScore = Math.min(100, Math.max(0, prev + diff / 6));
                       return parseFloat(newScore.toFixed(1));
                    });
                 }
                 setActiveMode('exam_hall');
              }} />
            </div>
          ) : (
            <div className="p-4 pb-8">
              {activeMode === 'profile' && (
                <div className="flex flex-col">
                  <h2 className="text-[18px] font-bold text-black mb-3 px-1">个人主页</h2>
                  <div className="flex flex-col space-y-3">
                    
                    {/* Profile Card / Position */}
                    <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-sm border border-black/[0.03] p-4 flex items-center space-x-3">
                       <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#007AFF] to-[#47A1FF] flex items-center justify-center font-bold text-[18px] text-white shrink-0 shadow-[0_4px_12px_rgba(0,122,255,0.2)]">
                         张
                       </div>
                       <div className="flex-1">
                         <div className="flex items-center space-x-2">
                            <h2 className="text-[16px] font-semibold text-black">张晓峰</h2>
                            <span className="bg-green-50 backdrop-blur-sm text-[10px] font-bold text-green-600 px-1.5 py-0.5 rounded-sm">
                              在职
                            </span>
                         </div>
                         <p className="text-[12px] text-gray-500 mt-0.5">生产二部 • 高级机电工程师</p>
                         <div className="mt-1.5 text-[10px] text-[#007AFF] bg-blue-50/50 backdrop-blur-sm px-2 py-0.5 rounded inline-block font-medium border border-blue-100/50">
                           T4 技术专家
                         </div>
                       </div>
                       <div className="flex flex-col items-end pl-2">
                         <div className="text-[11px] text-gray-400 font-semibold mb-0.5">可用积分</div>
                         <div className="text-[18px] font-bold text-[#007AFF]">{points}</div>
                       </div>
                    </div>

                    <div className="flex gap-3">
                      {/* Radar Chart */}
                      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-sm border border-black/[0.03] p-4 flex flex-col flex-1">
                        <h3 className="text-[13px] font-bold text-black flex items-center mb-1">
                          综合素质
                        </h3>
                        
                        <div className="h-[120px] flex items-center justify-center -mx-4">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="60%">
                              <PolarGrid stroke="#f3f4f6" />
                              <PolarAngleAxis dataKey="subject" tick={{fontSize: 9, fontWeight: 500, fill: '#9ca3af'}} />
                              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                              <Radar name="能力值" dataKey="A" stroke="#007AFF" fill="#007AFF" fillOpacity={0.15} strokeWidth={1.5} />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
  
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-[13px] text-gray-500 font-medium">评分</span>
                          <div className="flex items-baseline space-x-0.5">
                            <span className="text-[18px] font-bold text-black tracking-tight">{overallScore}</span>
                          </div>
                        </div>
                      </div>
  
                      {/* Core Duties */}
                      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-sm border border-black/[0.03] p-4 flex-[1.2] flex flex-col">
                        <h4 className="text-[13px] font-bold text-black flex items-center mb-2">
                          核心职责
                        </h4>
                        <ul className="text-[12px] space-y-2 text-gray-600 font-medium leading-normal">
                          <li className="flex items-start"><span className="w-1 h-1 bg-[#007AFF] rounded-full mt-1.5 mr-2 shrink-0 shadow-[0_0_8px_rgba(0,122,255,0.3)]"></span>中央空调系统的效能优化与精益化管理</li>
                          <li className="flex items-start"><span className="w-1 h-1 bg-[#007AFF] rounded-full mt-1.5 mr-2 shrink-0 shadow-[0_0_8px_rgba(0,122,255,0.3)]"></span>空气净化模组的排查与预防维护</li>
                          <li className="flex items-start"><span className="w-1 h-1 bg-[#007AFF] rounded-full mt-1.5 mr-2 shrink-0 shadow-[0_0_8px_rgba(0,122,255,0.3)]"></span>跨部门协作环境健康演练</li>
                        </ul>
                      </div>
                    </div>

                    {/* Stats & Ranking */}
                    <div className="grid grid-cols-2 gap-3">
                      <div 
                        onClick={() => setActiveMode('ranking')} 
                        className="bg-white/70 backdrop-blur-md rounded-2xl shadow-sm border border-black/[0.03] p-4 flex flex-col cursor-pointer active:scale-[0.98] transition-all relative overflow-hidden"
                      >
                         <h4 className="text-[13px] font-bold text-black mb-1">同岗位排名</h4>
                         <div className="flex items-baseline space-x-1 mt-1 mb-2">
                           <span className="text-[22px] font-bold text-[#007AFF] tracking-tight">{myRank}</span>
                           <span className="text-[12px] text-gray-400 font-medium">/ 120</span>
                         </div>
                         <div className="bg-green-50 backdrop-blur-sm text-green-600 px-2 py-1 rounded text-[11px] font-bold self-start inline-flex items-center border border-green-100/50">
                            <TrendingUp className="w-3 h-3 mr-1" strokeWidth={2.5} />
                            超越 {beatPercent}%
                         </div>
                         <ChevronLeft className="w-4 h-4 text-gray-300 absolute right-3 top-1/2 -mt-2 rotate-180" />
                      </div>

                      <div className="flex flex-col gap-3">
                        <div className="bg-white/70 backdrop-blur-md flex items-center justify-between rounded-2xl shadow-sm border border-black/[0.03] p-3 flex-1">
                           <span className="text-[12px] text-gray-500 font-bold">累计学习</span>
                           <span className="text-[16px] font-bold text-black">124<span className="text-[11px] text-gray-400 font-medium ml-0.5">h</span></span>
                        </div>
                        <div className="bg-white/70 backdrop-blur-md flex items-center justify-between rounded-2xl shadow-sm border border-black/[0.03] p-3 flex-1">
                           <span className="text-[12px] text-gray-500 font-bold">比赛胜率</span>
                           <span className="text-[16px] font-bold text-black">76%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeMode === 'ranking' && (
                <div className="flex flex-col h-full bg-[#F2F2F7]">
                  <div className="flex items-center justify-between px-2 h-14 bg-[#F2F2F7]/80 backdrop-blur-2xl shrink-0 sticky top-0 z-10 border-b border-black/[0.05]">
                    <button onClick={() => setActiveMode('profile')} className="flex items-center px-2 text-[17px] text-gray-500 active:opacity-50 transition-opacity font-normal w-1/3">
                      <ChevronLeft className="w-5 h-5 -ml-1" /> 主页
                    </button>
                    <div className="text-[17px] font-semibold text-black flex-1 text-center truncate">
                       排行榜
                    </div>
                    <div className="w-1/3"></div>
                  </div>
                  
                  <div className="p-4 flex flex-col space-y-3 pb-8">
                    <div className="flex justify-between items-end px-2 mb-2">
                       <h2 className="text-[20px] font-bold text-black leading-tight">同岗位排名<br/><span className="text-[13px] font-medium text-gray-500">T4 机电工程师序列</span></h2>
                    </div>
                    
                    {allUsers.slice(0, 10).map((user, index) => (
                       <div key={user.id} className={`flex items-center p-3.5 mb-2.5 rounded-2xl ${user.isMe ? 'bg-gradient-to-r from-[#007AFF] to-[#47A1FF] text-white shadow-[0_4px_12px_rgba(0,122,255,0.2)]' : 'bg-white/80 backdrop-blur-sm shadow-sm border border-black/[0.03] text-black'}`}>
                          <div className={`w-8 font-bold text-[17px] ${user.isMe ? 'text-white' : index < 3 ? 'text-[#007AFF]' : 'text-gray-400'}`}>
                             {index + 1}
                          </div>
                          <div className="flex-1 flex flex-col pl-2">
                             <div className="flex items-center space-x-2">
                                <span className={`font-semibold text-[16px] ${user.isMe ? 'text-white' : 'text-black'}`}>{user.name}</span>
                                {user.isMe && <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded text-white font-bold">我</span>}
                             </div>
                             <span className={`text-[12px] ${user.isMe ? 'text-white/80' : 'text-gray-500'} font-medium`}>{user.dept}</span>
                          </div>
                          <div className="font-bold text-[18px]">
                             {user.score.toFixed(1)}
                          </div>
                       </div>
                    ))}
                  </div>
                </div>
              )}

              {activeMode === 'exam_hall' && (
                <div className="flex flex-col">
                  <h2 className="text-[24px] font-bold text-black mb-4 px-1">考试大厅</h2>

                  <div className="mb-6 px-1">
                    <h3 className="text-[13px] font-semibold text-gray-500 uppercase flex items-center mb-3">
                      选择题库
                    </h3>
                    <div className="relative">
                        <select 
                          value={selectedBank}
                          onChange={(e) => setSelectedBank(e.target.value)}
                          className="w-full appearance-none bg-white/70 backdrop-blur-md border border-black/[0.05] text-gray-700 font-semibold text-[15px] rounded-2xl px-4 py-3.5 outline-none focus:border-[#007AFF] focus:ring-1 focus:ring-[#007AFF] shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all"
                        >
                        {BANKS.map(bank => (
                          <option key={bank} value={bank}>{bank}</option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                        <ChevronDown className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pb-6">
                    
                    {/* Mode: Learning */}
                    <button onClick={() => setActiveMode('learning')} className="bg-white rounded-2xl shadow-sm border border-black/[0.03] p-4 flex flex-col active:scale-[0.98] transition-all text-left">
                      <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center mb-3">
                        <BookOpen className="w-5 h-5 text-green-500" />
                      </div>
                      <h2 className="text-[15px] font-bold text-black mb-1">学习模式</h2>
                      <p className="text-[11px] text-gray-500 font-medium">短平快 • 实时纠错</p>
                    </button>

                    {/* Mode: Competition */}
                    <button onClick={() => setActiveMode('competition')} className="bg-white rounded-2xl shadow-sm border border-black/[0.03] p-4 flex flex-col active:scale-[0.98] transition-all text-left">
                      <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center mb-3">
                        <Users className="w-5 h-5 text-orange-500" />
                      </div>
                      <h2 className="text-[15px] font-bold text-black mb-1">比赛模式</h2>
                      <p className="text-[11px] text-gray-500 font-medium">1v1挑战 • 赢取积分</p>
                    </button>

                    {/* Mode: Exam */}
                    <button onClick={() => setActiveMode('exam')} className="bg-white/70 backdrop-blur-md rounded-2xl shadow-sm border border-black/[0.03] p-4 flex items-center active:scale-[0.98] transition-all text-left col-span-2 relative overflow-hidden">
                      <div className="w-10 h-10 bg-blue-50/50 backdrop-blur-sm rounded-xl flex items-center justify-center mr-4 shrink-0 relative z-10 border border-blue-100/50">
                        <Award className="w-5 h-5 text-[#007AFF]" />
                      </div>
                      <div className="flex-1 relative z-10">
                        <h2 className="text-[16px] font-bold text-black mb-0.5">考试模式</h2>
                        <p className="text-[12px] text-gray-500 font-medium">资质认证 • 绩效关联</p>
                      </div>
                      <ChevronLeft className="w-4 h-4 text-gray-300 rotate-180 relative z-10" />
                    </button>
                    
                  </div>
                </div>
              )}
              {activeMode === 'rewards' && (
                <div className="flex flex-col">
                  <h2 className="text-[20px] font-bold text-black mb-4 px-1">积分兑换</h2>
                  
                  <div className="bg-gradient-to-r from-[#007AFF] to-[#47A1FF] rounded-2xl shadow-[0_8px_24px_rgba(0,122,255,0.4)] p-6 mb-6 text-white relative overflow-hidden">
                     <div className="relative z-10">
                        <div className="text-[14px] font-medium opacity-90 mb-1">当前可用积分</div>
                        <div className="text-[36px] font-bold tracking-tight">{points}</div>
                     </div>
                     <Gift className="absolute right-[-10px] bottom-[-20px] w-32 h-32 text-white/20 rotate-12" />
                  </div>

                  <h3 className="text-[16px] font-bold text-black mb-3 px-1">精选福利</h3>
                  
                  <div className="grid grid-cols-2 gap-3 pb-8">
                     {[
                       { title: '大杯拿铁咖啡券', points: 50, icon: '☕️', color: 'bg-orange-50/50 backdrop-blur-sm border border-orange-100/50' },
                       { title: '带薪休假半天 (含年假)', points: 500, icon: '🌴', color: 'bg-green-50/50 backdrop-blur-sm border border-green-100/50' },
                       { title: '三楼食堂豪华晚餐券', points: 100, icon: '🍜', color: 'bg-blue-50/50 backdrop-blur-sm border border-blue-100/50' },
                       { title: '公司定制帆布包', points: 300, icon: '🎁', color: 'bg-purple-50/50 backdrop-blur-sm border border-purple-100/50' },
                     ].map((reward, i) => (
                       <div key={i} className="bg-white/70 backdrop-blur-md rounded-2xl shadow-sm border border-black/[0.03] flex flex-col overflow-hidden">
                          <div className={`h-[100px] ${reward.color} flex items-center justify-center text-[40px]`}>
                             {reward.icon}
                          </div>
                          <div className="p-3">
                            <div className="font-semibold text-[13px] text-black mb-1 line-clamp-2 leading-tight h-9">{reward.title}</div>
                            <div className="font-bold text-[#007AFF] text-[15px] mb-3">{reward.points} <span className="text-[12px] font-medium text-gray-400">积分</span></div>
                            <button 
                              onClick={() => {
                                 if (points >= reward.points) {
                                    setPoints(prev => prev - reward.points);
                                 }
                              }}
                              className={`w-full py-2 rounded-xl font-bold text-[12px] transition-colors ${points >= reward.points ? 'bg-[#007AFF] text-white active:bg-[#0056b3] shadow-[0_4px_12px_rgba(0,122,255,0.2)]' : 'bg-gray-100/80 text-gray-400 cursor-not-allowed'}`}
                            >
                               {points >= reward.points ? '立即兑换' : '积分不足'}
                            </button>
                          </div>
                       </div>
                     ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        {/* Bottom Tab Bar (App-like navigation) */}
        {(!['learning', 'competition', 'exam', 'ranking'].includes(activeMode)) && (
          <nav className="h-24 bg-white/70 backdrop-blur-2xl border-t border-black/[0.05] flex shrink-0 z-20 pb-6 pt-2" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}>
            <button onClick={() => setActiveMode('profile')} className={`flex-1 flex flex-col items-center justify-center transition-colors ${activeMode === 'profile' ? 'text-[#007AFF]' : 'text-gray-400'}`}>
              <User className={`w-6 h-6 mb-1 ${activeMode === 'profile' ? 'fill-current' : ''}`} strokeWidth={activeMode === 'profile' ? 2 : 1.5} />
              <span className="text-[11px] font-semibold">主页</span>
            </button>
            <button onClick={() => setActiveMode('exam_hall')} className={`flex-1 flex flex-col items-center justify-center transition-colors ${activeMode === 'exam_hall' ? 'text-[#007AFF]' : 'text-gray-400'}`}>
              <BookOpen className={`w-6 h-6 mb-1 ${activeMode === 'exam_hall' ? 'fill-current' : ''}`} strokeWidth={activeMode === 'exam_hall' ? 2 : 1.5} />
              <span className="text-[11px] font-semibold">大厅</span>
            </button>
            <button onClick={() => setActiveMode('rewards')} className={`flex-1 flex flex-col items-center justify-center transition-colors ${activeMode === 'rewards' ? 'text-[#007AFF]' : 'text-gray-400'}`}>
              <Gift className={`w-6 h-6 mb-1 ${activeMode === 'rewards' ? 'fill-current' : ''}`} strokeWidth={activeMode === 'rewards' ? 2 : 1.5} />
              <span className="text-[11px] font-semibold">积分</span>
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
