import { tokenize, extractKeyTerms, getPoeticWord } from './tokenizer';
import { countPhraseSyllables, fitToSyllables } from './syllable';

export interface Haiku {
  lines: [string, string, string];
  syllables: [number, number, number];
  theme: string;
  language: string;
}

// Haiku line templates (5-7-5)
const LINE_TEMPLATES_5 = [
  (term: string) => `${term} calls`,
  (term: string) => `${term} begins`,
  (term: string) => `${term} returns`,
  (term: string) => `the ${term} fades`,
  (term: string) => `${term} breaks down`,
  (term: string) => `${term} is born`,
  (term: string) => `lost in ${term}`,
  (term: string) => `${term} must end`,
  (term: string) => `${term} echoes`,
  (term: string) => `beyond ${term}`,
];

const LINE_TEMPLATES_7 = [
  (term: string) => `${term} waits in silence`,
  (term: string) => `${term} flows through the branches`,
  (term: string) => `infinite ${term} loops`,
  (term: string) => `the logic of ${term} holds`,
  (term: string) => `${term} runs in the dark stack`,
  (term: string) => `${term} calls from the void`,
  (term: string) => `memory holds ${term} still`,
  (term: string) => `the thread of ${term} breaks`,
  (term: string) => `${term} compiles at dusk`,
  (term: string) => `each line of ${term} breathes`,
  (term: string) => `${term} resolves at last`,
  (term: string) => `the error in ${term} blooms`,
];

const FILLER_PHRASES_5 = [
  'code runs at midnight',
  'bugs hide in plain sight',
  'stack calls overflow',
  'null points to the void',
  'bits drift like autumn',
  'loops never return',
  'the cursor blinks soft',
  'data flows upstream',
  'cache holds its last breath',
  'flags rise then fall down',
];

const FILLER_PHRASES_7 = [
  'the compiler weeps alone',
  'semicolons mark the dawn',
  'recursion dreams of itself',
  'a bracket never closed',
  'the debugger finds the ghost',
  'merge conflicts bloom like flowers',
  'the heap forgets the stack',
  'an undefined drifts past',
  'the function has no name',
  'one more refactor remains',
];

function detectLanguage(code: string): string {
  if (/def |import |print\(|:\s*$/.test(code)) return 'Python';
  if (/package |func |:= |fmt\./.test(code)) return 'Go';
  if (/fn |let mut|use |impl/.test(code)) return 'Rust';
  if (/<\/?[a-z]+[\s>]/.test(code) && /jsx|tsx/.test(code)) return 'JSX';
  if (/interface |type |: string|: number/.test(code)) return 'TypeScript';
  if (/function|const |let |var |=>/.test(code)) return 'JavaScript';
  if (/{|}|;/.test(code)) return 'C-like';
  return 'Code';
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildLine(terms: string[], templates5: typeof LINE_TEMPLATES_5, templates7: typeof LINE_TEMPLATES_7, target: 5 | 7): string {
  const templates = target === 5 ? templates5 : templates7;
  const fillers = target === 5 ? FILLER_PHRASES_5 : FILLER_PHRASES_7;

  // Try each term with each template
  const attempts: string[] = [];
  for (const term of terms.slice(0, 8)) {
    for (const tmpl of templates) {
      const candidate = tmpl(term);
      const syl = countPhraseSyllables(candidate);
      if (syl === target) {
        attempts.push(candidate);
      } else if (Math.abs(syl - target) <= 1) {
        // Fit it
        const fitted = fitToSyllables(candidate, target);
        if (countPhraseSyllables(fitted) === target || Math.abs(countPhraseSyllables(fitted) - target) <= 1) {
          attempts.push(fitted);
        }
      }
    }
  }

  if (attempts.length > 0) {
    return pickRandom(attempts);
  }

  // Fallback: use a filler
  return pickRandom(fillers);
}

export function generateHaiku(code: string): Haiku {
  const tokens = tokenize(code);
  const terms = extractKeyTerms(tokens);
  const language = detectLanguage(code);

  // Get poetic versions of tokens
  const poeticTerms = terms.map(term => {
    const token = tokens.find(t => t.value === term || camelToWords(t.value) === term);
    if (token) return getPoeticWord(token);
    return term;
  });

  // Build 3 lines: 5-7-5
  const allTerms = [...new Set([...poeticTerms, ...terms])];

  const line1 = buildLine(allTerms, LINE_TEMPLATES_5, LINE_TEMPLATES_7, 5);
  const line2 = buildLine(
    allTerms.filter(t => !line1.includes(t)),
    LINE_TEMPLATES_5,
    LINE_TEMPLATES_7,
    7
  );
  const line3 = buildLine(
    allTerms.filter(t => !line1.includes(t) && !line2.includes(t)),
    LINE_TEMPLATES_5,
    LINE_TEMPLATES_7,
    5
  );

  // Capitalize first letter of each line
  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  const finalLines: [string, string, string] = [
    capitalize(line1),
    capitalize(line2),
    capitalize(line3),
  ];

  // Determine theme from dominant token types
  const keywordCount = tokens.filter(t => t.type === 'keyword').length;
  const identifierCount = tokens.filter(t => t.type === 'identifier').length;
  let theme = 'logic';
  if (keywordCount > identifierCount) theme = 'structure';
  else if (identifierCount > 5) theme = 'flow';

  return {
    lines: finalLines,
    syllables: [
      countPhraseSyllables(line1),
      countPhraseSyllables(line2),
      countPhraseSyllables(line3),
    ],
    theme,
    language,
  };
}

function camelToWords(str: string): string {
  return str
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .toLowerCase()
    .trim();
}

export interface SavedHaiku {
  id: string;
  haiku: Haiku;
  code: string;
  createdAt: number;
}

export function saveHaiku(haiku: Haiku, code: string): SavedHaiku {
  const saved: SavedHaiku = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2),
    haiku,
    code,
    createdAt: Date.now(),
  };
  const existing = loadHaikus();
  existing.unshift(saved);
  const trimmed = existing.slice(0, 50); // max 50
  localStorage.setItem('code-haiku-hall-of-fame', JSON.stringify(trimmed));
  return saved;
}

export function loadHaikus(): SavedHaiku[] {
  try {
    const raw = localStorage.getItem('code-haiku-hall-of-fame');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function deleteHaiku(id: string): void {
  const existing = loadHaikus().filter(h => h.id !== id);
  localStorage.setItem('code-haiku-hall-of-fame', JSON.stringify(existing));
}
