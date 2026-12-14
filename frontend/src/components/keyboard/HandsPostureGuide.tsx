import React from 'react';
import { FINGER_METADATA } from '../../data/abnt2Layout';
import type { FingerId, KeyStepInstruction } from '../../types/typing';
import { Hand } from 'lucide-react';

interface HandsPostureGuideProps {
  instruction: KeyStepInstruction;
  targetChar: string;
}

interface FingerShape {
  id: FingerId;
  homeKey: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotate?: number;
}

const LEFT_HAND_FINGERS: FingerShape[] = [
  { id: 'left-pinky', homeKey: 'A', x: 18, y: 46, width: 22, height: 64, rotate: -10 },
  { id: 'left-ring', homeKey: 'S', x: 47, y: 24, width: 23, height: 82, rotate: -4 },
  { id: 'left-middle', homeKey: 'D', x: 77, y: 14, width: 24, height: 92, rotate: 0 },
  { id: 'left-index', homeKey: 'F', x: 108, y: 26, width: 24, height: 80, rotate: 5 },
  { id: 'left-thumb', homeKey: '␣', x: 140, y: 92, width: 25, height: 54, rotate: 32 },
];

const RIGHT_HAND_FINGERS: FingerShape[] = [
  { id: 'right-thumb', homeKey: '␣', x: 15, y: 92, width: 25, height: 54, rotate: -32 },
  { id: 'right-index', homeKey: 'J', x: 48, y: 26, width: 24, height: 80, rotate: -5 },
  { id: 'right-middle', homeKey: 'K', x: 79, y: 14, width: 24, height: 92, rotate: 0 },
  { id: 'right-ring', homeKey: 'L', x: 110, y: 24, width: 23, height: 82, rotate: 4 },
  { id: 'right-pinky', homeKey: 'Ç', x: 140, y: 46, width: 22, height: 64, rotate: 10 },
];

export const HandsPostureGuide: React.FC<HandsPostureGuideProps> = ({ instruction, targetChar }) => {
  const isCompletedState = !targetChar;
  const activePrimary = isCompletedState ? null : instruction.primaryFinger;
  const activeSecondary = isCompletedState ? null : instruction.secondaryFinger;
  const primaryMeta = activePrimary ? FINGER_METADATA[activePrimary] : null;
  const secondaryMeta = activeSecondary ? FINGER_METADATA[activeSecondary] : null;

  const displayChar =
    targetChar === ' '
      ? 'Espaço (␣)'
      : targetChar === '\n'
        ? 'Enter (↵)'
        : targetChar === '⌫'
          ? 'Apagar (⌫)'
          : targetChar
            ? `"${targetChar}"`
            : 'Concluído';

  const renderHandSvg = (title: string, fingers: FingerShape[], palmX: number) => (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 195" className="w-36 sm:w-40 h-44 drop-shadow-xs">
        {/* Palm */}
        <rect
          x={palmX}
          y={95}
          width={114}
          height={82}
          rx={38}
          className="fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700 transition-colors"
          strokeWidth={2.5}
        />

        {fingers.map((f) => {
          const isPrimary = f.id === activePrimary;
          const isSecondary = f.id === activeSecondary;
          const isActive = isPrimary || isSecondary;
          const meta = FINGER_METADATA[f.id];
          const cx = f.x + f.width / 2;
          const cy = f.y + f.height / 2;

          return (
            <g
              key={f.id}
              transform={f.rotate ? `rotate(${f.rotate} ${cx} ${cy})` : undefined}
              className="transition-all duration-200"
            >
              {isActive && (
                <rect
                  x={f.x - 4}
                  y={f.y - 4}
                  width={f.width + 8}
                  height={f.height + 8}
                  rx={(f.width + 8) / 2}
                  fill={meta.hexColor}
                  opacity={0.3}
                />
              )}
              <rect
                x={f.x}
                y={f.y}
                width={f.width}
                height={f.height}
                rx={f.width / 2}
                fill={isActive ? meta.hexColor : undefined}
                className={
                  isActive
                    ? 'stroke-indigo-950 dark:stroke-white'
                    : 'fill-slate-200 dark:fill-slate-700 stroke-slate-400 dark:stroke-slate-500 transition-colors'
                }
                strokeWidth={isActive ? 2.5 : 1.75}
              />
              {/* Fingertip home key label */}
              <circle
                cx={cx}
                cy={f.y + 15}
                r={8.5}
                className={
                  isActive
                    ? 'fill-white'
                    : 'fill-slate-50 dark:fill-slate-900 transition-colors'
                }
                opacity={0.95}
              />
              <text
                x={cx}
                y={f.y + 18.5}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                className={
                  isActive
                    ? 'fill-indigo-950'
                    : 'fill-slate-600 dark:fill-slate-200 transition-colors'
                }
              >
                {f.homeKey}
              </text>
            </g>
          );
        })}
      </svg>
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 -mt-1">{title}</span>
    </div>
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5 flex flex-col justify-between h-full transition-colors">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100 font-bold text-sm">
            <Hand className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Postura das Mãos</span>
          </div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            Alvo: {displayChar}
          </span>
        </div>

        {/* Active finger callout card */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/90 dark:border-slate-700/80 p-3 mb-3">
          <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
            Dedo recomendado agora
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {primaryMeta ? (
              <>
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-2xs"
                  style={{ backgroundColor: primaryMeta.hexColor }}
                >
                  {primaryMeta.label}
                </span>
                {secondaryMeta && (
                  <>
                    <span className="text-xs font-bold text-slate-400">+</span>
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-2xs"
                      style={{ backgroundColor: secondaryMeta.hexColor }}
                    >
                      {secondaryMeta.label} (Shift)
                    </span>
                  </>
                )}
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 text-white shadow-2xs">
                Texto concluído! Mãos em repouso
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Dual SVG hands */}
      <div className="flex items-center justify-around gap-1 py-1">
        {renderHandSvg('Mão Esquerda (A S D F)', LEFT_HAND_FINGERS, 18)}
        {renderHandSvg('Mão Direita (J K L Ç)', RIGHT_HAND_FINGERS, 48)}
      </div>

      <p className="mt-2 text-[11px] text-center text-slate-500 dark:text-slate-400 leading-relaxed">
        Após tocar uma tecla fora do centro, traga o dedo de volta para sua posição inicial (<strong>ASDF</strong> e{' '}
        <strong>JKLÇ</strong>).
      </p>
    </div>
  );
};
