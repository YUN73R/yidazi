// Pure helpers for typing validation and scoring, kept free of React state so they can be unit tested.

export function isCaseSensitiveTarget(target: string): boolean {
  return target !== target.toLowerCase();
}

export function isPrefixCorrect(target: string, typed: string, caseSensitive: boolean): boolean {
  if (typed.length > target.length) return false;
  const expected = caseSensitive ? target : target.toLowerCase();
  const actual = caseSensitive ? typed : typed.toLowerCase();
  return expected.slice(0, actual.length) === actual;
}

/**
 * Interprets the value coming from the hidden input.
 *
 * The input is cleared after every completed word, so `incoming` normally contains only
 * the current word. Occasionally the DOM still reports the previous value; that stale
 * reading is dropped, but only when reading it as the current word would be wrong.
 *
 * The naive "always strip the previous word" approach swallowed the first keystroke of
 * words that begin with the previous word (e.g. typing "a" then "as"), so the full value
 * is always tried first.
 */
export function resolveIncomingValue(
  target: string,
  incoming: string,
  lastCompletedWord: string,
  caseSensitive: boolean
): string {
  if (!lastCompletedWord || !incoming.startsWith(lastCompletedWord)) return incoming;
  // A reading that is valid for the current word always wins, even when it happens to be
  // identical to the previous word (typing "a" then "as" produces exactly that).
  if (isPrefixCorrect(target, incoming, caseSensitive)) return incoming;
  return incoming.slice(lastCompletedWord.length);
}

export function computeAccuracy(totalStrokes: number, errors: number): number {
  if (totalStrokes <= 0) return 100;
  return Math.max(0, Math.round(100 - (errors / totalStrokes) * 100));
}

export function computeStars(accuracy: number): number {
  if (accuracy < 60) return 0;
  if (accuracy < 80) return 1;
  if (accuracy < 95) return 2;
  return 3;
}

export function computeCpm(totalStrokes: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  return Math.round(totalStrokes / (elapsedMs / 60000));
}

export function computeWpm(totalStrokes: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  return Math.round(totalStrokes / 5 / (elapsedMs / 60000));
}

export function shouldSpawnParticle(combo: number, wordCompleted: boolean): boolean {
  return wordCompleted || (combo > 0 && combo % 3 === 0);
}