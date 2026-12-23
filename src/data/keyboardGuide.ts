import {
  ArrowLeftRight,
  Calculator,
  Command,
  Hash,
  Type,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { SHIFTED_BY_BASE } from './keyboard';

export interface Bi {
  en: string;
  zh: string;
}

export interface GuideKey {
  label: string;
  desc: Bi;
}

export interface ZoneTone {
  text: string;
  bg: string;
  border: string;
  shadow: string;
}

export type ZoneId = 'function' | 'letters' | 'numbers' | 'control' | 'edit' | 'numpad';

export interface Zone {
  id: ZoneId;
  name: Bi;
  role: Bi;
  icon: LucideIcon;
  tone: ZoneTone;
  keys: GuideKey[];
}

export interface Combo {
  keys: string[];
  name: Bi;
  desc: Bi;
  match?: string;
}

export interface Cell {
  label: string;
  zone: ZoneId;
  col: number;
  span: number;
  row: number;
  rowSpan?: number;
  alt?: string;
}

const TONES: Record<string, ZoneTone> = {
  amber: { text: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-200', shadow: 'shadow-[0_6px_0_0_#fde68a]' },
  sky: { text: 'text-sky-500', bg: 'bg-sky-50', border: 'border-sky-200', shadow: 'shadow-[0_6px_0_0_#bae6fd]' },
  emerald: { text: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-200', shadow: 'shadow-[0_6px_0_0_#a7f3d0]' },
  rose: { text: 'text-rose-500', bg: 'bg-rose-50', border: 'border-rose-200', shadow: 'shadow-[0_6px_0_0_#fecdd3]' },
  indigo: { text: 'text-indigo-500', bg: 'bg-indigo-50', border: 'border-indigo-200', shadow: 'shadow-[0_6px_0_0_#c7d2fe]' },
  violet: { text: 'text-violet-500', bg: 'bg-violet-50', border: 'border-violet-200', shadow: 'shadow-[0_6px_0_0_#ddd6fe]' },
};

export const ZONE_COLORS: Record<ZoneId, string> = {
  function: '#f59e0b',
  letters: '#0ea5e9',
  numbers: '#10b981',
  control: '#f43f5e',
  edit: '#6366f1',
  numpad: '#8b5cf6',
};

// SHIFTED_BY_BASE (shared with the practice keyboard) gives every base key the
// symbol printed above it, so the keycap can show both legends.

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

const LETTER_KEYS: GuideKey[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter) => ({
  label: letter,
  desc: {
    zh: `输入小写字母 ${letter.toLowerCase()}；按住 Shift 再按它，就是大写 ${letter}。`,
    en: `Types lowercase ${letter.toLowerCase()}; hold Shift for capital ${letter}.`,
  },
}));

const DIGIT_KEYS: GuideKey[] = DIGITS.map((digit) => ({
  label: digit,
  desc: {
    zh: `输入数字 ${digit}；按住 Shift 再按它，打出符号 ${SHIFTED_BY_BASE[digit]}。`,
    en: `Types ${digit}; with Shift it gives ${SHIFTED_BY_BASE[digit]}.`,
  },
}));

const PUNCTUATION_KEYS: GuideKey[] = [
  { label: '`', desc: { zh: '反引号，在数字 1 的左边；按住 Shift 打出波浪号 ~。', en: 'Backtick left of 1; with Shift it gives ~.' } },
  { label: '-', desc: { zh: '减号，也用来连接两个词；按住 Shift 打出下划线 _。', en: 'Minus / hyphen; with Shift it gives _.' } },
  { label: '=', desc: { zh: '等号；按住 Shift 打出加号 +。', en: 'Equals sign; with Shift it gives +.' } },
  { label: '[', desc: { zh: '左方括号；按住 Shift 打出左花括号 {。', en: 'Left bracket; with Shift it gives {.' } },
  { label: ']', desc: { zh: '右方括号；按住 Shift 打出右花括号 }。', en: 'Right bracket; with Shift it gives }.' } },
  { label: '\\', desc: { zh: '反斜杠，常见于网址和文件路径；按住 Shift 打出竖线 |。', en: 'Backslash; with Shift it gives |.' } },
  { label: ';', desc: { zh: '分号，用来分隔句子；按住 Shift 打出冒号 :。', en: 'Semicolon; with Shift it gives :.' } },
  { label: "'", desc: { zh: '单引号，也可当英文撇号用；按住 Shift 打出双引号 "。', en: 'Apostrophe; with Shift it gives a double quote.' } },
  { label: ',', desc: { zh: '逗号，表示停顿；按住 Shift 打出左尖括号 <。', en: 'Comma; with Shift it gives <.' } },
  { label: '.', desc: { zh: '句点，英文句号或小数点；按住 Shift 打出右尖括号 >。', en: 'Period; with Shift it gives >.' } },
  { label: '/', desc: { zh: '斜杠，写网址时常用；按住 Shift 打出问号 ?。', en: 'Slash; with Shift it gives ?.' } },
];

export const ZONES: Zone[] = [
  {
    id: 'function',
    name: { en: 'Function Keys', zh: '功能区' },
    role: {
      en: 'The top row of special keys: help, refresh, full screen and other shortcuts.',
      zh: '最上面一排特殊键，用来帮助、刷新、全屏等快捷操作。',
    },
    icon: Zap,
    tone: TONES.amber,
    keys: [
      { label: 'Esc', desc: { zh: '退出或取消：关掉弹窗、退出全屏、放弃当前操作。', en: 'Exit or cancel: close a pop-up, leave full screen, abandon an action.' } },
      { label: 'F1', desc: { zh: '打开帮助说明。', en: 'Opens help.' } },
      { label: 'F2', desc: { zh: '重命名选中的文件。', en: 'Renames the selected file.' } },
      { label: 'F3', desc: { zh: '打开搜索。', en: 'Opens search.' } },
      { label: 'F4', desc: { zh: '和 Alt 一起用：Alt + F4 关闭当前窗口。', en: 'With Alt: Alt + F4 closes the current window.' } },
      { label: 'F5', desc: { zh: '刷新页面，网页卡住时按它。', en: 'Refreshes the page.' } },
      { label: 'F6', desc: { zh: '让光标跳到浏览器的地址栏。', en: 'Moves the cursor to the browser address bar.' } },
      { label: 'F7', desc: { zh: '一般由软件自己定义功能。', en: 'Usually defined by the software you use.' } },
      { label: 'F8', desc: { zh: '开机时用来调出启动菜单（部分电脑）。', en: 'Opens the boot menu on some computers.' } },
      { label: 'F9', desc: { zh: '一般由软件自己定义功能。', en: 'Usually defined by the software you use.' } },
      { label: 'F10', desc: { zh: '打开软件的菜单栏（部分软件）。', en: 'Opens the menu bar in some programs.' } },
      { label: 'F11', desc: { zh: '进入全屏，或者退出全屏。', en: 'Enters or leaves full screen.' } },
      { label: 'F12', desc: { zh: '打开浏览器的开发者工具（看网页细节用）。', en: 'Opens the browser developer tools.' } },
    ],
  },
  {
    id: 'letters',
    name: { en: 'Letter Keys', zh: '字母区' },
    role: {
      en: 'The 26 English letters. This is where most typing happens.',
      zh: '26 个英文字母，打字时最常用、最核心的区域。',
    },
    icon: Type,
    tone: TONES.sky,
    keys: LETTER_KEYS,
  },
  {
    id: 'numbers',
    name: { en: 'Numbers & Symbols', zh: '数字与符号区' },
    role: {
      en: 'Digits 0-9 plus the everyday punctuation marks. Hold Shift for the symbol above each key.',
      zh: '数字 0-9 和最常用的标点符号。按住 Shift，就能打出键上的另一个符号。',
    },
    icon: Hash,
    tone: TONES.emerald,
    keys: [...DIGIT_KEYS, ...PUNCTUATION_KEYS],
  },
  {
    id: 'control',
    name: { en: 'Control Keys', zh: '控制键区' },
    role: {
      en: 'These decide where the cursor goes, whether letters are capital, and when a line ends.',
      zh: '决定光标去哪、字母是大写还是小写、什么时候换行。',
    },
    icon: Command,
    tone: TONES.rose,
    keys: [
      { label: 'Tab', desc: { zh: '让光标跳到下一个格子（表格、输入框里常用），也用来缩进。', en: 'Jumps to the next field or box; also indents text.' } },
      { label: 'Caps', desc: { zh: '大小写锁定：按一下，字母全部变大写；再按一下恢复小写。', en: 'Caps Lock: press once for all capitals, press again to go back.' } },
      { label: 'Shift', desc: { zh: '按住不放再按字母，打出大写；按住再按数字键，打出上档符号（如 ! @ #）。', en: 'Hold it and press a letter for a capital, or press a number key for its symbol.' } },
      { label: 'Ctrl', desc: { zh: '控制键，要和别的键一起按，比如 Ctrl + C 复制。', en: 'A control key used together with others, e.g. Ctrl + C to copy.' } },
      { label: 'Alt', desc: { zh: '换挡键，和别的键一起用，比如 Alt + Tab 切换窗口。', en: 'Used with other keys, e.g. Alt + Tab to switch windows.' } },
      { label: 'Win', desc: { zh: 'Windows 徽标键：打开开始菜单和搜索。', en: 'The Windows key: opens the Start menu and search.' } },
      { label: 'Space', desc: { zh: '输入一个空格，用来把两个词分开。', en: 'Types one space between words.' } },
      { label: 'Enter', desc: { zh: '回车：确认、提交、换行。', en: 'Enter: confirm, submit, or start a new line.' } },
      { label: 'Backspace', desc: { zh: '退格：删掉光标左边的一个字符，打错了就按它。', en: 'Backspace: deletes the character left of the cursor.' } },
    ],
  },
  {
    id: 'edit',
    name: { en: 'Editing & Arrows', zh: '编辑与方向键区' },
    role: {
      en: 'Move the cursor quickly, flip pages and delete text without touching the mouse.',
      zh: '不用鼠标也能快速移动光标、翻页、删除文字。',
    },
    icon: ArrowLeftRight,
    tone: TONES.indigo,
    keys: [
      { label: 'PrtSc', desc: { zh: '截屏键：按下会把整个屏幕的画面复制下来，可以粘贴到别处保存。', en: 'Print Screen: copies the whole screen so you can paste and save it.' } },
      { label: 'ScrLk', desc: { zh: '滚动锁定：灯亮时方向键不再滚动页面，现在很少用到。', en: 'Scroll Lock: when lit the arrow keys stop scrolling the page; rarely used today.' } },
      { label: 'Pause', desc: { zh: '暂停键：Ctrl + Pause 可以强行停止正在运行的程序。', en: 'Pause: Ctrl + Pause force-stops a running program.' } },
      { label: 'Insert', desc: { zh: '切换插入 / 改写模式，现在很少用到。', en: 'Switches between insert and overwrite modes; rarely used today.' } },
      { label: 'Delete', desc: { zh: '删除光标右边的一个字符。', en: 'Deletes the character right of the cursor.' } },
      { label: 'Home', desc: { zh: '光标跳到这一行的最前面。', en: 'Jumps to the start of the line.' } },
      { label: 'End', desc: { zh: '光标跳到这一行的最后面。', en: 'Jumps to the end of the line.' } },
      { label: 'PgUp', desc: { zh: '向上翻一页。', en: 'Scrolls up one page.' } },
      { label: 'PgDn', desc: { zh: '向下翻一页。', en: 'Scrolls down one page.' } },
      { label: '↑', desc: { zh: '光标向上移动一行。', en: 'Moves the cursor up one line.' } },
      { label: '↓', desc: { zh: '光标向下移动一行。', en: 'Moves the cursor down one line.' } },
      { label: '←', desc: { zh: '光标向左移动一个字符。', en: 'Moves the cursor left one character.' } },
      { label: '→', desc: { zh: '光标向右移动一个字符。', en: 'Moves the cursor right one character.' } },
    ],
  },
  {
    id: 'numpad',
    name: { en: 'Number Pad', zh: '数字小键盘区' },
    role: {
      en: 'A calculator-style block for typing numbers fast. Laptops may not have one.',
      zh: '像计算器一样，可以快速输入数字。笔记本电脑可能没有这一块。',
    },
    icon: Calculator,
    tone: TONES.violet,
    keys: [
      { label: 'NumLock', desc: { zh: '数字锁定：灯亮时输入数字，灯灭时这些键变成方向键。', en: 'Number lock: when lit the keys type digits, when off they act as arrows.' } },
      { label: '0', desc: { zh: '输入数字 0（NumLock 灯要亮着）。', en: 'Types 0 (NumLock must be on).' } },
      { label: '1', desc: { zh: '输入数字 1（NumLock 灯要亮着）。', en: 'Types 1 (NumLock must be on).' } },
      { label: '2', desc: { zh: '输入数字 2（NumLock 灯要亮着）。', en: 'Types 2 (NumLock must be on).' } },
      { label: '3', desc: { zh: '输入数字 3（NumLock 灯要亮着）。', en: 'Types 3 (NumLock must be on).' } },
      { label: '4', desc: { zh: '输入数字 4（NumLock 灯要亮着）。', en: 'Types 4 (NumLock must be on).' } },
      { label: '5', desc: { zh: '输入数字 5（NumLock 灯要亮着）。', en: 'Types 5 (NumLock must be on).' } },
      { label: '6', desc: { zh: '输入数字 6（NumLock 灯要亮着）。', en: 'Types 6 (NumLock must be on).' } },
      { label: '7', desc: { zh: '输入数字 7（NumLock 灯要亮着）。', en: 'Types 7 (NumLock must be on).' } },
      { label: '8', desc: { zh: '输入数字 8（NumLock 灯要亮着）。', en: 'Types 8 (NumLock must be on).' } },
      { label: '9', desc: { zh: '输入数字 9（NumLock 灯要亮着）。', en: 'Types 9 (NumLock must be on).' } },
      { label: '+', desc: { zh: '加法符号，做加法时用。', en: 'Plus sign for addition.' } },
      { label: '*', desc: { zh: '乘号，计算时代表乘以。', en: 'Asterisk, used as multiplication.' } },
      { label: '/', desc: { zh: '除号，计算时代表除以。', en: 'Slash, used as division.' } },
      { label: '.', desc: { zh: '小数点，输入小数时用。', en: 'Decimal point.' } },
      { label: 'Enter', desc: { zh: '小键盘上的回车，和主键盘的回车一样，用来确认。', en: 'The numpad Enter confirms just like the main Enter.' } },
    ],
  },
];

// A real ANSI keyboard on a 90-column grid: one key unit = 4 columns.
// The main block takes columns 1-60, the editing block 62-73 and the number pad
// 75-90, which matches a physical keyboard.
const RAW_CELLS: Cell[] = [
  // Row 1 - function row: Esc, then three groups of four, ending flush with Backspace
  { label: 'Esc', zone: 'function', col: 1, span: 4, row: 1 },
  { label: 'F1', zone: 'function', col: 9, span: 4, row: 1 },
  { label: 'F2', zone: 'function', col: 13, span: 4, row: 1 },
  { label: 'F3', zone: 'function', col: 17, span: 4, row: 1 },
  { label: 'F4', zone: 'function', col: 21, span: 4, row: 1 },
  { label: 'F5', zone: 'function', col: 27, span: 4, row: 1 },
  { label: 'F6', zone: 'function', col: 31, span: 4, row: 1 },
  { label: 'F7', zone: 'function', col: 35, span: 4, row: 1 },
  { label: 'F8', zone: 'function', col: 39, span: 4, row: 1 },
  { label: 'F9', zone: 'function', col: 45, span: 4, row: 1 },
  { label: 'F10', zone: 'function', col: 49, span: 4, row: 1 },
  { label: 'F11', zone: 'function', col: 53, span: 4, row: 1 },
  { label: 'F12', zone: 'function', col: 57, span: 4, row: 1 },

  // Row 2 - numbers row (13 one-unit keys + 2-unit Backspace = 15 units)
  { label: '`', zone: 'numbers', col: 1, span: 4, row: 2 },
  { label: '1', zone: 'numbers', col: 5, span: 4, row: 2 },
  { label: '2', zone: 'numbers', col: 9, span: 4, row: 2 },
  { label: '3', zone: 'numbers', col: 13, span: 4, row: 2 },
  { label: '4', zone: 'numbers', col: 17, span: 4, row: 2 },
  { label: '5', zone: 'numbers', col: 21, span: 4, row: 2 },
  { label: '6', zone: 'numbers', col: 25, span: 4, row: 2 },
  { label: '7', zone: 'numbers', col: 29, span: 4, row: 2 },
  { label: '8', zone: 'numbers', col: 33, span: 4, row: 2 },
  { label: '9', zone: 'numbers', col: 37, span: 4, row: 2 },
  { label: '0', zone: 'numbers', col: 41, span: 4, row: 2 },
  { label: '-', zone: 'numbers', col: 45, span: 4, row: 2 },
  { label: '=', zone: 'numbers', col: 49, span: 4, row: 2 },
  { label: 'Backspace', zone: 'control', col: 53, span: 8, row: 2 },

  // Row 3 - top letter row (1.5 + 12 + 1.5 = 15 units)
  { label: 'Tab', zone: 'control', col: 1, span: 6, row: 3 },
  { label: 'Q', zone: 'letters', col: 7, span: 4, row: 3 },
  { label: 'W', zone: 'letters', col: 11, span: 4, row: 3 },
  { label: 'E', zone: 'letters', col: 15, span: 4, row: 3 },
  { label: 'R', zone: 'letters', col: 19, span: 4, row: 3 },
  { label: 'T', zone: 'letters', col: 23, span: 4, row: 3 },
  { label: 'Y', zone: 'letters', col: 27, span: 4, row: 3 },
  { label: 'U', zone: 'letters', col: 31, span: 4, row: 3 },
  { label: 'I', zone: 'letters', col: 35, span: 4, row: 3 },
  { label: 'O', zone: 'letters', col: 39, span: 4, row: 3 },
  { label: 'P', zone: 'letters', col: 43, span: 4, row: 3 },
  { label: '[', zone: 'numbers', col: 47, span: 4, row: 3 },
  { label: ']', zone: 'numbers', col: 51, span: 4, row: 3 },
  { label: '\\', zone: 'numbers', col: 55, span: 6, row: 3 },

  // Row 4 - home row (1.75 + 11 + 2.25 = 15 units)
  { label: 'Caps', zone: 'control', col: 1, span: 7, row: 4 },
  { label: 'A', zone: 'letters', col: 8, span: 4, row: 4 },
  { label: 'S', zone: 'letters', col: 12, span: 4, row: 4 },
  { label: 'D', zone: 'letters', col: 16, span: 4, row: 4 },
  { label: 'F', zone: 'letters', col: 20, span: 4, row: 4 },
  { label: 'G', zone: 'letters', col: 24, span: 4, row: 4 },
  { label: 'H', zone: 'letters', col: 28, span: 4, row: 4 },
  { label: 'J', zone: 'letters', col: 32, span: 4, row: 4 },
  { label: 'K', zone: 'letters', col: 36, span: 4, row: 4 },
  { label: 'L', zone: 'letters', col: 40, span: 4, row: 4 },
  { label: ';', zone: 'numbers', col: 44, span: 4, row: 4 },
  { label: "'", zone: 'numbers', col: 48, span: 4, row: 4 },
  { label: 'Enter', zone: 'control', col: 52, span: 9, row: 4 },

  // Row 5 - bottom letter row (2.25 + 10 + 2.75 = 15 units)
  { label: 'Shift', zone: 'control', col: 1, span: 9, row: 5 },
  { label: 'Z', zone: 'letters', col: 10, span: 4, row: 5 },
  { label: 'X', zone: 'letters', col: 14, span: 4, row: 5 },
  { label: 'C', zone: 'letters', col: 18, span: 4, row: 5 },
  { label: 'V', zone: 'letters', col: 22, span: 4, row: 5 },
  { label: 'B', zone: 'letters', col: 26, span: 4, row: 5 },
  { label: 'N', zone: 'letters', col: 30, span: 4, row: 5 },
  { label: 'M', zone: 'letters', col: 34, span: 4, row: 5 },
  { label: ',', zone: 'numbers', col: 38, span: 4, row: 5 },
  { label: '.', zone: 'numbers', col: 42, span: 4, row: 5 },
  { label: '/', zone: 'numbers', col: 46, span: 4, row: 5 },
  { label: 'Shift', zone: 'control', col: 50, span: 11, row: 5 },

  // Row 6 - modifier row (1.5 + 1 + 1.5 + 7 + 1.5 + 1 + 1.5 = 15 units)
  { label: 'Ctrl', zone: 'control', col: 1, span: 6, row: 6 },
  { label: 'Win', zone: 'control', col: 7, span: 4, row: 6 },
  { label: 'Alt', zone: 'control', col: 11, span: 6, row: 6 },
  { label: 'Space', zone: 'control', col: 17, span: 28, row: 6 },
  { label: 'Alt', zone: 'control', col: 45, span: 6, row: 6 },
  { label: 'Win', zone: 'control', col: 51, span: 4, row: 6 },
  { label: 'Ctrl', zone: 'control', col: 55, span: 6, row: 6 },

  // Editing block: three even columns, starting half a unit after the main block
  { label: 'PrtSc', zone: 'edit', col: 62, span: 4, row: 1 },
  { label: 'ScrLk', zone: 'edit', col: 66, span: 4, row: 1 },
  { label: 'Pause', zone: 'edit', col: 70, span: 4, row: 1 },
  { label: 'Insert', zone: 'edit', col: 62, span: 4, row: 2 },
  { label: 'Home', zone: 'edit', col: 66, span: 4, row: 2 },
  { label: 'PgUp', zone: 'edit', col: 70, span: 4, row: 2 },
  { label: 'Delete', zone: 'edit', col: 62, span: 4, row: 3 },
  { label: 'End', zone: 'edit', col: 66, span: 4, row: 3 },
  { label: 'PgDn', zone: 'edit', col: 70, span: 4, row: 3 },
  { label: '↑', zone: 'edit', col: 66, span: 4, row: 5 },
  { label: '←', zone: 'edit', col: 62, span: 4, row: 6 },
  { label: '↓', zone: 'edit', col: 66, span: 4, row: 6 },
  { label: '→', zone: 'edit', col: 70, span: 4, row: 6 },

  // Number pad: four even columns, five rows stretched over the full height
  { label: 'NumLock', zone: 'numpad', col: 75, span: 4, row: 1 },
  { label: '/', zone: 'numpad', col: 79, span: 4, row: 1 },
  { label: '*', zone: 'numpad', col: 83, span: 4, row: 1 },
  { label: '-', zone: 'numpad', col: 87, span: 4, row: 1 },
  { label: '7', zone: 'numpad', col: 75, span: 4, row: 2 },
  { label: '8', zone: 'numpad', col: 79, span: 4, row: 2 },
  { label: '9', zone: 'numpad', col: 83, span: 4, row: 2 },
  { label: '+', zone: 'numpad', col: 87, span: 4, row: 2, rowSpan: 2 },
  { label: '4', zone: 'numpad', col: 75, span: 4, row: 3 },
  { label: '5', zone: 'numpad', col: 79, span: 4, row: 3 },
  { label: '6', zone: 'numpad', col: 83, span: 4, row: 3 },
  { label: '1', zone: 'numpad', col: 75, span: 4, row: 4 },
  { label: '2', zone: 'numpad', col: 79, span: 4, row: 4 },
  { label: '3', zone: 'numpad', col: 83, span: 4, row: 4 },
  { label: 'Enter', zone: 'numpad', col: 87, span: 4, row: 4, rowSpan: 2 },
  { label: '0', zone: 'numpad', col: 75, span: 8, row: 5 },
  { label: '.', zone: 'numpad', col: 83, span: 4, row: 5 },
];

// Keys that carry a second legend: derive the shifted symbol from one source of truth.
export const CELLS: Cell[] = RAW_CELLS.map((cell) =>
  cell.zone === 'numbers' && SHIFTED_BY_BASE[cell.label]
    ? { ...cell, alt: SHIFTED_BY_BASE[cell.label] }
    : cell
);

export const PRESS_INFO: Record<string, Bi> = {};
ZONES.forEach((zone) => {
  zone.keys.forEach((key) => {
    if (!PRESS_INFO[key.label]) {
      PRESS_INFO[key.label] = key.desc;
    }
  });
});

export const COMBOS: Combo[] = [
  { keys: ['Ctrl', 'C'], match: 'Ctrl+C', name: { zh: '复制', en: 'Copy' }, desc: { zh: '把选中的文字或图片复制下来，之后可以粘贴到别的地方。', en: 'Copies the selected text or image so you can paste it elsewhere.' } },
  { keys: ['Ctrl', 'V'], match: 'Ctrl+V', name: { zh: '粘贴', en: 'Paste' }, desc: { zh: '把刚刚复制的内容放到光标所在的位置。', en: 'Puts the copied content where the cursor is.' } },
  { keys: ['Ctrl', 'X'], match: 'Ctrl+X', name: { zh: '剪切', en: 'Cut' }, desc: { zh: '把选中的内容剪下来，原处消失，可以粘贴到别处。', en: 'Cuts the selection out so you can paste it somewhere else.' } },
  { keys: ['Ctrl', 'Z'], match: 'Ctrl+Z', name: { zh: '撤销', en: 'Undo' }, desc: { zh: '做错了就按它，回到上一步。', en: 'Undoes your last action.' } },
  { keys: ['Ctrl', 'A'], match: 'Ctrl+A', name: { zh: '全选', en: 'Select all' }, desc: { zh: '一次性选中当前页面或文档里的全部内容。', en: 'Selects everything on the page or document.' } },
  { keys: ['Ctrl', 'S'], match: 'Ctrl+S', name: { zh: '保存', en: 'Save' }, desc: { zh: '保存正在编辑的文件，写完东西记得按一下。', en: 'Saves the file you are editing.' } },
  { keys: ['Ctrl', 'F'], match: 'Ctrl+F', name: { zh: '查找', en: 'Find' }, desc: { zh: '在网页或文档里搜索关键词。', en: 'Searches for a word on the page or document.' } },
  { keys: ['Ctrl', 'P'], match: 'Ctrl+P', name: { zh: '打印', en: 'Print' }, desc: { zh: '打开打印窗口，把内容打印到纸上。', en: 'Opens the print dialog.' } },
  { keys: ['Ctrl', 'Shift', 'Esc'], match: 'Ctrl+Shift+Esc', name: { zh: '任务管理器', en: 'Task Manager' }, desc: { zh: '打开任务管理器，程序卡死时用它关掉。', en: 'Opens Task Manager to close frozen programs.' } },
  { keys: ['Alt', 'Tab'], match: 'Alt+Tab', name: { zh: '切换窗口', en: 'Switch windows' }, desc: { zh: '在打开的几个窗口之间来回切换。', en: 'Switches between open windows.' } },
  { keys: ['Win', 'D'], match: 'Win+D', name: { zh: '显示桌面', en: 'Show desktop' }, desc: { zh: '把所有窗口最小化，露出桌面。', en: 'Minimizes every window and shows the desktop.' } },
  { keys: ['Win', 'E'], match: 'Win+E', name: { zh: '打开文件管理器', en: 'File Explorer' }, desc: { zh: '打开“此电脑”，查看文件和文件夹。', en: 'Opens File Explorer to browse files.' } },
  { keys: ['Shift', 'A'], name: { zh: '打大写字母', en: 'Type a capital' }, desc: { zh: '按住 Shift 再按字母键，打出大写字母。', en: 'Hold Shift and press a letter to type a capital.' } },
  { keys: ['Shift', '1'], name: { zh: '打上档符号', en: 'Type a symbol' }, desc: { zh: '按住 Shift 再按数字键，打出键上的符号，例如 Shift + 1 得到 !。', en: 'Hold Shift and press a number key to type its symbol, e.g. Shift + 1 gives !.' } },
];

export const COMBO_MAP: Record<string, Combo> = {};
COMBOS.forEach((combo) => {
  if (combo.match) COMBO_MAP[combo.match] = combo;
});

export const NAVIGATION_KEYS = ['Space', 'Tab', '↑', '↓', '←', '→', 'PgUp', 'PgDn', 'Backspace', '/'];

export function keyLabelFromEvent(event: KeyboardEvent): string {
  const key = event.key;
  if (key === ' ') return 'Space';
  if (key === 'Control') return 'Ctrl';
  if (key === 'Meta') return 'Win';
  if (key === 'Escape') return 'Esc';
  if (key === 'CapsLock') return 'Caps';
  if (key === 'ArrowUp') return '↑';
  if (key === 'ArrowDown') return '↓';
  if (key === 'ArrowLeft') return '←';
  if (key === 'ArrowRight') return '→';
  if (key === 'PageUp') return 'PgUp';
  if (key === 'PageDown') return 'PgDn';
  if (key.length === 1 && /[a-zA-Z]/.test(key)) return key.toUpperCase();
  return key;
}

export function comboKeyFromEvent(event: KeyboardEvent, label: string): string | null {
  const modifiers: string[] = [];
  if (event.ctrlKey) modifiers.push('Ctrl');
  if (event.shiftKey) modifiers.push('Shift');
  if (event.altKey) modifiers.push('Alt');
  if (event.metaKey) modifiers.push('Win');
  if (modifiers.length === 0) return null;
  return [...modifiers, label].join('+');
}