import { pinyin } from 'pinyin-pro';

export interface PracticeToken {
  text?: string;
  pinyin?: string;
  type?: 'newline';
}

const HANZI_RE = /[\u4e00-\u9fa5]/;

// Characters that can actually be produced on a US keyboard. Latin words keep their
// trailing punctuation so "Hello," stays a single typable token.
const WORD_CHARS = new Set(
  'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?;:-_()/@#$%&*+=<>[]{}~^|`'.split('')
);

/**
 * Resolves pinyin for a contiguous run of Hanzi.
 *
 * The whole run is passed to pinyin-pro so that polyphones are decided by context
 * (朝 is "zhao" in 朝辞 but "chao" elsewhere, 还 is "huan" in 一日还 but "hai" in 还有).
 * For a pure Hanzi run the array output has exactly one syllable per character, so the
 * mapping is still index-exact — the old global-index bug only appeared because the run
 * used to contain punctuation and latin words too.
 */
function pinyinForRun(run: string): string[] {
  const chars = Array.from(run);
  if (chars.length === 1) {
    return [pinyin(run, { toneType: 'none', v: true })];
  }

  const arr = pinyin(run, { type: 'array', toneType: 'none', v: true });
  if (Array.isArray(arr) && arr.length === chars.length) {
    return arr as string[];
  }

  // Defensive fallback: never let a dictionary quirk desync pinyin from the characters.
  return chars.map(ch => pinyin(ch, { toneType: 'none', v: true }));
}

/**
 * Splits arbitrary practice text into tokens that the typing game can consume.
 */
export function tokenizeForPractice(rawText: string): PracticeToken[] {
  const tokens: PracticeToken[] = [];
  let latin = '';
  let hanzi = '';

  const flushLatin = () => {
    if (latin) {
      tokens.push({ text: latin });
      latin = '';
    }
  };

  const flushHanzi = () => {
    if (!hanzi) return;
    const run = hanzi;
    hanzi = '';
    const syllables = pinyinForRun(run);
    Array.from(run).forEach((ch, i) => {
      tokens.push({
        text: ch,
        pinyin: syllables[i] ?? pinyin(ch, { toneType: 'none', v: true }),
      });
    });
  };

  for (const ch of rawText) {
    if (ch === '\r') continue;
    if (ch === '\n') {
      flushHanzi();
      flushLatin();
      tokens.push({ type: 'newline' });
      continue;
    }
    if (ch === ' ' || ch === '\t' || ch === '\u3000') {
      flushHanzi();
      flushLatin();
      continue;
    }

    if (HANZI_RE.test(ch)) {
      flushLatin();
      hanzi += ch;
      continue;
    }

    if (WORD_CHARS.has(ch)) {
      flushHanzi();
      latin += ch;
      continue;
    }

    // Full-width punctuation cannot be produced from a standard keyboard, so it is
    // dropped instead of blocking progress forever.
    flushHanzi();
    flushLatin();
  }

  flushHanzi();
  flushLatin();

  return tokens;
}