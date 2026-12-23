/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useState, useEffect } from 'react';
import { ViewState, Level, Language } from './types';
import MainMenu from './components/MainMenu';
import LevelMap from './components/LevelMap';
import TypingGame from './components/TypingGame';
import KeyboardGuide from './components/KeyboardGuide';

// Practice mode pulls in the pinyin dictionary and the built-in article library,
// which is by far the heaviest part of the app. Loading it on demand keeps the
// initial page (menu -> stages) small.
const PracticeMenu = lazy(() => import('./components/PracticeMenu'));

export default function App() {
  const [view, setView] = useState<ViewState>('menu');
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [completedStages, setCompletedStages] = useState<Record<number, number>>({});
  const [lang, setLang] = useState<Language>('zh');

  // Load progress and language from local storage
  useEffect(() => {
    const savedProgress = localStorage.getItem('yidaziProgress');
    if (savedProgress) {
      try {
        setCompletedStages(JSON.parse(savedProgress));
      } catch (e) {
        console.error('Failed to parse progress');
      }
    }

    const savedLang = localStorage.getItem('yidaziLang') as Language;
    if (savedLang && (savedLang === 'en' || savedLang === 'zh')) {
      setLang(savedLang);
    }
  }, []);

  const handleLevelComplete = (stars: number) => {
    if (selectedLevel && selectedLevel.stage <= 10) {
      setCompletedStages(prev => {
        const currentStars = prev[selectedLevel.id] || 0;
        const newStages = {
          ...prev,
          [selectedLevel.id]: Math.max(currentStars, stars)
        };
        localStorage.setItem('yidaziProgress', JSON.stringify(newStages));
        return newStages;
      });
      setView('map');
    } else {
      // It was a practice level
      setView('practice');
    }
  };

  const handleSetLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('yidaziLang', newLang);
  };

  return (
    <div className="w-full h-screen bg-slate-50 font-sans selection:bg-sky-200">
      {view === 'menu' && (
        <MainMenu
          onStart={() => setView('map')}
          onPractice={() => setView('practice')}
          onKeyboard={() => setView('keyboard')}
          lang={lang}
          setLang={handleSetLang}
        />
      )}

      {view === 'map' && (
        <LevelMap
          lang={lang}
          completedStages={completedStages}
          onBack={() => setView('menu')}
          onSelectLevel={(level) => {
            setSelectedLevel(level);
            setView('game');
          }}
        />
      )}

      {view === 'practice' && (
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center bg-slate-50 text-sky-500 font-black text-2xl">
              Loading...
            </div>
          }
        >
          <PracticeMenu
            lang={lang}
            onBack={() => setView('menu')}
            onSelectArticle={(level) => {
              setSelectedLevel(level);
              setView('game');
            }}
          />
        </Suspense>
      )}

      {view === 'keyboard' && (
        <KeyboardGuide
          lang={lang}
          onBack={() => setView('menu')}
        />
      )}

      {view === 'game' && selectedLevel && (
        <TypingGame
          lang={lang}
          level={selectedLevel}
          onBack={() => setView(selectedLevel.stage > 100 ? 'practice' : 'map')}
          onComplete={handleLevelComplete}
        />
      )}
    </div>
  );
}