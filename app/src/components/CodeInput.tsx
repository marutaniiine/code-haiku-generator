import { useState } from 'react';

const SAMPLE_CODES = [
  {
    label: 'JavaScript',
    code: `async function fetchData(url) {
  try {
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('fetch failed', error);
    throw error;
  }
}`,
  },
  {
    label: 'TypeScript',
    code: `interface UserProfile {
  id: string;
  name: string;
  email: string;
}

const getUser = async (id: string): Promise<UserProfile> => {
  const user = await db.findOne({ id });
  if (!user) throw new Error('not found');
  return user;
};`,
  },
  {
    label: 'Python',
    code: `def fibonacci(n):
    if n <= 1:
        return n
    memo = {}
    def helper(k):
        if k in memo:
            return memo[k]
        memo[k] = helper(k-1) + helper(k-2)
        return memo[k]
    return helper(n)`,
  },
  {
    label: 'React',
    code: `const Counter = () => {
  const [count, setCount] = useState(0);

  const increment = () => setCount(prev => prev + 1);
  const reset = () => setCount(0);

  return (
    <div className="counter">
      <h2>{count}</h2>
      <button onClick={increment}>+</button>
      <button onClick={reset}>reset</button>
    </div>
  );
};`,
  },
];

interface CodeInputProps {
  onGenerate: (code: string) => void;
  isGenerating: boolean;
}

export function CodeInput({ onGenerate, isGenerating }: CodeInputProps) {
  const [code, setCode] = useState('');
  const [charCount, setCharCount] = useState(0);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCode(e.target.value);
    setCharCount(e.target.value.length);
  };

  const handleSample = (sample: string) => {
    setCode(sample);
    setCharCount(sample.length);
  };

  const handleSubmit = () => {
    if (code.trim()) {
      onGenerate(code);
    }
  };

  return (
    <div className="code-input-container">
      <div className="input-header">
        <h2 className="input-title">
          <span className="kanji">詠</span> Enter Your Code
        </h2>
        <p className="input-subtitle">Paste any code to transform it into a haiku</p>
      </div>

      <div className="sample-buttons">
        {SAMPLE_CODES.map((s) => (
          <button
            key={s.label}
            className="sample-btn"
            onClick={() => handleSample(s.code)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="textarea-wrapper">
        <textarea
          className="code-textarea"
          value={code}
          onChange={handleChange}
          placeholder={`// Paste your code here...\nfunction hello() {\n  return "world";\n}`}
          spellCheck={false}
          aria-label="Code input"
        />
        <div className="char-count">{charCount} chars</div>
      </div>

      <button
        className={`generate-btn ${isGenerating ? 'generating' : ''}`}
        onClick={handleSubmit}
        disabled={!code.trim() || isGenerating}
        aria-label="Generate haiku"
      >
        {isGenerating ? (
          <>
            <span className="brush-icon spinning">筆</span>
            <span>Writing...</span>
          </>
        ) : (
          <>
            <span className="brush-icon">筆</span>
            <span>Generate Haiku</span>
          </>
        )}
      </button>
    </div>
  );
}
