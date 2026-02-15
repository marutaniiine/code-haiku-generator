import { useState, useCallback } from 'react';
import { CodeInput } from './components/CodeInput';
import { HaikuCard } from './components/HaikuCard';
import { HallOfFame } from './components/HallOfFame';
import { generateHaiku, saveHaiku, loadHaikus } from './lib/haikuGenerator';
import type { Haiku, SavedHaiku } from './lib/haikuGenerator';
import './App.css';

type View = 'input' | 'result';

export default function App() {
  const [view, setView] = useState<View>('input');
  const [currentCode, setCurrentCode] = useState('');
  const [currentHaiku, setCurrentHaiku] = useState<Haiku | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showHallOfFame, setShowHallOfFame] = useState(false);
  const [savedHaikus, setSavedHaikus] = useState<SavedHaiku[]>(() => loadHaikus());

  const handleGenerate = useCallback((code: string) => {
    setIsGenerating(true);
    setCurrentCode(code);

    setTimeout(() => {
      const haiku = generateHaiku(code);
      setCurrentHaiku(haiku);
      setIsSaved(false);
      setView('result');
      setIsGenerating(false);
    }, 800);
  }, []);

  const handleRegenerate = useCallback(() => {
    if (!currentCode) return;
    setIsGenerating(true);
    setIsSaved(false);
    setTimeout(() => {
      const haiku = generateHaiku(currentCode);
      setCurrentHaiku(haiku);
      setIsGenerating(false);
    }, 600);
  }, [currentCode]);

  const handleSave = useCallback(() => {
    if (!currentHaiku) return;
    saveHaiku(currentHaiku, currentCode);
    setIsSaved(true);
    setSavedHaikus(loadHaikus());
  }, [currentHaiku, currentCode]);

  const handleDownload = useCallback(() => {
    const canvas = document.querySelector('.haiku-canvas') as HTMLCanvasElement;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `code-haiku-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  const handleRefreshHaikus = () => {
    setSavedHaikus(loadHaikus());
  };

  return (
    <div className="app">
      {/* Animated background characters */}
      <div className="bg-layer">
        {['一', '二', '三', '詩', '筆', '墨', '風', '花', '月', '雪', '山', '川'].map((char, i) => (
          <div key={i} className="bg-char" style={{ '--i': i } as React.CSSProperties}>
            {char}
          </div>
        ))}
      </div>

      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">
            <span className="title-kanji">詩</span>
            Code Haiku
          </h1>
          <p className="app-tagline">Transform code into poetry</p>
        </div>
        <div className="header-right">
          <button
            className="hof-btn"
            onClick={() => { setShowHallOfFame(true); handleRefreshHaikus(); }}
            aria-label="Open Hall of Fame"
          >
            <span className="hof-kanji">殿</span>
            <span className="hof-label">Hall of Fame</span>
            {savedHaikus.length > 0 && (
              <span className="hof-badge">{savedHaikus.length}</span>
            )}
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="app-main">
        {view === 'input' ? (
          <div className="input-view">
            <CodeInput onGenerate={handleGenerate} isGenerating={isGenerating} />
          </div>
        ) : (
          <div className="result-view">
            <button className="back-btn" onClick={() => setView('input')} aria-label="Back to input">
              ← New Code
            </button>
            {currentHaiku && !isGenerating && (
              <HaikuCard
                haiku={currentHaiku}
                onSave={handleSave}
                onRegenerate={handleRegenerate}
                onDownload={handleDownload}
                saved={isSaved}
              />
            )}
            {isGenerating && (
              <div className="generating-overlay">
                <div className="brush-animation">
                  <span className="big-brush">筆</span>
                  <p>Writing haiku...</p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* How it works */}
      {view === 'input' && (
        <section className="how-it-works">
          <h3>How It Works</h3>
          <div className="steps">
            <div className="step">
              <div className="step-num">一</div>
              <p>Paste any code snippet</p>
            </div>
            <div className="step-arrow">→</div>
            <div className="step">
              <div className="step-num">二</div>
              <p>Tokens analyzed &amp; transformed poetically</p>
            </div>
            <div className="step-arrow">→</div>
            <div className="step">
              <div className="step-num">三</div>
              <p>A 5-7-5 haiku is born</p>
            </div>
          </div>
        </section>
      )}

      {/* Hall of Fame modal */}
      {showHallOfFame && (
        <HallOfFame
          haikus={savedHaikus}
          onRefresh={handleRefreshHaikus}
          onClose={() => setShowHallOfFame(false)}
        />
      )}

      <footer className="app-footer">
        <p>Code Haiku Generator — Every line of code has a poem within</p>
      </footer>
    </div>
  );
}
