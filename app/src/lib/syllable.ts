/**
 * English syllable counting using heuristics
 */
export function countSyllables(word: string): number {
  if (!word || word.length === 0) return 0;

  const w = word.toLowerCase().trim().replace(/[^a-z]/g, '');
  if (w.length === 0) return 1;
  if (w.length <= 2) return 1;

  // Special cases
  const specials: Record<string, number> = {
    'the': 1, 'function': 3, 'async': 2, 'await': 2, 'promise': 2,
    'variable': 4, 'constant': 3, 'undefined': 4, 'nothingness': 3,
    'asynchronous': 5, 'returning': 3, 'importing': 3, 'exporting': 3,
    'otherwise': 3, 'forgotten': 3, 'newborn': 2, 'truthful': 2,
    'falsehood': 2, 'awaiting': 3, 'resolved': 2, 'rejected': 3,
    'console': 2, 'error': 2, 'times': 1,
  };
  if (specials[w]) return specials[w];

  let count = 0;
  let prevVowel = false;

  const vowels = 'aeiouy';

  for (let i = 0; i < w.length; i++) {
    const isVowel = vowels.includes(w[i]);
    if (isVowel && !prevVowel) {
      count++;
    }
    prevVowel = isVowel;
  }

  // Subtract silent e at end
  if (w.endsWith('e') && w.length > 2 && !vowels.includes(w[w.length - 2])) {
    count = Math.max(count - 1, 1);
  }

  // le at end often counts
  if (w.endsWith('le') && w.length > 2 && !vowels.includes(w[w.length - 3])) {
    count++;
  }

  // ed at end
  if (w.endsWith('ed') && w.length > 3) {
    count = Math.max(count - 1, 1);
  }

  return Math.max(count, 1);
}

export function countPhraseSyllables(phrase: string): number {
  const words = phrase.split(/\s+/).filter(Boolean);
  return words.reduce((sum, w) => sum + countSyllables(w), 0);
}

/**
 * Find words/phrases that fit target syllable count (±tolerance)
 */
export function findFittingPhrases(
  candidates: string[],
  target: number,
  tolerance = 1
): string[] {
  return candidates.filter(phrase => {
    const count = countPhraseSyllables(phrase);
    return Math.abs(count - target) <= tolerance;
  });
}

/**
 * Trim or pad a phrase to approximately fit syllable target
 */
export function fitToSyllables(phrase: string, target: number): string {
  const words = phrase.split(/\s+/).filter(Boolean);
  let current: string[] = [];
  let syllableCount = 0;

  for (const word of words) {
    const s = countSyllables(word);
    if (syllableCount + s <= target) {
      current.push(word);
      syllableCount += s;
    } else {
      break;
    }
  }

  if (current.length === 0 && words.length > 0) {
    current = [words[0]];
  }

  return current.join(' ');
}
