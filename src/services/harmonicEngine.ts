// Harmonic Camelot Wheel & Transition Matrix Engine for Ambient OS
export interface CamelotCoordinate {
  number: number; // 1 - 12
  letter: 'A' | 'B'; // A: Minor, B: Major
  musicalKey: string;
}

export const CAMELOT_MAP: Record<string, CamelotCoordinate> = {
  // Minor Keys (A)
  '1A': { number: 1, letter: 'A', musicalKey: 'Ab Minor' },
  '2A': { number: 2, letter: 'A', musicalKey: 'Eb Minor' },
  '3A': { number: 3, letter: 'A', musicalKey: 'Bb Minor' },
  '4A': { number: 4, letter: 'A', musicalKey: 'F Minor' },
  '5A': { number: 5, letter: 'A', musicalKey: 'C Minor' },
  '6A': { number: 6, letter: 'A', musicalKey: 'G Minor' },
  '7A': { number: 7, letter: 'A', musicalKey: 'D Minor' },
  '8A': { number: 8, letter: 'A', musicalKey: 'A Minor' },
  '9A': { number: 9, letter: 'A', musicalKey: 'E Minor' },
  '10A': { number: 10, letter: 'A', musicalKey: 'B Minor' },
  '11A': { number: 11, letter: 'A', musicalKey: 'F# Minor' },
  '12A': { number: 12, letter: 'A', musicalKey: 'Db Minor' },

  // Major Keys (B)
  '1B': { number: 1, letter: 'B', musicalKey: 'B Major' },
  '2B': { number: 2, letter: 'B', musicalKey: 'F# Major' },
  '3B': { number: 3, letter: 'B', musicalKey: 'Db Major' },
  '4B': { number: 4, letter: 'B', musicalKey: 'Ab Major' },
  '5B': { number: 5, letter: 'B', musicalKey: 'Eb Major' },
  '6B': { number: 6, letter: 'B', musicalKey: 'Bb Major' },
  '7B': { number: 7, letter: 'B', musicalKey: 'F Major' },
  '8B': { number: 8, letter: 'B', musicalKey: 'C Major' },
  '9B': { number: 9, letter: 'B', musicalKey: 'G Major' },
  '10B': { number: 10, letter: 'B', musicalKey: 'D Major' },
  '11B': { number: 11, letter: 'B', musicalKey: 'A Major' },
  '12B': { number: 12, letter: 'B', musicalKey: 'E Major' },
};

export type TransitionType = 
  | 'exact' // Same key (e.g. 8A -> 8A)
  | 'relative' // Minor <-> Major flip (e.g. 8A <-> 8B)
  | 'energy_up' // +1 step clockwise (e.g. 8A -> 9A)
  | 'energy_down' // -1 step counter-clockwise (e.g. 8A -> 7A)
  | 'energy_boost' // +2 or +7 semi-tone jump (e.g. 8A -> 10A)
  | 'incompatible';

export interface TransitionEvaluation {
  compatible: boolean;
  type: TransitionType;
  label: string;
  energyShift: string;
  colorClass: string;
  description: string;
}

/**
 * Evaluates harmonic compatibility between two Camelot keys (e.g. '8A' and '9A')
 */
export function evaluateTransition(fromKey: string, toKey: string): TransitionEvaluation {
  const normFrom = fromKey.toUpperCase().trim();
  const normTo = toKey.toUpperCase().trim();

  const cFrom = CAMELOT_MAP[normFrom];
  const cTo = CAMELOT_MAP[normTo];

  if (!cFrom || !cTo) {
    return {
      compatible: true,
      type: 'exact',
      label: 'NEUTRAL HARMONIC',
      energyShift: '0',
      colorClass: 'text-slate-400 border-slate-700 bg-slate-900/40',
      description: 'Standard transitional frequency overlay.'
    };
  }

  // Exact Match
  if (normFrom === normTo) {
    return {
      compatible: true,
      type: 'exact',
      label: 'PERFECT UNISON (1:1)',
      energyShift: '±0',
      colorClass: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
      description: 'Zero harmonic friction. Ideal for extended stem layering and seamless blending.'
    };
  }

  // Relative Major / Minor (Same number, different letter)
  if (cFrom.number === cTo.number && cFrom.letter !== cTo.letter) {
    return {
      compatible: true,
      type: 'relative',
      label: 'RELATIVE MOOD SHIFT',
      energyShift: cTo.letter === 'B' ? 'BRIGHTEN' : 'DARKEN',
      colorClass: 'text-[#00D4FF] border-[#00D4FF]/40 bg-[#00D4FF]/10',
      description: `Smooth modal shift between ${cFrom.musicalKey} and ${cTo.musicalKey}.`
    };
  }

  // Energy Up (+1 on wheel: 8 -> 9, or 12 -> 1)
  const isUp = (cFrom.number % 12) + 1 === cTo.number && cFrom.letter === cTo.letter;
  if (isUp) {
    return {
      compatible: true,
      type: 'energy_up',
      label: 'ENERGY RAMP (+1)',
      energyShift: '+1 STEP',
      colorClass: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
      description: 'Subtle tension builder. Elevates dancefloor perceived intensity naturally.'
    };
  }

  // Energy Down (-1 on wheel: 8 -> 7, or 1 -> 12)
  const isDown = ((cFrom.number - 2 + 12) % 12) + 1 === cTo.number && cFrom.letter === cTo.letter;
  if (isDown) {
    return {
      compatible: true,
      type: 'energy_down',
      label: 'ENERGY RELEASE (-1)',
      energyShift: '-1 STEP',
      colorClass: 'text-sky-400 border-sky-500/40 bg-sky-500/10',
      description: 'Harmonic cool-down. Releases energetic tension for atmospheric transitions.'
    };
  }

  // Energy Boost (+2 on wheel: 8 -> 10)
  const isBoost = ((cFrom.number + 1) % 12) + 1 === cTo.number && cFrom.letter === cTo.letter;
  if (isBoost) {
    return {
      compatible: true,
      type: 'energy_boost',
      label: 'DYNAMIC MODULATION (+2)',
      energyShift: '+2 SURGE',
      colorClass: 'text-purple-400 border-purple-500/40 bg-purple-500/10',
      description: 'High-energy key jump. Best executed on dramatic breakdown or drop.'
    };
  }

  return {
    compatible: false,
    type: 'incompatible',
    label: 'DISSONANT / CONTRAST',
    energyShift: 'DISSONANCE',
    colorClass: 'text-red-400 border-red-500/30 bg-red-500/10',
    description: 'Noticeable harmonic clash. Recommend using filter sweep, echo freeze, or drum roll transition.'
  };
}

/**
 * Returns all harmonically compatible Camelot keys for a given key
 */
export function getCompatibleKeys(key: string): string[] {
  const norm = key.toUpperCase().trim();
  const c = CAMELOT_MAP[norm];
  if (!c) return [];

  const sameLetter = c.letter;
  const oppLetter = c.letter === 'A' ? 'B' : 'A';
  const num = c.number;

  const up = (num % 12) + 1;
  const down = ((num - 2 + 12) % 12) + 1;

  return [
    `${num}${sameLetter}`, // Unison
    `${num}${oppLetter}`,  // Relative
    `${up}${sameLetter}`,   // +1
    `${down}${sameLetter}`, // -1
  ];
}
