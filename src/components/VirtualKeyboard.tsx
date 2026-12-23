import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowBigUp,
  ArrowRightToLine,
  CornerDownLeft,
  Delete,
  type LucideIcon,
} from 'lucide-react';
import { KEYBOARD_ROWS, FINGER_COLORS, needsShift, SHIFT_CHARS, SHIFTED_BY_BASE } from '../data/keyboard';

interface VirtualKeyboardProps {
  targetKey: string;
  pressedKey: string | null;
  isError: boolean;
  showLegends?: boolean;
}

const KEY_ICONS: Record<string, LucideIcon> = {
  Backspace: Delete,
  Enter: CornerDownLeft,
  Tab: ArrowRightToLine,
  ShiftLeft: ArrowBigUp,
  ShiftRight: ArrowBigUp,
};

// 4 grid columns per key unit, 15 units per row: every row shares the same
// tracks, so the keys line up vertically instead of drifting row by row.
const COLUMNS = 60;
const COLUMNS_PER_UNIT = 4;

export default function VirtualKeyboard({ targetKey, pressedKey, isError, showLegends }: VirtualKeyboardProps) {
  const [activeKey, setActiveKey] = useState<string | null>(null);

  useEffect(() => {
    // Show visual feedback for physical key presses
    if (pressedKey) {
      setActiveKey(pressedKey.toUpperCase());
      const timer = setTimeout(() => {
        setActiveKey(null);
      }, 150);
      return () => clearTimeout(timer);
    }
    setActiveKey(null);
    return;
  }, [pressedKey]);

  const wantsShift = needsShift(targetKey);
  // A shifted symbol such as "!" is produced with Shift plus the "1" key, so the base key
  // has to light up as well.
  const baseTarget = targetKey ? (SHIFT_CHARS[targetKey] ?? targetKey) : '';

  return (
    <div className="w-full max-w-4xl mx-auto bg-slate-100 p-4 rounded-3xl shadow-inner border-4 border-slate-200">
      <div className="flex flex-col">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div
            key={`row-${rowIndex}`}
            className="grid"
            style={{ gridTemplateColumns: `repeat(${COLUMNS}, minmax(0, 1fr))` }}
          >
            {row.map((keyDef) => {
              const isTarget = baseTarget ? baseTarget.toLowerCase() === keyDef.key.toLowerCase() : false;

              // Uppercase letters and shifted symbols need a Shift key highlighted too
              const isSpecialTarget = wantsShift && (keyDef.key === 'ShiftLeft' || keyDef.key === 'ShiftRight');

              const isActive = activeKey === keyDef.key.toUpperCase() ||
                               (activeKey === 'SHIFT' && (keyDef.key === 'ShiftLeft' || keyDef.key === 'ShiftRight')) ||
                               (activeKey === ' ' && keyDef.key === ' ');

              // Base color by finger
              const baseColor = FINGER_COLORS[keyDef.finger] || '#fff';

              // Second legend printed on the keycap, e.g. "!" above "1"
              const legend = SHIFTED_BY_BASE[keyDef.key];
              const Icon = KEY_ICONS[keyDef.key];
              const label = keyDef.display || keyDef.key;

              return (
                <motion.div
                  key={keyDef.key}
                  animate={
                    isActive && isError
                      ? { x: [-4, 4, -4, 4, 0], y: 6, scale: 0.9, backgroundColor: '#ef4444', color: '#ffffff', boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.5)' }
                      : isActive
                      ? { y: 6, scale: 0.9, backgroundColor: '#22c55e', color: '#ffffff', boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.5)' }
                      : { y: 0, x: 0, scale: 1, backgroundColor: baseColor, boxShadow: '0px 2px 5px rgba(0,0,0,0.1)' }
                  }
                  transition={{ duration: 0 }}
                  className={`
                    relative flex items-center justify-center
                    h-16 m-[2px]
                    rounded-xl border-b-[6px] border-black/20
                    shadow-sm font-black font-mono text-slate-800
                    select-none
                    ${(isTarget || isSpecialTarget) ? 'z-20' : ''}
                    ${(!isActive && (isTarget || isSpecialTarget)) ? 'animate-key-target' : ''}
                  `}
                  style={{
                    gridColumn: `span ${(keyDef.units ?? 1) * COLUMNS_PER_UNIT}`,
                    '--target-base-color': baseColor,
                  } as React.CSSProperties}
                >
                  {showLegends && legend ? (
                    <span className="absolute inset-0 flex flex-col items-start justify-between px-1.5 py-1">
                      <span className="text-[10px] leading-none opacity-70">{legend}</span>
                      <span className="text-[13px] leading-none">{label}</span>
                    </span>
                  ) : showLegends && Icon ? (
                    <span className="flex flex-col items-center justify-center gap-0.5">
                      <Icon size={16} strokeWidth={3} />
                      <span className="text-[9px] leading-none">{label}</span>
                    </span>
                  ) : (
                    <span
                      className={`text-lg transition-transform ${isTarget || isSpecialTarget ? 'scale-125 font-black' : 'opacity-80'}`}
                      style={{ color: isTarget || isSpecialTarget ? baseColor : undefined }}
                    >
                      {label}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}