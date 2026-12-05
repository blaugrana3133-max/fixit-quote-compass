import { describe, expect, it } from 'vitest';
import { calculateOhmsLaw, parseLocalizedMeasurement } from '@/lib/repair-analysis';

describe('parseLocalizedMeasurement', () => {
  it('accepte la virgule et le point décimal', () => {
    expect(parseLocalizedMeasurement('0,5')).toBe(0.5);
    expect(parseLocalizedMeasurement('0.5')).toBe(0.5);
  });

  it('retourne undefined pour une saisie vide et NaN pour une saisie invalide', () => {
    expect(parseLocalizedMeasurement('  ')).toBeUndefined();
    expect(Number.isNaN(parseLocalizedMeasurement('1,2,3'))).toBe(true);
    expect(Number.isNaN(parseLocalizedMeasurement('12V'))).toBe(true);
  });

  it('accepte les espaces de présentation et la notation scientifique', () => {
    expect(parseLocalizedMeasurement(' 1 200,5 ')).toBe(1200.5);
    expect(parseLocalizedMeasurement('2,5e-2')).toBe(0.025);
  });
});

describe('calculateOhmsLaw', () => {
  it('calcule une valeur manquante et la puissance', () => {
    expect(calculateOhmsLaw({ voltage: 12, resistance: 6 })).toMatchObject({
      voltageV: 12,
      currentA: 2,
      resistanceOhm: 6,
      powerW: 24,
    });
  });

  it('vérifie la cohérence lorsque les trois valeurs sont fournies', () => {
    expect(calculateOhmsLaw({ voltage: 12, current: 2, resistance: 6 }).powerW).toBe(24);
    expect(() => calculateOhmsLaw({ voltage: 12, current: 3, resistance: 6 })).toThrow(/cohérentes/);
  });

  it('refuse les valeurs invalides et les cas indéterminés', () => {
    expect(() => calculateOhmsLaw({ voltage: Number.NaN, current: 1 })).toThrow();
    expect(() => calculateOhmsLaw({ voltage: 12 })).toThrow();
    expect(() => calculateOhmsLaw({ voltage: 12, resistance: 0 })).toThrow();
  });
});
