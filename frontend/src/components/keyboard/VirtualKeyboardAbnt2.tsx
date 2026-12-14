import React from 'react';
import { ABNT2_ROWS, FINGER_METADATA } from '../../data/abnt2Layout';
import type { KeyStepInstruction } from '../../types/typing';
import { Sparkles } from 'lucide-react';

interface VirtualKeyboardAbnt2Props {
  instruction: KeyStepInstruction;
  lastWrongKey: string | null;
  showFingerColors?: boolean;
}

export const VirtualKeyboardAbnt2: React.FC<VirtualKeyboardAbnt2Props> = ({
  instruction,
  lastWrongKey,
  showFingerColors = true,
}) => {
  const highlightedSet = new Set(instruction.keysToHighlight);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5 select-none transition-colors">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            Teclado Brasileiro ABNT2
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            As marcas em <strong>F</strong> e <strong>J</strong> indicam onde apoiar os indicadores
          </span>
        </div>

        {/* Finger color legend */}
        {showFingerColors ? (
          <div className="hidden md:flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" /> Mindinho
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block ml-1.5" /> Anelar
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block ml-1.5" /> Médio
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block ml-1.5" /> Indicador Esq.
            <span className="w-2.5 h-2.5 rounded-full bg-violet-400 inline-block ml-1.5" /> Indicador Dir.
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-1.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
            Modo Foco Limpo · Destacando apenas a tecla atual
          </div>
        )}
      </div>

      {/* Step-by-step composite key / beginner hint banner */}
      {instruction.helperBanner && (
        <div className="mb-3 flex items-center gap-2.5 rounded-xl bg-indigo-50/90 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800/80 px-3.5 py-2 text-xs sm:text-sm text-indigo-950 dark:text-indigo-200 font-medium">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>{instruction.helperBanner}</span>
        </div>
      )}

      {/* Physical rows */}
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[640px] flex flex-col gap-1.5 bg-slate-100 dark:bg-slate-950/90 p-2.5 rounded-xl border border-slate-200/90 dark:border-slate-800">
          {ABNT2_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex items-center justify-center gap-1.5">
              {row.map((key) => {
                const isTarget = highlightedSet.has(key.id);
                const isWrong =
                  lastWrongKey !== null &&
                  (lastWrongKey.toLowerCase() === key.id.toLowerCase() ||
                    (lastWrongKey === 'Espaço' && key.id === 'Space'));

                const fingerMeta = FINGER_METADATA[key.finger];
                const widthStyle = key.widthRem ? `${key.widthRem}rem` : '2.85rem';

                let colorClasses =
                  'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200';
                if (showFingerColors && !key.isModifier) {
                  colorClasses = `${fingerMeta.bgClass} ${fingerMeta.borderClass} ${fingerMeta.textClass}`;
                }
                if (isTarget) {
                  colorClasses = `${fingerMeta.activeClass} ring-4 ring-indigo-300/70 dark:ring-indigo-400/50 animate-key-target z-10 font-bold`;
                } else if (isWrong) {
                  colorClasses =
                    'bg-red-500 text-white border-red-700 ring-4 ring-red-200 dark:ring-red-500/40 scale-95';
                }

                return (
                  <div
                    key={key.id}
                    style={{ width: widthStyle }}
                    data-key-id={key.id}
                    data-active={isTarget ? 'true' : 'false'}
                    className={`relative h-11 rounded-lg border-b-[3px] border flex flex-col items-center justify-center px-1 transition-all duration-150 ${colorClasses}`}
                  >
                    {key.shiftLabel && (
                      <span
                        className={`text-[10px] leading-none self-start pl-1 ${
                          isTarget ? 'text-white/90' : 'opacity-65'
                        }`}
                      >
                        {key.shiftLabel}
                      </span>
                    )}
                    <span className="text-xs sm:text-sm leading-tight font-semibold tracking-tight">
                      {key.label}
                    </span>

                    {/* Tactile home-row bump on F and J */}
                    {key.hasTactileBump && (
                      <span
                        title="Relevo tátil para posicionar o dedo indicador sem olhar"
                        className={`absolute bottom-1 w-3.5 h-[3px] rounded-full ${
                          isTarget ? 'bg-white' : 'bg-slate-700/65 dark:bg-slate-200/75'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
