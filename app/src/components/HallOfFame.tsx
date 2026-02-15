import { deleteHaiku } from '../lib/haikuGenerator';
import type { SavedHaiku } from '../lib/haikuGenerator';

interface HallOfFameProps {
  haikus: SavedHaiku[];
  onRefresh: () => void;
  onClose: () => void;
}

const LANGUAGE_KANJI: Record<string, string> = {
  'JavaScript': '雷', 'TypeScript': '型', 'Python': '蛇',
  'Go': '走', 'Rust': '鉄', 'JSX': '木', 'C-like': '石', 'Code': '码',
};

const THEME_CLASSES: Record<string, string> = {
  logic: 'theme-logic',
  structure: 'theme-structure',
  flow: 'theme-flow',
};

export function HallOfFame({ haikus, onRefresh, onClose }: HallOfFameProps) {
  const handleDelete = (id: string) => {
    deleteHaiku(id);
    onRefresh();
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('ja-JP', {
      year: 'numeric', month: '2-digit', day: '2-digit',
    });
  };

  return (
    <div className="hall-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="hall-modal">
        <div className="hall-header">
          <div className="hall-title">
            <span className="hall-kanji">殿</span>
            <div>
              <h2>Hall of Fame</h2>
              <p>名句殿堂 — {haikus.length} haiku{haikus.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <button className="hall-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {haikus.length === 0 ? (
          <div className="hall-empty">
            <div className="empty-kanji">無</div>
            <p>No haikus saved yet.</p>
            <p>Generate a haiku and click "Hall of Fame" to save it.</p>
          </div>
        ) : (
          <div className="hall-list">
            {haikus.map((saved, idx) => (
              <div key={saved.id} className={`hall-item ${THEME_CLASSES[saved.haiku.theme] || ''}`}>
                <div className="hall-rank">#{idx + 1}</div>

                <div className="hall-item-content">
                  <div className="hall-meta">
                    <span className="hall-lang-kanji">{LANGUAGE_KANJI[saved.haiku.language] || '码'}</span>
                    <span className="hall-lang">{saved.haiku.language}</span>
                    <span className="hall-date">{formatDate(saved.createdAt)}</span>
                  </div>

                  <div className="hall-haiku">
                    {saved.haiku.lines.map((line, i) => (
                      <div key={i} className="hall-line">
                        <span>{line}</span>
                        <span className="hall-syl">({saved.haiku.syllables[i]})</span>
                      </div>
                    ))}
                  </div>

                  <details className="hall-code-details">
                    <summary>View source code</summary>
                    <pre className="hall-code">{saved.code}</pre>
                  </details>
                </div>

                <button
                  className="hall-delete"
                  onClick={() => handleDelete(saved.id)}
                  aria-label="Delete haiku"
                  title="Delete"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
