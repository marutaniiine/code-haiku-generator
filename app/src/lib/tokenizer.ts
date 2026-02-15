export interface CodeToken {
  type: 'keyword' | 'identifier' | 'operator' | 'string' | 'number' | 'comment' | 'punctuation';
  value: string;
}

const KEYWORDS = new Set([
  'function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while',
  'class', 'import', 'export', 'default', 'new', 'this', 'super', 'extends',
  'async', 'await', 'try', 'catch', 'throw', 'typeof', 'instanceof', 'null',
  'undefined', 'true', 'false', 'void', 'delete', 'in', 'of', 'from', 'type',
  'interface', 'enum', 'switch', 'case', 'break', 'continue', 'do', 'with',
  'static', 'public', 'private', 'protected', 'readonly', 'abstract',
  'def', 'print', 'lambda', 'pass', 'none', 'and', 'or', 'not', 'is',
  'int', 'string', 'bool', 'float', 'char', 'void', 'struct', 'map',
  'console', 'log', 'error', 'warn', 'promise', 'then', 'resolve', 'reject',
]);

const POETIC_SUBSTITUTIONS: Record<string, string> = {
  'function': 'the function',
  'const': 'constant',
  'let': 'let it',
  'var': 'variable',
  'return': 'returning',
  'async': 'asynchronous',
  'await': 'awaiting',
  'null': 'nothingness',
  'undefined': 'the void',
  'true': 'truth',
  'false': 'falsehood',
  'class': 'the class',
  'new': 'newborn',
  'this': 'the self',
  'import': 'importing',
  'export': 'exporting',
  'if': 'if only',
  'else': 'otherwise',
  'for': 'for each',
  'while': 'while it runs',
  'try': 'trying',
  'catch': 'catching',
  'throw': 'thrown',
  'delete': 'forgotten',
  'console': 'the console',
  'promise': 'promise',
  'resolve': 'resolved',
  'reject': 'rejected',
  'loop': 'the loop',
  'error': 'an error',
  'map': 'mapped across',
};

export function tokenize(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const lines = code.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Comments
    if (trimmed.startsWith('//') || trimmed.startsWith('#')) {
      tokens.push({ type: 'comment', value: trimmed.slice(2).trim() });
      continue;
    }

    // Extract identifiers, keywords, strings, numbers
    const wordRegex = /([a-zA-Z_$][a-zA-Z0-9_$]*)|("[^"]*")|('[^']*')|(`[^`]*`)|(\d+\.?\d*)/g;
    let match;
    while ((match = wordRegex.exec(trimmed)) !== null) {
      const val = match[0];
      if (val.startsWith('"') || val.startsWith("'") || val.startsWith('`')) {
        tokens.push({ type: 'string', value: val.slice(1, -1) });
      } else if (/^\d/.test(val)) {
        tokens.push({ type: 'number', value: val });
      } else if (KEYWORDS.has(val.toLowerCase())) {
        tokens.push({ type: 'keyword', value: val.toLowerCase() });
      } else if (val.length > 1) {
        tokens.push({ type: 'identifier', value: camelToWords(val) });
      }
    }
  }

  return tokens;
}

function camelToWords(str: string): string {
  return str
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .toLowerCase()
    .trim();
}

export function getPoeticWord(token: CodeToken): string {
  const key = token.value.toLowerCase().trim();
  if (token.type === 'keyword' && POETIC_SUBSTITUTIONS[key]) {
    return POETIC_SUBSTITUTIONS[key];
  }
  if (token.type === 'string') {
    return `"${token.value}"`;
  }
  if (token.type === 'number') {
    return `${token.value} times`;
  }
  return token.value;
}

export function extractKeyTerms(tokens: CodeToken[]): string[] {
  // Prioritize: identifiers > keywords > strings
  const identifiers = tokens.filter(t => t.type === 'identifier').map(t => t.value);
  const keywords = tokens.filter(t => t.type === 'keyword').map(t => t.value);
  const strings = tokens.filter(t => t.type === 'string').map(t => t.value).slice(0, 3);
  const comments = tokens.filter(t => t.type === 'comment').map(t => t.value);

  // Remove duplicates
  const seen = new Set<string>();
  const result: string[] = [];
  for (const term of [...comments, ...identifiers, ...keywords, ...strings]) {
    const clean = term.trim().toLowerCase();
    if (clean && !seen.has(clean) && clean.length > 1) {
      seen.add(clean);
      result.push(term.trim());
    }
  }
  return result;
}
