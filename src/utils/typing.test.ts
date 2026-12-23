import { describe, expect, it } from 'vitest';
import {
  computeAccuracy,
  computeCpm,
  computeStars,
  computeWpm,
  isCaseSensitiveTarget,
  isPrefixCorrect,
  resolveIncomingValue,
  shouldSpawnParticle
} from './typing';
import { tokenizeForPractice } from './tokenize';
import { getFingerForKey, needsShift } from '../data/keyboard';

describe('isCaseSensitiveTarget', () => {
  it('stays forgiving for all-lowercase content', () => {
    expect(isCaseSensitiveTarget('apple')).toBe(false);
    expect(isCaseSensitiveTarget('cat.')).toBe(false);
  });

  it('requires exact casing as soon as a capital appears', () => {
    expect(isCaseSensitiveTarget('Apple')).toBe(true);
  });
});

describe('isPrefixCorrect', () => {
  it('accepts the empty prefix', () => {
    expect(isPrefixCorrect('apple', '', false)).toBe(true);
  });

  it('accepts a correct partial prefix', () => {
    expect(isPrefixCorrect('apple', 'app', false)).toBe(true);
  });

  it('rejects a wrong character', () => {
    expect(isPrefixCorrect('apple', 'apx', false)).toBe(false);
  });

  it('rejects input longer than the target', () => {
    expect(isPrefixCorrect('cat', 'cats', false)).toBe(false);
  });

  it('ignores casing when the target is all lowercase', () => {
    expect(isPrefixCorrect('apple', 'APP', false)).toBe(true);
  });

  it('enforces casing for mixed-case targets', () => {
    expect(isPrefixCorrect('Apple', 'app', true)).toBe(false);
    expect(isPrefixCorrect('Apple', 'App', true)).toBe(true);
  });
});

describe('resolveIncomingValue', () => {
  it('passes the value through when there is no previous word', () => {
    expect(resolveIncomingValue('as', 'a', '', false)).toBe('a');
  });

  it('keeps the first keystroke of a word that starts with the previous word', () => {
    // Regression: typing "a" then "as" used to swallow the leading "a" and report an error.
    expect(resolveIncomingValue('as', 'a', 'a', false)).toBe('a');
    expect(resolveIncomingValue('as', 'as', 'a', false)).toBe('as');
  });

  it('drops a stale DOM value that still carries the previous word', () => {
    expect(resolveIncomingValue('dog', 'cat', 'cat', false)).toBe('');
  });

  it('strips the previous word when the full value is not a valid prefix', () => {
    expect(resolveIncomingValue('dog', 'catd', 'cat', false)).toBe('d');
  });
});

describe('scoring helpers', () => {
  it('computes accuracy with a perfect fallback', () => {
    expect(computeAccuracy(0, 0)).toBe(100);
    expect(computeAccuracy(10, 2)).toBe(80);
  });

  it('maps accuracy to a star rating', () => {
    expect(computeStars(100)).toBe(3);
    expect(computeStars(95)).toBe(3);
    expect(computeStars(85)).toBe(2);
    expect(computeStars(70)).toBe(1);
    expect(computeStars(50)).toBe(0);
  });

  it('computes cpm and wpm', () => {
    expect(computeCpm(50, 60000)).toBe(50);
    expect(computeWpm(50, 60000)).toBe(10);
    expect(computeCpm(50, 0)).toBe(0);
    expect(computeWpm(50, 0)).toBe(0);
  });

  it('throttles celebration particles', () => {
    expect(shouldSpawnParticle(0, false)).toBe(false);
    expect(shouldSpawnParticle(2, false)).toBe(false);
    expect(shouldSpawnParticle(3, false)).toBe(true);
    expect(shouldSpawnParticle(0, true)).toBe(true);
  });
});

describe('keyboard mapping', () => {
  it('detects characters that need the Shift key', () => {
    expect(needsShift('A')).toBe(true);
    expect(needsShift('!')).toBe(true);
    expect(needsShift('a')).toBe(false);
    expect(needsShift('1')).toBe(false);
    expect(needsShift('')).toBe(false);
  });

  it('maps each Shift key to the matching pinky', () => {
    expect(getFingerForKey('ShiftLeft')).toBe('L1');
    expect(getFingerForKey('ShiftRight')).toBe('R1');
    expect(getFingerForKey('Shift')).toBe('L1');
  });

  it('maps shifted symbols back to their base key finger', () => {
    expect(getFingerForKey('!')).toBe(getFingerForKey('1'));
    expect(getFingerForKey('?')).toBe(getFingerForKey('/'));
  });
});

describe('tokenizeForPractice', () => {
  it('keeps pinyin aligned with every character', () => {
    const tokens = tokenizeForPractice('床前明月光');
    expect(tokens).toHaveLength(5);
    expect(tokens[0]).toEqual({ text: '床', pinyin: 'chuang' });
    expect(tokens[4]).toEqual({ text: '光', pinyin: 'guang' });
  });

  it('drops full-width punctuation but keeps line breaks', () => {
    const tokens = tokenizeForPractice('春眠，不觉晓\n夜来');
    expect(tokens.some(token => token.type === 'newline')).toBe(true);
    expect(tokens.filter(token => token.text).map(token => token.text).join('')).toBe('春眠不觉晓夜来');
  });

  it('keeps latin words together with their typable punctuation', () => {
    const tokens = tokenizeForPractice('Hello, world!');
    expect(tokens.map(token => token.text)).toEqual(['Hello,', 'world!']);
  });

  it('handles mixed chinese and latin text', () => {
    const tokens = tokenizeForPractice('我爱 React');
    expect(tokens.map(token => token.text)).toEqual(['我', '爱', 'React']);
  });

  it('uses context to pick the right polyphone', () => {
    const bank = tokenizeForPractice('银行');
    const walk = tokenizeForPractice('行走');
    expect(bank.map(token => token.pinyin)).toEqual(['yin', 'hang']);
    expect(walk.map(token => token.pinyin)).toEqual(['xing', 'zou']);
  });

  it('produces exactly one typable syllable per character on every line', () => {
    const tokens = tokenizeForPractice('白日依山尽\n黄河入海流');
    const hanzi = tokens.filter(token => token.text);
    expect(hanzi).toHaveLength(10);
    hanzi.forEach(token => {
      expect(token.pinyin).toBeTruthy();
      expect(token.pinyin).toMatch(/^[a-z]+$/);
    });
  });
});
/**
 * End-to-end style simulation of the typing loop (no React involved): feed one keystroke
 * at a time into the same helpers the component uses and make sure a real poem can be
 * completed with zero errors.
 */
describe('typing a a full poem', () => {
  function typeThrough(rawText: string) {
    const tokens = tokenizeForPractice(rawText);
    let typedValue = '';
    let lastWord = '';
    let errors = 0;
    let completed = 0;

    for (const token of tokens) {
      if (token.type === 'newline' || !token.text) continue;
      const word = token.pinyin ?? token.text;

      typedValue = '';
      for (const ch of word) {
        typedValue += ch;
        const caseSensitive = isCaseSensitiveTarget(word);
        const resolved = resolveIncomingValue(word, typedValue, lastWord, caseSensitive);
        if (!isPrefixCorrect(word, resolved, caseSensitive)) {
          errors += 1;
          typedValue = resolved.slice(0, -1);
        }
      }

      if (typedValue !== word) errors += 1;
      lastWord = word;
      completed += 1;
      typedValue = '';
    }

    return { errors, completed };
  }

  it('completes a poem without a single error', () => {
    const result = typeThrough('白日依山尽\n黄河入海流');
    expect(result.completed).toBe(10);
    expect(result.errors).toBe(0);
  });

  it('survives consecutive words that share a prefix', () => {
    const result = typeThrough('处处闻啼鸟');
    expect(result.completed).toBe(5);
    expect(result.errors).toBe(0);
  });

  it('survives a word that extends the previous word', () => {
    const result = typeThrough('啊 阿姨');
    expect(result.completed).toBe(3);
    expect(result.errors).toBe(0);
  });
});