import React from 'react';
import {
  Accessibility,
  Contrast,
  Eye,
  RotateCcw,
  Sparkles,
  Speech,
  Type,
  Volume2,
  X,
} from 'lucide-react';
import type { AccessibilitySettings, ContrastMode, FontScaleMode } from '../../types/typing';

interface AccessibilityModalProps {
  isOpen: boolean;
  settings: AccessibilitySettings;
  soundEnabled: boolean;
  voiceSupported: boolean;
  onUpdate: (patch: Partial<AccessibilitySettings>) => void;
  onToggleSound: () => void;
  onReset: () => void;
  onClose: () => void;
}

const CONTRAST_OPTIONS: { id: ContrastMode; label: string; desc: string }[] = [
  { id: 'normal', label: 'Padrão Suave', desc: 'Cores equilibradas claro/escuro' },
  { id: 'high-dark', label: 'Alto Contraste Escuro', desc: 'Fundo preto, bordas brancas e foco amarelo' },
  { id: 'high-light', label: 'Alto Contraste Claro', desc: 'Fundo branco puro e contornos pretos fortes' },
];

const FONT_SCALE_OPTIONS: { id: FontScaleMode; badge: string; label: string }[] = [
  { id: 'normal', badge: 'A', label: 'Normal (100%)' },
  { id: 'large', badge: 'A+', label: 'Grande (125%)' },
  { id: 'xlarge', badge: 'A++', label: 'Extra Grande (150%)' },
];

export const AccessibilityModal: React.FC<AccessibilityModalProps> = ({
  isOpen,
  settings,
  soundEnabled,
  voiceSupported,
  onUpdate,
  onToggleSound,
  onReset,
  onClose,
}) => {
  if (!isOpen) return null;

  const renderToggleRow = (
    id: string,
    icon: React.ReactNode,
    title: string,
    description: string,
    checked: boolean,
    onChange: () => void
  ) => (
    <button
      key={id}
      type="button"
      role="switch"
      aria-checked={checked}
      data-testid={`a11y-switch-${id}`}
      onClick={onChange}
      className={`w-full text-left rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition cursor-pointer ${
        checked
          ? 'bg-indigo-50/90 dark:bg-indigo-950/75 border-indigo-400 dark:border-indigo-500'
          : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`p-2 rounded-xl shrink-0 mt-0.5 ${
            checked
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
          }`}
        >
          {icon}
        </div>
        <div>
          <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">{title}</div>
          <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      <span
        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${
          checked
            ? 'bg-indigo-600 text-white border-indigo-700'
            : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'
        }`}
      >
        {checked ? 'Ativo' : 'Desligado'}
      </span>
    </button>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-modal-title"
      data-testid="accessibility-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 dark:bg-black/80 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full p-5 sm:p-7 relative my-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Accessibility className="w-6 h-6" />
            </div>
            <div>
              <h2 id="a11y-modal-title" className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100">
                Acessibilidade e Conforto Visual
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Ajuste contraste, tamanho das letras, foco do teclado e leitura por voz (Atalho: <strong>Alt + A</strong>)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel de acessibilidade"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 max-h-[72vh] overflow-y-auto pr-1">
          {/* 1. High Contrast Selector */}
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2.5">
              <Contrast className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Modo de Contraste (Baixa Visão)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CONTRAST_OPTIONS.map((opt) => {
                const active = settings.contrastMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`a11y-contrast-${opt.id}`}
                    onClick={() => onUpdate({ contrastMode: opt.id })}
                    className={`text-left rounded-2xl border p-3 transition cursor-pointer ${
                      active
                        ? 'bg-indigo-50 dark:bg-indigo-950/80 border-indigo-500 ring-2 ring-indigo-300 dark:ring-indigo-500/40'
                        : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100">
                      {opt.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Font Scale Selector */}
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2.5">
              <Type className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Tamanho das Letras do Exercício</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {FONT_SCALE_OPTIONS.map((opt) => {
                const active = settings.fontScale === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`a11y-font-${opt.id}`}
                    onClick={() => onUpdate({ fontScale: opt.id })}
                    className={`rounded-2xl border p-3 text-center transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                        : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-lg font-extrabold leading-none">{opt.badge}</div>
                    <div className={`text-xs font-bold mt-1 ${active ? 'text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                      {opt.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Visual, Reading, Motor & Audio Switches */}
          <div className="space-y-2.5">
            {renderToggleRow(
              'dyslexia',
              <Type className="w-4 h-4" />,
              'Fonte Amigável para Leitura e Dislexia (Lexend)',
              'Usa letras abertas e aumenta o espaçamento entre caracteres e palavras para evitar embaralhamento visual.',
              settings.dyslexiaFont,
              () => onUpdate({ dyslexiaFont: !settings.dyslexiaFont })
            )}

            {renderToggleRow(
              'simplified-keyboard',
              <Eye className="w-4 h-4" />,
              'Teclado Simplificado (Foco Limpo / Daltonismo)',
              'Remove o arco-íris de cores das teclas em repouso e ilumina somente a tecla exata que você deve apertar.',
              settings.simplifiedKeyboardColors,
              () => onUpdate({ simplifiedKeyboardColors: !settings.simplifiedKeyboardColors })
            )}

            {renderToggleRow(
              'reduce-motion',
              <Sparkles className="w-4 h-4" />,
              'Reduzir Animações e Efeitos Visuais',
              'Desativa o pulsar das teclas, transições de tela e confetes ao concluir níveis com 5 estrelas.',
              settings.reduceMotion,
              () => onUpdate({ reduceMotion: !settings.reduceMotion })
            )}

            {voiceSupported &&
              renderToggleRow(
                'auto-narrate',
                <Speech className="w-4 h-4" />,
                'Narração Automática por Voz ao Iniciar Nível',
                'Lê automaticamente em voz alta (português) as instruções de postura sempre que você abrir uma aula.',
                settings.autoNarrate,
                () => onUpdate({ autoNarrate: !settings.autoNarrate })
              )}

            {renderToggleRow(
              'sound-effects',
              <Volume2 className="w-4 h-4" />,
              'Sons Suaves das Teclas',
              'Emite um clique mecânico leve ao acertar a tecla e um aviso grave suave quando houver erro.',
              soundEnabled,
              onToggleSound
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar Padrão
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold shadow-xs transition cursor-pointer"
          >
            Concluir e Voltar à Aula
          </button>
        </div>
      </div>
    </div>
  );
};
