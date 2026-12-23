import { FingerId, KeyMap } from '../types';

export const FINGER_COLORS: Record<FingerId, string> = {
  L1: '#f87171', // red-400 (pinky)
  L2: '#fbbf24', // amber-400 (ring)
  L3: '#a3e635', // lime-400 (middle)
  L4: '#38bdf8', // sky-400 (index)
  L5: '#cbd5e1', // slate-300 (thumb)
  R5: '#cbd5e1', // slate-300 (thumb)
  R4: '#60a5fa', // blue-400 (index)
  R3: '#818cf8', // indigo-400 (middle)
  R2: '#c084fc', // purple-400 (ring)
  R1: '#f472b6', // pink-400 (pinky)
};

// Every row adds up to 15 key units, the width of a real ANSI main block.
// The renderer lays the rows out on a 60-column grid (4 columns per unit), so
// all rows share the same tracks and the keys line up vertically.
export const KEYBOARD_ROWS: KeyMap[][] = [
  // Numbers row
  [
    { key: '`', finger: 'L1' },
    { key: '1', finger: 'L1' },
    { key: '2', finger: 'L2' },
    { key: '3', finger: 'L3' },
    { key: '4', finger: 'L4' },
    { key: '5', finger: 'L4' },
    { key: '6', finger: 'R4' },
    { key: '7', finger: 'R4' },
    { key: '8', finger: 'R3' },
    { key: '9', finger: 'R2' },
    { key: '0', finger: 'R1' },
    { key: '-', finger: 'R1' },
    { key: '=', finger: 'R1' },
    { key: 'Backspace', units: 2, finger: 'R1' },
  ],
  // Top row
  [
    { key: 'Tab', units: 1.5, finger: 'L1' },
    { key: 'Q', finger: 'L1' },
    { key: 'W', finger: 'L2' },
    { key: 'E', finger: 'L3' },
    { key: 'R', finger: 'L4' },
    { key: 'T', finger: 'L4' },
    { key: 'Y', finger: 'R4' },
    { key: 'U', finger: 'R4' },
    { key: 'I', finger: 'R3' },
    { key: 'O', finger: 'R2' },
    { key: 'P', finger: 'R1' },
    { key: '[', finger: 'R1' },
    { key: ']', finger: 'R1' },
    { key: '\\', units: 1.5, finger: 'R1' },
  ],
  // Home row
  [
    { key: 'Caps', display: 'Caps', units: 1.75, finger: 'L1' },
    { key: 'A', finger: 'L1' },
    { key: 'S', finger: 'L2' },
    { key: 'D', finger: 'L3' },
    { key: 'F', finger: 'L4' },
    { key: 'G', finger: 'L4' },
    { key: 'H', finger: 'R4' },
    { key: 'J', finger: 'R4' },
    { key: 'K', finger: 'R3' },
    { key: 'L', finger: 'R2' },
    { key: ';', finger: 'R1' },
    { key: "'", finger: 'R1' },
    { key: 'Enter', units: 2.25, finger: 'R1' },
  ],
  // Bottom row
  [
    { key: 'ShiftLeft', display: 'Shift', units: 2.25, finger: 'L1' },
    { key: 'Z', finger: 'L1' },
    { key: 'X', finger: 'L2' },
    { key: 'C', finger: 'L3' },
    { key: 'V', finger: 'L4' },
    { key: 'B', finger: 'L4' },
    { key: 'N', finger: 'R4' },
    { key: 'M', finger: 'R4' },
    { key: ',', finger: 'R3' },
    { key: '.', finger: 'R2' },
    { key: '/', finger: 'R1' },
    { key: 'ShiftRight', display: 'Shift', units: 2.75, finger: 'R1' },
  ],
  // Modifier / space row
  [
    { key: 'Ctrl', display: 'Ctrl', units: 1.5, finger: 'L1' },
    { key: 'Win', display: 'Win', units: 1, finger: 'L1' },
    { key: 'Alt', display: 'Alt', units: 1.5, finger: 'L1' },
    { key: ' ', display: 'Space', units: 7, finger: 'L5' },
    { key: 'Alt', display: 'Alt', units: 1.5, finger: 'R1' },
    { key: 'Win', display: 'Win', units: 1, finger: 'R1' },
    { key: 'Ctrl', display: 'Ctrl', units: 1.5, finger: 'R1' },
  ],
];

// Characters that live on the "shifted" layer of a base key
export const SHIFT_CHARS: Record<string, string> = {
  '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0',
  '_': '-', '+': '=', '~': '`', '{': '[', '}': ']', '|': '\\', ':': ';', '"': '\'', '<': ',', '>': '.', '?': '/'
};

// The reverse lookup: base key -> the symbol printed above it on the keycap.
export const SHIFTED_BY_BASE: Record<string, string> = {};
Object.entries(SHIFT_CHARS).forEach(([symbol, base]) => {
  SHIFTED_BY_BASE[base] = symbol;
});

export function needsShift(targetKey: string): boolean {
  if (!targetKey || targetKey.length !== 1) return false;
  if (targetKey !== targetKey.toLowerCase()) return true;
  return Object.prototype.hasOwnProperty.call(SHIFT_CHARS, targetKey);
}

export function getFingerForKey(targetKey: string): FingerId | null {
  if (!targetKey) return null;
  if (targetKey === ' ') return 'L5'; // Use L5 for space (thumb)
  if (targetKey === 'Shift' || targetKey === 'ShiftLeft') return 'L1' as FingerId;
  if (targetKey === 'ShiftRight') return 'R1' as FingerId;

  const upperKey = targetKey.toUpperCase();

  for (const row of KEYBOARD_ROWS) {
    for (const keyDef of row) {
      if (keyDef.key.toUpperCase() === upperKey) {
        return keyDef.finger;
      }
    }
  }

  if (SHIFT_CHARS[targetKey]) {
    return getFingerForKey(SHIFT_CHARS[targetKey]);
  }

  return null;
}