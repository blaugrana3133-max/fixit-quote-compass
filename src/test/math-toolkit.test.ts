import { describe, expect, it } from 'vitest';
import { bisection, centralDerivative, determinant2x2, dot, evaluatePolynomial, gcd, isPrime, lcm, linearRegression, mean, median, multiplyMatrices, newtonRoot, primeFactorization, simpsonIntegral, solveLinearSystem, transposeMatrix, variance } from '@/lib/math-toolkit';

describe('math toolkit V58', () => {
  it('handles integer arithmetic and prime decomposition', () => {
    expect(gcd(84, 30)).toBe(6);
    expect(lcm(12, 18)).toBe(36);
    expect(isPrime(97)).toBe(true);
    expect(isPrime(1)).toBe(false);
    expect(primeFactorization(360)).toEqual([{ prime: 2, exponent: 3 }, { prime: 3, exponent: 2 }, { prime: 5, exponent: 1 }]);
  });
  it('computes descriptive statistics and vector/matrix operations', () => {
    expect(mean([1, 2, 3, 4])).toBe(2.5);
    expect(median([9, 1, 4])).toBe(4);
    expect(variance([1, 2, 3], true)).toBe(1);
    expect(dot([1, 2, 3], [4, 5, 6])).toBe(32);
    expect(determinant2x2([[1, 2], [3, 4]])).toBe(-2);
    expect(multiplyMatrices([[1, 2], [3, 4]], [[2], [1]])).toEqual([[4], [10]]);
  });
  it('solves a bracketed root and fits a linear model', () => {
    expect(bisection(x => x * x - 2, 1, 2).root).toBeCloseTo(Math.sqrt(2), 8);
    expect(linearRegression([1, 2, 3], [3, 5, 7])).toEqual({ slope: 2, intercept: 1, rSquared: 1 });
  });
  it('rejects invalid domains rather than silently returning misleading values', () => {
    expect(() => gcd(1.2, 3)).toThrow();
    expect(() => primeFactorization(0)).toThrow();
    expect(() => mean([])).toThrow();
    expect(() => bisection(x => x * x + 1, -1, 1)).toThrow();
    expect(() => multiplyMatrices([[1, 2]], [[1, 2]])).toThrow();
  });
});

describe('math toolkit V60 numerical methods', () => {
  it('integrates and differentiates smooth functions with stated numerical approximations', () => {
    expect(simpsonIntegral(x => x ** 3, 0, 1, 100)).toBeCloseTo(0.25, 12);
    expect(centralDerivative(x => x * x, 3)).toBeCloseTo(6, 5);
  });
  it('solves roots, evaluates polynomials and solves pivoted linear systems', () => {
    const root = newtonRoot(x => x * x - 2, 1.5);
    expect(root.converged).toBe(true);
    expect(root.root).toBeCloseTo(Math.sqrt(2), 8);
    expect(evaluatePolynomial([1, 2, 3], 2)).toBe(17);
    expect(solveLinearSystem([[0, 2], [1, 1]], [4, 3])).toEqual([1, 2]);
    expect(transposeMatrix([[1, 2, 3], [4, 5, 6]])).toEqual([[1, 4], [2, 5], [3, 6]]);
  });
  it('rejects invalid integration grids and singular systems', () => {
    expect(() => simpsonIntegral(x => x, 0, 1, 3)).toThrow();
    expect(() => evaluatePolynomial([], 1)).toThrow();
    expect(() => solveLinearSystem([[1, 2], [2, 4]], [3, 6])).toThrow();
    expect(() => transposeMatrix([[1], [2, 3]])).toThrow();
  });
});
