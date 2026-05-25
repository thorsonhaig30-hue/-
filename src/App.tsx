/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Trophy,
  Volume2,
  VolumeX,
  Home,
  Check,
  RotateCcw,
  Sparkles,
  Award,
  Zap,
  CheckCircle,
  Clock,
  ChevronRight,
  Smile,
  Heart
} from 'lucide-react';
import Mascot from './components/Mascot';
import PopParticles from './components/PopParticles';
import { Question } from './types';
import { generateFullQuizSet } from './utils/mathGenerator';
import {
  playClickSfx,
  playSuccessSfx,
  playFailureSfx,
  playFanfareSfx,
  setMute,
  isMuted
} from './utils/soundEffects';

// Mascot message collections based on category
const MASCOT_IDLE_MESSAGES = [
  "嗨！我是萌萌，很高兴陪你一起学口算！✨",
  "准备好大显身手了吗？相信自己，超级简单！💪",
  "仔细看清题目的数字和加减乘除符号喔！🍭",
  "开动聪明的小脑袋瓜，选出对应的彩色马卡龙吧！⭐",
  "今天也要拿一个100%完美口算金牌回家！🏆",
];

const CORRECT_MESSAGES = [
  "哇塞！太棒啦！答对啦！🎉",
  "正确！你简直是数学小天才！💖",
  "真厉害！给你一朵红色的小花花！🌹",
  "速度极快！萌萌为你疯狂鼓掌！👏👏",
  "棒棒哒！我们进入下一关啦！🚀",
];

const WRONG_MESSAGES = [
  "哎呀，差一点点，我们重新算算？💪",
  "没关系没关系，再试个别的数字吧！✨",
  "小马虎，看清是乘号还是除号喔！👀",
  "别灰心！萌萌相信你下一个一定对！🌈",
  "没关系，错题在纠错大本营里很容易搞懂的！🌟",
];

export default function App() {
  // Game states
  const [screen, setScreen] = useState<'welcome' | 'playing' | 'correction_intro' | 'correcting' | 'completed'>('welcome');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  
  // Tracking user responses
  const [wrongAnswersByQ, setWrongAnswersByQ] = useState<Record<number, number[]>>({});
  const [failedQuestions, setFailedQuestions] = useState<Question[]>([]);
  const [correctionIndex, setCorrectionIndex] = useState<number>(0);
  
  // Scoring
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState<number>(0);
  const [isFirstTry, setIsFirstTry] = useState<boolean>(true);
  
  // Feedback visual states
  const [ansState, setAnsState] = useState<'pending' | 'correct' | 'wrong'>('pending');
  const [mascotText, setMascotText] = useState<string>("");
  const [mascotState, setMascotState] = useState<'idle' | 'correct' | 'wrong' | 'victory'>('idle');
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [triggerPop, setTriggerPop] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);

  // Stats
  const [startTime, setStartTime] = useState<number>(0);
  const [endTime, setEndTime] = useState<number>(0);
  const [historyHigh, setHistoryHigh] = useState<number>(0);

  // Load history high score on mount
  useEffect(() => {
    const saved = localStorage.getItem('口算训练器_highest_score');
    if (saved) {
      setHistoryHigh(parseInt(saved, 10));
    }
  }, []);

  // Mascot randomized chatter
  useEffect(() => {
    if (screen === 'welcome') {
      setMascotText("欢迎来到口算乐园！和萌萌一起通过加减乘除四大关卡，完美冲刺100分！🏆");
      setMascotState('idle');
    } else if (screen === 'playing') {
      const q = questions[currentIndex];
      if (q) {
        let opCN = "";
        switch (q.category) {
          case 'addition': opCN = "加法挑战 ➕"; break;
          case 'subtraction': opCN = "减法大作战 ➖"; break;
          case 'multiplication': opCN = "乘法爬坡 ✖️"; break;
          case 'division': opCN = "精确除法 ➗"; break;
        }
        setMascotText(`第 ${currentIndex + 1} 题是【${opCN}】。两位数运算，加油算算看！`);
        setMascotState('idle');
      }
    } else if (screen === 'correction_intro') {
      setMascotText(`你完成了全部关卡！现在我们要把之前答错过的小漏洞补上，重新挑战，目标是100%正确率！🎖️`);
      setMascotState('idle');
    } else if (screen === 'correcting') {
      const q = failedQuestions[correctionIndex];
      if (q) {
        setMascotText(`第 ${correctionIndex + 1} 个错题补救区：我们换个数字重新计算这道 ${q.operator} 法题！`);
        setMascotState('idle');
      }
    } else if (screen === 'completed') {
      setMascotText("🎉 完美的100%全通关达成！你通过了二十道口算大作战，萌萌为你加冕金牌！🏅");
      setMascotState('victory');
    }
  }, [screen, currentIndex, correctionIndex, questions, failedQuestions]);

  // Determine current active question
  const currentQuestion = screen === 'correcting' 
    ? failedQuestions[correctionIndex] 
    : questions[currentIndex];

  // Helper to color background based on category
  const getPageBackgroundTheme = () => {
    if (screen === 'welcome') return 'bg-[#FFF9EE]'; // Custard macaron yellow
    if (screen === 'completed') return 'bg-[#EDFBF5]'; // Fresh matcha sweet mint
    if (screen === 'correction_intro' || screen === 'correcting') return 'bg-[#FDF0FF]'; // Lavender purple macaron
    
    if (!currentQuestion) return 'bg-[#FFF9EE]';
    switch (currentQuestion.category) {
      case 'addition':
        return 'bg-[#FFF1F3]'; // Soft strawberry pink
      case 'subtraction':
        return 'bg-[#FFF6ED]'; // Warm apricot custard orange
      case 'multiplication':
        return 'bg-[#EFFFF3]'; // Mint milk green
      case 'division':
        return 'bg-[#EFF6FF]'; // Sea salt soda blue
    }
  };

  const getCardHeaderColor = () => {
    if (screen === 'correcting') return 'bg-purple-100 text-purple-700 border-purple-200';
    if (!currentQuestion) return 'bg-amber-100 text-amber-700 border-amber-200';
    switch (currentQuestion.category) {
      case 'addition':
        return 'bg-pink-100 text-pink-700 border-pink-200';
      case 'subtraction':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'multiplication':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'division':
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getSubmitButtonColor = () => {
    if (screen === 'correcting') return 'bg-purple-400 hover:bg-purple-500 text-white';
    if (!currentQuestion) return 'bg-amber-400 hover:bg-amber-500 text-white';
    switch (currentQuestion.category) {
      case 'addition':
        return 'bg-pink-400 hover:bg-pink-500 text-white';
      case 'subtraction':
        return 'bg-amber-400 hover:bg-amber-500 text-white';
      case 'multiplication':
        return 'bg-emerald-400 hover:bg-emerald-500 text-white';
      case 'division':
        return 'bg-blue-400 hover:bg-blue-500 text-white';
    }
  };

  // Sound control helpers
  const handleToggleMute = () => {
    const updated = !muted;
    setMuted(updated);
    setMute(updated);
    playClickSfx();
  };

  // Start the oral math challenge
  const handleStartGame = () => {
    playClickSfx();
    const newQuizSet = generateFullQuizSet();
    setQuestions(newQuizSet);
    setCurrentIndex(0);
    setWrongAnswersByQ({});
    setFailedQuestions([]);
    setCorrectionIndex(0);
    setFirstTryCorrectCount(0);
    setIsFirstTry(true);
    setAnsState('pending');
    setStartTime(Date.now());
    setScreen('playing');
  };

  // Option select handler
  const handleSelectOption = (selectedVal: number) => {
    if (ansState === 'correct') return; // Debounce after answering correctly
    
    // Play short cute bubble tap
    playClickSfx();

    const isCorrectChoice = selectedVal === currentQuestion.correctAnswer;

    if (isCorrectChoice) {
      // 1. Mark correct configuration
      setAnsState('correct');
      setTriggerPop(true);
      setMascotState('correct');
      
      // Select random funny cheering messages
      const cheerMsg = CORRECT_MESSAGES[Math.floor(Math.random() * CORRECT_MESSAGES.length)];
      setMascotText(cheerMsg);

      // Sound play
      playSuccessSfx();

      // Track scoring
      if (isFirstTry) {
        setFirstTryCorrectCount((prev) => prev + 1);
      }

      // Auto clear pop trigger after 800ms
      setTimeout(() => setTriggerPop(false), 800);

      // Auto advance timer
      setTimeout(() => {
        // Evaluate next state
        if (screen === 'playing') {
          if (currentIndex < questions.length - 1) {
            // Next question in play
            setCurrentIndex((prev) => prev + 1);
            setIsFirstTry(true);
            setAnsState('pending');
          } else {
            // Finished initial 20 questions! Check if there are mistakes to correct
            setEndTime(Date.now());
            if (failedQuestions.length > 0) {
              setScreen('correction_intro');
            } else {
              // 100% correct first time! Incredible!
              playFanfareSfx();
              setScreen('completed');
              // Save to localStorage if perfect
              localStorage.setItem('口算训练器_highest_score', '20');
              setHistoryHigh(20);
            }
          }
        } else if (screen === 'correcting') {
          if (correctionIndex < failedQuestions.length - 1) {
            // Next wrong question to correct
            setCorrectionIndex((prev) => prev + 1);
            setAnsState('pending');
          } else {
            // All corrections successfully mastered! Hurray!
            playFanfareSfx();
            setScreen('completed');
            const totalPerfect = 20;
            if (totalPerfect > historyHigh) {
              localStorage.setItem('口算训练器_highest_score', totalPerfect.toString());
              setHistoryHigh(totalPerfect);
            }
          }
        }
      }, 1300);

    } else {
      // 2. Wrap incorrect logic
      setAnsState('wrong');
      setIsFirstTry(false);
      setMascotState('wrong');
      
      // Set mascot text to soft supportive text
      const sorryMsg = WRONG_MESSAGES[Math.floor(Math.random() * WRONG_MESSAGES.length)];
      setMascotText(sorryMsg);

      playFailureSfx();

      // Push into wrong answers record to freeze/disable button
      setWrongAnswersByQ((prev) => {
        const list = prev[currentQuestion.id] || [];
        if (!list.includes(selectedVal)) {
          return { ...prev, [currentQuestion.id]: [...list, selectedVal] };
        }
        return prev;
      });

      // Record in failed pool if playing for the first time
      if (screen === 'playing') {
        setFailedQuestions((prev) => {
          if (prev.find((q) => q.id === currentQuestion.id)) return prev;
          return [...prev, currentQuestion];
        });
      }

      // Trigger screen shaking mechanics
      setIsShaking(true);
      if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(200); // Trigger standard mobile vibration feedback
      }

      setTimeout(() => {
        setIsShaking(false);
        setAnsState('pending');
        setMascotState('idle');
      }, 450);
    }
  };

  // Jump back to welcome
  const handleGoHome = () => {
    playClickSfx();
    setScreen('welcome');
  };

  // Get current session accuracy rating (e.g. 100%)
  const calculateFirstTryAccuracy = () => {
    if (questions.length === 0) return 100;
    return Math.round((firstTryCorrectCount / questions.length) * 100);
  };

  // Calculate elapsed time formatted cleanly
  const getElapsedMinutesAndSeconds = () => {
    const deltaMs = endTime - startTime;
    if (deltaMs <= 0) return "00:00";
    const totalSecs = Math.floor(deltaMs / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`min-h-screen ${getPageBackgroundTheme()} transition-colors duration-700 flex flex-col items-center justify-between p-4 px-6 md:py-8 font-sans select-none text-slate-800`}>
      
      {/* 1. Header Toolbar */}
      <header className="w-full max-w-xl flex items-center justify-between py-2 mb-2 z-10">
        {screen !== 'welcome' && (
          <button
            onClick={handleGoHome}
            id="home_btn"
            className="flex items-center gap-1.5 px-4 py-2 bg-white text-slate-600 rounded-full font-semibold border-2 border-slate-100 hover:border-slate-200 shadow-sm hover:scale-105 active:scale-95 transition-all outline-none"
            title="返回首页"
          >
            <Home className="w-4 h-4 text-slate-500" />
            <span className="text-sm">首页</span>
          </button>
        )}
        <div className="flex-1" />
        <button
          onClick={handleToggleMute}
          id="sound_toggle_btn"
          className="flex items-center justify-center p-2.5 bg-white text-slate-600 rounded-full border-2 border-slate-100 shadow-sm hover:scale-105 active:scale-95 transition-all outline-none"
          title={muted ? "开启声音" : "静音"}
        >
          {muted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5 text-emerald-500" />}
        </button>
      </header>

      {/* 2. Interactive Mascot Area */}
      <section className="w-full max-w-xl flex flex-col items-center justify-center mb-4 min-h-[140px]">
        <Mascot state={mascotState} bubbleText={mascotText} />
      </section>

      {/* 3. Main Gameplay & Content Window Container */}
      <main className="w-full max-w-md flex-1 flex flex-col justify-start relative my-1 z-10">
        
        {/* Particle Overlay for Success */}
        <PopParticles active={triggerPop} />

        {/* ---------------- WELCOME SCREEN ---------------- */}
        {screen === 'welcome' && (
          <div className="w-full bg-white rounded-3xl p-6 md:p-8 border-3 border-teal-100/60 shadow-xl macaron-shadow relative overflow-hidden flex flex-col justify-between h-auto gap-6 text-center">
            
            {/* Top decorative pastel flags */}
            <div className="absolute top-0 inset-x-0 h-4 bg-gradient-to-r from-pink-200 via-amber-200 to-blue-200" />
            
            {/* Title banner */}
            <div className="mt-2 space-y-2">
              <span className="inline-block px-3 py-1 text-xs font-bold text-teal-700 bg-teal-50 border border-teal-100 rounded-full tracking-wider uppercase">
                二年级口算练习神器
              </span>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-800 font-sans flex items-center justify-center gap-2">
                <Sparkles className="w-7 h-7 text-amber-400 fill-amber-300 animate-pulse" />
                口算训练器
              </h1>
            </div>

            {/* Game specifications illustration/grid */}
            <div className="bg-orange-50/70 border-2 border-orange-100/60 rounded-2xl p-4 text-left space-y-3">
              <h3 className="text-base font-bold text-orange-9a00 text-orange-850 flex items-center gap-1.5">
                <Award className="w-5 h-5 text-orange-500" />
                关卡大纲 (共 20 道精选好题)
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 font-medium">
                <div className="flex items-center gap-1.5 p-2 bg-pink-50/50 rounded-lg">
                  <span className="w-5 h-5 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center font-bold text-xs">加</span>
                  <span>两位数加法 5 题</span>
                </div>
                <div className="flex items-center gap-1.5 p-2 bg-amber-50/50 rounded-lg">
                  <span className="w-5 h-5 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center font-bold text-xs">减</span>
                  <span>两位数减法 5 题</span>
                </div>
                <div className="flex items-center gap-1.5 p-2 bg-emerald-50/50 rounded-lg">
                  <span className="w-5 h-5 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-bold text-xs">乘</span>
                  <span>两位数乘一位数 5 题</span>
                </div>
                <div className="flex items-center gap-1.5 p-2 bg-blue-50/50 rounded-lg">
                  <span className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs">除</span>
                  <span>100以内精除法 5 题</span>
                </div>
              </div>
            </div>

            {/* Cute motivation sentence */}
            <div className="text-slate-500 text-sm font-medium px-2 leading-relaxed">
              答错不要紧，每道题都会带你直到答对为止，而且最后可以开启<b>“好习惯错题补救派对”</b>，直到拿满分！萌萌一直在身边加油！❤️
            </div>

            {/* Record High */}
            {historyHigh > 0 && (
              <div className="text-xs font-semibold text-teal-600 bg-teal-50 border border-teal-100 px-3 py-1.5 rounded-full inline-flex self-center items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-300" />
                个人最佳：达成过全对完美勋章！
              </div>
            )}

            {/* CTA action button */}
            <button
              onClick={handleStartGame}
              id="start_battle_btn"
              className="w-full py-4 bg-[#FFB7B2] border-3 border-rose-300 hover:bg-[#ffaa24] hover:bg-[#FFAEA6] text-rose-800 font-bold text-lg md:text-xl rounded-2xl shadow-md macaron-shadow active:translate-y-1 active:shadow-sm transition-all outline-none"
            >
              开启口算大作战 ✨
            </button>
          </div>
        )}

        {/* ---------------- PLAYING & TRAINER SCREEN ---------------- */}
        {(screen === 'playing' || screen === 'correcting') && currentQuestion && (
          <div className="w-full flex flex-col gap-4">
            
            {/* Dynamic visual category badge & mini progress dots */}
            <div className="w-full bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className={`px-3 py-1 text-xs font-bold rounded-full border-1.5 ${getCardHeaderColor()}`}>
                  {screen === 'correcting' 
                    ? `错题清剿区 🎖️ (${correctionIndex + 1}/${failedQuestions.length})` 
                    : `${currentIndex + 1}/20 ${currentQuestion.category === 'addition' ? '加法考验 🍰' : currentQuestion.category === 'subtraction' ? '减法闯关 🧁' : currentQuestion.category === 'multiplication' ? '乘法大挑战 🍩' : '除法智多星 🥤'}`
                  }
                </span>

                {/* Score badge */}
                <span className="text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-300" />
                  首对：{firstTryCorrectCount} 题
                </span>
              </div>

              {/* Grid map progress dots */}
              {screen === 'playing' && (
                <div className="grid grid-cols-10 gap-1.5 pt-0.5">
                  {questions.map((q, idx) => {
                    const isPassed = idx < currentIndex;
                    const isActive = idx === currentIndex;
                    
                    // Determine color
                    let dotColor = "bg-slate-100 border-slate-200";
                    if (isPassed) {
                      const wasFailed = failedQuestions.some((fq) => fq.id === q.id);
                      dotColor = wasFailed 
                        ? "bg-amber-100 text-amber-500 border-amber-300" 
                        : "bg-emerald-100 text-emerald-500 border-emerald-300";
                    } else if (isActive) {
                      dotColor = "bg-blue-100 border-blue-400 ring-2 ring-blue-200 text-blue-500 animate-pulse";
                    }

                    return (
                      <div
                        key={q.id}
                        className={`aspect-square rounded-full border flex items-center justify-center font-bold text-[10px] ${dotColor} transition-all duration-300`}
                        title={`第 ${idx + 1} 题`}
                      >
                        {isPassed ? (
                          failedQuestions.some((fq) => fq.id === q.id) ? "!" : "✓"
                        ) : (
                          idx + 1
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Mini progression bar for correct errors screen */}
              {screen === 'correcting' && (
                <div className="flex gap-2">
                  {failedQuestions.map((q, idx) => {
                    const isActive = idx === correctionIndex;
                    const isCleared = idx < correctionIndex;
                    return (
                      <div
                        key={q.id}
                        className={`h-3 flex-1 rounded-full border transition-all duration-300 ${
                          isCleared 
                            ? "bg-purple-400 border-purple-500" 
                            : isActive 
                            ? "bg-purple-200 border-purple-300 animate-pulse" 
                            : "bg-slate-100 border-slate-200"
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Big Question Display Box (大大的出题框) */}
            <div
              className={`w-full bg-white rounded-3xl p-8 py-10 md:py-12 shadow-xl border-3 border-slate-100/60 text-center relative overflow-hidden macaron-shadow transition-transform duration-300 ${isShaking ? 'animate-shake border-red-300' : ''}`}
            >
              <div className="absolute top-0 inset-x-0 h-3 bg-gradient-to-r from-pink-300 via-amber-200 to-blue-300 opacity-60" />
              
              {/* Operator Category Icon Background */}
              <div className="absolute right-4 bottom-4 text-slate-100/50 select-none text-8xl font-black pointer-events-none font-sans font-mono">
                {currentQuestion.operator === '✖' ? '×' : currentQuestion.operator}
              </div>

              {/* Big Equation Typography */}
              <div className="relative z-10 flex items-center justify-center gap-4 text-4xl md:text-5xl font-extrabold text-slate-800 tracking-wide font-sans">
                <span>{currentQuestion.operand1}</span>
                <span className="text-amber-400 font-bold mx-1">{currentQuestion.operator}</span>
                <span>{currentQuestion.operand2}</span>
                <span className="text-slate-400 font-medium">=</span>
                <span className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl w-24 h-16 md:w-28 md:h-20 flex items-center justify-center text-slate-300 text-3xl font-bold animate-pulse">
                  ?
                </span>
              </div>

              {/* Dynamic Overlay for correctly answered item */}
              {ansState === 'correct' && (
                <div className="absolute inset-0 bg-emerald-50/95 flex flex-col items-center justify-center gap-2 z-20 animate-fade-in">
                  <div className="w-14 h-14 bg-emerald-400 text-white rounded-full flex items-center justify-center shadow-md animate-cute-pop animate-bounce">
                    <Check className="w-8 h-8 stroke-[3.5]" />
                  </div>
                  <span className="text-emerald-700 text-2xl font-black tracking-widest font-sans">
                    太棒了！ 🎉
                  </span>
                  <span className="text-emerald-500 text-sm font-semibold">
                    自动为你进入下一题...
                  </span>
                </div>
              )}
            </div>

            {/* Option Grid (四个选项按钮，圆润可爱) */}
            <div className="grid grid-cols-2 gap-4">
              {currentQuestion.options.map((opt, idx) => {
                const isSelectedAndWrong = (wrongAnswersByQ[currentQuestion.id] || []).includes(opt);
                
                // Color mapping for 4 buttons (different sweet pastel colors)
                const pastelButtonColorClasses = [
                  'bg-[#FFD1DC] border-[#FFB7B2] text-rose-800 hover:bg-[#FFAEA6]', // Strawberry Pink
                  'bg-[#FFE4D1] border-[#FFDAC1] text-amber-800 hover:bg-[#FFCBB1]', // Apricot Orange
                  'bg-[#FFF9C4] border-[#FEE082] text-yellow-900 hover:bg-[#FFF39E]', // Honey Lemon Yellow
                  'bg-[#D4F0F2] border-[#A8E6CF] text-teal-800 hover:bg-[#A6E3E9]'   // Mint Matcha Green
                ];

                const colorClass = pastelButtonColorClasses[idx % 4];

                return (
                  <button
                    key={`${currentQuestion.id}-${opt}`}
                    disabled={isSelectedAndWrong || ansState === 'correct'}
                    onClick={() => handleSelectOption(opt)}
                    className={`h-20 md:h-24 rounded-3xl border-3 font-bold text-3xl shadow-md transition-all duration-200 outline-none flex items-center justify-center relative select-none ${
                      isSelectedAndWrong
                        ? 'bg-slate-100 border-slate-200 text-slate-400 line-through opacity-70 cursor-not-allowed macaron-shadow-sm scale-95'
                        : `${colorClass} macaron-shadow active:translate-y-1 active:shadow-sm hover:scale-[1.03]`
                    }`}
                  >
                    <span>{opt}</span>
                    {isSelectedAndWrong && (
                      <span className="absolute right-3.5 top-3 text-red-400 font-extrabold text-sm">✕</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------------- CORRECTION INTRO SCREEN ---------------- */}
        {screen === 'correction_intro' && (
          <div className="w-full bg-white rounded-3xl p-6 md:p-8 shadow-xl border-3 border-purple-100 text-center flex flex-col gap-6 relative overflow-hidden macaron-shadow">
            
            <div className="absolute top-0 inset-x-0 h-4 bg-gradient-to-r from-purple-200 via-pink-200 to-purple-300" />
            
            <div className="mt-2 space-y-1.5">
              <span className="inline-block px-3 py-1 text-xs font-bold text-purple-700 bg-purple-50 border border-purple-100 rounded-full">
                好习惯错题补救区 🍉
              </span>
              <h1 className="text-3xl font-extrabold text-purple-800">错题大闯关！</h1>
            </div>

            {/* Statistics details */}
            <div className="bg-purple-50/50 border border-purple-100/85 rounded-2xl p-5 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-500">
                你的目前正确率成绩单
              </p>
              
              <div className="flex justify-center items-baseline gap-1 text-purple-700">
                <span className="text-5xl font-black">{calculateFirstTryAccuracy()}</span>
                <span className="text-2xl font-extrabold">%</span>
              </div>

              <p className="text-xs font-semibold text-purple-600 px-4 leading-normal">
                做得非常好！一共有 <b>{failedQuestions.length}</b> 道口算题发生了漏水，但萌萌说不用怕，重新挑战答一遍这些题，即可荣获 <b>100% 完美勋章！🏅</b>
              </p>
            </div>

            {/* Mascot advice */}
            <div className="flex gap-3 bg-[#EEF2F6] rounded-xl p-3 items-center text-left">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center font-bold text-lg text-purple-600 flex-shrink-0">
                💡
              </div>
              <p className="text-xs text-slate-600 leading-normal font-medium">
                <b>学习好习惯</b>：重做一遍错题可以让大脑记忆力加深3倍，让我们重新把它们全部拿下吧！
              </p>
            </div>

            {/* CTA to launch Correction Mode */}
            <button
              onClick={() => {
                playClickSfx();
                setCorrectionIndex(0);
                setScreen('correcting');
              }}
              className="w-full py-4 bg-purple-400 border-3 border-purple-300 hover:bg-purple-500 text-white font-bold text-lg rounded-2xl shadow-md macaron-shadow active:translate-y-1 active:shadow-sm transition-all outline-none"
            >
              我的错题，冲刺 100%！🏅
            </button>
          </div>
        )}

        {/* ---------------- VICTORY & COMPLETED SCREEN ---------------- */}
        {screen === 'completed' && (
          <div className="w-full bg-white rounded-3xl p-6 md:p-8 shadow-xl border-3 border-emerald-100 relative overflow-hidden flex flex-col gap-6 text-center macaron-shadow">
            
            {/* Celebrate decorations top bar */}
            <div className="absolute top-0 inset-x-0 h-4 bg-gradient-to-r from-emerald-200 via-yellow-200 to-teal-300" />

            {/* Floating sparkling award badge */}
            <div className="flex justify-center mt-3">
              <div className="relative w-28 h-28 bg-emerald-50 rounded-full flex items-center justify-center border-4 border-dashed border-emerald-300 animate-spin-slow">
                <div className="absolute inset-2 bg-gradient-to-tr from-emerald-400 to-teal-400 text-white rounded-full flex flex-col items-center justify-center shadow-lg transform rotate-0">
                  <Award className="w-12 h-12 stroke-[2.2] animate-bounce" />
                </div>
              </div>
            </div>

            {/* Big congratulations text */}
            <div className="space-y-1">
              <h2 className="text-2xl md:text-3xl font-black text-emerald-800 font-sans uppercase tracking-wide">
                100% 完美勋章！
              </h2>
              <p className="text-slate-500 text-sm font-semibold">
                恭喜获得：二年级金牌口算小达人称号 🏅
              </p>
            </div>

            {/* Grand stats summaries */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 grid grid-cols-2 gap-3 divide-x divide-slate-100 font-medium">
              <div className="flex flex-col items-center justify-center p-2">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  对决用时
                </span>
                <span className="text-xl font-bold text-slate-700 mt-1">
                  {getElapsedMinutesAndSeconds()}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center p-2">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  首推对题
                </span>
                <span className="text-xl font-bold text-slate-700 mt-1">
                  {firstTryCorrectCount} / 20 道
                </span>
              </div>
            </div>

            {/* Certificate signout */}
            <div className="border-2 border-dashed border-emerald-100/80 bg-emerald-50/20 rounded-2xl p-4 text-left relative overflow-hidden">
              <div className="absolute -right-6 -bottom-6 text-emerald-100/30 font-black text-6xl select-none">
                完美
              </div>
              <h4 className="text-sm font-bold text-emerald-800 flex items-center gap-1">
                <Smile className="w-4 h-4" /> 萌萌熊的结业评价
              </h4>
              <p className="text-xs text-emerald-700 mt-1.5 leading-relaxed font-semibold">
                “今天的表现完美到让人尖叫！无论是难啃的乘法还是除法，你都发挥得非常棒！而且对待那些小错题也极具责任心。你已经具备了极强的逻辑推理，我们继续加油，下次见！”
              </p>
            </div>

            {/* Repeat buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleStartGame}
                className="flex-1 py-4 bg-emerald-400 border-3 border-emerald-300 hover:bg-emerald-500 text-white font-bold text-md rounded-2xl shadow-md macaron-shadow active:translate-y-1 active:shadow-sm transition-all outline-none"
              >
                再战一次，保持完美！🔥
              </button>
            </div>
          </div>
        )}
      </main>

      {/* 4. Footer attribution and sweet micro credits (Clean literal label) */}
      <footer className="w-full max-w-xl text-center py-2 mt-4 text-xs font-semibold text-slate-400 tracking-wider">
        <span>口算训练器 · 精华二级算力微调版</span>
      </footer>

      {/* Extra styles for nice rotations */}
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 15s linear infinite;
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.25s ease-out forwards;
        }
      `}</style>

    </div>
  );
}
