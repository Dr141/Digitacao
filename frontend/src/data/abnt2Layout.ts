import type { FingerId, KeyDescriptor, KeyStepInstruction } from '../types/typing';

export const FINGER_METADATA: Record<
  FingerId,
  {
    label: string;
    hand: 'Mão Esquerda' | 'Mão Direita';
    bgClass: string;
    borderClass: string;
    textClass: string;
    activeClass: string;
    hexColor: string;
  }
> = {
  'left-pinky': {
    label: 'Mindinho Esquerdo',
    hand: 'Mão Esquerda',
    bgClass: 'bg-rose-100 dark:bg-rose-950/60',
    borderClass: 'border-rose-300 dark:border-rose-800/80',
    textClass: 'text-rose-900 dark:text-rose-200',
    activeClass: 'bg-rose-500 text-white border-rose-700 dark:border-rose-300',
    hexColor: '#f43f5e',
  },
  'left-ring': {
    label: 'Anelar Esquerdo',
    hand: 'Mão Esquerda',
    bgClass: 'bg-amber-100 dark:bg-amber-950/55',
    borderClass: 'border-amber-300 dark:border-amber-800/80',
    textClass: 'text-amber-900 dark:text-amber-200',
    activeClass: 'bg-amber-500 text-white border-amber-700 dark:border-amber-300',
    hexColor: '#f59e0b',
  },
  'left-middle': {
    label: 'Médio Esquerdo',
    hand: 'Mão Esquerda',
    bgClass: 'bg-emerald-100 dark:bg-emerald-950/55',
    borderClass: 'border-emerald-300 dark:border-emerald-800/80',
    textClass: 'text-emerald-900 dark:text-emerald-200',
    activeClass: 'bg-emerald-500 text-white border-emerald-700 dark:border-emerald-300',
    hexColor: '#10b981',
  },
  'left-index': {
    label: 'Indicador Esquerdo',
    hand: 'Mão Esquerda',
    bgClass: 'bg-sky-100 dark:bg-sky-950/60',
    borderClass: 'border-sky-300 dark:border-sky-800/80',
    textClass: 'text-sky-900 dark:text-sky-200',
    activeClass: 'bg-sky-500 text-white border-sky-700 dark:border-sky-300',
    hexColor: '#0ea5e9',
  },
  'left-thumb': {
    label: 'Polegar Esquerdo',
    hand: 'Mão Esquerda',
    bgClass: 'bg-indigo-100 dark:bg-indigo-950/65',
    borderClass: 'border-indigo-300 dark:border-indigo-800/80',
    textClass: 'text-indigo-900 dark:text-indigo-200',
    activeClass: 'bg-indigo-600 text-white border-indigo-800 dark:border-indigo-300',
    hexColor: '#4f46e5',
  },
  'right-thumb': {
    label: 'Polegar Direito',
    hand: 'Mão Direita',
    bgClass: 'bg-indigo-100 dark:bg-indigo-950/65',
    borderClass: 'border-indigo-300 dark:border-indigo-800/80',
    textClass: 'text-indigo-900 dark:text-indigo-200',
    activeClass: 'bg-indigo-600 text-white border-indigo-800 dark:border-indigo-300',
    hexColor: '#4f46e5',
  },
  'right-index': {
    label: 'Indicador Direito',
    hand: 'Mão Direita',
    bgClass: 'bg-violet-100 dark:bg-violet-950/60',
    borderClass: 'border-violet-300 dark:border-violet-800/80',
    textClass: 'text-violet-900 dark:text-violet-200',
    activeClass: 'bg-violet-500 text-white border-violet-700 dark:border-violet-300',
    hexColor: '#8b5cf6',
  },
  'right-middle': {
    label: 'Médio Direito',
    hand: 'Mão Direita',
    bgClass: 'bg-teal-100 dark:bg-teal-950/55',
    borderClass: 'border-teal-300 dark:border-teal-800/80',
    textClass: 'text-teal-900 dark:text-teal-200',
    activeClass: 'bg-teal-500 text-white border-teal-700 dark:border-teal-300',
    hexColor: '#14b8a6',
  },
  'right-ring': {
    label: 'Anelar Direito',
    hand: 'Mão Direita',
    bgClass: 'bg-orange-100 dark:bg-orange-950/55',
    borderClass: 'border-orange-300 dark:border-orange-800/80',
    textClass: 'text-orange-900 dark:text-orange-200',
    activeClass: 'bg-orange-500 text-white border-orange-700 dark:border-orange-300',
    hexColor: '#f97316',
  },
  'right-pinky': {
    label: 'Mindinho Direito',
    hand: 'Mão Direita',
    bgClass: 'bg-pink-100 dark:bg-pink-950/55',
    borderClass: 'border-pink-300 dark:border-pink-800/80',
    textClass: 'text-pink-900 dark:text-pink-200',
    activeClass: 'bg-pink-500 text-white border-pink-700 dark:border-pink-300',
    hexColor: '#ec4899',
  },
};

export const ABNT2_ROWS: KeyDescriptor[][] = [
  [
    { id: "'", label: "'", shiftLabel: '"', finger: 'left-pinky' },
    { id: '1', label: '1', shiftLabel: '!', finger: 'left-pinky' },
    { id: '2', label: '2', shiftLabel: '@', finger: 'left-ring' },
    { id: '3', label: '3', shiftLabel: '#', finger: 'left-middle' },
    { id: '4', label: '4', shiftLabel: '$', finger: 'left-index' },
    { id: '5', label: '5', shiftLabel: '%', finger: 'left-index' },
    { id: '6', label: '6', shiftLabel: '¨', finger: 'right-index' },
    { id: '7', label: '7', shiftLabel: '&', finger: 'right-index' },
    { id: '8', label: '8', shiftLabel: '*', finger: 'right-middle' },
    { id: '9', label: '9', shiftLabel: '(', finger: 'right-ring' },
    { id: '0', label: '0', shiftLabel: ')', finger: 'right-pinky' },
    { id: '-', label: '-', shiftLabel: '_', finger: 'right-pinky' },
    { id: '=', label: '=', shiftLabel: '+', finger: 'right-pinky' },
    { id: 'Backspace', label: '⌫ Apagar', finger: 'right-pinky', widthRem: 6.4, isModifier: true },
  ],
  [
    { id: 'Tab', label: 'Tab ⇥', finger: 'left-pinky', widthRem: 4.4, isModifier: true },
    { id: 'q', label: 'Q', finger: 'left-pinky' },
    { id: 'w', label: 'W', finger: 'left-ring' },
    { id: 'e', label: 'E', finger: 'left-middle' },
    { id: 'r', label: 'R', finger: 'left-index' },
    { id: 't', label: 'T', finger: 'left-index' },
    { id: 'y', label: 'Y', finger: 'right-index' },
    { id: 'u', label: 'U', finger: 'right-index' },
    { id: 'i', label: 'I', finger: 'right-middle' },
    { id: 'o', label: 'O', finger: 'right-ring' },
    { id: 'p', label: 'P', finger: 'right-pinky' },
    { id: '´', label: '´', shiftLabel: '`', finger: 'right-pinky' },
    { id: '[', label: '[', shiftLabel: '{', finger: 'right-pinky' },
    { id: 'Enter', label: '↵ Enter', finger: 'right-pinky', widthRem: 5.0, isModifier: true },
  ],
  [
    { id: 'CapsLock', label: 'Fixa (Caps)', finger: 'left-pinky', widthRem: 5.2, isModifier: true },
    { id: 'a', label: 'A', finger: 'left-pinky' },
    { id: 's', label: 'S', finger: 'left-ring' },
    { id: 'd', label: 'D', finger: 'left-middle' },
    { id: 'f', label: 'F', finger: 'left-index', hasTactileBump: true },
    { id: 'g', label: 'G', finger: 'left-index' },
    { id: 'h', label: 'H', finger: 'right-index' },
    { id: 'j', label: 'J', finger: 'right-index', hasTactileBump: true },
    { id: 'k', label: 'K', finger: 'right-middle' },
    { id: 'l', label: 'L', finger: 'right-ring' },
    { id: 'ç', label: 'Ç', finger: 'right-pinky' },
    { id: '~', label: '~', shiftLabel: '^', finger: 'right-pinky' },
    { id: ']', label: ']', shiftLabel: '}', finger: 'right-pinky' },
  ],
  [
    { id: 'ShiftLeft', label: '⇧ Shift Esq.', finger: 'left-pinky', widthRem: 5.2, isModifier: true },
    { id: '\\', label: '\\', shiftLabel: '|', finger: 'left-pinky' },
    { id: 'z', label: 'Z', finger: 'left-pinky' },
    { id: 'x', label: 'X', finger: 'left-ring' },
    { id: 'c', label: 'C', finger: 'left-middle' },
    { id: 'v', label: 'V', finger: 'left-index' },
    { id: 'b', label: 'B', finger: 'left-index' },
    { id: 'n', label: 'N', finger: 'right-index' },
    { id: 'm', label: 'M', finger: 'right-index' },
    { id: ',', label: ',', shiftLabel: '<', finger: 'right-middle' },
    { id: '.', label: '.', shiftLabel: '>', finger: 'right-ring' },
    { id: ';', label: ';', shiftLabel: ':', finger: 'right-pinky' },
    { id: '/', label: '/', shiftLabel: '?', finger: 'right-pinky' },
    { id: 'ShiftRight', label: '⇧ Shift Dir.', finger: 'right-pinky', widthRem: 5.2, isModifier: true },
  ],
  [
    { id: 'CtrlLeft', label: 'Ctrl', finger: 'left-pinky', widthRem: 4.0, isModifier: true },
    { id: 'AltLeft', label: 'Alt', finger: 'left-thumb', widthRem: 3.8, isModifier: true },
    { id: 'Space', label: 'Barra de Espaço (Polegares)', finger: 'right-thumb', widthRem: 19.5 },
    { id: 'AltGr', label: 'AltGr', finger: 'right-thumb', widthRem: 4.2, isModifier: true },
    { id: 'CtrlRight', label: 'Ctrl', finger: 'right-pinky', widthRem: 4.0, isModifier: true },
  ],
];

const KEY_LOOKUP: Record<string, KeyDescriptor> = {};
for (const row of ABNT2_ROWS) {
  for (const key of row) {
    KEY_LOOKUP[key.id] = key;
  }
}

interface DeadKeyDecomposition {
  deadKeyId: '´' | '~';
  deadRequiresShift: boolean;
  deadDisplay: string;
  baseChar: string;
}

const ACCENT_MAP: Record<string, DeadKeyDecomposition> = {
  á: { deadKeyId: '´', deadRequiresShift: false, deadDisplay: '´ (agudo)', baseChar: 'a' },
  é: { deadKeyId: '´', deadRequiresShift: false, deadDisplay: '´ (agudo)', baseChar: 'e' },
  í: { deadKeyId: '´', deadRequiresShift: false, deadDisplay: '´ (agudo)', baseChar: 'i' },
  ó: { deadKeyId: '´', deadRequiresShift: false, deadDisplay: '´ (agudo)', baseChar: 'o' },
  ú: { deadKeyId: '´', deadRequiresShift: false, deadDisplay: '´ (agudo)', baseChar: 'u' },
  Á: { deadKeyId: '´', deadRequiresShift: false, deadDisplay: '´ (agudo)', baseChar: 'A' },
  É: { deadKeyId: '´', deadRequiresShift: false, deadDisplay: '´ (agudo)', baseChar: 'E' },
  Í: { deadKeyId: '´', deadRequiresShift: false, deadDisplay: '´ (agudo)', baseChar: 'I' },
  Ó: { deadKeyId: '´', deadRequiresShift: false, deadDisplay: '´ (agudo)', baseChar: 'O' },
  Ú: { deadKeyId: '´', deadRequiresShift: false, deadDisplay: '´ (agudo)', baseChar: 'U' },
  à: { deadKeyId: '´', deadRequiresShift: true, deadDisplay: '` (Shift + agudo)', baseChar: 'a' },
  À: { deadKeyId: '´', deadRequiresShift: true, deadDisplay: '` (Shift + agudo)', baseChar: 'A' },
  ã: { deadKeyId: '~', deadRequiresShift: false, deadDisplay: '~ (til)', baseChar: 'a' },
  õ: { deadKeyId: '~', deadRequiresShift: false, deadDisplay: '~ (til)', baseChar: 'o' },
  Ã: { deadKeyId: '~', deadRequiresShift: false, deadDisplay: '~ (til)', baseChar: 'A' },
  Õ: { deadKeyId: '~', deadRequiresShift: false, deadDisplay: '~ (til)', baseChar: 'O' },
  â: { deadKeyId: '~', deadRequiresShift: true, deadDisplay: '^ (Shift + til)', baseChar: 'a' },
  ê: { deadKeyId: '~', deadRequiresShift: true, deadDisplay: '^ (Shift + til)', baseChar: 'e' },
  ô: { deadKeyId: '~', deadRequiresShift: true, deadDisplay: '^ (Shift + til)', baseChar: 'o' },
  Â: { deadKeyId: '~', deadRequiresShift: true, deadDisplay: '^ (Shift + til)', baseChar: 'A' },
  Ê: { deadKeyId: '~', deadRequiresShift: true, deadDisplay: '^ (Shift + til)', baseChar: 'E' },
  Ô: { deadKeyId: '~', deadRequiresShift: true, deadDisplay: '^ (Shift + til)', baseChar: 'O' },
};

const SHIFT_SYMBOL_TO_BASE: Record<string, string> = {
  '"': "'",
  '!': '1',
  '@': '2',
  '#': '3',
  '$': '4',
  '%': '5',
  '&': '7',
  '*': '8',
  '(': '9',
  ')': '0',
  '_': '-',
  '+': '=',
  '{': '[',
  '}': ']',
  '|': '\\',
  '<': ',',
  '>': '.',
  ':': ';',
  '?': '/',
};

function oppositeHandShift(finger: FingerId): { shiftKeyId: 'ShiftLeft' | 'ShiftRight'; shiftFinger: FingerId } {
  const isLeftHand = finger.startsWith('left-');
  return isLeftHand
    ? { shiftKeyId: 'ShiftRight', shiftFinger: 'right-pinky' }
    : { shiftKeyId: 'ShiftLeft', shiftFinger: 'left-pinky' };
}

export function resolveKeyStepInstruction(targetChar: string, deadKeyPending: boolean): KeyStepInstruction {
  if (!targetChar) {
    return {
      keysToHighlight: [],
      primaryFinger: 'right-thumb',
    };
  }

  if (targetChar === ' ') {
    return {
      keysToHighlight: ['Space'],
      primaryFinger: 'right-thumb',
      secondaryFinger: 'left-thumb',
      helperBanner: 'Use o polegar para tocar levemente na Barra de Espaço.',
    };
  }

  if (targetChar === '\n') {
    return {
      keysToHighlight: ['Enter'],
      primaryFinger: 'right-pinky',
      helperBanner: 'Aperte a tecla Enter (↵) com o mindinho direito para mudar de linha.',
    };
  }

  if (targetChar === '⌫') {
    return {
      keysToHighlight: ['Backspace'],
      primaryFinger: 'right-pinky',
      helperBanner: 'Hora de praticar a correção: aperte a tecla Apagar (Backspace ⌫) no canto superior direito!',
    };
  }

  // Check accented characters
  const accent = ACCENT_MAP[targetChar];
  if (accent) {
    if (!deadKeyPending) {
      const deadDescriptor = KEY_LOOKUP[accent.deadKeyId];
      if (accent.deadRequiresShift) {
        const { shiftKeyId, shiftFinger } = oppositeHandShift(deadDescriptor.finger);
        return {
          keysToHighlight: [shiftKeyId, accent.deadKeyId],
          primaryFinger: deadDescriptor.finger,
          secondaryFinger: shiftFinger,
          deadKeyChar: accent.deadDisplay,
          baseCharAfterDeadKey: accent.baseChar,
          helperBanner: `Acento em 2 passos — 1º segure ${shiftKeyId === 'ShiftLeft' ? 'Shift Esq.' : 'Shift Dir.'} e toque em ${accent.deadDisplay}; depois solte e digite "${accent.baseChar}".`,
        };
      }
      return {
        keysToHighlight: [accent.deadKeyId],
        primaryFinger: deadDescriptor.finger,
        deadKeyChar: accent.deadDisplay,
        baseCharAfterDeadKey: accent.baseChar,
        helperBanner: `Acento em 2 passos — 1º toque uma vez no acento ${accent.deadDisplay} (nada aparece ainda); 2º digite a letra "${accent.baseChar}".`,
      };
    } else {
      // Dead key was already pressed! Now guide user to type the base vowel
      const baseInstruction = resolveKeyStepInstruction(accent.baseChar, false);
      return {
        ...baseInstruction,
        helperBanner: `Ótimo! Agora passo 2: digite a letra "${accent.baseChar}" para formar "${targetChar}".`,
      };
    }
  }

  // Shifted symbols (like @, !, ?, :)
  const symbolBase = SHIFT_SYMBOL_TO_BASE[targetChar];
  if (symbolBase) {
    const descriptor = KEY_LOOKUP[symbolBase];
    const { shiftKeyId, shiftFinger } = oppositeHandShift(descriptor.finger);
    return {
      keysToHighlight: [shiftKeyId, symbolBase],
      primaryFinger: descriptor.finger,
      secondaryFinger: shiftFinger,
      helperBanner: `Tecla dupla: segure ${shiftKeyId === 'ShiftLeft' ? 'Shift Esquerdo' : 'Shift Direito'} e aperte "${descriptor.label}" para digitar "${targetChar}".`,
    };
  }

  // Uppercase letters (including Ç)
  const lower = targetChar.toLowerCase();
  const isUpper = targetChar !== lower && KEY_LOOKUP[lower];
  if (isUpper) {
    const descriptor = KEY_LOOKUP[lower];
    const { shiftKeyId, shiftFinger } = oppositeHandShift(descriptor.finger);
    return {
      keysToHighlight: [shiftKeyId, lower],
      primaryFinger: descriptor.finger,
      secondaryFinger: shiftFinger,
      helperBanner: `Letra maiúscula: segure ${shiftKeyId === 'ShiftLeft' ? 'Shift Esquerdo' : 'Shift Direito'} com uma mão e aperte "${descriptor.label}" com a outra.`,
    };
  }

  // Regular lowercase or direct punctuation
  const direct = KEY_LOOKUP[lower] ?? KEY_LOOKUP[targetChar];
  if (direct) {
    return {
      keysToHighlight: [direct.id],
      primaryFinger: direct.finger,
    };
  }

  return {
    keysToHighlight: [],
    primaryFinger: 'right-index',
  };
}
