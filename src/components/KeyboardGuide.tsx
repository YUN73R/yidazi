import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowBigUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowRightToLine,
  ArrowUp,
  Command,
  CornerDownLeft,
  Delete,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { Language } from '../types';
import { i18n } from '../data/i18n';
import {
  CELLS,
  COMBOS,
  COMBO_MAP,
  PRESS_INFO,
  ZONES,
  ZONE_COLORS,
  comboKeyFromEvent,
  keyLabelFromEvent,
  type Cell,
  type ZoneId,
} from '../data/keyboardGuide';
import VirtualKeyboard from './VirtualKeyboard';

const KEY_ICONS: Record<string, LucideIcon> = {
  Backspace: Delete,
  Enter: CornerDownLeft,
  Tab: ArrowRightToLine,
  Shift: ArrowBigUp,
  '\u2191': ArrowUp,
  '\u2193': ArrowDown,
  '\u2190': ArrowLeft,
  '\u2192': ArrowRight,
};

interface Toast {
  badge: string;
  title: string;
  desc: string;
  tone: 'key' | 'combo';
}

interface Hover {
  zone: ZoneId;
  x: number;
  y: number;
}

interface KeyboardGuideProps {
  lang: Language;
  onBack: () => void;
}

export default function KeyboardGuide({ lang, onBack }: KeyboardGuideProps) {
  const t = i18n[lang];
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const [activeZone, setActiveZone] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const detailRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;

      const label = keyLabelFromEvent(event);

      // 这一页只负责讲解：所有默认行为都拦掉，Ctrl+A 不再全选、Ctrl+P 不再打印、F5 不再刷新
      event.preventDefault();
      event.stopPropagation();

      setPressedKey(label === 'Space' ? ' ' : label);

      const combo = COMBO_MAP[comboKeyFromEvent(event, label) ?? ''];
      let next: Toast;

      if (combo) {
        next = {
          badge: combo.keys.join(' + '),
          title: combo.name[lang],
          desc: combo.desc[lang],
          tone: 'combo',
        };
      } else if (event.shiftKey && /^[A-Z]$/.test(label)) {
        next = {
          badge: `Shift + ${label}`,
          title: `${t.shiftLetterTitle} ${label}`,
          desc: t.shiftLetterDesc,
          tone: 'key',
        };
      } else {
        const info = PRESS_INFO[label];
        next = {
          badge: label,
          title: `${t.keyPressed}「${label}」`,
          desc: info ? info[lang] : t.noKeyInfo,
          tone: 'key',
        };
      }

      setToast(next);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setToast(null), 3200);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, [lang, t]);

  useEffect(() => {
    // 有些浏览器在 keyup 阶段才执行默认动作，这里再拦一道
    const blockKeyUp = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      event.preventDefault();
    };
    window.addEventListener('keyup', blockKeyUp, { passive: false });
    return () => window.removeEventListener('keyup', blockKeyUp);
  }, []);

  const jumpToZone = (id: string) => {
    detailRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveZone(id);
    window.setTimeout(() => setActiveZone((current) => (current === id ? null : current)), 1800);
  };

  const hoveredZone = hover ? ZONES.find((zone) => zone.id === hover.zone) ?? null : null;
  const tipWidth = 288;
  const viewportWidth = typeof window === 'undefined' ? 1280 : window.innerWidth;
  const viewportHeight = typeof window === 'undefined' ? 800 : window.innerHeight;
  const tipLeft = hover ? Math.min(Math.max(12, hover.x - tipWidth / 2), viewportWidth - tipWidth - 12) : 0;
  const tipTop = hover ? (hover.y + 24 + 130 > viewportHeight ? hover.y - 142 : hover.y + 24) : 0;

  const renderKey = (cell: Cell, colOffset = 0) => {
    const isActive = hover?.zone === cell.zone;
    const dimmed = hover !== null && !isActive;
    const Icon = KEY_ICONS[cell.label];
    const showText = !/^[\u2190-\u2193]/.test(cell.label);
    const isEdit = cell.zone === 'edit';
    const labelClass = isEdit || cell.label.length > 6
      ? 'text-[10px] md:text-[11px]'
      : cell.label.length > 4
        ? 'text-[11px] md:text-[12px]'
        : 'text-[12px] md:text-[14px]';
    return (
      <button
        key={`${cell.zone}-${cell.row}-${cell.col}`}
        type="button"
        onMouseEnter={(event) => setHover({ zone: cell.zone, x: event.clientX, y: event.clientY })}
        onClick={() => jumpToZone(cell.zone)}
        style={{
          gridColumn: `${cell.col - colOffset} / span ${cell.span}`,
          gridRow: `${cell.row} / span ${cell.rowSpan ?? 1}`,
          backgroundColor: isActive ? ZONE_COLORS[cell.zone] : undefined,
        }}
        className={`
          relative flex items-center justify-center rounded-xl border-b-[5px] border-black/15
          font-mono leading-none select-none transition-all duration-150
          ${isEdit ? 'my-[3px] mx-[1px] font-medium' : 'm-[3px] font-black'}
          ${isActive ? 'z-10 scale-[1.03] text-white border-white/30 shadow-lg' : 'bg-white text-slate-700 shadow-sm'}
          ${dimmed ? 'opacity-40' : ''}
        `}
      >
        {cell.alt ? (
          <span className="absolute inset-0 flex flex-col items-start justify-between px-1.5 py-1">
            <span className="text-[10px] md:text-[12px] leading-none opacity-70">{cell.alt}</span>
            <span className="text-[12px] md:text-[14px] leading-none">{cell.label}</span>
          </span>
        ) : Icon ? (
          <span className="flex flex-col items-center justify-center gap-0.5">
            <Icon size={17} strokeWidth={3} />
            {showText && <span className="text-[9px] leading-none">{cell.label}</span>}
          </span>
        ) : cell.label === 'NumLock' ? (
          <span className="flex flex-col items-center justify-center leading-[1.05]">
            <span className="text-[10px] md:text-[11px]">Num</span>
            <span className="text-[10px] md:text-[11px]">Lock</span>
          </span>
        ) : (
          <span className={labelClass}>{cell.label}</span>
        )}
      </button>
    );
  };

  return (
    <div className="w-full h-full bg-[#f0f9ff] overflow-y-auto custom-scrollbar relative">
      <div className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 md:px-8 py-4 bg-white/80 backdrop-blur-md border-b-4 border-sky-100/60">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 md:px-6 py-3 bg-white text-slate-600 font-bold rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95"
        >
          <ArrowLeft size={24} />
          <span className="hidden sm:inline">{t.home}</span>
        </button>
        <div className="text-center flex-1">
          <h1 className="text-2xl md:text-4xl font-black text-sky-500 tracking-tight">{t.keyboardGuide}</h1>
          <p className="text-xs md:text-base font-bold text-sky-700/60">{t.keyboardGuideSubtitle}</p>
        </div>
        <div className="w-11 md:w-32" />
      </div>

      <main className="w-full max-w-[1600px] mx-auto px-4 md:px-8 py-8 pb-44 flex flex-col gap-8">
        <section className="bg-white rounded-[2.5rem] p-5 md:p-8 border-2 border-sky-100 shadow-[0_8px_0_0_#e0f2fe]">
          <div className="flex items-start gap-3 mb-5">
            <Sparkles className="text-amber-400 shrink-0" size={32} />
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-800">{t.zoneOverview}</h2>
              <p className="text-slate-500 font-bold text-sm md:text-base">{t.zoneOverviewHint}</p>
            </div>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="min-w-[1000px]">
              <div
                className="rounded-3xl bg-slate-100 p-3 border-4 border-slate-200 shadow-inner"
                onMouseLeave={() => setHover(null)}
              >
                <div
                  className="grid"
                  style={{ gridTemplateColumns: 'repeat(90, minmax(0, 1fr))', gridAutoRows: '4rem' }}
                >
                  {CELLS.filter((cell) => cell.zone !== 'numpad').map((cell) => renderKey(cell))}
                  <div
                    className="grid"
                    style={{
                      gridColumn: '75 / span 16',
                      gridRow: '1 / span 6',
                      gridTemplateColumns: 'repeat(16, minmax(0, 1fr))',
                      gridTemplateRows: 'repeat(5, minmax(0, 1fr))',
                    }}
                  >
                    {CELLS.filter((cell) => cell.zone === 'numpad').map((cell) => renderKey(cell, 74))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-[2.5rem] p-5 md:p-8 border-2 border-sky-100 shadow-[0_8px_0_0_#e0f2fe]">
          <div className="flex items-start gap-3">
            <Lightbulb className="text-amber-400 shrink-0" size={32} />
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-800">{t.tryIt}</h2>
              <p className="text-slate-500 font-bold text-sm md:text-base">{t.tryItHint}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border-2 border-emerald-200 px-3 py-1.5 text-xs font-black text-emerald-700">
                  <ShieldCheck size={14} />
                  {t.keysBlocked}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border-2 border-slate-200 px-3 py-1.5 text-xs font-black text-slate-500">
                  {t.keysBlockedNote}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-5 overflow-x-auto pb-2">
            <div className="min-w-[900px]">
              <VirtualKeyboard targetKey="" pressedKey={pressedKey} isError={false} showLegends />
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-2xl md:text-3xl font-black text-slate-800 px-2">{t.zoneDetail}</h2>

          {ZONES.map((zone) => {
            const Icon = zone.icon;
            return (
              <div
                key={zone.id}
                ref={(element) => {
                  detailRefs.current[zone.id] = element;
                }}
                className={`scroll-mt-28 bg-white rounded-[2rem] p-5 md:p-7 border-2 ${zone.tone.border} ${zone.tone.shadow} transition-all ${activeZone === zone.id ? 'ring-4 ring-sky-300 ring-offset-2' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl ${zone.tone.bg} flex items-center justify-center ${zone.tone.text}`}>
                    <Icon size={26} />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-black text-slate-800">{zone.name[lang]}</h3>
                    <p className="text-sm font-bold text-slate-500">{zone.role[lang]}</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                  {zone.keys.map((key) => (
                    <div
                      key={`${zone.id}-${key.label}`}
                      className="flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-100 px-3 py-2.5"
                    >
                      <span className="shrink-0 min-w-11 h-9 px-2 rounded-lg bg-white border-b-4 border-slate-300 shadow-sm flex items-center justify-center font-mono font-black text-sm text-slate-700">
                        {key.label}
                      </span>
                      <span className="text-sm font-bold text-slate-600 leading-relaxed">{key.desc[lang]}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        <section className="bg-white rounded-[2.5rem] p-5 md:p-8 border-2 border-sky-100 shadow-[0_8px_0_0_#e0f2fe]">
          <div className="flex items-start gap-3">
            <Command className="text-rose-400 shrink-0" size={32} />
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-800">{t.comboTitle}</h2>
              <p className="text-slate-500 font-bold text-sm md:text-base">{t.comboHowTitle}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
            {[t.comboHow1, t.comboHow2, t.comboHow3].map((step, index) => (
              <div key={index} className="flex items-start gap-3 rounded-2xl bg-amber-50 border-2 border-amber-200 px-4 py-3">
                <span className="shrink-0 w-8 h-8 rounded-full bg-amber-400 text-amber-950 font-black flex items-center justify-center">
                  {index + 1}
                </span>
                <p className="text-sm font-bold text-amber-900 leading-relaxed">{step}</p>
              </div>
            ))}
          </div>

          <h3 className="mt-7 text-lg md:text-xl font-black text-slate-800">{t.comboList}</h3>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {COMBOS.map((combo) => (
              <div key={combo.keys.join('+')} className="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {combo.keys.map((key, index) => (
                    <span key={`${key}-${index}`} className="flex items-center gap-1.5">
                      {index > 0 && <span className="text-slate-400 font-black">+</span>}
                      <span className="px-2.5 py-1.5 rounded-lg bg-white border-b-4 border-slate-300 shadow-sm font-mono font-black text-sm text-slate-700">
                        {key}
                      </span>
                    </span>
                  ))}
                  <span className="ml-2 font-black text-sky-600">{combo.name[lang]}</span>
                </div>
                <p className="mt-2 text-sm font-bold text-slate-600 leading-relaxed">{combo.desc[lang]}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {hoveredZone && (
        <div
          className="fixed z-40 pointer-events-none rounded-2xl bg-white/95 backdrop-blur-md shadow-2xl border-2 px-4 py-3"
          style={{
            left: tipLeft,
            top: tipTop,
            width: tipWidth,
            borderColor: ZONE_COLORS[hoveredZone.id],
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: ZONE_COLORS[hoveredZone.id] }}
            />
            <span className="text-base font-black text-slate-800">{hoveredZone.name[lang]}</span>
          </div>
          <p className="mt-1.5 text-xs font-bold text-slate-600 leading-relaxed">{hoveredZone.role[lang]}</p>
          <div
            className="mt-2 flex items-center gap-1 text-xs font-black"
            style={{ color: ZONE_COLORS[hoveredZone.id] }}
          >
            {t.viewDetails}
            <ArrowRight size={13} />
          </div>
        </div>
      )}

      <AnimatePresence>
        {toast && (
          <motion.div
            key="key-toast"
            initial={{ y: 40, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', bounce: 0.3 }}
            className="fixed left-1/2 -translate-x-1/2 bottom-5 z-50 w-[min(92vw,720px)] pointer-events-none"
          >
            <div
              className={`bg-white/95 backdrop-blur-md rounded-3xl border-4 shadow-2xl px-4 md:px-6 py-4 flex items-center gap-4 ${toast.tone === 'combo' ? 'border-rose-300' : 'border-sky-300'}`}
            >
              <div className="shrink-0 min-w-16 h-14 px-3 rounded-2xl bg-slate-800 text-white flex items-center justify-center font-mono font-black text-lg text-center leading-tight">
                {toast.badge}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-base md:text-lg font-black ${toast.tone === 'combo' ? 'text-rose-600' : 'text-sky-600'}`}>
                  {toast.title}
                </div>
                <div className="text-sm md:text-base font-bold text-slate-600 leading-snug">{toast.desc}</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
