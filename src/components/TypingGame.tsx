import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Level, Language } from '../types';
import { getFingerForKey } from '../data/keyboard';
import VirtualKeyboard from './VirtualKeyboard';
import VirtualHands from './VirtualHands';
import { playCorrectSound, playErrorSound } from '../utils/audio';
import { Star, XCircle, ArrowLeft, Flame, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { i18n } from '../data/i18n';
import {
  computeAccuracy,
  computeCpm,
  computeStars,
  computeWpm,
  isCaseSensitiveTarget,
  isPrefixCorrect,
  resolveIncomingValue,
  shouldSpawnParticle,
} from '../utils/typing';

interface TypingGameProps {
  level: Level;
  onComplete: (stars: number) => void;
  onBack: () => void;
  lang: Language;
}

interface Particle {
  id: number;
  text: string;
  x: number;
}

export default function TypingGame({ level, onComplete, onBack, lang }: TypingGameProps) {
  const [contentIndex, setContentIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [errors, setErrors] = useState(0);
  const [totalStrokes, setTotalStrokes] = useState(0);

  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [combo, setCombo] = useState(0);
  const [showCombo, setShowCombo] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);

  const [inputText, setInputText] = useState('');
  const validatedTextRef = useRef('');
  const lastCompletedWordRef = useRef('');
  const inputRef = useRef<HTMLInputElement>(null);
  const isComposingRef = useRef(false);

  const [startTime, setStartTime] = useState<number | null>(null);
  const [mistakeKeys, setMistakeKeys] = useState<Record<string, number>>({});
  const [soundOn, setSoundOn] = useState(true);
  const [imeActive, setImeActive] = useState(false);

  const activeLineRef = useRef<HTMLDivElement>(null);

  const t = i18n[lang];

  useEffect(() => {
    setSoundOn(localStorage.getItem('yidaziSound') !== 'off');
  }, []);

  const toggleSound = () => {
    setSoundOn(prev => {
      const next = !prev;
      localStorage.setItem('yidaziSound', next ? 'on' : 'off');
      return next;
    });
  };

  useEffect(() => {
     if (contentIndex < level.content.length) {
        const item = level.content[contentIndex];
        if (item && typeof item === 'object' && item.type === 'newline') {
           setContentIndex(prev => prev + 1);
           setCharIndex(0);
           setInputText('');
           validatedTextRef.current = '';
        }
     }
  }, [contentIndex, level.content]);

  const currentItem = level.content[contentIndex];
  const isPracticeMode = level.mode === 'poem';
  const isChineseLevel = typeof currentItem === 'object' && currentItem !== null && currentItem.type !== 'newline';
  const currentWord: string = isChineseLevel
    ? ((currentItem as any).pinyin || (currentItem as any).text || '')
    : (typeof currentItem === 'string' ? currentItem : '');
  const currentChineseText = isChineseLevel ? ((currentItem as any).text as string) : '';

  const rawTargetChar = currentWord ? currentWord[charIndex] ?? '' : '';
  const targetChar = rawTargetChar.toLowerCase();
  const targetFinger = targetChar ? getFingerForKey(targetChar) : null;
  const pressedFinger = pressedKey ? getFingerForKey(pressedKey) : null;

  // Handle Combo display timeout
  useEffect(() => {
    if (combo >= 5) {
      setShowCombo(true);
      const timer = setTimeout(() => setShowCombo(false), 800);
      return () => clearTimeout(timer);
    } else {
      setShowCombo(false);
    }
    return;
  }, [combo]);

  // Keep focus on hidden input
  useEffect(() => {
    const handleFocus = () => inputRef.current?.focus();
    document.addEventListener('click', handleFocus);
    handleFocus();
    return () => document.removeEventListener('click', handleFocus);
  }, [contentIndex]);

  // Follow the active line while practicing long texts
  useEffect(() => {
    if (isPracticeMode) {
      activeLineRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [contentIndex, isPracticeMode]);

  const spawnParticle = () => {
      const emojis = ['⭐', '🌟', '✨', '🎉', '🚀', '🎈', '🎊'];
      const newParticle = {
        id: Date.now() + Math.random(),
        text: emojis[Math.floor(Math.random() * emojis.length)],
        x: (Math.random() - 0.5) * 300
      };
      setParticles(prev => [...prev, newParticle]);
      setTimeout(() => {
        setParticles(prev => prev.filter(p => p.id !== newParticle.id));
      }, 1000);
  };

  const validateInput = useCallback((val: string) => {
     if (val === validatedTextRef.current) return;
     if (contentIndex >= level.content.length) return;

     // A word that contains capitals must be typed with exact casing (stages 6, 7 and any
     // mixed-case content such as the grand test). All-lowercase words stay forgiving.
     const caseSensitive = isCaseSensitiveTarget(currentWord);

     // The previous word is only relevant for the very next event, so it is consumed once.
     const lastWord = lastCompletedWordRef.current;
     lastCompletedWordRef.current = '';
     const processVal = resolveIncomingValue(currentWord, val, lastWord, caseSensitive);

     if (processVal.length < validatedTextRef.current.length) {
         // Backspace allowed
         validatedTextRef.current = processVal;
         setInputText(processVal);
         setCharIndex(processVal.length);
         return;
     }

     if (isPrefixCorrect(currentWord, processVal, caseSensitive)) {
         const addedLen = processVal.length - validatedTextRef.current.length;
         const wordCompleted = processVal.length === currentWord.length;

         validatedTextRef.current = processVal;
         setInputText(processVal);
         setCharIndex(processVal.length);
         setIsError(false);

         if (addedLen > 0) {
             // The clock only starts on the first real keystroke, so reading time does not
             // drag the CPM/WPM numbers down.
             if (startTime === null) setStartTime(Date.now());
             setTotalStrokes(prev => prev + addedLen);
             setCombo(prev => prev + addedLen);
             if (soundOn) playCorrectSound();
             if (shouldSpawnParticle(combo + addedLen, wordCompleted)) spawnParticle();
         }

         if (wordCompleted) {
             lastCompletedWordRef.current = processVal;
             setContentIndex(prev => prev + 1);
             setCharIndex(0);
             setInputText('');
             validatedTextRef.current = '';
         }
         return;
     }

     // Incorrect! Revert to the last validated prefix
     setInputText(validatedTextRef.current);
     setIsError(true);
     setErrors(prev => prev + 1);
     setCombo(0);
     setTotalStrokes(prev => prev + 1);

     const expectedChar = currentWord[processVal.length - 1];
     if (expectedChar) {
         const key = caseSensitive ? expectedChar : expectedChar.toLowerCase();
         setMistakeKeys(prev => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
     }

     if (soundOn) playErrorSound();
     setTimeout(() => setIsError(false), 400);
  }, [currentWord, contentIndex, level.content.length, soundOn, combo, startTime]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputText(val);
    if (isComposingRef.current) return;
    validateInput(val);
  };

  const handleCompositionStart = () => {
    isComposingRef.current = true;
    setImeActive(true);
  };

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
    isComposingRef.current = false;
    setImeActive(false);
    validateInput(e.currentTarget.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    let key = e.key;
    // e.key is just "Shift" for both sides; use the physical code so the right pinky lights up.
    if (key === 'Shift') {
       key = e.code === 'ShiftRight' ? 'ShiftRight' : 'ShiftLeft';
    }
    if (e.key === 'Process' || e.key === 'Unidentified') {
       setImeActive(true);
       if (e.code && e.code.startsWith('Key')) {
           key = e.code.replace('Key', '');
       }
    }
    setPressedKey(key);
  };

  const handleKeyUp = () => {
      setPressedKey(null);
  };

  const restart = useCallback(() => {
    validatedTextRef.current = '';
    lastCompletedWordRef.current = '';
    setContentIndex(0);
    setCharIndex(0);
    setErrors(0);
    setTotalStrokes(0);
    setInputText('');
    setCombo(0);
    setMistakeKeys({});
    setParticles([]);
    setIsError(false);
    setStartTime(null);
  }, []);

  const isFinished = contentIndex >= level.content.length;
  const elapsedMs = isFinished && startTime !== null ? Date.now() - startTime : 0;
  const wpm = computeWpm(totalStrokes, elapsedMs);
  const cpm = computeCpm(totalStrokes, elapsedMs);
  const accuracyVal = computeAccuracy(totalStrokes, errors);
  const stars = computeStars(accuracyVal);
  const canContinue = isPracticeMode || stars >= 1;

  // Result screen shortcuts: Esc goes back, Space or Enter confirms the main action.
  useEffect(() => {
    if (!isFinished) return;
    const handleResultKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onBack();
        return;
      }
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
        e.preventDefault();
        if (canContinue) {
          onComplete(stars);
        } else {
          restart();
        }
      }
    };
    window.addEventListener('keydown', handleResultKey);
    return () => window.removeEventListener('keydown', handleResultKey);
  }, [isFinished, canContinue, stars, onBack, onComplete, restart]);

  if (isFinished) {
    const sortedMistakes = Object.entries(mistakeKeys).sort((a, b) => b[1] - a[1]).slice(0, 3);

    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-sky-50 h-full w-full">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-white p-12 rounded-[3rem] shadow-2xl flex flex-col items-center gap-6 max-w-3xl w-full mx-4"
        >
          <h2 className="text-5xl font-black text-amber-500 mb-2">{t.levelComplete}</h2>

          <div className="flex gap-4 mb-4">
            {[1, 2, 3].map((star) => (
               <motion.div
                 key={star}
                 initial={{ opacity: 0, scale: 0 }}
                 animate={{ opacity: 1, scale: 1 }}
                 transition={{ delay: star * 0.2, type: 'spring' }}
               >
                 <Star
                   size={80}
                   className={
                     star <= stars
                     ? "fill-amber-400 text-amber-500 drop-shadow-md"
                     : "fill-slate-200 text-slate-300"
                   }
                 />
               </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full mb-4">
            <div className="flex flex-col items-center gap-2 p-4 bg-sky-50 rounded-2xl">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-sm">CPM</span>
                <span className="text-4xl font-black text-sky-500">{cpm}</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-4 bg-green-50 rounded-2xl">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-sm">{t.accuracy}</span>
                <span className="text-4xl font-black text-green-500">{accuracyVal}%</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-4 bg-red-50 rounded-2xl">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-sm">{t.mistakes}</span>
                <span className="text-4xl font-black text-red-500">{errors}</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-4 bg-purple-50 rounded-2xl">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-sm">WPM</span>
                <span className="text-4xl font-black text-purple-500">{wpm}</span>
            </div>
          </div>

          {sortedMistakes.length > 0 && (
            <div className="w-full bg-orange-50 p-6 rounded-2xl flex flex-col items-center mb-4">
               <span className="text-orange-500 font-bold mb-3">{t.trickyKeys}</span>
               <div className="flex gap-4">
                  {sortedMistakes.map(([key, count]) => (
                    <div key={key} className="flex flex-col items-center">
                        <kbd className="px-4 py-2 bg-white rounded-xl shadow-sm text-2xl font-mono text-slate-700 font-black border-2 border-orange-200">
                          {key === ' ' ? 'Space' : key}
                        </kbd>
                        <span className="text-sm text-orange-400 font-bold mt-2 font-mono">{count}x</span>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {!canContinue && (
            <div className="w-full text-center text-orange-600 font-bold bg-orange-50 rounded-2xl px-6 py-4">
              {t.needBetter}
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
            <button
              onClick={onBack}
              className="flex items-center justify-center gap-3 px-8 py-5 bg-white border-2 border-slate-200 text-slate-500 text-xl font-bold rounded-2xl shadow-sm transition-transform active:scale-95"
            >
              {t.backToMap}
              <kbd className="px-2 py-1 bg-slate-100 border border-slate-300 rounded-md text-xs font-mono text-slate-500">{t.keyEsc}</kbd>
            </button>

            {canContinue ? (
              <button
                onClick={() => onComplete(stars)}
                className="flex items-center justify-center gap-3 px-12 py-5 bg-sky-500 hover:bg-sky-400 text-white text-2xl font-bold rounded-2xl shadow-lg transition-transform active:scale-95"
              >
                {t.continue}
                <kbd className="px-2 py-1 bg-white/25 border border-white/40 rounded-md text-xs font-mono text-white">{t.keySpaceEnter}</kbd>
              </button>
            ) : (
              <button
                onClick={restart}
                className="flex items-center justify-center gap-3 px-12 py-5 bg-amber-400 hover:bg-amber-300 text-amber-900 text-2xl font-bold rounded-2xl shadow-lg transition-transform active:scale-95"
              >
                <RotateCcw size={24} />
                {t.retry}
                <kbd className="px-2 py-1 bg-amber-300/70 border border-amber-500/40 rounded-md text-xs font-mono text-amber-900">{t.keySpaceEnter}</kbd>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  // Calculate progress
  const progressPercent = (contentIndex / level.content.length) * 100;

  // Process Practice Mode Lines
  const practiceLines: any[][] = [[]];
  if (isPracticeMode) {
      level.content.forEach((item, index) => {
         if (item && typeof item === 'object' && item.type === 'newline') {
            practiceLines.push([]);
         } else {
            const currentLine = practiceLines[practiceLines.length - 1];
            if (currentLine.length >= 12) {
               practiceLines.push([]);
               practiceLines[practiceLines.length - 1].push(typeof item === 'object' ? { ...item, globalIndex: index } : { text: item, pinyin: item, globalIndex: index });
            } else {
               currentLine.push(typeof item === 'object' ? { ...item, globalIndex: index } : { text: item, pinyin: item, globalIndex: index });
            }
         }
      });
  }
  const nonEmptyPracticeLines = practiceLines.filter(line => line.length > 0);

  let currentLineIdx = 0;
  if (isPracticeMode) {
      nonEmptyPracticeLines.forEach((line, i) => {
          if (line.some(item => item.globalIndex === contentIndex)) {
              currentLineIdx = i;
          }
      });
  }

  // Show the previous line plus the current one and the next one
  const startLine = Math.max(0, currentLineIdx - 1);
  const visibleLines = nonEmptyPracticeLines.slice(startLine, startLine + 3);

  return (
    <div className="flex flex-col h-full w-full bg-sky-50 overflow-hidden relative">

      {/* Header / Nav */}
      <div className="flex justify-between items-center p-6 pb-0">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-3 bg-white text-slate-600 font-bold rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={24} />
          {t.backToMap}
        </button>

        <div className="flex-1 max-w-xl mx-8 bg-white h-6 rounded-full overflow-hidden shadow-inner border-2 border-slate-100">
          <motion.div
            className="h-full bg-green-400"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        <div className="flex gap-4 items-center bg-white px-6 py-3 rounded-2xl shadow-sm font-bold text-slate-600 text-xl">
          <div className="flex items-center gap-2">
            <XCircle className="text-red-400" />
            {errors}
          </div>
          <div className="w-px h-6 bg-slate-200" />
          <div className="flex items-center gap-2 text-green-500">
            {totalStrokes === 0 ? 100 : Math.max(0, Math.round(100 - (errors / totalStrokes) * 100))}%
          </div>
          <div className="w-px h-6 bg-slate-200" />
          <button
            onClick={toggleSound}
            title={soundOn ? t.soundOn : t.soundOff}
            className="flex items-center justify-center text-slate-400 hover:text-sky-500 transition-colors active:scale-95"
          >
            {soundOn ? <Volume2 size={24} /> : <VolumeX size={24} />}
          </button>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="flex-1 min-h-0 flex flex-col items-center pt-8 pb-2 px-4 md:px-8 relative justify-start w-full mt-4">

        {/* Input method (IME) warning: a composition in progress means Chinese input is on */}
        <AnimatePresence>
          {imeActive && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-0 left-1/2 -translate-x-1/2 z-[110] bg-red-500/95 text-white font-bold text-lg md:text-xl px-6 py-3 rounded-2xl shadow-lg flex items-center gap-2"
            >
              {t.imeWarning}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Combo Indicator (Absolute positioned between header and text container) */}
        <div className="absolute -top-8 left-0 right-0 flex justify-center items-start pointer-events-none z-[100]">
           <AnimatePresence>
             {showCombo && (
               <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, y: 10 }}
                  className="text-amber-500 font-black text-xl md:text-2xl flex items-center justify-center gap-2 bg-amber-100/90 backdrop-blur-sm px-6 py-2 rounded-full shadow-md border-2 border-amber-200"
               >
                 <Flame size={24} className="text-orange-500 animate-pulse" />
                 Combo x{combo}!
               </motion.div>
             )}
           </AnimatePresence>
        </div>

        {/* Floating Particles */}
        <div className="absolute inset-0 pointer-events-none flex justify-center items-center z-50">
          <AnimatePresence>
            {particles.map(p => (
               <motion.div
                 key={p.id}
                 initial={{ opacity: 1, scale: 0.5, y: -50, x: p.x }}
                 animate={{ opacity: 0, scale: 2.5, y: -250, x: p.x + (Math.random() - 0.5) * 100 }}
                 exit={{ opacity: 0 }}
                 transition={{ duration: 1, ease: 'easeOut' }}
                 className="absolute text-6xl drop-shadow-lg"
               >
                 {p.text}
               </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Top: Current Task space */}
        <div className="w-full flex flex-col items-center justify-center perspective-1000 mb-2 z-20 flex-1 min-h-0 relative">

          <input
             ref={inputRef}
             value={inputText}
             onChange={handleChange}
             onCompositionStart={handleCompositionStart}
             onCompositionEnd={handleCompositionEnd}
             onKeyDown={handleKeyDown}
             onKeyUp={handleKeyUp}
             className="absolute inset-0 w-full h-full opacity-0 z-50 cursor-default"
             style={{ caretColor: 'transparent' }}
             autoFocus
             autoComplete="off"
             spellCheck="false"
             autoCorrect="off"
          />

          {!isPracticeMode ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={contentIndex}
              initial={{ y: -50, opacity: 0, rotateX: 45 }}
              animate={{ y: 0, opacity: 1, rotateX: 0 }}
              exit={{ y: 50, opacity: 0, scale: 0.8 }}
              className={`relative px-4 py-4 md:px-8 md:py-6 bg-white/95 rounded-[2rem] shadow-xl border-b-[6px] border-sky-100 flex flex-col justify-center items-center gap-2 max-w-[95vw] xl:max-w-4xl ${isError ? 'animate-shake bg-red-50 border-red-200' : ''}`}
            >
              <div className="flex flex-wrap justify-center items-center gap-x-1 gap-y-2 md:gap-y-4 md:gap-x-2">
                {currentWord?.split('').map((char, idx) => (
                  <span
                    key={idx}
                    className={`
                      text-5xl md:text-6xl lg:text-7xl xl:text-[6rem] font-black font-mono
                      ${idx < charIndex ? 'text-green-400' : 'text-slate-300'}
                      ${idx === charIndex ? 'text-sky-500 scale-[1.1] md:scale-110 mx-1 md:mx-2 drop-shadow-md z-10' : ''}
                      transition-all duration-200
                    `}
                  >
                    {char === ' ' ? '␣' : char}
                  </span>
                ))}
              </div>

              {isChineseLevel && (
                <div className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-500 tracking-widest drop-shadow-sm mt-4 mb-1">
                  {currentChineseText}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          ) : (
            <div className={`w-full max-w-5xl mx-auto rounded-[2rem] bg-white/90 backdrop-blur-sm shadow-xl border-b-[6px] border-sky-100 flex flex-col items-center justify-start py-5 px-4 md:px-6 gap-4 md:gap-6 ${isError ? 'animate-shake bg-red-50 border-red-200' : ''} max-h-[25vh] md:max-h-[30vh] overflow-y-auto custom-scrollbar relative z-10 w-full`}>
               {visibleLines.map((line, lIdx) => {
                 const lineHasActive = line.some((item: any) => item.globalIndex === contentIndex);

                 return (
                 <div
                   key={startLine + lIdx}
                   ref={lineHasActive ? activeLineRef : undefined}
                   className="flex flex-wrap items-end gap-2 justify-center w-full leading-relaxed"
                 >
                    {line.map((item: any) => {
                       const isActive = item.globalIndex === contentIndex;
                       const isPast = item.globalIndex < contentIndex;
                       const pinyinStr = (item.pinyin || item.text) as string;

                       return (
                          <div key={item.globalIndex} className="flex flex-col items-center justify-center gap-1 min-w-[1.5rem] md:min-w-[2rem]">
                             {isActive ? (
                                <div className="flex font-mono text-base md:text-lg font-black tracking-widest bg-sky-100 px-1 rounded -mx-1">
                                    {pinyinStr.split('').map((c, i) => (
                                       <span key={i} className={i < charIndex ? "text-green-500" : i === charIndex ? "text-sky-600 scale-[1.2] drop-shadow-sm border-b-[3px] border-sky-500 z-10 mx-[1px]" : "text-slate-400"}>{c}</span>
                                    ))}
                                </div>
                             ) : (
                                <span className={`text-xs md:text-base font-mono font-bold tracking-wider ${isPast ? 'text-slate-400/80' : 'text-slate-500'}`}>
                                    {pinyinStr}
                                </span>
                             )}

                             {level.mode === 'poem' && item.pinyin && (
                                <span className={`text-lg md:text-xl lg:text-2xl font-black mt-1 ${isPast ? 'text-slate-400' : isActive ? 'text-sky-600 drop-shadow-md scale-[1.1]' : 'text-slate-800'}`}>
                                   {item.text}
                                </span>
                             )}
                          </div>
                       );
                    })}
                 </div>
                 );
               })}
            </div>
          )}
        </div>

        {/* Combined Keyboard and Hands Section */}
        <div className="w-full flex flex-col items-center justify-end shrink-0 relative mt-2 md:mt-4 pb-2 z-10 w-full">

          <div className="w-full max-w-5xl mx-auto relative z-10 scale-[0.8] sm:scale-90 lg:scale-[0.95] xl:scale-100 origin-bottom">
               <VirtualKeyboard
                 targetKey={rawTargetChar}
                 pressedKey={pressedKey}
                 isError={isError}
               />
          </div>

          <div className="flex items-start justify-center w-full pointer-events-none z-20 scale-[0.8] sm:scale-90 lg:scale-[0.95] xl:scale-100 origin-top mt-1">
              <VirtualHands
                targetFinger={targetFinger}
                pressedFinger={pressedFinger}
                isError={isError}
              />
          </div>

        </div>
      </div>
    </div>
  );
}
