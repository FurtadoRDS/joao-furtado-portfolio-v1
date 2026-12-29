import { MathUtils } from 'three';

/** Um passo da animação. */
export interface Step {
  seconds: number;
  /** A pessoa pediu menos movimento: tudo vai direto para o lugar. */
  still: boolean;
  /** Leva o valor em direção ao alvo, rápido no começo e devagar no fim. */
  approach(value: number, target: number, speed: number): number;
}

export function createStep(seconds: number, still: boolean): Step {
  return {
    seconds,
    still,
    approach: (value, target, speed) =>
      still || Math.abs(target - value) < 0.001 ? target : MathUtils.damp(value, target, speed, seconds),
  };
}

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
