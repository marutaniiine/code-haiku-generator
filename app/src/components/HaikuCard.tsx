import { useRef, useEffect, useState } from 'react';
import type { Haiku } from '../lib/haikuGenerator';

interface HaikuCardProps {
  haiku: Haiku;
  onSave: () => void;
  onRegenerate: () => void;
  onDownload: () => void;
  saved: boolean;
}

const THEME_COLORS: Record<string, { bg: string; ink: string; accent: string; seal: string }> = {
  logic: { bg: '#f5f0e8', ink: '#2c1a0e', accent: '#8b4513', seal: '#cc2200' },
  structure: { bg: '#f0f0f5', ink: '#1a1a2e', accent: '#4a4a8a', seal: '#992244' },
  flow: { bg: '#f0f5f0', ink: '#0e2c1a', accent: '#2d6a4f', seal: '#cc5500' },
};

const LANGUAGE_KANJI: Record<string, string> = {
  'JavaScript': '雷',
  'TypeScript': '型',
  'Python': '蛇',
  'Go': '走',
  'Rust': '鉄',
  'JSX': '木',
  'C-like': '石',
  'Code': '码',
};

export function HaikuCard({ haiku, onSave, onRegenerate, onDownload, saved }: HaikuCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = THEME_COLORS[haiku.theme] || THEME_COLORS.logic;
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(false);
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, [haiku]);

  useEffect(() => {
    if (!isVisible) return;
    drawHaikuCard();
  }, [isVisible, haiku]);

  const drawHaikuCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 600;
    const H = 400;
    canvas.width = W;
    canvas.height = H;

    // Background: washi paper texture
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);

    // Noise texture for washi feel
    for (let i = 0; i < 3000; i++) {
      const x = Math.random() * W;
      const y = Math.random() * H;
      const alpha = Math.random() * 0.04;
      ctx.fillStyle = `rgba(100,80,50,${alpha})`;
      ctx.fillRect(x, y, 1, 1);
    }

    // Vertical fiber lines (washi paper effect)
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * W;
      ctx.strokeStyle = `rgba(180,160,120,${Math.random() * 0.06})`;
      ctx.lineWidth = Math.random() * 0.5 + 0.2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (Math.random() - 0.5) * 10, H);
      ctx.stroke();
    }

    // Border
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    // Inner thin border
    ctx.strokeStyle = theme.accent + '60';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    // Top ornament line
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 55);
    ctx.lineTo(W - 40, 55);
    ctx.stroke();

    // Language kanji (top left)
    const kanji = LANGUAGE_KANJI[haiku.language] || '码';
    ctx.font = 'bold 36px serif';
    ctx.fillStyle = theme.accent;
    ctx.fillText(kanji, 42, 50);

    // Language label
    ctx.font = '11px monospace';
    ctx.fillStyle = theme.accent + 'aa';
    ctx.fillText(haiku.language, 90, 47);

    // Main haiku text
    const lineY = [140, 215, 290];
    const syllableY = [155, 230, 305];

    haiku.lines.forEach((line, i) => {
      // Shadow
      ctx.font = `italic ${i === 1 ? 26 : 22}px Georgia, serif`;
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.textAlign = 'center';
      ctx.fillText(line, W / 2 + 2, lineY[i] + 2);

      // Main text
      ctx.fillStyle = theme.ink;
      ctx.fillText(line, W / 2, lineY[i]);

      // Syllable count
      ctx.font = '11px monospace';
      ctx.fillStyle = theme.accent + '88';
      ctx.textAlign = 'right';
      ctx.fillText(`(${haiku.syllables[i]})`, W - 44, syllableY[i]);
    });

    // Dividers between lines
    for (let i = 0; i < 2; i++) {
      const y = 165 + i * 75;
      ctx.strokeStyle = theme.accent + '30';
      ctx.lineWidth = 0.5;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(80, y);
      ctx.lineTo(W - 80, y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Bottom ornament line
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1;
    ctx.textAlign = 'left';
    ctx.beginPath();
    ctx.moveTo(40, H - 55);
    ctx.lineTo(W - 40, H - 55);
    ctx.stroke();

    // Seal (hanko) in bottom right
    const sealX = W - 65;
    const sealY = H - 45;
    ctx.fillStyle = theme.seal;
    ctx.beginPath();
    ctx.rect(sealX - 20, sealY - 22, 40, 40);
    ctx.fill();

    ctx.fillStyle = theme.bg;
    ctx.font = 'bold 20px serif';
    ctx.textAlign = 'center';
    ctx.fillText('詩', sealX, sealY + 6);

    // Footer
    ctx.font = '10px monospace';
    ctx.fillStyle = theme.accent + '77';
    ctx.textAlign = 'left';
    ctx.fillText('Code Haiku Generator', 44, H - 36);

    ctx.textAlign = 'right';
    ctx.fillText(new Date().toLocaleDateString('ja-JP'), W - 80, H - 36);
  };

  return (
    <div className={`haiku-card-container ${isVisible ? 'visible' : ''}`}>
      <div className="haiku-display" style={{ '--ink': theme.ink, '--accent': theme.accent, '--bg': theme.bg } as React.CSSProperties}>
        <div className="haiku-badge">
          <span className="lang-kanji">{LANGUAGE_KANJI[haiku.language] || '码'}</span>
          <span className="lang-label">{haiku.language}</span>
          <span className="theme-label">{haiku.theme}</span>
        </div>

        <div className="haiku-lines">
          {haiku.lines.map((line, i) => (
            <div key={i} className={`haiku-line line-${i}`}>
              <span className="line-text">{line}</span>
              <span className="syllable-badge">{haiku.syllables[i]}</span>
            </div>
          ))}
        </div>

        <div className="haiku-5-7-5">
          <span>五</span><span>七</span><span>五</span>
        </div>
      </div>

      <div className="canvas-preview-wrapper">
        <canvas ref={canvasRef} className="haiku-canvas" aria-label="Haiku card preview" />
      </div>

      <div className="card-actions">
        <button className="action-btn save-btn" onClick={onSave} disabled={saved} aria-label="Save to Hall of Fame">
          {saved ? '✓ Saved' : '★ Hall of Fame'}
        </button>
        <button className="action-btn regen-btn" onClick={onRegenerate} aria-label="Regenerate haiku">
          ↺ Regenerate
        </button>
        <button className="action-btn download-btn" onClick={onDownload} aria-label="Download as PNG">
          ↓ Download PNG
        </button>
      </div>
    </div>
  );
}
